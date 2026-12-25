import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
import { NextRequest } from "next/server";
import { env, demoOnly } from "./emulator.mjs";
import { route } from "../../src/commerce/server/router.ts";
import { deliveryChannels } from "../../src/commerce/server/customerAuth.ts";
import { db, digest } from "../../src/commerce/server/firebase.ts";
import { sendSms, smsEnabled } from "../../src/commerce/server/fast2sms.ts";
assert.ok(!process.env.VERCEL && !process.env.VERCEL_ENV);
Object.assign(process.env, env);
demoOnly();
let number = "9" + String(Date.now()).slice(-9);
const key = randomBytes(24).toString("hex");
Object.assign(process.env, {
  HELTRON_MFA_KEY: randomBytes(32).toString("hex"),
  NODE_ENV: "development",
  HELTRON_DEV_PHONE: "sms",
  FAST2SMS_TEST_NUMBER: number,
  FAST2SMS_API_KEY: key,
  FAST2SMS_SENDER_ID: "TSTSMS",
  FAST2SMS_MESSAGE_ID: "12345",
});
const origin = "http://127.0.0.1:3220";
const get = (path, h) => route(new NextRequest(origin + "/api/" + path, { headers: h }));
const browser = async () => {
  const h = { origin, host: "127.0.0.1:3220", "content-type": "application/json" };
  const ctx = await get("context", h);
  h.cookie = ctx.headers.get("set-cookie").split(";")[0];
  h["x-heltron-csrf"] = (await ctx.json()).csrf;
  return h;
};
const headers = await browser();
const mobile = { mode: "phone", contact: number };
const post = async (payload, status = 200, h = headers) => {
  const response = await route(
    new NextRequest(origin + "/api/credentials", {
      method: "POST",
      headers: h,
      body: JSON.stringify(payload),
    }),
  );
  const data = await response.json();
  assert.equal(response.status, status);
  assert.ok(!JSON.stringify(data).includes(key));
  if (status !== 200) assert.ok(!data.challenge && !response.headers.has("set-cookie"));
  return { data, cookie: response.headers.get("set-cookie")?.split(";")[0] };
};
let code,
  outcome = "success",
  count = 0;
const original = global.fetch;
global.fetch = async (url, options) => {
  count++;
  assert.equal(url, "https://www.fast2sms.com/dev/bulkV2");
  assert.equal(options.method, "POST");
  assert.equal(options.redirect, "error");
  assert.ok(options.headers.Authorization === key);
  const body = JSON.parse(options.body);
  assert.match(body.variables_values, /^\d{6}$/);
  code = body.variables_values;
  assert.deepEqual(body, {
    route: "dlt",
    sender_id: "TSTSMS",
    message: 12345,
    numbers: number,
    variables_values: code,
  });
  if (outcome === "timeout") throw Error(key + code);
  if (outcome === "malformed") return new Response("not JSON");
  if (outcome === "reject") return Response.json({ return: false, message: key + code });
  if (outcome === "unauthorized") return Response.json({ message: key + code }, { status: 401 });
  return Response.json({ return: true, request_id: "test-id" });
};
try {
  assert.equal((await (await get("credentials", headers)).json()).sms, true);
  await post({ ...mobile, contact: "1111111111" }, 422);
  await post({ ...mobile, contact: "8" + number.slice(1) }, 503);
  assert.equal(count, 0);
  const send = async (h = headers) => {
    const { data } = await post(mobile, 200, h);
    assert.deepEqual(Object.keys(data).sort(), ["challenge", "expiresMs", "resendMs", "success"]);
    assert.equal(data.expiresMs - data.resendMs, 240000);
    const id = createHash("sha256").update(data.challenge).digest("hex");
    const ref = db().doc("loginChallenges/" + id);
    const row = (await ref.get()).data();
    assert.ok(row.accepted && row.proof.length === 64 && !row.code && !row.contact);
    assert.equal(row.delivery, "sms");
    const remaining = row.expiresAt.toMillis() - Date.now();
    assert.ok(remaining > 270000 && remaining <= 300000);
    const slot = db().doc("accountAttempts/" + row.name);
    return { ref, slot, check: { mode: "verify", challenge: data.challenge, code } };
  };
  const first = await send();
  const beforeCooldown = (await first.slot.get()).data();
  await post(mobile, 429);
  assert.equal(count, 1);
  assert.deepEqual((await first.slot.get()).data(), beforeCooldown);
  await post({ ...first.check, code: code === "000000" ? "111111" : "000000" }, 401);
  const identity = async (check, h = headers) => {
    const { cookie } = await post(check, 200, h);
    const response = await get("session", { ...h, cookie });
    assert.equal(response.status, 200);
    return (await response.json()).id;
  };
  const uid = await identity(first.check);
  await post(first.check, 401);
  await first.slot.update({ sent: 0 });
  const expired = await send();
  await expired.ref.update({ expiresAt: new Date(0) });
  await post(expired.check, 401);
  await first.slot.update({ sent: 0 });
  const again = await send();
  for (outcome of ["reject", "unauthorized", "timeout", "malformed"]) {
    await first.slot.update({ sent: 0 });
    const { data } = await post(mobile, 503);
    assert.ok(!JSON.stringify(data).includes(code));
    const state = await first.slot.get();
    assert.equal((await again.ref.get()).exists, true);
    const pending = state.get("pending");
    assert.equal(
      (
        await db()
          .doc("loginChallenges/" + pending)
          .get()
      ).exists,
      false,
    );
  }
  assert.equal(await identity(again.check), uid);
  assert.equal(count, 7);
  outcome = "success";
  const firstBrowser = await browser();
  const secondBrowser = await browser();
  // Advance the contact cooldown left by the simulated provider failures.
  await first.slot.update({ sent: 0 });
  const old = await send(firstBrowser);
  await old.slot.update({ sent: 0 });
  const concurrent = await send(secondBrowser);
  assert.equal(await identity(old.check, firstBrowser), uid);
  assert.equal(await identity(concurrent.check, secondBrowser), uid);
  await post(old.check, 401, firstBrowser);
  await post(concurrent.check, 401, secondBrowser);
  number = "7" + number.slice(1);
  mobile.contact = number;
  process.env.FAST2SMS_TEST_NUMBER = number;
  const hour = 3_600_000;
  const bucket = Math.floor(Date.now() / hour);
  const budget = db().doc("rateLimits/" + digest("provider/sms/hour/" + bucket));
  await budget.set({ count: 100, expiresAt: new Date((bucket + 2) * hour) });
  const sendsBeforeBudget = count;
  await post(mobile, 429, await browser());
  assert.equal(count, sendsBeforeBudget);
  await budget.delete();
  process.env.NODE_ENV = "production";
  assert.equal(smsEnabled(), false);
  process.env.HELTRON_ENV = "production";
  assert.equal(smsEnabled(), true);
  assert.equal(deliveryChannels().sms, false);
  process.env.TURNSTILE_SITE_KEY = "test-turnstile-site-key-0001";
  process.env.TURNSTILE_SECRET_KEY = "test-turnstile-secret-key-0001";
  assert.equal(deliveryChannels().sms, true);
  assert.equal(deliveryChannels().attestation.siteKey, process.env.TURNSTILE_SITE_KEY);
  outcome = "success";
  await sendSms(number, "001234");
  assert.equal(code, "001234");
  delete process.env.FAST2SMS_API_KEY;
  assert.equal(smsEnabled(), false);
  await assert.rejects(sendSms(number, "001234"));
  console.log(
    "Fast2SMS simulated DLT delivery, signup, login, expiry, replay, cooldown, failures and configuration guards passed",
  );
} finally {
  global.fetch = original;
}

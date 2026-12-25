// Run with node --import tsx against the isolated commerce emulator.
import assert from "node:assert/strict";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { NextRequest } from "next/server";
import { route } from "../../src/commerce/server/router.ts";
import { db } from "../../src/commerce/server/firebase.ts";
assert.equal(process.env.HELTRON_ENV, "emulator");
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8085");
Object.assign(process.env, {
  HELTRON_MFA_KEY: randomBytes(32).toString("hex"),
  RESEND_API_KEY: "fixture",
  HELTRON_OTP_FROM: "test@example.com",
  WHATSAPP_ACCESS_TOKEN: "fixture",
  WHATSAPP_PHONE_NUMBER_ID: "1234",
  WHATSAPP_AUTH_TEMPLATE: "login",
  WHATSAPP_TEMPLATE_LANGUAGE: "en_US",
});
let delivered = "",
  failed = false,
  sends = 0;
const orig = global.fetch;
global.fetch = async (url, init) => {
  if (
    !["https://api.resend.com/emails", "https://graph.facebook.com/v27.0/1234/messages"].includes(
      String(url),
    )
  )
    throw Error("Unexpected network call");
  const data = JSON.parse(init.body);
  delivered = data.text ? data.text.match(/\d{6}/)[0] : data.template.components[0].parameters[0].text;
  assert.match(delivered, /^\d{6}$/);
  sends++;
  return new Response("{}", { status: failed ? 503 : 200 });
};
const base = "http://127.0.0.1:3218",
  headers = { host: "127.0.0.1:3218", origin: base, "content-type": "application/json" };
const ctx = await route(new NextRequest(base + "/api/context", { headers }));
headers.cookie = ctx.headers.get("set-cookie").split(";")[0];
headers["x-heltron-csrf"] = (await ctx.json()).csrf;
const hash = (s) => createHash("sha256").update(s).digest("hex");
const call = async (data, expected = 200, h = headers) => {
  const r = await route(
    new NextRequest(base + "/api/credentials", {
      headers: h,
      method: "POST",
      body: JSON.stringify(data),
    }),
  );
  const j = await r.json();
  assert.equal(r.status, expected, j.error);
  return { j, cookie: r.headers.get("set-cookie")?.split(";")[0] };
};
const session = async (cookie) =>
  (await route(new NextRequest(base + "/api/session", { headers: { ...headers, cookie } }))).status;
for (const channel of ["email", "whatsapp"]) {
  const data = {
    channel,
    contact: channel === "email" ? randomUUID() + "@example.com" : "9" + String(Date.now()).slice(-9),
    password: randomUUID(),
    mode: "register",
    consent: true,
  };
  await call(data, 403, { ...headers, origin: "https://other.invalid" });
  const start = async (d) => {
    const before = sends;
    const { j } = await call(d);
    assert.equal(sends, before + 1);
    assert.deepEqual(Object.keys(j).sort(), ["challenge", "success"]);
    const doc = db().doc("loginChallenges/" + hash(j.challenge));
    const stored = (await doc.get()).data();
    assert.ok(!("code" in stored) && !("password" in stored) && !("contact" in stored));
    const slot = db().doc("accountAttempts/" + stored.name);
    return { check: { mode: "verify", challenge: j.challenge, code: delivered }, slot, doc };
  };
  const { check, slot } = await start(data);
  await call(data, 429);
  const account = await call(check);
  assert.equal(await session(account.cookie), 200);
  await call(check, 401);
  const login = { ...data, mode: "login" };
  await slot.update({ sent: 0 });
  const before = sends;
  await call({ ...login, password: randomUUID() });
  assert.equal(sends, before);
  const expired = await start(login);
  await expired.doc.update({ expiresAt: new Date(0) });
  await call(expired.check, 401);
  await slot.update({ sent: 0 });
  const wrong = await start(login);
  for (let i = 0; i < 5; i++)
    await call({ ...wrong.check, code: delivered === "000000" ? "111111" : "000000" }, 401);
  await call(wrong.check, 401);
  await slot.update({ sent: 0 });
  const valid = await start(login);
  const verify = () =>
    route(
      new NextRequest(base + "/api/credentials", {
        headers,
        method: "POST",
        body: JSON.stringify(valid.check),
      }),
    );
  assert.deepEqual((await Promise.all([verify(), verify()])).map((r) => r.status).sort(), [200, 401]);
  await slot.update({ sent: 0 });
  const reset = await start({
    ...data,
    mode: "recover",
    password: randomUUID(),
    recovery: account.j.recovery,
  });
  const renewed = await call(reset.check);
  assert.equal(await session(account.cookie), 401);
  assert.equal(await session(renewed.cookie), 200);
  const logout = await route(
    new NextRequest(base + "/api/session", {
      method: "DELETE",
      headers: { ...headers, cookie: headers.cookie + "; " + renewed.cookie },
    }),
  );
  assert.equal(logout.status, 200);
  assert.equal(await session(renewed.cookie), 401);
  console.log(
    channel,
    "server code, cooldown, expiry, lockout, concurrent replay, recovery, revocation and sign-out passed",
  );
}
failed = true;
await call(
  {
    channel: "email",
    contact: randomUUID() + "@example.com",
    password: randomUUID(),
    mode: "register",
    consent: true,
  },
  503,
);
delete process.env.RESEND_API_KEY;
await call(
  {
    channel: "email",
    contact: randomUUID() + "@example.com",
    password: randomUUID(),
    mode: "register",
    consent: true,
  },
  503,
);
global.fetch = orig;
console.log("Missing and failed delivery both blocked access");
const mobile = { mode: "phone", contact: "9" + String(Date.now()).slice(-9) };
process.env.HELTRON_DEV_PHONE = "true";
process.env.NODE_ENV = "production";
await call(mobile, 503);
process.env.NODE_ENV = "development";
process.env.VERCEL = "1";
await call(mobile, 503);
delete process.env.VERCEL;
const originalInfo = console.info;
let localCode;
console.info = (text) => {
  if (text.includes("[Heltron local OTP]")) localCode = text.match(/(\d{6})$/)?.[1];
};
try {
  const { j } = await call(mobile);
  assert.deepEqual(Object.keys(j).sort(), ["challenge", "expiresMs", "resendMs", "success"]);
  assert.match(localCode, /^\d{6}$/);
  const ref = db().doc("loginChallenges/" + hash(j.challenge));
  const stored = (await ref.get()).data();
  assert.equal(stored.proof.length, 64);
  assert.ok(!("code" in stored) && !("hash" in stored));
  const remaining = stored.expiresAt.toMillis() - Date.now();
  assert.ok(remaining > 270000 && remaining <= 300000);
  const check = { mode: "verify", challenge: j.challenge, code: localCode };
  process.env.NODE_ENV = "production";
  await call(check, 401);
  process.env.NODE_ENV = "development";
  const first = await call(check);
  assert.equal(await session(first.cookie), 200);
  await call(check, 401);
  await db()
    .doc("accountAttempts/" + stored.name)
    .update({ sent: 0 });
  const second = await call(mobile);
  const again = await call({ mode: "verify", challenge: second.j.challenge, code: localCode });
  const who = async (cookie) =>
    (
      await (
        await route(new NextRequest(base + "/api/session", { headers: { ...headers, cookie } }))
      ).json()
    ).id;
  assert.equal(await who(first.cookie), await who(again.cookie));
} finally {
  console.info = originalInfo;
}
console.log(
  "Development phone signup, returning login, expiry metadata, replay and production guards passed",
);

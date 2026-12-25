import { createHmac, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db, digest, secret, unavailable } from "./firebase";
import { smsEnabled, sendSms } from "./fast2sms";
import { CommerceError, ensure } from "../model";
import { browserId, reply, setCookie, throttle } from "./session";
import type { NextRequest } from "next/server";

const cooldownMs = 60_000;
const lifetimeMs = 300_000;
const attemptWindowMs = 900_000;
const attestationAction = "credential-initiation";
const smsBudgets = [
  { name: "hour", milliseconds: 3_600_000, limit: 100 },
  { name: "day", milliseconds: 86_400_000, limit: 500 },
] as const;

export function developmentPhone(req: NextRequest) {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.HELTRON_DEV_PHONE === "true" &&
    process.env.HELTRON_ENV === "emulator" &&
    !process.env.VERCEL &&
    !process.env.VERCEL_ENV &&
    process.env.HELTRON_FIREBASE_WIF !== "true" &&
    process.env.FIREBASE_ADMIN_PROJECT_ID === "demo-heltron-nexus" &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === "demo-heltron-nexus" &&
    process.env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8085" &&
    /^127\.0\.0\.1:\d{4,5}$/.test(req.headers.get("host") || "")
  );
}
const smsAttestationRequired = () =>
  process.env.HELTRON_ENV === "production" &&
  process.env.NODE_ENV === "production" &&
  (!process.env.VERCEL || process.env.VERCEL_ENV === "production");
function smsAttestationSettings() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!siteKey || !secretKey || !/^[\w-]{20,100}$/.test(siteKey) || !/^[\w-]{20,100}$/.test(secretKey))
    return;
  return { siteKey, secretKey };
}
const smsAttestationContext = (req: NextRequest) => digest("sms-attestation/" + browserId(req));
export function deliveryChannels(req?: NextRequest) {
  const e = process.env;
  const attestation = smsAttestationSettings();
  const sms = smsEnabled() && (!smsAttestationRequired() || !!attestation);
  return {
    sms,
    email: !!(e.RESEND_API_KEY && z.email().safeParse(e.HELTRON_OTP_FROM).success),
    whatsapp: !!(
      e.WHATSAPP_ACCESS_TOKEN &&
      /^\d+$/.test(e.WHATSAPP_PHONE_NUMBER_ID || "") &&
      e.WHATSAPP_AUTH_TEMPLATE &&
      e.WHATSAPP_TEMPLATE_LANGUAGE
    ),
    ...(sms && smsAttestationRequired() && attestation
      ? { attestation: { siteKey: attestation.siteKey, context: req ? smsAttestationContext(req) : "" } }
      : {}),
  };
}
type Channel = "email" | "whatsapp";
function mac(input: string) {
  const key = process.env.HELTRON_MFA_KEY;
  if (!key || !/^[0-9a-f]{64}$/.test(key)) unavailable();
  return createHmac("sha256", Buffer.from(key, "hex")).update(input).digest("hex");
}
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 32, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 }, (err, result) =>
      err ? reject(err) : resolve(result),
    ),
  );
const failure = () =>
  new CommerceError("Check your credentials and code, or request a new code.", 401, "credentials");
async function verifySmsAttestation(req: NextRequest, token: string | undefined) {
  if (!smsAttestationRequired()) return;
  const config = smsAttestationSettings();
  if (!config) unavailable();
  ensure(token, "Complete the security check before requesting a code.", 403, "abuse_check");
  let response: Response, result: unknown;
  try {
    response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: config.secretKey, response: token }),
    });
    result = await response.json();
  } catch {
    unavailable();
  }
  if (!response.ok) unavailable();
  const checked = z
    .object({
      success: z.literal(true),
      hostname: z.string(),
      action: z.literal(attestationAction),
      cdata: z.string(),
      challenge_ts: z.string(),
    })
    .safeParse(result);
  let hostname = "";
  try {
    hostname = new URL(req.headers.get("origin") || "").hostname;
  } catch {}
  ensure(
    checked.success && checked.data.hostname === hostname && checked.data.cdata === smsAttestationContext(req),
    "Complete the security check before requesting a code.",
    403,
    "abuse_check",
  );
}
async function deliver(channel: Channel, to: string, code: string) {
  const e = process.env;
  const mail = channel === "email";
  const url = mail
    ? "https://api.resend.com/emails"
    : "https://graph.facebook.com/v27.0/" + e.WHATSAPP_PHONE_NUMBER_ID + "/messages";
  const parameters = [{ type: "text", text: code }];
  const body = mail
    ? {
        from: "Heltron India <" + e.HELTRON_OTP_FROM + ">",
        to: [to],
        subject: "Your Heltron verification code",
        text:
          "Your Heltron verification code is " +
          code +
          ". It expires in five minutes. Never share it. If you did not request this, ignore this message.",
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: e.WHATSAPP_AUTH_TEMPLATE,
          language: { code: e.WHATSAPP_TEMPLATE_LANGUAGE },
          components: [
            { type: "body", parameters },
            { type: "button", sub_type: "url", index: "0", parameters },
          ],
        },
      };
  const response = await fetch(url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + (mail ? e.RESEND_API_KEY : e.WHATSAPP_ACCESS_TOKEN),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) unavailable();
}
const request = z.strictObject({
  mode: z.enum(["register", "login", "recover"]),
  channel: z.enum(["whatsapp", "email"]),
  contact: z.string().trim().max(254),
  password: z.string().min(12).max(128),
  recovery: z.string().max(100).optional(),
  consent: z.literal(true),
});
const phoneRequest = z.strictObject({
  mode: z.literal("phone"),
  contact: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/),
  attestation: z.string().max(2048).optional(),
});
const verify = z.strictObject({
  mode: z.literal("verify"),
  challenge: z.string().regex(/^[\w-]{43}$/),
  code: z.string().regex(/^\d{6}$/),
});
export async function credentials(req: NextRequest, body: unknown) {
  const browser = browserId(req);
  ensure(browser, "Refresh your browser and retry.", 403);
  if ((body as { mode?: string })?.mode === "verify") {
    await throttle(req, "verify", 25);
    const { challenge, code } = verify.parse(body);
    const challengeRef = db().collection("loginChallenges").doc(digest(challenge));
    const token = secret(),
      seconds = 86400;
    const result = await db().runTransaction(async (tx) => {
      const row = (await tx.get(challengeRef)).data();
      const now = Date.now();
      if (row?.mode === "phone") {
        if (row.delivery === "sms" ? !row.accepted : !developmentPhone(req)) return null;
      }
      if (!row || row.browser !== browser || row.expiresAt.toMillis() <= now || row.attempts >= 5)
        return null;
      if (
        !timingSafeEqual(
          Buffer.from(row.proof, "hex"),
          Buffer.from(mac("otp/" + challenge + "/" + code), "hex"),
        )
      ) {
        if (row.attempts >= 4) tx.delete(challengeRef);
        else tx.update(challengeRef, { attempts: row.attempts + 1 });
        return null;
      }
      const ref = db().collection("credentials").doc(row.name);
      const current = (await tx.get(ref)).data();
      if ((current?.version ?? 0) !== row.version) return null;
      const uid = current?.uid ?? "u" + secret();
      const phone = row.mode === "phone";
      const version = phone ? 1 : row.mode === "login" ? row.version : row.version + 1;
      const recovery = phone || row.mode === "login" ? "" : secret();
      if (phone && !current) tx.create(ref, { uid, version, developmentPhone: row.delivery !== "sms" });
      if (recovery)
        tx.set(ref, { uid, version, backup: digest(recovery), salt: row.salt, hash: row.hash });
      if (!current)
        tx.create(db().collection("customers").doc(uid), {
          id: uid,
          createdAt: now,
          consent: true,
          notice: "account-v2",
        });
      tx.create(db().collection("customerSessions").doc(digest(token)), {
        name: row.name,
        uid,
        version,
        at: now,
        expiresAt: new Date(now + seconds * 1000),
      });
      tx.delete(challengeRef);
      return { recovery };
    });
    if (!result) throw failure();
    const response = reply({ scope: "customer", ...result });
    setCookie(response, "customer", token, seconds);
    return response;
  }
  const phone = (body as { mode?: string })?.mode === "phone";
  const channels = deliveryChannels(req);
  if (phone && !developmentPhone(req) && !channels.sms) unavailable();
  const d = phone ? phoneRequest.parse(body) : request.parse(body);
  const channel = d.mode === "phone" ? (developmentPhone(req) ? "development-phone" : "sms") : d.channel;
  if (channel !== "development-phone" && !channels[channel]) unavailable();
  const to =
    channel === "email"
      ? z.email().parse(d.contact.toLowerCase())
      : "91" +
        z
          .string()
          .regex(/^[6-9]\d{9}$/)
          .parse(d.contact);
  await throttle(req, "credentials", 10);
  if (channel === "sms") await verifySmsAttestation(req, d.mode === "phone" ? d.attestation : undefined);
  const name = mac("account/" + channel + "/" + to);
  const slot = db().collection("accountAttempts").doc(name);
  const challenge = secret(),
    challengeRef = db().collection("loginChallenges").doc(digest(challenge));
  const ref = db().collection("credentials").doc(name);
  const existing = (await ref.get()).data();
  const salt = d.mode === "login" && existing ? existing.salt : secret();
  const hash = d.mode === "phone" ? undefined : await derive(d.password, salt);
  const allowed =
    d.mode === "phone"
      ? !existing || existing.developmentPhone === (channel === "development-phone")
      : d.mode === "login"
        ? existing && hash && timingSafeEqual(hash, Buffer.from(existing.hash, "hex"))
        : d.mode === "register"
          ? !existing
          : existing && d.recovery && digest(d.recovery) === existing.backup;
  // Give no account-existence signal in the response. Invalid attempts have no usable challenge.
  if (!allowed) {
    if (!phone)
      await db().runTransaction(async (tx) => {
        const prev = (await tx.get(slot)).data();
        const now = Date.now();
        const fresh = !prev || prev.until <= now;
        const count = fresh ? 0 : prev.count;
        ensure(Number.isSafeInteger(count) && count >= 0 && count < 8, "Please wait before requesting another code.", 429);
        const until = fresh ? now + attemptWindowMs : prev.until;
        tx.set(slot, { count: count + 1, until, expiresAt: new Date(until) }, { merge: true });
      });
    return reply({ challenge });
  }
  const code = randomInt(1000000).toString().padStart(6, "0");
  // Phone attempt windows are browser-scoped so another browser cannot spend the victim's allowance.
  const attemptSlot = phone
    ? db().collection("accountAttempts").doc(mac("browser/" + name + "/" + browser))
    : slot;
  const issued = await db().runTransaction(async (tx) => {
    const now = Date.now();
    const current = (await tx.get(ref)).data();
    const contact = (await tx.get(slot)).data();
    const sameSlot = attemptSlot.path === slot.path;
    const previousAttempt = sameSlot ? contact : (await tx.get(attemptSlot)).data();
    const budgets =
      channel === "sms"
        ? smsBudgets.map((budget) => {
            const bucket = Math.floor(now / budget.milliseconds);
            return {
              ...budget,
              ref: db()
                .collection("rateLimits")
                .doc(digest("provider/sms/" + budget.name + "/" + bucket)),
              expiresAt: new Date((bucket + 2) * budget.milliseconds),
            };
          })
        : [];
    const budgetStates = await Promise.all(budgets.map(async ({ ref }) => (await tx.get(ref)).data()));
    ensure((current?.version ?? 0) === (existing?.version ?? 0), "The account changed. Request a new code.", 409);
    const fresh = !previousAttempt || previousAttempt.until <= now;
    const count = fresh ? 0 : previousAttempt.count;
    ensure(Number.isSafeInteger(count) && count >= 0 && count < 8, "Please wait before requesting another code.", 429);
    const until = fresh ? now + attemptWindowMs : previousAttempt.until;
    ensure(
      !contact?.sent || contact.sent + cooldownMs <= now,
      "Wait one minute before requesting another code.",
      429,
    );
    budgetStates.forEach((state, index) => {
      const used = state?.count ?? 0;
      ensure(
        Number.isSafeInteger(used) && used >= 0 && used < budgets[index].limit,
        "Verification messages are temporarily busy. Please try again later.",
        429,
      );
    });
    const attempt = { count: count + 1, until, expiresAt: new Date(until) };
    if (sameSlot)
      tx.set(
        slot,
        { ...attempt, sent: now, ...(channel === "sms" ? { pending: challengeRef.id } : {}) },
        { merge: true },
      );
    else {
      tx.set(attemptSlot, attempt);
      tx.set(
        slot,
        {
          sent: now,
          expiresAt: new Date(now + attemptWindowMs),
          ...(channel === "sms" ? { pending: challengeRef.id } : {}),
        },
        { merge: true },
      );
    }
    budgets.forEach((budget, index) =>
      tx.set(
        budget.ref,
        { count: (budgetStates[index]?.count ?? 0) + 1, expiresAt: budget.expiresAt },
        { merge: true },
      ),
    );
    tx.create(challengeRef, {
      name,
      browser,
      proof: mac("otp/" + challenge + "/" + code),
      attempts: 0,
      expiresAt: new Date(now + lifetimeMs),
      mode: d.mode,
      ...(phone ? { delivery: channel } : {}),
      version: existing?.version ?? 0,
      ...(hash ? { salt, hash: hash.toString("hex") } : {}),
    });
    return now;
  });
  try {
    if (channel === "development-phone") {
      if (!developmentPhone(req)) unavailable();
      console.info("[Heltron local OTP] ending " + to.slice(-4) + " · " + code);
    } else if (channel === "sms") {
      await sendSms(to.slice(2), code);
      await db().runTransaction(async (tx) => {
        const pending = (await tx.get(slot)).get("pending");
        if (pending !== challengeRef.id) unavailable();
        tx.update(slot, { pending: null });
        tx.update(challengeRef, { accepted: true });
      });
    } else await deliver(channel, to, code);
  } catch {
    await challengeRef.delete();
    unavailable();
  }
  if (phone) {
    const age = Math.max(0, Date.now() - issued);
    return reply({
      challenge,
      resendMs: Math.max(0, cooldownMs - age),
      expiresMs: Math.max(0, lifetimeMs - age),
    });
  }
  return reply({ challenge });
}

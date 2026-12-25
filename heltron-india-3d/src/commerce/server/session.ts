import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CommerceError, ensure, permitted, type Staff, type Role, type Order } from "../model";
import { app, db, digest, local, privateHeaders, secret } from "./firebase";

type Access = "customer" | "staff";
export type Actor = {
  browser: string;
  uid?: string;
  staff?: Staff;
  authTime?: number;
  guest?: {
    id: string;
    rev: number;
    until: number;
    authority: "read" | "customer";
    issuer: string;
  };
};
export const cookieName = (n: string) => (local() ? "" : "__Host-") + "ht-" + n;
export function setCookie(r: NextResponse, key: string, value: string, seconds: number) {
  r.cookies.set(cookieName(key), value, {
    sameSite: "lax",
    path: "/",
    secure: !local(),
    httpOnly: true,
    maxAge: seconds,
  });
}
export const reply = (v: object = {}, status = 200) =>
  NextResponse.json({ success: true, ...v }, { status, headers: privateHeaders });
const raw = (req: NextRequest, key: string) => req.cookies.get(cookieName(key))?.value;
const validToken = (s?: string) => (s && /^[\w-]{43}$/.test(s) ? s : "");
export const browserId = (r: NextRequest) => {
  const v = validToken(raw(r, "client"));
  return v ? digest(v) : "";
};
export function context(req: NextRequest) {
  const token = validToken(raw(req, "client")) || secret();
  const res = reply({ csrf: digest("csrf/" + token), emulator: local() });
  setCookie(res, "client", token, 60 * 60 * 24 * 14);
  return res;
}
export function checkOrigin(req: NextRequest, legacy = false) {
  const origin = req.headers.get("origin");
  const expected = local() ? "http://" + req.headers.get("host") : process.env.HELTRON_ORIGIN;
  const stage =
    process.env.VERCEL_ENV === "production" && process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL
      : "";
  if (local())
    ensure(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(expected || ""),
      "Local requests only.",
      403,
    );
  if (origin || !legacy)
    ensure(
      origin && (origin === expected || origin === stage),
      "Please refresh this page before trying again.",
      403,
      "origin",
    );
  ensure(
    !req.headers.get("sec-fetch-site") ||
      req.headers.get("sec-fetch-site") === "same-origin" ||
      req.headers.get("sec-fetch-site") === "none",
    "Please use this site to submit the request.",
    403,
  );
  if (!legacy) {
    const tok = validToken(raw(req, "client"));
    ensure(
      tok && req.headers.get("x-heltron-csrf") === digest("csrf/" + tok),
      "Your session changed. Please try again.",
      403,
      "csrf",
    );
  }
}
export async function throttle(req: NextRequest, area: string, limit = 45) {
  const address = local()
    ? "local"
    : (req.headers.get("x-vercel-forwarded-for")?.split(",")[0] ??
      req.headers.get("x-real-ip") ??
      "shared");
  const now = Date.now();
  const key = digest([address, area, Math.floor(now / 60000)].join(":"));
  const doc = db().collection("rateLimits").doc(key);
  await db().runTransaction(async (tx) => {
    const n = (await tx.get(doc)).get("count") ?? 0;
    ensure(
      n < (local() ? limit * 20 : limit),
      "Please wait a minute before trying again.",
      429,
      "slow_down",
    );
    tx.set(doc, { count: n + 1, expiresAt: new Date(now + 120000) });
  });
}
async function staffRecord(id: string) {
  const snap = await db().collection("staff").doc(id).get();
  const s = snap.data() as Staff | undefined;
  ensure(
    s?.active && s.id === id && s.roles?.length,
    "This account has no active staff access.",
    403,
    "access",
  );
  return s;
}
export async function signIn(input: unknown) {
  const { token, scope, consent } = z
    .strictObject({
      token: z.string().min(32).max(10000),
      scope: z.enum(["customer", "staff"]),
      consent: z.literal(true),
    })
    .parse(input);
  const { getAuth } = await import("firebase-admin/auth");
  const auth = getAuth(app());
  const claims = await auth.verifyIdToken(token, true).catch(() => null);
  ensure(
    claims && claims.auth_time > Date.now() / 1000 - 300,
    "Sign in again to confirm your identity.",
    401,
  );
  if (scope === "staff") {
    ensure(
      claims.email_verified && (local() || claims.firebase.sign_in_second_factor),
      "Use a verified staff email and second factor.",
      403,
    );
    await staffRecord(claims.uid);
  } else {
    ensure(
      claims.firebase.sign_in_provider === "phone" && /^\+91[6-9]\d{9}$/.test(claims.phone_number ?? ""),
      "Verify your mobile number to continue.",
      403,
    );
    await db().collection("customers").doc(claims.uid).set(
      {
        id: claims.uid,
        phone: claims.phone_number,
        verifiedAt: Date.now(),
        notice: "mobile-sign-in-v1",
        consent,
      },
      { merge: true },
    );
  }
  const seconds = scope === "staff" ? 8 * 3600 : 5 * 86400;
  const cookie = await auth.createSessionCookie(token, { expiresIn: seconds * 1000 });
  const response = reply({ scope });
  setCookie(response, scope, cookie, seconds);
  return response;
}
export async function signOut(req: NextRequest) {
  const response = reply();
  const customer = validToken(raw(req, "customer"));
  if (customer)
    await db()
      .doc("customerSessions/" + digest(customer))
      .delete();
  for (const key of ["customer", "staff", "guest", "client"]) {
    if (key === "guest" && validToken(raw(req, key)))
      await db()
        .doc("guestSessions/" + digest(raw(req, key)!))
        .delete();
    setCookie(response, key, "", 0);
  }
  return response;
}
export async function actor(req: NextRequest, access?: Access): Promise<Actor> {
  const a: Actor = { browser: browserId(req) };
  const scope = access === "staff" ? "staff" : "customer";
  const token = raw(req, scope);
  if (scope === "staff" && !local() && process.env.HELTRON_STAFF_ENABLED !== "true") notFound();
  if (scope === "customer" && token && validToken(token)) {
    const session = (
      await db()
        .doc("customerSessions/" + digest(token))
        .get()
    ).data();
    if (session && session.expiresAt.toMillis() > Date.now()) {
      const credential = (
        await db()
          .doc("credentials/" + session.name)
          .get()
      ).data();
      if (credential && credential.uid === session.uid && credential.version === session.version) {
        a.uid = session.uid;
        a.authTime = session.at / 1000;
      }
    }
  } else if (token && (local() || process.env.HELTRON_FIREBASE_WIF !== "true")) {
    const { getAuth } = await import("firebase-admin/auth");
    const claims = await getAuth(app())
      .verifySessionCookie(token, true)
      .catch(() => null);
    if (claims) {
      a.uid = claims.uid;
      a.authTime = claims.auth_time;
      if (scope === "staff") a.staff = await staffRecord(claims.uid);
    }
  }
  if (access) ensure(a.uid, "Please sign in again.", 401, "unauthenticated");
  const guest = validToken(raw(req, "guest"));
  if (guest && scope !== "staff") {
    const snap = await db()
      .doc("guestSessions/" + digest(guest))
      .get();
    if (snap.exists && snap.get("until") > Date.now()) {
      const issuer = snap.get("issuer"),
        authority = snap.get("authority");
      a.guest = {
        id: snap.get("id"),
        rev: snap.get("rev"),
        until: snap.get("until"),
        // Sessions issued before capability levels existed retain tracking access only.
        authority: authority === "customer" && typeof issuer === "string" && issuer ? "customer" : "read",
        issuer: typeof issuer === "string" ? issuer : "",
      };
    }
  }
  return a;
}
export function requireRole(a: Actor, ...roles: Role[]) {
  ensure(
    a.staff && permitted(a.staff, ...roles),
    "You do not have permission for this action.",
    403,
    "access",
  );
  return a.staff;
}
export function recent(a: Actor) {
  ensure(
    (a.authTime ?? 0) * 1000 > Date.now() - 15 * 60000,
    "Sign in again before this sensitive action.",
    401,
    "reauth",
  );
}
function owns(a: Actor, o: Order) {
  return Boolean((a.uid && o.customerId === a.uid) || (a.browser && o.browser === a.browser));
}
function guestAccess(a: Actor, o: Order) {
  return Boolean(
    a.guest && a.guest.id === o.id && a.guest.rev === o.grantVersion && a.guest.until > Date.now(),
  );
}
export function canRead(a: Actor, o: Order) {
  return owns(a, o) || guestAccess(a, o);
}
export function guestIssuer(a: Actor, o: Order) {
  if (owns(a, o)) return "";
  return guestAccess(a, o) && a.guest?.authority === "customer" ? a.guest.issuer : "";
}
export function canManage(a: Actor, o: Order) {
  return owns(a, o) || Boolean(guestIssuer(a, o));
}
export function notFound(): never {
  throw new CommerceError(
    "This record is unavailable. Use your private link or contact Heltron.",
    404,
    "missing",
  );
}

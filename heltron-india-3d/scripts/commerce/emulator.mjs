import assert from "node:assert/strict";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";

export const projectId = "demo-heltron-nexus";
export const env = {
  HELTRON_ENV: "emulator",
  FIREBASE_ADMIN_PROJECT_ID: projectId,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
  NEXT_PUBLIC_FIREBASE_API_KEY: "local-emulator-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: projectId + ".firebaseapp.com",
  NEXT_PUBLIC_HELTRON_EMULATOR: "true",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8085",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIREBASE_STORAGE_EMULATOR_HOST: "127.0.0.1:9199",
};
export const base = process.env.HELTRON_URL || "http://127.0.0.1:3217";
export function demoOnly() {
  assert(!process.env.VERCEL, "Run emulator tests locally only.");
  for (const [k, v] of Object.entries(env)) assert.equal(process.env[k], v, "Missing demo setting " + k);
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d{4,5}$/);
  return getApps()[0] || initializeApp({ projectId });
}
export async function target() {
  demoOnly();
  const r = await fetch(base + "/api/health", { redirect: "error" });
  assert.equal(r.status, 200, "No emulator health confirmation. Refusing writes.");
  const result = await r.json();
  assert.equal(result.target, projectId);
  assert.equal(result.emulator, true);
}
export async function seed() {
  const app = demoOnly(),
    auth = getAuth(app),
    db = getFirestore(app);
  const catalog = JSON.parse(readFileSync("src/config/catalog.json", "utf8"));
  for (const name of [
    "owner",
    "sales",
    "service",
    "inventory",
    "finance",
    "dispatch",
    "partners",
    "enquiries",
    "recruitment",
    "editor",
    "publisher",
    "reports",
  ]) {
    const roles = [name];
    const uid = "demo-" + name;
    const user = await auth.getUser(uid).catch((err) => {
      if (err.code !== "auth/user-not-found") throw err;
      return null;
    });
    if (!user)
      await auth.createUser({
        uid,
        email: name + "@heltron.example",
        emailVerified: true,
        password: "local-demo-only-3217",
        displayName: "Demo " + name,
      });
    const staff = db.doc("staff/" + uid);
    if (!(await staff.get()).exists)
      await staff.create({ id: uid, name: "Demo " + name, roles, active: true, version: 1 });
  }
  for (const p of catalog.products) {
    const id = "main__" + p.id;
    const record = db.doc("inventory/" + id);
    if (!(await record.get()).exists)
      await record.create({
        id,
        sku: p.sku,
        location: "main",
        onHand: 50,
        reserved: 0,
        quarantine: 0,
        version: 1,
      });
  }
  console.log(
    "Isolated Heltron emulator prepared with twelve staff identities and nine inventory balances.",
  );
}

export class Client {
  cookies = new Map();
  async request(
    url,
    {
      body,
      method = body ? "POST" : "GET",
      key = crypto.randomUUID(),
      expected,
      skip = false,
      headers = {},
    } = {},
  ) {
    const response = await fetch(base + "/api" + url, {
      method,
      redirect: "error",
      headers: {
        cookie: [...this.cookies.entries()].map(([k, v]) => k + "=" + v).join("; "),
        origin: base,
        "content-type": "application/json",
        "idempotency-key": key,
        ...(this.csrf ? { "x-heltron-csrf": this.csrf } : {}),
        ...headers,
      },
      body: Buffer.isBuffer(body) ? body : body ? JSON.stringify(body) : undefined,
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [k, ...v] = cookie.split(";")[0].split("=");
      this.cookies.set(k, v.join("="));
    }
    const json = await response.json().catch(() => ({}));
    if (!skip) {
      assert(
        expected ? response.status === expected : response.ok,
        method + " " + url + " HTTP " + response.status + " " + (json.error ?? "unexpected status"),
      );
      assert.equal(json.success, response.ok, url);
    }
    return { ...json, http: response.status };
  }
  async init() {
    this.csrf = (await this.request("/context")).csrf;
    return this;
  }
  async customer(mobile) {
    demoOnly();
    const auth = "http://" + env.FIREBASE_AUTH_EMULATOR_HOST;
    const endpoint = (op) =>
      auth +
      "/identitytoolkit.googleapis.com/v1/accounts:" +
      op +
      "?key=" +
      env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const post = async (op, data) => {
      const response = await fetch(endpoint(op), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      assert.equal(response.status, 200, "Emulator could not verify the local identity");
      return response.json();
    };
    const { sessionInfo } = await post("sendVerificationCode", { phoneNumber: "+91" + mobile });
    const { verificationCodes } = await (
      await fetch(auth + "/emulator/v1/projects/" + projectId + "/verificationCodes")
    ).json();
    const entry =
      verificationCodes.find((v) => v.sessionInfo === sessionInfo) ||
      verificationCodes.find((v) => v.phoneNumber === "+91" + mobile);
    assert(entry, "Emulator test number missing");
    const { idToken } = await post("signInWithPhoneNumber", { sessionInfo, code: entry.code });
    await this.request("/session", { body: { scope: "customer", token: idToken, consent: true } });
    this.uid = (await this.request("/session")).id;
    return this;
  }
  async staff(name = "owner") {
    demoOnly();
    const url =
      "http://" +
      env.FIREBASE_AUTH_EMULATOR_HOST +
      "/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" +
      env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const login = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: name + "@heltron.example",
        password: "local-demo-only-3217",
        returnSecureToken: true,
      }),
    });
    assert.equal(login.status, 200);
    const token = (await login.json()).idToken;
    await this.request("/session", { body: { scope: "staff", token, consent: true } });
    return this;
  }
}

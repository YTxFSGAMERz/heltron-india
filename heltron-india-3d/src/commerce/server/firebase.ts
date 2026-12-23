import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getVercelOidcTokenSync } from "@vercel/oidc";
import { IdentityPoolClient } from "google-auth-library";
import { CommerceError } from "../model";
import { createHash, randomBytes } from "node:crypto";

export const digest = (s: string) => createHash("sha256").update(s).digest("hex");
export const secret = () => randomBytes(32).toString("base64url");
export const publicRef = (prefix = "H") => prefix + "-" + randomBytes(5).toString("hex").toUpperCase();
export const local = () => process.env.HELTRON_ENV === "emulator";
export const configured = () => !!process.env.HELTRON_ENV;
export function unavailable(): never {
  throw new CommerceError(
    "This service is temporarily unavailable. Your selections are safe. Please retry or call Heltron.",
    503,
    "unavailable",
  );
}
export function app(): App {
  const env = process.env,
    p = env.FIREBASE_ADMIN_PROJECT_ID;
  if (!p || p !== env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) unavailable();
  const emulators = [
    env.FIRESTORE_EMULATOR_HOST,
    env.FIREBASE_AUTH_EMULATOR_HOST,
    env.FIREBASE_STORAGE_EMULATOR_HOST,
  ];
  const name = "heltron-commerce-" + p;
  const existing = getApps().find((a) => a.name === name);
  if (local()) {
    if (
      env.VERCEL ||
      !p.startsWith("demo-") ||
      !emulators.every((h) => /^127\.0\.0\.1:\d{2,5}$/.test(h ?? ""))
    )
      unavailable();
    return existing || initializeApp({ projectId: p, storageBucket: p + ".appspot.com" }, name);
  }
  const prod = env.HELTRON_ENV === "production";
  if (
    (!prod && env.HELTRON_ENV !== "staging") ||
    emulators.some(Boolean) ||
    p.startsWith("demo-") ||
    env.HELTRON_APPROVED_PROJECT !== p ||
    !env.HELTRON_ORIGIN?.startsWith("https://") ||
    !env.FIREBASE_BUCKET?.startsWith(p + ".")
  )
    unavailable();
  if (env.VERCEL_ENV && (env.VERCEL_ENV === "production") !== prod) unavailable();
  if (!prod && (!env.HELTRON_PRODUCTION_PROJECT || p === env.HELTRON_PRODUCTION_PROJECT)) unavailable();
  if (
    !env.FIREBASE_ADMIN_PRIVATE_KEY ||
    !env.FIREBASE_ADMIN_CLIENT_EMAIL?.endsWith("@" + p + ".iam.gserviceaccount.com")
  )
    unavailable();
  return (
    existing ||
    initializeApp(
      {
        projectId: p,
        storageBucket: env.FIREBASE_BUCKET,
        credential: cert({
          projectId: p,
          clientEmail: env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, "\n"),
        }),
      },
      name,
    )
  );
}
let federated: Firestore | undefined;

function websiteStore() {
  const env = process.env;
  const projectId = "heltron-india-prod";
  if (
    env.VERCEL_ENV !== "production" ||
    env.HELTRON_ENV !== "production" ||
    env.HELTRON_APPROVED_PROJECT !== projectId ||
    env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== projectId ||
    env.FIREBASE_ADMIN_PROJECT_ID !== projectId ||
    (process.env.NEXT_PUBLIC_HELTRON_READ_ONLY !== "true" &&
      (env.HELTRON_ORIGIN !== "https://heltron-india.vercel.app" || !env.HELTRON_MFA_KEY)) ||
    env.FIRESTORE_EMULATOR_HOST
  )
    unavailable();

  // The Google client refreshes its in-memory credential from the current Vercel request.
  return (federated ??= new Firestore({
    projectId,
    authClient: new IdentityPoolClient({
      audience:
        "//iam.googleapis.com/projects/933966500281/locations/global/workloadIdentityPools/heltron-vercel/providers/website",
      subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
      token_url: "https://sts.googleapis.com/v1/token",
      service_account_impersonation_url:
        "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/heltron-web@heltron-india-prod.iam.gserviceaccount.com:generateAccessToken",
      scopes: ["https://www.googleapis.com/auth/datastore"],
      subject_token_supplier: { getSubjectToken: async () => getVercelOidcTokenSync() },
    }),
  }));
}

export function db() {
  const store = process.env.HELTRON_FIREBASE_WIF === "true" ? websiteStore() : getFirestore(app());
  // Legacy root collections accept direct submissions. Keep them outside the trusted store.
  const prefix = local() ? "" : "heltronCommerce/v1/";
  return {
    collection: (name: string) => store.collection(prefix + name),
    doc: (name: string) => store.doc(prefix + name),
    runTransaction: store.runTransaction.bind(store) as Firestore["runTransaction"],
  };
}
export const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

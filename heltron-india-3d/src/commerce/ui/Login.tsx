"use client";
import { useState, useRef, useEffect } from "react";
import type { ConfirmationResult, MultiFactorResolver, RecaptchaVerifier, User } from "firebase/auth";
import { CustomerAccess } from "./CustomerAccess";
import { LockKeyhole, ArrowRight } from "lucide-react";
import Link from "next/link";
import { session, send, useAction, fields, ApiError } from "./http";
import { Label, Mark, Field, Submit, Notice } from "./Parts";

async function connect() {
  const { emulator } = await session();
  const { initializeApp, getApps } = await import("firebase/app");
  const lib = await import("firebase/auth");
  const id = emulator ? "demo-heltron-nexus" : process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = emulator ? "local-emulator-key" : process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || !id || (!emulator && id.startsWith("demo-")))
    throw new ApiError(
      "Sign-in is unavailable. Please try later or contact Heltron.",
      503,
      "unavailable",
    );
  let client = getApps().find((app) => app.name === "heltron-login");
  if (!client) {
    client = initializeApp(
      {
        projectId: id,
        apiKey,
        authDomain: emulator ? id + ".firebaseapp.com" : process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      },
      "heltron-login",
    );
    const auth = lib.initializeAuth(client, { persistence: lib.inMemoryPersistence });
    if (emulator) {
      if (!["localhost", "127.0.0.1"].includes(location.hostname))
        throw new Error("Local test identities only.");
      lib.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      auth.settings.appVerificationDisabledForTesting = true;
    }
  }
  return { auth: lib.getAuth(client), lib };
}
export function Login({ staff = false, onDone }: { staff?: boolean; onDone: () => void }) {
  const action = useAction(),
    [phase, setPhase] = useState<"details" | "otp" | "totp">("details"),
    [number, setNumber] = useState(""),
    [demo, setDemo] = useState(false);
  const verification = useRef<RecaptchaVerifier | null>(null),
    sms = useRef<ConfirmationResult | null>(null),
    resolver = useRef<MultiFactorResolver | null>(null);
  useEffect(() => {
    session()
      .then((r) => setDemo(r.emulator))
      .catch(() => {});
    return () => {
      verification.current?.clear();
      verification.current = null;
    };
  }, []);
  async function login(d: Record<string, string>, key: string) {
    const { auth, lib } = await connect();
    let user: User;
    try {
      if (phase === "otp") {
        user = (await sms.current!.confirm(d.code)).user;
      } else if (phase === "totp") {
        const r = resolver.current!,
          hint = r.hints.find((h) => h.factorId === "totp");
        if (!hint) throw new Error("No authenticator found");
        user = (await r.resolveSignIn(lib.TotpMultiFactorGenerator.assertionForSignIn(hint.uid, d.code)))
          .user;
      } else if (staff) {
        try {
          user = (await lib.signInWithEmailAndPassword(auth, d.email, d.password)).user;
        } catch (err) {
          const e = err as import("firebase/auth").MultiFactorError;
          if (e.code === "auth/multi-factor-auth-required") {
            resolver.current = lib.getMultiFactorResolver(auth, e);
            setPhase("totp");
            return;
          }
          throw e;
        }
      } else {
        if (!verification.current)
          verification.current = new lib.RecaptchaVerifier(auth, "ht-human-check", {
            size: "invisible",
          });
        sms.current = await lib.signInWithPhoneNumber(auth, "+91" + d.phone, verification.current);
        setNumber(d.phone);
        setPhase("otp");
        return;
      }
    } catch {
      if (phase === "details") {
        verification.current?.clear();
        verification.current = null;
      }
      throw new Error(
        phase === "details"
          ? "Could not sign in. Check your details and retry."
          : "Check your code or start again.",
      );
    }
    try {
      await send(
        "/session",
        { token: await user.getIdToken(), scope: staff ? "staff" : "customer", consent: true },
        key,
      );
    } finally {
      await lib.signOut(auth);
    }
    onDone();
  }
  if (process.env.NEXT_PUBLIC_HELTRON_READ_ONLY === "true")
    return (
      <section className="ht-wrap ht-section ht-stack">
        <Mark />
        <Label>Heltron preview</Label>
        <h1 className="ht-display">{staff ? "Staff access" : "Customer account"}</h1>
        <p>Sign-in is disabled in this preview. You can still browse the catalogue.</p>
        <Link href="/products" className="ht-link">
          Browse products <ArrowRight />
        </Link>
      </section>
    );
  if (
    !staff &&
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_HELTRON_DEV_PHONE === "true"
  )
    return <CustomerAccess onDone={onDone} />;
  if (process.env.NEXT_PUBLIC_HELTRON_ACCOUNTS === "true") {
    if (staff)
      return (
        <section className="ht-wrap ht-section ht-stack">
          <Mark />
          <h1 className="ht-display">Staff access is closed</h1>
          <Link href="/account" className="ht-link">
            Customer sign-in <ArrowRight />
          </Link>
        </section>
      );
    return <CustomerAccess onDone={onDone} />;
  }
  return (
    <section className={"ht-auth" + (staff ? " ht-staff-login" : "")}>
      <div className="ht-auth-lead">
        {staff && <Mark />}
        <div>
          <Label>{staff ? "Heltron operations" : "Your Heltron account"}</Label>
          <h1 className="ht-display">{staff ? "Staff access" : "Your orders & service"}</h1>
          <p>
            {staff
              ? "Manage orders, inventory and customer requests with your assigned staff account."
              : "See confirmed orders, registered units and service requests together. You can still order as a guest."}
          </p>
        </div>
        {!staff && (
          <Link href="/track" className="ht-link">
            Track a single order <ArrowRight />
          </Link>
        )}
      </div>
      <div className="ht-auth-form">
        <form
          className="ht-stack"
          key={phase}
          onSubmit={(e) => {
            e.preventDefault();
            const d = fields(e.currentTarget);
            action.run((key) => login(d, key), phase);
          }}
        >
          <LockKeyhole size={25} />
          <h2>
            {phase === "details"
              ? staff
                ? "Sign in"
                : "Mobile sign-in"
              : phase === "totp"
                ? "Authenticator code"
                : "Verify your number"}
          </h2>
          {phase === "details" ? (
            staff ? (
              <>
                <Field label="Work email">
                  <input type="email" name="email" autoComplete="username" required />
                </Field>
                <Field label="Password">
                  <input name="password" type="password" autoComplete="current-password" required />
                </Field>
              </>
            ) : (
              <>
                <Field label="Indian mobile number (+91)">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    autoComplete="tel-national"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    required
                  />
                </Field>
                <label className="ht-check">
                  <input required type="checkbox" name="consent" />
                  <span>
                    Send me a sign-in code. Google processes my number for authentication and abuse
                    prevention.{" "}
                    <Link href="/privacy-policy" className="ht-inline-link">
                      Privacy policy
                    </Link>
                  </span>
                </label>
              </>
            )
          ) : (
            <>
              <Field
                label={
                  phase === "totp"
                    ? "Six-digit authenticator code"
                    : "Code for ••••••" + number.slice(-4)
                }
              >
                <input
                  name="code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                />
              </Field>
              <button
                className="ht-link"
                type="button"
                onClick={() => {
                  verification.current?.clear();
                  verification.current = null;
                  setPhase("details");
                  action.setError("");
                }}
              >
                Start again
              </button>
            </>
          )}
          <Notice error>{action.error}</Notice>
          <Submit pending={action.pending}>
            {phase === "details" ? (!staff ? "Send code" : "Sign in") : "Verify code"}
          </Submit>
          {demo && (
            <p className="ht-muted">
              Local test environment.{" "}
              {staff
                ? "Use a demo staff identity."
                : "No SMS will be sent. Use the code from the local authentication emulator."}
            </p>
          )}
        </form>
        <div id="ht-human-check" />
      </div>
    </section>
  );
}
export async function logout() {
  await send("/session", {}, crypto.randomUUID(), "DELETE");
  try {
    localStorage.removeItem("heltron-last-order");
    sessionStorage.removeItem("heltron-draft-request");
  } catch {}
  location.replace(location.pathname.startsWith("/admin") ? "/admin" : "/account");
}

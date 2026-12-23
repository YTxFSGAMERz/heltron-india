"use client";
import { useState } from "react";
import Link from "next/link";
import { LockKeyhole, ArrowRight } from "lucide-react";
import { Field, Label, Notice, Submit, Busy } from "./Parts";
import { send, useAction, useData } from "./http";
type Mode = "login" | "register" | "recover";
export function CustomerAccess({ onDone }: { onDone: () => void }) {
  const channels = useData<{ phone?: boolean; sms?: boolean; whatsapp: boolean; email: boolean }>(
    "/credentials",
  );
  const [mode, setMode] = useState<Mode>("login");
  const [channel, setChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [challenge, setChallenge] = useState("");
  const [backup, setBackup] = useState("");
  const action = useAction();
  const login = mode === "login",
    recover = mode === "recover";
  const [alternate, setAlternate] = useState(false);
  const sms = channels.data?.sms && !alternate;
  const phone = channels.data?.phone || sms;
  const whatsapp = channels.data?.whatsapp && (!channels.data.email || channel === "whatsapp");
  function change(next: Mode) {
    setChallenge("");
    setMode(next);
    action.setError("");
  }
  async function submit(form: HTMLFormElement) {
    const d = new FormData(form);
    if (challenge) {
      const result = await send<{ recovery: string }>("/credentials", {
        mode: "verify",
        challenge,
        code: d.get("code"),
      });
      if (result.recovery) setBackup(result.recovery);
      else onDone();
    } else {
      const result = await send<{ challenge: string }>(
        "/credentials",
        phone
          ? { mode: "phone", contact: d.get("contact") }
          : {
              mode,
              channel: whatsapp ? "whatsapp" : "email",
              contact: d.get("contact"),
              password: d.get("password"),
              consent: true,
              ...(recover ? { recovery: d.get("recovery") } : {}),
            },
      );
      setChallenge(result.challenge);
    }
  }
  return (
    <section className="ht-auth">
      <div className="ht-auth-lead">
        <div>
          <Label>Your Heltron account</Label>
          <h1 className="ht-display">Orders &amp; service</h1>
          <p>
            Find your orders, warranties and service history in one place. You can also order as a guest.
          </p>
        </div>
        <Link href="/track" className="ht-link">
          Track a single order <ArrowRight />
        </Link>
      </div>
      <div className="ht-auth-form">
        {channels.busy ? (
          <Busy />
        ) : !phone && !channels.data?.whatsapp && !channels.data?.email ? (
          <div className="ht-stack">
            <LockKeyhole />
            <h2>Account access is temporarily unavailable</h2>
            <p>
              Verification codes are unavailable. You can still shop as a guest or call Heltron for help
              with an order.
            </p>
            <Link className="ht-btn" href="/products">
              Shop as a guest <ArrowRight />
            </Link>
            <a className="ht-link" href="tel:+917975319194">
              Call Heltron
            </a>
          </div>
        ) : backup ? (
          <div className="ht-stack">
            <h2>Save your recovery key</h2>
            <p>
              Keep this key in a password manager. You’ll need it and a verification code to reset your
              password. This key is shown only once.
            </p>
            <code style={{ overflowWrap: "anywhere" }}>{backup}</code>
            <button type="button" className="ht-btn" onClick={onDone}>
              I saved my key <ArrowRight />
            </button>
          </div>
        ) : (
          <form
            className="ht-stack"
            key={mode + Boolean(challenge) + channel}
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              action.run(() => submit(form));
            }}
          >
            <LockKeyhole size={24} />
            <h2>
              {challenge
                ? "Verify your code"
                : sms
                  ? "Sign in or create an account"
                  : login
                    ? "Sign in"
                    : recover
                      ? "Reset password"
                      : "Create account"}
            </h2>
            {challenge ? (
              <>
                <p>
                  {sms
                    ? "Enter the code sent by SMS."
                    : phone
                      ? "Find the six-digit code in the local server terminal. No message was sent."
                      : "If your details match, you’ll receive a code by " +
                        (whatsapp ? "WhatsApp" : "email") +
                        "."}{" "}
                  It expires in five minutes.
                </p>
                <Field label="Six-digit code">
                  <input
                    name="code"
                    required
                    pattern="[0-9]{6}"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                  />
                </Field>
              </>
            ) : phone ? (
              <>
                <Field
                  label="Mobile number (+91)"
                  hint={
                    sms
                      ? "We’ll send a single-use code to this number."
                      : "Local development only. Use a test number."
                  }
                >
                  <input
                    name="contact"
                    type="tel"
                    autoComplete="tel-national"
                    required
                    pattern="[6-9][0-9]{9}"
                    placeholder="10-digit mobile number"
                  />
                </Field>
                {sms && (
                  <p>
                    By requesting a code, you agree to the{" "}
                    <Link href="/terms-and-conditions" className="ht-inline-link">
                      terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy-policy" className="ht-inline-link">
                      privacy policy
                    </Link>
                    .
                  </p>
                )}
              </>
            ) : (
              <>
                {channels.data?.whatsapp && channels.data.email && (
                  <Field label="Account type">
                    <select
                      value={channel}
                      disabled={action.pending}
                      onChange={(e) => setChannel(e.target.value === "email" ? "email" : "whatsapp")}
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="email">Email</option>
                    </select>
                  </Field>
                )}
                {whatsapp ? (
                  <Field label="WhatsApp number (+91)">
                    <input
                      name="contact"
                      type="tel"
                      autoComplete="tel-national"
                      required
                      pattern="[6-9][0-9]{9}"
                      placeholder="10-digit mobile number"
                    />
                  </Field>
                ) : (
                  <Field label="Email">
                    <input
                      name="contact"
                      type="email"
                      autoComplete="username"
                      required
                      maxLength={254}
                    />
                  </Field>
                )}
                {recover && (
                  <Field label="Saved recovery key">
                    <input type="password" name="recovery" required autoComplete="off" />
                  </Field>
                )}
                <Field
                  label={login ? "Password" : "New password"}
                  hint={login ? undefined : "Use a unique password of 12–128 characters."}
                >
                  <input
                    required
                    name="password"
                    type="password"
                    minLength={12}
                    maxLength={128}
                    autoComplete={login ? "current-password" : "new-password"}
                  />
                </Field>
                <label className="ht-check">
                  <input required type="checkbox" />
                  <span>
                    Send my verification code by {whatsapp ? "WhatsApp" : "email"}. I agree to the{" "}
                    <Link href="/terms-and-conditions" className="ht-inline-link">
                      terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy-policy" className="ht-inline-link">
                      privacy policy
                    </Link>
                    .
                  </span>
                </label>
              </>
            )}
            <Notice error>{action.error}</Notice>
            <Submit pending={action.pending}>
              {challenge
                ? "Verify code"
                : channels.data?.phone
                  ? "Generate code"
                  : "Send verification code"}
            </Submit>
            {!challenge && channels.data?.sms && (channels.data.whatsapp || channels.data.email) && (
              <button
                type="button"
                className="ht-link"
                disabled={action.pending}
                onClick={() => {
                  setAlternate(!alternate);
                  change("login");
                }}
              >
                {alternate ? "Use SMS instead" : "Use an existing password account"}
              </button>
            )}
            {challenge ? (
              <button
                className="ht-link"
                disabled={action.pending}
                type="button"
                onClick={() => change(mode)}
              >
                Start again
              </button>
            ) : phone ? null : login ? (
              <>
                <button
                  className="ht-link"
                  disabled={action.pending}
                  type="button"
                  onClick={() => change("register")}
                >
                  Create account <ArrowRight />
                </button>
                <button
                  className="ht-link"
                  disabled={action.pending}
                  type="button"
                  onClick={() => change("recover")}
                >
                  Recover account
                </button>
              </>
            ) : (
              <button
                className="ht-link"
                disabled={action.pending}
                type="button"
                onClick={() => change("login")}
              >
                Back to sign in
              </button>
            )}
          </form>
        )}
      </div>
    </section>
  );
}

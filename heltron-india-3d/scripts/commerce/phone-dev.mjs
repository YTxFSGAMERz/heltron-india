import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { env } from "./emulator.mjs";
if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.NODE_ENV === "production")
  throw Error("Phone testing requires a local development terminal.");
Object.assign(process.env, env, {
  HELTRON_DEV_PHONE: process.argv.includes("--sms") ? "sms" : "true",
  NEXT_PUBLIC_HELTRON_DEV_PHONE: "true",
  HELTRON_FIREBASE_WIF: "false",
  HELTRON_MFA_KEY: randomBytes(32).toString("hex"),
  NEXT_TELEMETRY_DISABLED: "1",
});
const running = await fetch("http://127.0.0.1:8085/", { signal: AbortSignal.timeout(1000) })
  .then((r) => r.ok)
  .catch(() => false);
if (!running) await import("./demo.mjs");
else {
  const port = process.env.HELTRON_DEV_PHONE === "sms" ? "3222" : "3220";
  const child = spawn("npm", ["run", "dev", "--", "--hostname", "127.0.0.1", "--port", port], {
    stdio: "inherit",
  });
  child.on("exit", (code) => {
    process.exitCode = code ?? 0;
  });
}

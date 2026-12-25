// Run against an explicitly bound local demo. Refuse production or a missing health signal.
import { spawnSync } from "node:child_process";
import { env, target } from "./emulator.mjs";
const origin = process.env.HELTRON_URL || "http://127.0.0.1:3217";
Object.assign(process.env, env, { HELTRON_URL: origin, NEXT_TELEMETRY_DISABLED: "1" });
await target();
function run(...args) {
  const child = spawnSync(process.execPath, args, { stdio: "inherit", env: process.env });
  if (child.error) throw child.error;
  if (child.status !== 0) throw new Error(args.join(" ") + " failed");
}
run("scripts/check-firestore.mjs");
run("--import", "tsx", "scripts/commerce/fast2sms.mjs");
run("--import", "tsx", "scripts/commerce/customer-mfa.mjs");
run("scripts/qa/routes.mjs");
run("src/scripts/test-seo-architecture.mjs");
run("src/scripts/test-api.mjs");
for (const test of [
  "workflows",
  "requests",
  "publications",
  "rehearsal",
  "discovery",
  "browser",
  "journey",
  "outage",
  "layout",
]) {
  run("scripts/commerce/" + test + ".mjs", "--axe");
}
console.log("Heltron commerce checks passed.");

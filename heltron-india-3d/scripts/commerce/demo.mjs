import { spawn } from "node:child_process";
import { env, seed, projectId } from "./emulator.mjs";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
if (process.env.VERCEL) throw Error("Demo is for a local checkout only.");
const cli = resolve(".tools/firebase/node_modules/.bin/firebase");
const mode = process.argv[2];
if (mode === "seed") {
  await seed();
} else {
  const proc = spawn(
    existsSync(cli) ? cli : "firebase",
    [
      "emulators:exec",
      "--project",
      projectId,
      "--only",
      "auth,firestore,storage",
      "--config",
      "firebase.test.json",
      "node scripts/commerce/demo.mjs seed && npm run dev -- --hostname 127.0.0.1 --port " +
        (process.env.HELTRON_DEV_PHONE === "sms" ? "3222" : process.env.NEXT_PUBLIC_HELTRON_DEV_PHONE === "true" ? "3220" : "3217"),
    ],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        ...env,
        PATH: resolve(".tools/java/bin") + ":" + process.env.PATH,
        FIREBASE_EMULATORS_PATH: resolve(".tools/emulators"),
        XDG_CONFIG_HOME: resolve(".work/commerce-config"),
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  );
  proc.on("exit", (code) => {
    process.exitCode = code || 0;
  });
}

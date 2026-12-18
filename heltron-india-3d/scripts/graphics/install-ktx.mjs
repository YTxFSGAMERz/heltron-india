// Opt-in portable KTX-Software. No sudo, PATH changes or system installation.
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
if (process.platform !== "linux" || process.arch !== "x64")
  throw Error("This portable installation targets Linux x86_64.");
const file = "KTX-Software-4.4.2-Linux-x86_64.deb";
const url = "https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/" + file;
const result = await fetch(url, { signal: AbortSignal.timeout(180000) });
if (!result.ok) throw Error("KTX download " + result.status);
const deb = Buffer.from(await result.arrayBuffer());
if (
  createHash("sha256").update(deb).digest("hex") !==
  "ca635ed489d8bf54fac8d7687056c651193de0740830a7738cc034adc63e3027"
)
  throw Error("KTX SHA-256 mismatch");
await mkdir(".tools/ktx", { recursive: true });
await writeFile(".tools/" + file, deb);
execFileSync("dpkg-deb", ["-x", ".tools/" + file, ".tools/ktx"]);
const usr = resolve(".tools/ktx/usr");
execFileSync(usr + "/bin/ktx", ["--version"], {
  env: {
    ...process.env,
    LD_LIBRARY_PATH: usr + "/lib:" + usr + "/lib/x86_64-linux-gnu:" + (process.env.LD_LIBRARY_PATH || ""),
  },
  stdio: "inherit",
});
console.log(
  "Portable KTX ready. Run npm run assets:build -- --ktx --pack-only --preview to encode the raw scenes.",
);

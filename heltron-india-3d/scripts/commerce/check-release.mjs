// Read-only. Restrict CLI-backed verification to this project's deployment hosts.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
const live = "https://heltron-india.vercel.app";
const origin = process.argv[2] || live;
if (
  origin !== live &&
  !/^https:\/\/heltron-india-[a-z0-9]+-farhans-projects-79441af0\.vercel\.app$/.test(origin)
)
  throw Error("Expected Heltron’s production origin or an exact Heltron deployment URL.");
const checks = [
  [
    "/api/products",
    200,
    (json, headers) =>
      headers.get("x-heltron-catalogue") === "firestore" && json.success && json.products?.length > 0,
    "Firestore catalogue",
  ],
  ["/api/session", 401, (json) => json.code === "unauthenticated", "Signed-out session"],
  ["/api/admin/me", 404, (json) => json.success === false, "Staff access closed"],
  [
    "/api/credentials",
    200,
    (json) =>
      json.success &&
      json.sms === true &&
      !json.phone &&
      typeof json.attestation?.siteKey === "string" &&
      json.attestation.siteKey.length >= 20,
    "Fast2SMS and abuse-check configuration",
  ],
  ["/account", 200, (_, h) => h.get("content-type")?.includes("text/html"), "Account page"],
];
async function probe([path, status, check, label]) {
  try {
    const args =
      origin === live
        ? ["curl", [origin + path]]
        : ["vercel", ["curl", path, "--deployment", origin, "--"]];
    const { stdout } = await run(args[0], [...args[1], "-sS", "--max-time", "20", "-i"], {
      timeout: 45000,
      maxBuffer: 2 * 1024 * 1024,
    });
    const raw = stdout.replaceAll("\r\n", "\n");
    const head = raw.slice(0, raw.indexOf("\n\n"));
    const actual = Number(head.match(/^HTTP\/\S+ (\d+)/m)?.[1]);
    const headers = new Headers();
    for (const line of head.split("\n")) {
      const colon = line.indexOf(":");
      if (colon > 0 && /^(content-type|x-heltron-catalogue):/i.test(line))
        headers.set(line.slice(0, colon), line.slice(colon + 1).trim());
    }
    const data =
      path.startsWith("/api/") && headers.get("content-type")?.includes("application/json")
        ? JSON.parse(raw.slice(head.length + 2))
        : {};
    const ok = actual === status && check(data, headers);
    console.log(ok ? "PASS" : "FAIL", label, "HTTP", actual, headers.get("x-heltron-catalogue") || "");
    return ok;
  } catch {
    console.error("FAIL", label, "Could not verify the response.");
    return false;
  }
}
console.log("Checking", origin);
const results = await Promise.all(checks.map(probe));
if (!results.every(Boolean)) process.exitCode = 1;
else console.log("Read-only checks passed. Verify handset delivery and order processing separately.");

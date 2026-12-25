// Build a fresh, private Vercel upload tree. Never upload the parent site or workstation secrets.
import { execFileSync } from "node:child_process";
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../../", import.meta.url));
const link = JSON.parse(readFileSync(join(root, ".vercel/project.json"), "utf8"));
assert.equal(link.projectId, "prj_eIxHHN8qiyK8KwbfEzoTuPYb7Sau");
assert.equal(link.orgId, "team_ofqbvxm1QpBFAzgoueKzwtkj");
const mode = process.argv[2] || "--check";
assert.ok(["--check", "--deploy"].includes(mode));
const files = execFileSync("git", ["ls-files", "-z", "--", "src", "public"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\0")
  .filter((f) => f && !f.startsWith("src/scripts/"));
const extra = execFileSync(
  "git",
  ["ls-files", "--others", "--exclude-standard", "--", "src", "public"],
  { cwd: root, encoding: "utf8" },
);
assert.equal(extra, "", "Review and track new application files before staging");
files.push(
  "package.json",
  "package-lock.json",
  "vercel.json",
  "next.config.ts",
  "tsconfig.json",
  "postcss.config.js",
  "tailwind.config.ts",
  ".nvmrc",
);
assert.ok(files.includes("src/app/page.tsx") && files.includes("src/commerce/server/fast2sms.ts"));
for (const file of files) {
  assert.ok(!/(^|\/)\.env|\.(pem|key|p12|log)$/i.test(file));
  assert.ok(lstatSync(join(root, file)).isFile(), file);
}
console.log("Checked", files.length, "application files for heltron-india.");
if (mode === "--deploy") {
  const config = JSON.parse(readFileSync(new URL("./production-runtime.json", import.meta.url), "utf8"));
  for (const name of Object.keys(config)) {
    assert.ok(
      !/KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL/.test(name),
      "Never pass private values as deploy flags",
    );
  }
  const args = ["deploy", "--prod", "--skip-domain", "--yes"];
  for (const [name, value] of Object.entries(config)) {
    args.push("--env", name + "=" + value);
    if (name.startsWith("NEXT_PUBLIC_")) args.push("--build-env", name + "=" + value);
  }
  mkdirSync(join(root, ".work"), { recursive: true });
  const stage = mkdtempSync(join(root, ".work/commerce-stage-"));
  mkdirSync(join(stage, ".vercel"));
  writeFileSync(
    join(stage, ".vercel/project.json"),
    JSON.stringify({ orgId: link.orgId, projectId: link.projectId, projectName: "heltron-india" }),
  );
  for (const file of files) {
    const dest = join(stage, "heltron-india-3d", file);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(root, file), dest);
  }
  execFileSync("vercel", args, { cwd: stage, stdio: "inherit" });
}

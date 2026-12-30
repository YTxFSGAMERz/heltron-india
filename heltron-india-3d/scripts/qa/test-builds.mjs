import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import assert from "node:assert/strict";

// Check the entire unhydrated page so a stale server can't supply the measurements.
export async function sitesForComparison(base) {
  const arg = (key) => process.argv.find((v) => v.startsWith("--" + key + "="))?.split("=")[1];
  const reference = arg("compare");
  const sites = reference ? [[reference, arg("previous") || ".work/pre-graphics/site"]] : [];
  sites.push([base, "."]);
  const builds = [];
  for (const [address, root] of sites) {
    const url = new URL(address).origin;
    assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname));
    const next = resolve(root, ".next");
    const build = (await readFile(resolve(next, "BUILD_ID"), "utf8")).trim();
    const route = root === "." ? "/experience" : "/";
    const response = await fetch(url + route, { redirect: "error" });
    assert.equal(response.status, 200);
    const hash = (data) => createHash("sha256").update(data).digest("hex");
    const documentHash = hash(await response.bytes());
    assert.equal(
      documentHash,
      hash(await readFile(resolve(next, root === "." ? "server/app/experience.html" : "server/app/index.html"))),
      "Unexpected build on " + url,
    );
    builds.push({ url: url + route, build, documentHash });
  }
  assert.equal(new Set(builds.map((b) => b.build)).size, builds.length);
  return builds;
}

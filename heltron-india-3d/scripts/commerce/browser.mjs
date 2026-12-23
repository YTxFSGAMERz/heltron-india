import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { target, seed, base, projectId } from "./emulator.mjs";
import { engine, startBrowser } from "./engines.mjs";
import AxeBuilder from "@axe-core/playwright";

await target();
await seed();
const dir = "artifacts/commerce/access/" + engine;
const audit = process.argv.includes("--axe"),
  results = [];
await mkdir(dir, { recursive: true });
const browser = await startBrowser();
const errors = [];
async function page(width = 1440) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 500 ? 844 : 950 },
    reducedMotion: "reduce",
    isMobile: engine !== "firefox" && width < 500,
    hasTouch: width < 500,
  });
  await ctx.route("**/*", (r) =>
    [base, "http://127.0.0.1:9099", "http://localhost:9099"].includes(new URL(r.request().url()).origin)
      ? r.continue()
      : r.abort(),
  );
  const p = await ctx.newPage();
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 150)));
  p.on("response", (r) => {
    const url = new URL(r.url());
    // The Auth emulator does not implement the optional Enterprise reCAPTCHA configuration lookup.
    if (
      url.origin === "http://127.0.0.1:9099" &&
      url.pathname === "/identitytoolkit.googleapis.com/v2/recaptchaConfig" &&
      r.status() === 501
    )
      return;
    if (r.status() >= 500) errors.push(r.status() + " " + new URL(r.url()).pathname);
  });
  return p;
}
async function capture(p, title) {
  await p.evaluate(() => document.fonts.ready);
  const width = p.viewportSize().width;
  await p.screenshot({ path: dir + "/" + title + "-" + width + ".jpg", quality: 90 });
  const delta = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (delta > 0) errors.push({ title, width, delta });
  if (audit) {
    const scan = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const issues = scan.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => [n.target, n.failureSummary]),
    }));
    if (issues.length) errors.push({ width, title, issues });
    results.push({ title, width, passed: scan.passes.length });
  }
}
async function staff(p, name = "owner") {
  await p.goto(base + "/admin");
  await p.locator(".ht[data-ready=true]").waitFor();
  await p.getByLabel("Work email").fill(name + "@heltron.example");
  await p.getByLabel("Password", { exact: true }).fill("local-demo-only-3217");
  await p.getByRole("button", { name: "Sign in", exact: true }).click();
  await p.locator(".ht-work-filter,.ht-note.is-error").first().waitFor();
  assert.equal(
    await p
      .locator(".ht-note.is-error")
      .first()
      .textContent({ timeout: 250 })
      .catch(() => ""),
    "",
    "Staff sign-in failed",
  );
  await p.locator(".ht-desk .ht-work-list,.ht-desk .ht-box").first().waitFor();
}
async function customer(p) {
  await p.goto(base + "/account");
  await p.locator(".ht[data-ready=true]").waitFor();
  const mobile = "900005" + String(Date.now()).slice(-4);
  await p.locator("input[name=phone]").fill(mobile);
  await p.locator("input[name=consent]").check();
  await p.getByRole("button", { name: "Send code" }).click();
  await p.locator("input[name=code],.ht-note.is-error").first().waitFor();
  assert.equal(
    await p
      .locator(".ht-note.is-error")
      .first()
      .textContent({ timeout: 250 })
      .catch(() => ""),
    "",
    "Mobile verification failed",
  );
  const response = await fetch(
    "http://127.0.0.1:9099/emulator/v1/projects/" + projectId + "/verificationCodes",
  );
  const entry = (await response.json()).verificationCodes.find((x) => x.phoneNumber === "+91" + mobile);
  assert(entry, "Missing emulator code");
  await p.locator("input[name=code]").fill(entry.code === "000000" ? "999999" : "000000");
  await p.getByRole("button", { name: "Verify code" }).click();
  await p.locator(".ht-note.is-error").first().waitFor();
  assert.equal(
    await p.locator(".ht-account-rows").count(),
    0,
    "A rejected code should keep records hidden",
  );
  await p.locator("input[name=code]").fill(entry.code);
  await p.getByRole("button", { name: "Verify code" }).click();
  await p.locator(".ht-account-rows").waitFor();
}
try {
  const p = await page();
  await staff(p);
  await capture(p, "daily");
  console.log("Staff sign-in passed");
  const links = await p.locator(".ht-sidebar a").evaluateAll((as) => as.map((a) => a.pathname));
  assert.equal(links.length, 14);
  for (const width of [1440, 360]) {
    await p.setViewportSize({ width, height: width === 1440 ? 950 : 850 });
    for (const link of links.slice(1)) {
      await p.goto(base + link);
      await p.locator(".ht-desk").waitFor();
      await p.locator(".ht-desk .ht-spin").first().waitFor({ state: "hidden" });
      await p.locator(".ht-desk h1").waitFor();
      await capture(p, "staff-" + link.split("/").pop());
      const alert = await p.locator(".ht-desk .ht-note.is-error").allTextContents();
      assert.deepEqual(alert, [], link);
    }
    console.log(engine, width, "All 14 admin areas opened");
  }
  await p.setViewportSize({ width: 360, height: 850 });
  await p.goto(base + "/admin");
  await p.locator(".ht-desk .ht-work-list,.ht-desk .ht-box").first().waitFor();
  await capture(p, "daily");
  if (await p.locator(".ht-task").count()) {
    await p.locator(".ht-task").first().click();
    await p.locator(".ht-back").waitFor();
    await capture(p, "daily-task");
    await p.locator(".ht-back").click();
    await p.locator(".ht-task").first().waitFor();
  }
  await p.context().close();
  const guest = await page(390);
  await customer(guest);
  await capture(guest, "account-verified");
  console.log("Mobile sign-in passed without sending SMS");
  await guest.getByRole("button", { name: "Sign out" }).click();
  await guest.locator("input[name=phone]").waitFor();
  await guest.context().close();
  assert.equal(errors.length, 0, "Review " + dir + "/results.json");
} catch (e) {
  console.error(JSON.stringify(errors.slice(0, 3)).slice(0, 950));
  for (const ctx of browser.contexts())
    for (const p of ctx.pages()) {
      console.error(
        new URL(p.url()).pathname,
        (await p.locator(".ht-note.is-error").allTextContents()).join(" ").slice(0, 200),
      );
      await p.screenshot({ path: dir + "/auth-failure.jpg" });
    }
  throw e;
} finally {
  await browser.close();
  await writeFile(dir + "/results.json", JSON.stringify({ engine, results, errors }, null, 2) + "\n");
}

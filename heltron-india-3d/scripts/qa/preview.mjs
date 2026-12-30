// Open the real homepage in an isolated browser. The preview server must already be running.
import { base, launch, rendererName } from "./browser.mjs";

const check = process.argv.includes("--check");
const url = base + (process.argv.includes("--room") ? "/experience#builder" : "/experience");
const browser = await launch(["--use-angle=gl", "--enable-gpu", "--force-high-performance-gpu"], {
  headless: check,
});
try {
  const page = await browser.newPage({ viewport: null });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.locator('.nexus[data-ready="true"] canvas').waitFor({ state: "visible" });
  console.log(url, await rendererName(page));
  if (!check) {
    console.log("Close the preview window to end this temporary session.");
    await page.waitForEvent("close", { timeout: 0 });
  }
} finally {
  await browser.close();
}

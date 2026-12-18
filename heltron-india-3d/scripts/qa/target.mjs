import assert from "node:assert/strict";

// Coordinates come from projected model anchors. All input goes through
// the browser's real hit testing, pointer events and production ray picker.
export async function targetPoint(page, id) {
  const target = await page.evaluate((key) => window.__heltron().targets[key], id);
  assert.ok(target, "No projected mesh for " + id);
  const canvas = await page.locator("canvas").boundingBox();
  assert.ok(
    target.x >= canvas.x &&
      target.x <= canvas.x + canvas.width &&
      target.y >= canvas.y &&
      target.y <= canvas.y + canvas.height,
    id + " not framed",
  );
  return target;
}
export async function pointAt(page, id) {
  let point = await targetPoint(page, id);
  await page.mouse.move(point.x, point.y);
  // Follow a small physical target after the camera has responded to the mouse.
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  await page.waitForFunction(() => window.__heltron().settled, null, { timeout: 20000 });
  point = await targetPoint(page, id);
  await page.mouse.move(point.x, point.y);
  const key = id.startsWith("part") ? Number(id.slice(4)) - 1 : id;
  await page
    .waitForFunction((k) => window.__heltron().hover === k, key, { timeout: 7000 })
    .catch(async (err) => {
      const info = await page.evaluate(() => {
        const s = window.__heltron();
        return { hover: s.hover, targets: s.targets };
      });
      throw Error("Hover missed " + id + " " + JSON.stringify(info) + " " + err.message);
    });
  return point;
}
export async function pressObject(page, id, touch) {
  if (touch) {
    const { x, y } = await targetPoint(page, id);
    await page.touchscreen.tap(x, y);
  } else {
    const { x, y } = await pointAt(page, id);
    await page.mouse.click(x, y);
  }
}

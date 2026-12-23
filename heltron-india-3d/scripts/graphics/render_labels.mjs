// The printer consumes the same two records as the server. Requires Node 24.
import { chromium } from "playwright";
import { brand } from "../../src/config/brand.config.ts";
import catalog from "../../src/config/catalog.json" with { type: "json" };
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";

const out = ".work/labels";
await Promise.all([out, "public/models/labels", ".work/tmp"].map((d) => mkdir(d, { recursive: true })));
if (process.platform === "linux" && existsSync("/proc/self/cwd"))
  process.env.TMPDIR = "/proc/self/cwd/.work/tmp";
const chrome = process.env.CHROME_BIN || "/usr/bin/google-chrome";
const browser = await chromium.launch({
  executablePath: existsSync(chrome) ? chrome : undefined,
  chromiumSandbox: process.getuid?.() !== 0,
  args: ["--disable-dev-shm-usage"],
});
const font = await readFile(
  "node_modules/@fontsource-variable/rubik/files/rubik-latin-wght-normal.woff2",
  "base64",
);
// Upsample the exact alpha silhouette from the raster brand asset before
// sending it to Chrome, retaining detail without substituting a typeface.
const logo = (
  await sharp("public" + brand.wordmark)
    .resize({ height: 280, kernel: "lanczos3" })
    .png()
    .toBuffer()
).toString("base64");
const sky = Array.from({ length: 46 }, (_, i) => {
  const h = 45 + ((i * 31) % 91) + (i % 9 === 0 ? 90 : 0);
  return '<i style="height:' + h + 'px"></i>';
}).join("");
const escape = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function printLabel(sku, headline, sub, badge, label, rating, dark = false) {
  return `<!DOCTYPE html><meta charset=utf-8>
 <style>
 @font-face{font-family:Rubik;src:url(data:font/woff2;base64,${font});font-weight:300 900}
 *{box-sizing:border-box}body{margin:0;width:2048px;height:1024px;overflow:hidden;color:white;font-family:Rubik,Arial,sans-serif;background:#f3f4f4}
 main{position:relative;overflow:hidden;height:845px;padding:75px 104px;background:linear-gradient(115deg,#0001,transparent 50%),linear-gradient(175deg,${dark ? "#1e2932,#0e161b 77%,#374b58" : brand.colors.primary + ",#cd0619 62%,#fc5626"});}
 .brand{height:140px;filter:brightness(0) invert(1)}
 .swoosh{position:absolute;left:-25px;top:104px;width:2110px}
 .b{display:flex;gap:44px;position:absolute;right:90px;top:47px}
 .b div{font-size:29px;font-weight:600;width:182px;height:182px;background:white;color:#151a1b;border-radius:50%;box-shadow:0 0 0 8px #d9a545,0 0 0 13px #92112067;text-align:center;display:grid;place-content:center;line-height:1.01}
 .b strong{display:block;font-size:54px;font-weight:750}
 .identity{font-size:133px;letter-spacing:-7px;font-weight:325;margin-top:130px;line-height:1}
 .model{font-size:72px;text-transform:uppercase;letter-spacing:9px;font-weight:600;margin-top:20px}
 .rating{height:180px;padding:15px 39px;border:10px solid white;border-radius:42px;background:#008f54;font-weight:720;font-size:99px;line-height:1;white-space:nowrap}
 .panel{text-align:center;height:283px;border-radius:48px;position:absolute;right:106px;top:350px;width:486px;color:white;background:white;box-shadow:0 10px 44px #6f14142e}
 .rating small{display:block;font-weight:600;font-size:33px;letter-spacing:2px}.panel>b{color:#151a1b;text-align:center;font-weight:700;font-size:33px;display:block;margin-top:20px;text-transform:uppercase;letter-spacing:2px}
 .note{position:absolute;bottom:80px;left:110px;font-weight:500;font-size:34px;letter-spacing:1.3px;line-height:1.12}
 .city{display:flex;align-items:flex-end;gap:5px;opacity:.19;position:absolute;bottom:-33px;right:0}.city i{width:31px;border:3px solid #ffd8b7;background:repeating-linear-gradient(90deg,#ffcfb666 0px 3px,transparent 3px 8px)}
 footer{padding:24px 90px;color:#141c21;display:flex;gap:45px;align-items:center;font-size:30px}
 footer b{color:${brand.colors.primary};font-weight:700;display:block;font-size:36px;margin-bottom:4px}
 .symbols{display:flex;gap:18px}.symbols>span{height:100px;line-height:94px;font-weight:600;border:5px solid #1c282b;border-radius:23px;font-size:54px;text-align:center;padding:0 21px}
 </style>
 <main><img class=brand alt="${brand.name}" src="data:image/png;base64,${logo}">
 <svg class=swoosh viewBox="0 0 2110 230"><path d="M0 176 H830 C895 176 888 50 979 50 H2110" fill="none" stroke="white" stroke-width="12"/></svg>
 <div class=b><div>SINCE<strong>${brand.heritage}</strong></div><div>${badge}</div><div>POWER<strong>IN</strong>INDIA</div></div>
 <div class=identity>${escape(headline)}</div><div class=model>${escape(sku)}</div>
 <div class=panel><div class=rating>${escape(label)}<small>${escape(rating)}</small></div><b>${escape(sub)}</b></div>
 <div class=city>${sky}</div><div class=note>${dark ? "ENGINEERING STUDY" : "HOME & OFFICE POWER"}<br>${escape(brand.studio.toUpperCase())}</div></main>
 <footer><div class=symbols><span>+</span><span>−</span><span>${sku === "Vision 2027" ? "Li" : "Pb"}</span><span>♻</span></div>
 <div><b>RESPONSIBLE RECYCLING</b>Return used batteries to an authorised collection centre.<br>Refer to the manufacturer's product documentation.</div></footer>`;
}
try {
  const page = await browser.newPage({ viewport: { width: 2048, height: 1024 }, deviceScaleFactor: 1 });
  const entries = {};
  for (const p of catalog.products.filter((p) => p.category === "tubular_batteries")) {
    const key = catalog.engineering[p.sku].model;
    entries[key] = printLabel(
      p.sku,
      "tubular energy",
      "12 V  /  C20",
      "<strong>" + p.warrantyMonths + "</strong>MONTHS<br>WARRANTY",
      p.capacityValue + " AH",
      "TUBULAR BATTERY",
    );
  }
  for (const p of catalog.studies.slice(0, 2)) {
    entries[p.sku] = printLabel(
      p.sku,
      "nps energy",
      "Hybrid technology",
      "<strong>" + p.printedWarrantyMonths + "</strong>MONTHS<br>WARRANTY",
      p.label,
      p.sku === "PULSE1600" ? "LONG BACKUP" : "TUBULAR BATTERY",
    );
  }
  entries.auto_smf = printLabel(
    "SMF",
    "automotive",
    "Engineering study",
    "<strong>JIS</strong>STYLE",
    "12 V",
    "SIX CELLS",
    true,
  );
  entries.smart_lifepo4 = printLabel(
    "Vision 2027",
    "lithium energy",
    "Engineering study",
    "<strong>4S</strong>PACK",
    "12.8 V",
    "LiFePO4",
    true,
  );
  for (const [key, html] of Object.entries(entries)) {
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: "png" });
    await writeFile(out + "/" + key + ".png", png);
    if (!process.argv.includes("--work-only") && key !== "auto_smf" && key !== "smart_lifepo4") {
      await sharp(png)
        .webp({ quality: 95 })
        .toFile("public/models/labels/" + key + ".webp");
    }
  }
  await writeFile(out + "/engineering.json", JSON.stringify(catalog.engineering, null, 2) + "\n");
  console.log("Printed", Object.keys(entries).length, "2048×1024 plates");
} finally {
  await browser.close();
}

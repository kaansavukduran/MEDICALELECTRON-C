// Duman testi: site/ içindeki her sayfayı Chromium ile açar. Konsol hatası, kırık iç bağlantı veya
// yatay kaydırma varsa hata verir. Çalıştır: node tools/smoke.mjs [--shots klasör]
import { readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
// Playwright: proje klasöründen veya genel kurulumdan (NODE_PATH) yüklenir.
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const shotsAt = process.argv.indexOf("--shots");
const SHOTS = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html")) pages.push(p); } })(SITE);

const browser = await chromium.launch();
let fail = 0;
for (const width of [1280, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  for (const file of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(pathToFileURL(file).href);
    await page.waitForTimeout(400);
    const info = await page.evaluate(() => ({
      side: document.documentElement.scrollWidth > innerWidth + 1,
      warn: document.body.innerText.includes("EĞİTİM MODELİ – TANI İÇİN DEĞİL"),
      links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => !/^(https?:|#|mailto:)/.test(h)),
    }));
    const rel = relative(SITE, file);
    for (const h of info.links) {
      const target = join(dirname(file), h.split("#")[0]);
      if (!existsSync(target)) errors.push("kırık bağlantı: " + h);
    }
    if (info.side) errors.push("yatay kaydırma var");
    if (!info.warn) errors.push("'EĞİTİM MODELİ – TANI İÇİN DEĞİL' yazısı yok");
    if (errors.length) { fail++; console.log(`HATA ${width}px ${rel}:\n  ` + errors.join("\n  ")); }
    else console.log(`tamam ${width}px ${rel}`);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${rel.replace(/[\/]/g, "_")}-${width}.png`), fullPage: false });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
if (fail) { console.log(`${fail} sayfada hata`); process.exit(1); }
console.log("duman testi geçti");

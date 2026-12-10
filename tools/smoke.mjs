// Duman testi: site/ içindeki her sayfayı Chromium ile açar. Konsol hatası, kırık iç bağlantı veya
// yatay kaydırma varsa hata verir. Çalıştır: node tools/smoke.mjs [--shots klasör]
import { readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
// Playwright: proje klasöründen veya genel kurulumdan (NODE_PATH) yüklenir.
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const shotsAt = process.argv.indexOf("--shots");
const SHOTS = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const pages = [];
const rel0 = (f) => relative(SITE, f);
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html")) pages.push(p); } })(SITE);

// ES modülleri file:// adresinden yüklenmez. Bu yüzden site/ küçük bir yerel sunucuyla açılır.
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", png: "image/png", svg: "image/svg+xml" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(req.url.split("?")[0].split("#")[0]);
  const file = join(SITE, path.endsWith("/") ? path + "index.html" : path);
  if (!file.startsWith(SITE) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[file.split(".").pop()] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
let fail = 0;
for (const width of [1280, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  for (const file of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(BASE + relative(SITE, file));
    await page.waitForTimeout(rel0(file) === "index.html" || /^(yap|cihaz)\//.test(rel0(file)) ? 2500 : 400);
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
server.close();
if (fail) { console.log(`${fail} sayfada hata`); process.exit(1); }
console.log("duman testi geçti");

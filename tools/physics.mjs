// Yapım atölyesi fizik denetimi (exploded-3d sözleşmesi).
// Her kiti tarayıcıda açar, tools/physics-audit.js ile denetler: iç içe geçme, zemin, havada kalan parça,
// denge, ayrılma yolu. Hata varsa çıkış kodu 1 olur.
// Gerekenler: Playwright ve three-mesh-bvh.  npm install --no-save playwright three-mesh-bvh
// Kullanım: node tools/physics.mjs [m00,m05,...] [--json rapor.json]
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site");
const req = createRequire(join(process.cwd(), "x.js"));
const { chromium } = req("playwright");
const bvhDir = req.resolve.paths("three-mesh-bvh").map((d) => join(d, "three-mesh-bvh")).find((d) => existsSync(join(d, "src/index.js")));
if (!bvhDir) { console.error("three-mesh-bvh yok. Kur: npm install --no-save three-mesh-bvh"); process.exit(2); }
const args = process.argv.slice(2);
const jsonAt = args.indexOf("--json");
const jsonOut = jsonAt >= 0 ? args[jsonAt + 1] : null;
const only = args.find((a) => /^m\d\d/.test(a))?.split(",");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css" };
const srv = createServer((q, r) => {
  const url = decodeURIComponent(q.url.split("?")[0]);
  let f;
  if (url === "/__audit.js") f = join(ROOT, "tools/physics-audit.js");
  else if (url.startsWith("/__bvh/")) f = join(bvhDir, url.slice(7));
  else f = join(SITE, url);
  if (!existsSync(f)) { r.writeHead(404); r.end(); return; }
  let body = readFileSync(f);
  if (url === "/yap.html") body = body.toString().replace('"imports":{', '"imports":{"three-mesh-bvh":"/__bvh/src/index.js",');
  r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(body);
});
await new Promise((ok) => srv.listen(0, ok));
const base = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));
await page.goto(`${base}/yap.html`);
await page.waitForFunction(() => window.__exploded?.root, null, { timeout: 30000 });
const kits = only || (await page.evaluate(() => window.__yap.KITS.map((k) => k.id)));
await page.addScriptTag({ type: "module", content: `import { runAudit } from "/__audit.js"; window.__runAudit = runAudit;` });
await page.waitForFunction(() => window.__runAudit, null, { timeout: 30000 });

const report = {};
let bad = 0;
for (const id of kits) {
  const res = await page.evaluate((k) => {
    window.__yap.loadKit(k);
    try { return window.__runAudit(); } catch (e) { return { crash: String(e.stack || e) }; }
  }, id);
  report[id] = res;
  if (res.crash) { bad++; console.log(`${id}: DENETİM ÇÖKTÜ ${res.crash}`); continue; }
  const st = res.stats;
  console.log(`${id}: ${res.errors.length} hata, ${res.warnings.length} uyarı · ${st.parts} parça · ${st.massKg} kg${st.massAssumed ? " (bir kısmı tahmin)" : ""} · denge payı ${st.rest.margin} cm`);
  for (const e of res.errors) console.log("   HATA " + JSON.stringify(e));
  if (!res.ok) bad++;
}
if (pageErrors.length) { console.log("SAYFA HATASI:\n  " + pageErrors.join("\n  ")); bad++; }
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(report, null, 1));
await browser.close(); srv.close();
console.log(bad ? `fizik denetimi: ${bad} kitte sorun` : "fizik denetimi geçti");
process.exit(bad ? 1 : 0);

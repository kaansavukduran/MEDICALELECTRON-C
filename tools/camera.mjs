// Kamera regresyon testi. Kullanıcının kırdığı görünümü taklit eder: çok yakınlaştırır, sonra uzun kaydırır.
// Ölçüt 1: kamera en yakın sınırın altına inmez. Ölçüt 2: dönme merkezi sınır kutusunun içinde kalır.
// Ölçüt 3: kamera modelin içine girmez. Ölçüt 4: uzun dokunmatik ekranda tek sütunlu düzen açılır.
// Çalıştır: node tools/camera.mjs [--shots klasör]
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { createServer } from "node:http";
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const shotsAt = process.argv.indexOf("--shots");
const SHOTS = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json" };
const server = createServer((req, res) => {
  const file = join(SITE, decodeURIComponent(req.url.split("?")[0].split("#")[0]));
  if (!file.startsWith(SITE) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[file.split(".").pop()] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });

// [ad, sayfa, genişlik, yükseklik, dokunmatik]
const CASES = [
  ["masaüstü", "yap/m01.html", 1280, 800, false],
  ["uzun-dar masaüstü", "yap/m01.html", 1200, 2400, false],
  ["telefon (masaüstü görünümü)", "yap/m01.html", 1200, 2400, true],
  ["telefon", "yap/m08.html", 412, 915, true],
  ["hastane", "index.html", 1280, 800, false],
];
let fail = 0;
for (const [name, url, width, height, touch] of CASES) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(BASE + url);
  await page.waitForTimeout(2500);
  if (url === "index.html") {
    // En uzak planda da mat ile altındaki ahşap 24 bitlik derinlik
    // tamponunda birkaç basamakla ayrılmalı. Ardından yakınlaşmayı sına.
    const gap = await page.evaluate(async () => {
      const {camera, controls, devices} = window.__hastane;
      const start = camera.position.clone();
      camera.position.sub(controls.target).setLength(controls.maxDistance).add(controls.target);
      await new Promise(requestAnimationFrame);
      const mat = devices.esp32.getWorldPosition(camera.position.clone());
      const wood = mat.clone();
      wood.y -= 0.004;
      const steps = (wood.project(camera).z - mat.project(camera).z) * 0.5 * (2 ** 24 - 1);
      camera.position.copy(start);
      await new Promise(requestAnimationFrame);
      return steps;
    });
    if (!(gap >= 4)) errors.push("Atölye matı ile ahşap yeterince ayrılmıyor: " + gap);
  }
  const box = await (await page.$("canvas")).boundingBox();
  await page.evaluate(() => scrollTo(0, 0));
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  // Çok yakınlaştır.
  await page.mouse.move(cx, cy);
  for (let i = 0; i < 25; i++) await page.mouse.wheel(0, -600);
  await page.waitForTimeout(300);
  // Sağ tuşla uzun kaydır (dokunmatikte iki parmak kaydırmanın karşılığı).
  await page.mouse.down({ button: "right" });
  for (let i = 1; i <= 30; i++) await page.mouse.move(cx + i * 25, cy - i * 40);
  await page.mouse.up({ button: "right" });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const y = window.__exploded || window.__hastane;
    const cam = y.camera, ctl = y.controls;
    const d = cam.position.distanceTo(ctl.target);
    const out = { d, min: ctl.minDistance, aspect: cam.aspect };
    if (window.__exploded) {
      // Modelin şu anki sınır kutusu: kamera bu kutunun dışında, dönme merkezi kutunun yakınında olmalı.
      const { root } = window.__exploded;
      root.updateMatrixWorld(true);
      const V = ctl.target.constructor, lo = new V(Infinity, Infinity, Infinity), hi = new V(-Infinity, -Infinity, -Infinity);
      root.traverse((o) => {
        if (!o.isMesh || !o.visible) return;
        o.geometry.computeBoundingBox();
        const g = o.geometry.boundingBox;
        for (const x of [g.min.x, g.max.x]) for (const y of [g.min.y, g.max.y]) for (const z of [g.min.z, g.max.z]) {
          const q = new V(x, y, z).applyMatrix4(o.matrixWorld); lo.min(q); hi.max(q);
        }
      });
      const inside = (p, m) => p.x > lo.x - m && p.y > lo.y - m && p.z > lo.z - m && p.x < hi.x + m && p.y < hi.y + m && p.z < hi.z + m;
      const size = hi.distanceTo(lo);
      out.camInside = inside(cam.position, 0);
      out.targetFar = !inside(ctl.target, size * 0.2);
    }
    if (window.__hastane) {
      const lim = y.state.mode === "cihaz" ? y.VIEW_LIMIT.cihaz : y.VIEW_LIMIT.hastane;
      out.inBox = lim.clone().expandByScalar(0.01).containsPoint(ctl.target);
    }
    return out;
  });
  const bad = [...errors];
  if (r.d < r.min - 0.01) bad.push(`kamera çok yakın: ${r.d.toFixed(2)} < ${r.min.toFixed(2)}`);
  if (r.camInside) bad.push("kamera modelin içine girdi");
  if (r.targetFar) bad.push("dönme merkezi modelden uzağa kaydı: model ekrandan çıkar");
  if (r.inBox === false) bad.push("dönme merkezi sahnenin dışına kaydı");
  if (touch && r.aspect < 0.4) bad.push(`dokunmatik ekranda tuval çok dar: en/boy ${r.aspect.toFixed(2)}`);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name.replace(/\W+/g, "-")}.png`) });
  console.log(`${bad.length ? "HATA" : "tamam"} · ${name} · ${url} · uzaklık ${r.d.toFixed(1)} (en az ${r.min.toFixed(1)}) · en/boy ${r.aspect.toFixed(2)}`);
  for (const b of bad) console.log("   - " + b);
  fail += bad.length;
  await ctx.close();
}
await browser.close(); server.close();
if (fail) { console.error(`kamera testi: ${fail} hata`); process.exit(1); }
console.log("kamera testi geçti");

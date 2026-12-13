// Tutarlılık denetimi. Çalıştır: node tools/check.mjs
// 1. docs/ ve hardware/ içindeki her parça kodu visuals/src/parts.mjs içinde tanımlıdır.
// 2. Her BOM satırının kodu tanımlıdır.
// 3. config.h pin numaraları wiring.md tablosunda geçer.
// 4. Tarayıcı DSP çekirdeği MODÜL 0 kabul ölçütünü geçer (notebook ile aynı eşik).
// 5. Her hazır modülün docs klasörü vardır ve README'de a–h bölümleri bulunur.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { COMMON, ALL_PARTS } from "../visuals/src/parts.mjs";
import { MODULES, ROOMS } from "../visuals/src/hastane.mjs";
import { directory, additions } from "../site/app/wards/index.js";
import { fabrication } from "../site/app/wards/materials.js";
import { theoryLink } from "../site/app/application/theory.js";
import { guides } from "../site/app/application/guide.js";
import { clinical, workshop } from "./lessons.mjs";
import "./check-bookmarks.mjs";
import * as d from "../site/sim/dsp.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const codes = new Set(ALL_PARTS.map((p) => p.kod));
const problems = [];

// Hastane envanteri. Her ders tek odaya ve doğru model parçalarına bağlı olmalı.
const hospital = [...ROOMS,...directory];
for (const floor of [0, 1, 2, 3]) {
  const rooms = hospital.filter(r => (r.floor ?? 0) === floor);
  if (rooms.length !== 9 || rooms.some(r => !r.cihazlar.some(c => c.id)))
    problems.push(`Kat ${floor} için cihaz içeren dokuz oda gerekiyor`);
}
const roomIds = hospital.map(r=>r.id);
const devices = hospital.flatMap(r=>r.cihazlar.map(c=>c.id).filter(Boolean));
if (new Set(roomIds).size!==roomIds.length || new Set(devices).size!==devices.length)
  problems.push("Yinelenen oda veya cihaz adresi");
if (additions.length<64 || Object.keys(clinical).length<86) problems.push("2.2 cihaz envanteri eksik");
for (const id of Object.keys({...clinical,...workshop})) {
  const path=theoryLink(id).match(/href="(.+?)"/)?.[1];
  if(path && !existsSync(join(ROOT,"site","cihaz",path))) problems.push(id+" ders notu eksik");
  if (!guides[id] || guides[id].length!==3 || guides[id].some(x=>!x.trim())) problems.push(id+" için uygulama sahnesi eksik");
  if (!devices.includes(id)) problems.push(id+" için hastanede oda yok");
}
for (const {id,parts,lesson} of additions) {
  if (clinical[id]!==lesson || lesson.contexts.length<2 || lesson.steps.length!==parts.length ||
      !parts.some(p=>p.key===lesson.example.part)) problems.push(id+" için kullanım adımları eksik");
  for (const [i,p] of parts.entries()) {
    if (!fabrication(p.shape)?.process || lesson.steps[i][0]!==p.key ||
        (i && !parts.slice(0,i).some(parent=>parent.key===p.parent))) problems.push(id+" bağlantı veya üretim bilgisi eksik "+p.name);
  }
}
const files = [];
(function walk(dir) { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(md|csv)$/.test(f)) files.push(p); } })(join(ROOT, "docs"));
(function walk(dir) { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(md|csv)$/.test(f)) files.push(p); } })(join(ROOT, "hardware"));

for (const f of files) {
  for (const m of readFileSync(f, "utf8").matchAll(/\b(?:C|M\d{2})-P\d{2}\b/g)) if (!codes.has(m[0])) problems.push(`${f.replace(ROOT + "/", "")}: tanımsız parça kodu ${m[0]}`);
}

for (const m of MODULES.filter((x) => x.durum === "hazir")) {
  const readme = join(ROOT, "docs", m.slug, "README.md");
  if (!existsSync(readme)) { problems.push(`MODÜL ${m.no}: ${readme} yok`); continue; }
  const src = readFileSync(readme, "utf8");
  for (const h of ["a. KLİNİKTE", "b. FİZİK VE FİZYOLOJİ", "c. GERÇEK CİHAZIN ANATOMİSİ", "d. YAP", "e. KOD", "f. GERÇEK CİHAZLA FARK", "g. STANDART VE MEVZUAT", "h. DERS ÖZETİ"])
    if (!src.includes("## " + h)) problems.push(`MODÜL ${m.no}: README'de '${h}' bölümü yok`);
  const bom = join(ROOT, "hardware", m.slug, "bom.csv");
  if (existsSync(bom)) {
    for (const line of readFileSync(bom, "utf8").trim().split("\n").slice(1)) {
      const code = line.split(",")[0];
      if (!codes.has(code)) problems.push(`${m.slug}/bom.csv: tanımsız kod ${code}`);
    }
  }
}
for (const r of ROOMS) for (const c of r.cihazlar) if (!MODULES.some((m) => m.no === c.modul)) problems.push(`oda ${r.id}: modül ${c.modul} yok`);

// Her firmware projesinin config.h pinleri, aynı modülün wiring.md tablosunda geçer.
for (const fw of readdirSync(join(ROOT, "firmware"))) {
  const no = fw.slice(0, 3), mod = MODULES.find((m) => m.slug.startsWith(no));
  const cfgPath = join(ROOT, "firmware", fw, "include", "config.h"), wPath = mod && join(ROOT, "hardware", mod.slug, "wiring.md");
  if (!existsSync(cfgPath)) continue;
  if (!wPath || !existsSync(wPath)) { problems.push(`firmware/${fw}: hardware/${mod ? mod.slug : no}/wiring.md yok`); continue; }
  const cfg = readFileSync(cfgPath, "utf8"), wiring = readFileSync(wPath, "utf8");
  if (!/EĞİTİM MODELİ/.test(readFileSync(join(ROOT, "firmware", fw, "src", "main.cpp"), "utf8"))) problems.push(`firmware/${fw}: main.cpp uyarı yazısı yok`);
  for (const [name, pin] of cfg.matchAll(/#define (\w+_PIN) (\d+)/g).map((m) => [m[1], m[2]])) {
    if (!wiring.includes(`GPIO ${pin}`)) problems.push(`firmware/${fw} config.h ${name}=${pin}, wiring.md içinde 'GPIO ${pin}' yok`);
  }
}
// Hazır modülün kiti "oneri" durumunda kalmaz (CLAUDE.md 5).
for (const m of MODULES.filter((x) => x.durum === "hazir")) {
  const id = "m" + String(m.no).padStart(2, "0");
  const k = readFileSync(join(ROOT, "site/app/kits.js"), "utf8").match(new RegExp(`^kit\\(\\{ id: "${id}"[^\\n]*`, "m"));
  if (k && /durum: "oneri"/.test(k[0])) problems.push(`kits.js ${id}: modül yazıldı ama kit hâlâ ÖNERİ`);
}

// Yapım atölyesi kitleri: parça kodları tanımlı mı, her kitte uyarı yazısı ve birleştirme adımı var mı.
const kits = readFileSync(join(ROOT, "site/app/kits.js"), "utf8");
for (const m of kits.matchAll(/kod: "([^"]+)"/g)) if (!codes.has(m[1])) problems.push(`kits.js: tanımsız parça kodu ${m[1]}`);
if (!kits.includes("EĞİTİM MODELİ") || !kits.includes("TANI İÇİN DEĞİL")) problems.push("kits.js: ekranlarda uyarı yazısı yok");
const kitIds = [...kits.matchAll(/^kit\(\{ id: "(m\d\d)"/gm)].map((m) => m[1]);
for (const [, id, body] of kits.matchAll(/^kit\(\{ id: "(m\d\d)"([\s\S]*?)(?=^kit\(|^export const SIM_ONLY)/gm)) {
  const ids = [...body.matchAll(/\bid: "([a-z0-9]+)"/g)].map((m) => m[1]);
  const steps = [...body.matchAll(/\bstep: "/g)].length;
  if (new Set(ids).size !== ids.length) problems.push(`kits.js ${id}: aynı parça id iki kez`);
  if (steps < ids.length) problems.push(`kits.js ${id}: ${ids.length - steps} parçanın birleştirme adımı yok`);
}
console.log(`${kitIds.length} yapım kiti tarandı`);

const s = d.makeSignal();
const y = d.filtfilt(s.x, d.chain({ fs: s.fs }));
const before = d.rmsBetween(s.x, s.clean, s.fs, s.x.length - s.fs);
const after = d.rmsBetween(y, s.clean, s.fs, s.x.length - s.fs);
if (!(after < 0.25 * before)) problems.push(`DSP: filtre hatayı yeterince azaltmadı (${before.toFixed(3)} -> ${after.toFixed(3)})`);
console.log(`DSP: RMS hata ${before.toFixed(3)} -> ${after.toFixed(3)}`);
console.log(`${files.length} dosya, ${codes.size} ortak parça kodu tarandı`);

if (problems.length) { console.log("SORUN:\n  " + problems.join("\n  ")); process.exit(1); }
console.log("denetim geçti");

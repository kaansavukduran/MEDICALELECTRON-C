// exploded-3d-q denetimi. Her 3B sayfa (site/yap/*.html, site/cihaz/*.html) skill'in kendi betiğiyle denetlenir:
// .claude/skills/exploded-3d-q/scripts/check.mjs → fizik (audit.json), içerik (content.json), konsol hatası, 7 ekran görüntüsü.
// Kabul ölçütü (PLAN.md "3B standardı"): audit hatası 0, içerik hatası 0, konsol hatası 0. Hata varsa çıkış kodu 1 olur.
// Gerekenler: çalışma klasöründe  npm i three three-mesh-bvh playwright-core  (varsayılan /tmp/e3).
// Chromium yolu: CHROME ortam değişkeni (yoksa /usr/bin/google-chrome).
// Kullanım: node tools/physics.mjs [yap/m03,cihaz/ekg] [--work /tmp/e3] [--jobs 3] [--json rapor.json] [--fast: görüntü yok; kabul için kullanılmaz]
import { spawn, execFileSync } from "node:child_process";
import { readdirSync, existsSync, symlinkSync, mkdirSync, writeFileSync, rmSync, cpSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site");
const CHECK = join(ROOT, ".claude", "skills", "exploded-3d-q", "scripts", "check.mjs");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const WORK = opt("--work", "/tmp/e3"), JOBS = +opt("--jobs", 3), JSON_OUT = opt("--json", null);
const FAST = args.includes("--fast"); // görüntü almadan (sadece geliştirme sırasında)
const only = args.find((a) => /^(yap|cihaz)\//.test(a))?.split(",");

for (const m of ["three", "three-mesh-bvh", "playwright-core"]) if (!existsSync(join(WORK, "node_modules", m))) {
  console.error(`${WORK}/node_modules/${m} yok. Kur: mkdir -p ${WORK} && cd ${WORK} && npm i three three-mesh-bvh playwright-core`); process.exit(2);
}
// The animated demonstration is a separate scene, not an exploded part.
// Resolve its ES modules against the same isolated Three.js installation.
if (!only) {
  const work=join(WORK,"demonstration");
  mkdirSync(join(work,"tools"),{recursive:true});
  cpSync(join(SITE,"app"),join(work,"site","app"),{recursive:true});
  const script=join(work,"tools","check-cables.mjs");
  cpSync(join(ROOT,"tools","check-cables.mjs"),script);
  execFileSync(process.execPath,[script],{stdio:"inherit"});
  for(const file of ["check-sequences","lessons","scenarios"]) cpSync(join(ROOT,"tools",file+".mjs"),join(work,"tools",file+".mjs"));
  execFileSync(process.execPath,[join(work,"tools","check-sequences.mjs")],{stdio:"inherit"});
}
const pages = [];
for (const dir of ["yap", "cihaz"]) if (existsSync(join(SITE, dir))) for (const f of readdirSync(join(SITE, dir)).sort()) if (f.endsWith(".html")) pages.push(`${dir}/${f.slice(0, -5)}`);
const todo = only ? pages.filter((p) => only.includes(p)) : pages;

// Her iş kendi alt klasöründe çalışır (check.mjs __check.html dosyasını çalışma klasörüne yazar).
// Sayfa ../vendor ve ../app yollarını kullanır; alt klasörde bu yollar sitenin klasörlerine bağlanır.
function prepare(slot) {
  const d = join(WORK, `job${slot}`);
  mkdirSync(d, { recursive: true });
  for (const [name, target] of [["node_modules", join(WORK, "node_modules")], ["vendor", join(SITE, "vendor")], ["app", join(SITE, "app")]]) {
    const l = join(d, name); rmSync(l, { force: true, recursive: false }); symlinkSync(target, l);
  }
  return d;
}
function run(pageRel, cwd) {
  return new Promise((ok) => {
    const out = join(WORK, "shots-" + pageRel.replace("/", "-"));
    const p = spawn(process.execPath, [CHECK, join(SITE, pageRel + ".html"), out, ...(FAST ? ["--no-shots"] : [])], { cwd, env: process.env });
    let so = "", se = "";
    p.stdout.on("data", (b) => (so += b)); p.stderr.on("data", (b) => (se += b));
    p.on("close", (code) => {
      let r = null; try { r = JSON.parse(so); } catch { /* çıktı JSON değil */ }
      ok({ page: pageRel, code, r, raw: r ? null : (so + se).slice(-2000), shots: out });
    });
  });
}
const results = [];
let next = 0;
await Promise.all(Array.from({ length: Math.min(JOBS, todo.length) }, async (_, slot) => {
  const cwd = prepare(slot);
  while (next < todo.length) {
    const page = todo[next++];
    const res = await run(page, cwd);
    results.push(res);
    const r = res.r;
    if (!r) { console.log(`${page}: DENETİM ÇALIŞMADI (çıkış ${res.code})\n${res.raw}`); continue; }
    r.content = r.content || { errors: ["denetim yapılamadı: sayfa başlamadı"], warnings: [] };
    const a = r.audit || { errors: [], stats: {} }, st = a.stats || {};
    console.log(`${page}: fizik ${a.errors?.length ?? "?"} hata · içerik ${r.content.errors.length} hata, ${r.content.warnings.length} uyarı · konsol ${r.pageErrors.length} hata · ${st.parts} parça · ${st.massKg} kg${st.massAssumed ? " (bir kısmı tahmin)" : ""} · denge payı ${st.rest?.margin} cm`);
    for (const e of a.errors || []) console.log("   FİZİK " + JSON.stringify(e));
    for (const e of r.content.errors) console.log("   İÇERİK " + e);
    for (const e of r.pageErrors) console.log("   KONSOL " + e);
  }
}));
results.sort((x, y) => x.page.localeCompare(y.page));
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(results.map((x) => ({ page: x.page, code: x.code, ...x.r })), null, 1));
const bad = results.filter((x) => x.code !== 0);
console.log(bad.length ? `exploded-3d-q denetimi: ${bad.length}/${results.length} sayfada sorun (${bad.map((x) => x.page).join(", ")})` : `exploded-3d-q denetimi geçti: ${results.length} sayfa`);
console.log(`Ekran görüntüleri: ${WORK}/shots-<sayfa>/ (7 görüntü)`);
process.exit(bad.length ? 1 : 0);

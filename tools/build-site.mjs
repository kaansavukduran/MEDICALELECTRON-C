// Siteyi üretir: site/ klasörüne düz HTML yazar. GitHub Pages bu klasörü yayınlar.
// Çalıştır: node tools/build-site.mjs
// Kaynaklar: docs/ (rehber), visuals/src/ (figürler), visuals/src/hastane.mjs (oda ve modül kaydı).

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ISO_CSS } from "../visuals/kit/iso-kit.mjs";
import { tokensCss, THEME_HEAD, THEME_BODY, THEME_BTN } from "./tokens.mjs";
import { clinical, workshop } from "./lessons.mjs";
import { kitScript } from "./inline-kit.mjs";
import { additions, directory } from "../site/app/wards/index.js";
import { ROOMS as ground, MODULES, moduleOf } from "../visuals/src/hastane.mjs";
import { hastanePlate } from "../visuals/src/build-hastane.mjs";

const ROOMS=[...ground,...directory];
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site");
const REPO = "https://github.com/kaansavukduran/MEDICALELECTRON-C";
const WARN = "EĞİTİM MODELİ – TANI İÇİN DEĞİL";

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- Küçük Markdown çevirici (sadece bu depodaki biçimler) ----------
function inline(text, linkMap) {
  let s = esc(text);
  s = s.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => `<a href="${linkMap(href)}">${label}</a>`);
  return s;
}
export function markdown(src, linkMap = (h) => h) {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  const para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(" "), linkMap)}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush();
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
      out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
      i++;
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flush();
      const n = h[1].length;
      const id = h[2].toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      out.push(`<h${n} id="${id}">${inline(h[2], linkMap)}</h${n}>`);
      i++;
      continue;
    }
    if (/^\|/.test(line)) {
      flush();
      const rows = [];
      for (; i < lines.length && /^\|/.test(lines[i]); i++) rows.push(lines[i]);
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      out.push(`<div class="tw"><table><thead><tr>${head.map((c) => `<th>${inline(c, linkMap)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c, linkMap)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      flush();
      const q = [];
      for (; i < lines.length && /^>\s?/.test(lines[i]); i++) q.push(lines[i].replace(/^>\s?/, ""));
      const text = q.join(" ");
      out.push(`<div class="${/^UYARI/.test(text) ? "warn" : "quote"}">${inline(text, linkMap)}</div>`);
      continue;
    }
    if (/^(\s*)(\d+\.|-)\s+/.test(line)) {
      flush();
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      for (; i < lines.length && /^(\s*)(\d+\.|-)\s+/.test(lines[i]); i++) {
        const sub = /^\s{2,}/.test(lines[i]);
        const text = lines[i].replace(/^\s*(\d+\.|-)\s+/, "");
        if (sub && items.length) items[items.length - 1].sub.push(text);
        else items.push({ text, sub: [] });
      }
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((it) => `<li>${inline(it.text, linkMap)}${it.sub.length ? `<ul>${it.sub.map((s) => `<li>${inline(s, linkMap)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</${tag}>`);
      continue;
    }
    if (/^(GEREKENLER|BAŞARI KONTROLÜ.*|OLMAZSA.*|NEDEN)$/.test(line.trim())) {
      flush();
      const t = line.trim();
      const cls = t.startsWith("GEREK") ? "need" : t.startsWith("BAŞARI") ? "ok" : t.startsWith("OLMAZSA") ? "fail" : t.startsWith("NEDEN") ? "why" : "key";
      out.push(`<div class="step-label" data-k="${cls}">${esc(t)}</div>`);
      i++;
      continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    para.push(line.trim());
    i++;
  }
  flush();
  return out.join("\n");
}

// ---------- Sayfa kalıbı ----------
const PAGE_CSS = `
*{box-sizing:border-box}
body{margin:0;background:var(--color-bg);color:var(--color-text);font:var(--text-base)/var(--leading) var(--font-sans);-webkit-font-smoothing:antialiased}
a{color:var(--color-accent);text-underline-offset:2px}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}
.edu{font:700 12px/1.2 var(--font-mono);letter-spacing:.04em;color:var(--color-muted);border:1px solid var(--color-line);border-radius:var(--radius-sm);padding:3px 6px;white-space:nowrap}
header.top .brand{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
header.top{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;justify-content:space-between;padding:7px 14px;font-size:15px;background:var(--color-surface);min-height:52px;border-bottom:1px solid var(--color-line)}
header.top a{text-decoration:none;color:var(--color-text)}
header.top nav a:hover{color:var(--color-accent)}
header.top nav{display:flex;gap:2px;flex-wrap:wrap;align-items:center;font-size:14px}
header.top nav a{padding:5px 9px;border-radius:7px}
header.top nav a:hover{background:var(--color-surface-2)}
header.top .theme-btn{font-size:13px}
header.top .brand,.bar .brand{font-size:15px}
header.top .edu,.bar .edu{font:11px/1.4 var(--font-sans);letter-spacing:0;border:0;padding:0}
header.top .brand>a,.bar .brand strong{display:flex;align-items:center;gap:8px}
header.top .brand>a:before,.bar .brand strong:before{content:"";display:block;width:26px;height:25px;background:var(--color-accent) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M3 12h5l2-6 4 13 2-7h5' fill='none' stroke='%230f1514'/%3E%3C/svg%3E");border-radius:6px}
main.doc{font-size:16px;line-height:1.6}
main{width:min(1000px,100% - 32px);margin:24px auto 96px}
main.doc{width:min(760px,100% - 32px)}
h1,h2,h3,h4{color:var(--color-text);line-height:1.25;margin:2em 0 .6em;font-weight:700}
h1{font-size:var(--text-h1);margin-top:.6em}
h2{font-size:var(--text-h2);border-top:1px solid var(--color-line);padding-top:1.2em}
h3{font-size:var(--text-h3)}
p,li{max-width:70ch}
code{font:.85em var(--font-mono);background:var(--anatomy-card);padding:1px 5px;border-radius:4px;box-shadow:0 0 0 1px var(--anatomy-faint)}
pre{background:var(--anatomy-card);padding:14px;border-radius:8px;overflow:auto;box-shadow:0 0 0 1px var(--anatomy-faint)}
pre code{box-shadow:none;padding:0}
p code,li code,td code{overflow-wrap:anywhere}
.tw{overflow-x:auto}
table{border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums;margin:1em 0;min-width:60%}
th,td{border-bottom:1px solid var(--anatomy-faint);padding:7px 10px;text-align:left;vertical-align:top}
th{color:var(--anatomy-strong);font-weight:600}
.warn{border-left:4px solid var(--color-danger);background:var(--color-danger-soft);padding:12px 16px;margin:1em 0;border-radius:0 var(--radius) var(--radius) 0;color:var(--color-text)}
.quote{border-left:3px solid var(--anatomy-mid);padding:6px 14px;margin:1em 0}
.step-label{font:700 14px/1 var(--font-mono);letter-spacing:.08em;margin:1.4em 0 .4em;color:var(--anatomy-strong)}
.step-label[data-k="ok"]{color:var(--anatomy-green)}
.step-label[data-k="fail"]{color:var(--anatomy-red)}
.step-label[data-k="why"],.step-label[data-k="key"]{color:var(--anatomy-blue)}
.lead{font-size:var(--text-lg);color:var(--color-text);max-width:62ch}
.rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px;margin-top:20px}
.room{background:var(--anatomy-card);border-radius:10px;padding:16px 18px;box-shadow:var(--anatomy-lift);scroll-margin-top:60px}
.room:target{outline:2px solid var(--anatomy-lit)}
.room h3{margin:0 0 .3em;font-size:17px}
.room p{font-size:14px;margin:.2em 0 .8em}
.room ul{list-style:none;padding:0;margin:0;font-size:14px}
.room li{padding:6px 0;border-top:1px solid var(--anatomy-faint);display:flex;justify-content:space-between;gap:10px}
.tag{font:11px var(--anatomy-mono);color:var(--anatomy-muted);white-space:nowrap}
.tag[data-on]{color:var(--anatomy-green)}
.btn{display:inline-block;padding:10px 18px;border-radius:var(--radius);background:var(--color-accent);color:var(--color-accent-ink);text-decoration:none;font-weight:700;font-size:16px}
.btn:hover{filter:brightness(1.08)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.cards a{display:block;background:var(--anatomy-card);border-radius:10px;padding:14px 16px;text-decoration:none;box-shadow:var(--anatomy-lift)}
.cards b{display:block;color:var(--anatomy-strong)}
.cards span{font-size:13px}
footer{width:min(1000px,100% - 32px);margin:0 auto 40px;padding-top:var(--space-4);border-top:1px solid var(--color-line);font-size:var(--text-sm);color:var(--color-muted)}
.iso-figure{margin:0}
.sim{background:var(--anatomy-card);border-radius:12px;padding:16px;box-shadow:var(--anatomy-lift)}
.sim canvas{width:100%;height:220px;display:block}
.ctl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px 20px;margin:14px 0}
.ctl label{font-size:15px;display:flex;flex-direction:column;gap:2px}
.ctl label.chk{flex-direction:row;align-items:center;gap:8px}
.ctl output{font:12px var(--anatomy-mono);color:var(--anatomy-strong)}
#rms{font:13px var(--anatomy-mono);color:var(--anatomy-strong);margin:8px 0}
`;

function page({ title, depth = 0, body, script = "", module = false, extraCss = "", wide = true }) {
  const up = "../".repeat(depth);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="${up}favicon.ico"><title>${esc(title)} · Tıbbi Cihaz Atölyesi</title>${THEME_HEAD}<style>${ISO_CSS}${tokensCss(up)}${PAGE_CSS}${extraCss}</style><link rel="stylesheet" href="${up}app/reader.css"><script type="module" src="${up}app/reader.js"></script></head><body class="iso" data-theme="dark">${THEME_BODY}<header class="top"><div class="brand"><a href="${up}index.html"><strong>Tıbbi Cihaz Atölyesi</strong></a><span class="edu" role="note">${WARN}</span></div><nav><a href="${up}index.html">Hastane</a><a href="${up}yap.html">Montaj</a><a href="${up}kullanim.html">Kullanım</a><a href="${up}rehber.html">Rehber</a><a href="${up}sim/index.html">Simülatörler</a><a href="${REPO}">GitHub</a>${THEME_BTN}</nav></header><main class="${wide ? "" : "doc"}">${body}</main><footer>Bu sitedeki hiçbir model tıbbi cihaz değildir. Modeller tanı, tedavi veya izleme için kullanılmaz. Kaynak ve lisans: <a href="${REPO}">${REPO.replace("https://", "")}</a>.</footer>${script ? `<script type="${module ? "module" : "text/javascript"}">${script.replace(/<\/(script)/gi, "<\\/$1")}</script>` : ""}</body></html>`;
}

function write(rel, html) {
  const full = join(SITE, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
  return rel;
}

// ---------- Sayfalar ----------
const written = [];

function moduleHref(no, depth) {
  const m = moduleOf(no);
  return m.durum === "hazir" ? `${"../".repeat(depth)}${m.slug}/index.html` : null;
}

// ---------- exploded-3d-q sayfaları (yapım atölyesi) ----------
// Şablon: tools/q-template.html (skill: .claude/skills/exploded-3d-q, assets/starter.html).
const Q_TEMPLATE = readFileSync(join(ROOT, "tools", "q-template.html"), "utf8");
function qPage({ item, title, info, content }) {
  const kit = KIT_META.includes(item);
  const id = kit ? DEV_ORDER.find(key => KIT_OF_DEV[key] === item.id && (item.modul || key === "breadboard")) : item.id;
  const route = Object.keys(clinical[id] ? clinical : workshop);
  const next = DEVICE_META.find(d => d.id === route[route.indexOf(id) + 1]);
  const kitIndex = KIT_META.findIndex(k => k.id === KIT_OF_DEV[id]);
  const nextKit = kitIndex < 0 ? null : KIT_META[kitIndex + 1];
  const room = ROOMS.find(r => r.cihazlar.some(c => c.id === id));
  const sim = SIMS.find(x => x.modul === item.modul);
  const guide = MODULES.find(m => m.no === item.modul)?.slug;
  const data = { id, kit, ...(item.parts ? {ward:true} : {}), ad: item.ad, lesson: clinical[id] || workshop[id], clinical: !!clinical[id],
    kitId: KIT_OF_DEV[id], next: next && { id: next.id, ad: next.ad },
    nextKit: nextKit && { id: nextKit.id, ad: nextKit.ad } };
  if (!data.lesson) throw Error("Kullanım dersi eksik: " + item.id);
  const crumb = kit ? '<a href="../yap.html">Yapım atölyesi</a>' :
    `<a href="../index.html#${room ? "oda-" + room.id : ""}">${esc(room?.ad || "Hastane")}</a>`;
  return Q_TEMPLATE.replace("__TOKENS__", tokensCss("../")).replace("__THEME_HEAD__", THEME_HEAD)
    .replace("__THEME_BODY__", THEME_BODY).replaceAll("__TITLE__", esc(title)).replaceAll("__BASE__", "../")
    .replace("__THEME_BTN__", THEME_BTN).replace("__WARN__", WARN)
    .replace("__RETURN__", kit ? "../yap.html" : "../index.html#cihaz-"+id)
    .replaceAll("__RETURN_LABEL__", kit ? "Kitler" : "Cihaza dön")
    .replace("__CRUMB__", item.parts ? crumb : crumb + " · Modül " + item.modul)
    .replace('href="__SIM__">Simülatör',item.parts ? 'href="../kullanim.html">Dersler' : 'href="__SIM__">Simülatör')
    .replace("__SIM__", sim ? "../sim/" + sim.file : "../sim/index.html")
    .replace("__GUIDE__", item.parts ? "../rehber.html#bolum-"+room.id : guide ? "../" + guide + "/index.html" : "../rehber.html")
    .replace("__INFO__", info).replace("__CONTENT__", content)
    .replace("__LESSON__", JSON.stringify(data).replaceAll("<", "\\u003c"));
}
// Kit bilgisi kits.js metninden okunur (dosya Three.js ister, Node'da çalışmaz).
const KITS_SRC = readFileSync(join(SITE, "app", "kits.js"), "utf8");
export const KIT_META = [...KITS_SRC.matchAll(/kit\(\{ id: "(m\d\d)", modul: (\d+), ad: "([^"]+)", oda: "([^"]+)", durum: "(\w+)",\s*ozet: "([^"]+)",(?:\s*rehber: "([^"]+)",)?/g)]
  .map((m) => ({ id: m[1], modul: +m[2], ad: m[3], oda: m[4], durum: m[5], ozet: m[6], rehber: m[7] || null }));
const SIM_ONLY = [...KITS_SRC.matchAll(/\{ modul: (\d+), ad: "([^"]+)", not: "([^"]+)" \}/g)].map((m) => ({ modul: +m[1], ad: m[2], not: m[3] }));
function kitPages() {
  for (const k of KIT_META) {
    const info = `<p>${esc(k.ozet)}</p>`
      + (k.rehber ? `<p>Adım adım yapım: <a href="../${k.rehber}">MODÜL ${k.modul} rehberi</a>. Montaj sırası sekmesi rehberdeki sırayı izler.</p>` : "")
      + (k.durum === "oneri" ? `<p class="oneri">MODÜL ${k.modul} henüz yazılmadı. Bu kitin parça seçimi ÖNERİ'dir. Modül yazılınca kesinleşir.</p>` : "");
    const content = `import { KITS } from "../app/kits.js";
const KIT = KITS.find((k) => k.id === ${JSON.stringify(k.id)});
const TITLE = ${JSON.stringify(`MODÜL ${k.modul} · ${k.ad}: parçaları tanı, yap, birleştir`)};
// Liste grup grup görünür: grup sırası, grubun ilk parçasının sırasıdır. Montaj sırası "order" alanından gelir.
const GROUPS = [...new Set(KIT.parts.map((d) => d.group))];
const PARTS = [...KIT.parts].sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
const MOTIONS = [];`;
    written.push(write(`yap/${k.id}.html`, qPage({ item: k, title: `MODÜL ${k.modul} · ${k.ad}`, info, content })));
  }
}
// Hastane cihazları: her cihaz bir exploded-3d-q sayfasıdır (site/cihaz/<id>.html). Geometri ve yapım verisi: site/app/dev/<id>.js. Dönüştürücü: site/app/device-make.js.
// Cihaz sırası devices.js içindeki MODS sırasıdır. Her cihazın bilgisi site/app/dev/<id>.js içindeki "export const info" satırındadır.
const DEV_ORDER = [...readFileSync(join(SITE, "app", "devices.js"), "utf8").matchAll(/^import \* as d_(\w+) from/gm)].map((m) => m[1]);
export const DEVICE_META = DEV_ORDER.map((id) => {
  const m = readFileSync(join(SITE, "app", "dev", id + ".js"), "utf8").match(/^export const info = \{ ad: "([^"]+)", modul: (\d+), klinikte: "([^"]+)"/m);
  return { id, ad: m[1], modul: +m[2], klinikte: m[3] };
});
DEVICE_META.push(...additions);
const KIT_OF_DEV = { atesolcer: "m01", oksimetre: "m02", ekg: "m03", steteskop: "m04", tansiyon: "m05", spirometre: "m07", pompa: "m08", ventilator: "m09", defibrilator: "m10", ultrason: "m11", bt: "m12", inkubator: "m15", monitor: "m06", esp32: "m00", breadboard: "m00", multimetre: "m00", havya: "m00" };
function devicePages() {
  for (const d of DEVICE_META) {
    const kit = KIT_OF_DEV[d.id];
    const info = d.parts ? `<p>${esc(d.klinikte)}</p><p>Bağlantılar, malzemeler ve boyutlar şematiktir. Yalnızca sanal maket üzerinde çalış.</p>` : `<p>${esc(d.klinikte)}</p><p>Bu sayfa hastanedeki gerçek cihazın şematik modelidir. Ölçüler yaklaşıktır. Gerçek cihazın çoğu parçası evde yapılmaz; kart bunun nedenini ve eğitim modelindeki karşılığını söyler.</p>`
      + (kit ? `<p>Kendin yap: <a href="../yap/${kit}.html">eğitim modelini parça parça kur</a>.</p>` : "");
    const content = `import { devicePartsQ } from "../app/device-make.js";
const TITLE = ${JSON.stringify(`${d.ad}: gerçek cihazın parçaları`)};
const PARTS = devicePartsQ(${JSON.stringify(d.id)});
const MOTIONS = [];`;
    written.push(write(`cihaz/${d.id}.html`, qPage({ item: d, title: d.ad, info, content })));
  }
}
function searchBox(placeholder) {
  return `<search class="lesson-search" hidden>
    <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input type="search" placeholder="${placeholder}" aria-label="${placeholder}" maxlength="80" autocomplete="off" enterkeyhint="search">
    <span role="status"></span><button type="button" aria-label="Aramayı temizle" hidden>×</button>
  </search>
  <p id="no-match" hidden>Eşleşme yok. Daha kısa bir sözcük dene.</p>`;
}
function usagePage() {
  function cards(group) {
    const sections = new Map();
    Object.entries(group).forEach(([id,lesson],i)=>{
      const room = ROOMS.find(r=>r.cihazlar.some(c=>c.id===id));
      const place = (room.floor ? room.floor+". kat" : "Giriş katı")+" · "+room.ad;
      const heading = group===workshop ? "Elektronik atölyesi" : room.floor ? room.floor+". kat" : "Giriş katı";
      if (!sections.has(heading)) sections.set(heading,[]);
      const d = DEVICE_META.find(d=>d.id===id);
      sections.get(heading).push(`<a data-place="${esc(place)}" data-lesson="${id}" href="cihaz/${id}.html#kullanim"><b>${i + 1}. ${esc(d.ad)}</b><span>${lesson.contexts.map(([name]) => esc(name)).join(" · ")}</span><small hidden></small></a>`);
    });
    return [...sections].map(([title,links])=>`<h2>${title}</h2><div class="cards">${links.join("")}</div>`).join("");
  }
  const body = `<h1>Kullanım dersleri <small data-count="lesson"></small></h1>
${searchBox("Cihaz, bölüm veya kullanım alanı ara")}
<p class="intro">Klinikte yalnız yetkili personel, üretici kılavuzunu ve kurum protokolünü izler. <a href="olcum.html">Ölçümün sınırları</a></p>
${cards(clinical)}
${cards(workshop)}`;
  written.push(write("kullanim.html", page({ title: "Kullanım dersleri", body })));
}
function yapPage() {
  const kitLink = (k) => `<a data-lesson="${k.id}" href="yap/${k.id}.html#montaj"><b>MODÜL ${k.modul} · ${esc(k.ad)}</b><span>${esc(k.ozet)}${k.durum === "oneri" ? " (parça seçimi ÖNERİ)" : ""}</span><small hidden></small></a>`;
  const sims = SIM_ONLY.map((x) => `<li><b>MODÜL ${x.modul} · ${esc(x.ad)}</b>: ${esc(x.not)}</li>`).join("");
  const body = `<h1>Yapım atölyesi <small data-count="kit"></small></h1>
${searchBox("Kit veya modül ara")}
${[[0, 2, "Temel devre ve sensörler"], [3, 8, "Sinyal, ölçüm ve kontrol"], [9, 15, "İleri cihaz modelleri"]].map(([lo, hi, title]) =>
  `<h2>${title}</h2><div class="cards">${KIT_META.filter(k => k.modul >= lo && k.modul <= hi).map(kitLink).join("")}</div>`).join("")}
<section class="other-modules"><h2>Simülasyon ve kuram</h2><ul>${sims}</ul></section>`;
  // Eski adres yap.html#m03 yeni sayfaya gider.
  const script = `if (/^#m\\d\\d$/.test(location.hash)) location.replace("yap/" + location.hash.slice(1) + ".html");`;
  written.push(write("yap.html", page({ title: "Yapım atölyesi", body, script })));
}

function indexPage() {
  const data = JSON.stringify({ ROOMS, MODULES }).replace(/</g, "\\u003c");
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="favicon.ico"><title>Sanal hastane · Tıbbi Cihaz Atölyesi</title>
${THEME_HEAD}<style>${ISO_CSS}${tokensCss("")}${PAGE_CSS}</style><link rel="stylesheet" href="app/hospital.css">
<script type="importmap">{"imports":{"three":"./vendor/three/three.module.js","three/addons/":"./vendor/three/addons/"}}</script></head>
<body class="iso" data-theme="dark">${THEME_BODY}
<div class="app">
  <header class="bar">
    <a href="#" class="brand" id="btn-home"><strong>Tıbbi Cihaz Atölyesi</strong></a>
    <span class="edu" role="note">${WARN}</span>
    ${THEME_BTN}
  </header>
  <div class="context">
    <a id="back" href="#" hidden></a>
    <nav id="floors" aria-label="Hastane katları" hidden></nav>
    <h1 id="place" tabindex="-1">Bir oda seç</h1>
    <button id="reset-view" type="button" aria-label="Görünümü sıfırla" title="Görünümü sıfırla">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3.5 9a9 9 0 1 1 .5 8"/></svg>
    </button>
  </div>
  <div class="view">
    <canvas id="scene" aria-label="Sanal hastane. Sürükleyerek döndür veya iki parmakla yakınlaştır."></canvas>
    <svg id="leaders" aria-hidden="true"></svg>
    <nav id="markers" aria-label="Odalar"></nav>
    <span id="model-label" hidden></span>
  </div>
  <section id="panel" aria-label="Öğrenme seçenekleri">
    <div id="panel-body"><p>Hastane hazırlanıyor…</p><noscript><a href="kullanim.html">Kullanım dersleri</a></noscript></div>
  </section>
</div>
<div id="tip" hidden></div>
<script type="application/json" id="hastane-data">${data}</script>
<script type="module" src="app/main.js"></script></body></html>`;
  written.push(write("index.html", html));
  const plate = hastanePlate();
  const body = `<h1>Kat planı (2B)</h1><p class="lead">Giriş katındaki odalara plandan, üst katlardaki odalara listeden ulaşabilirsin. <a href="index.html">3B hastaneye dön</a></p>
  <p>${[1,2,3].map(n=>`<a href="#plan-${n}">${n}. kat</a>`).join(" · ")}</p><h2>Giriş katı</h2>${plate.body.replace(/href="#oda-/g, 'href="index.html#oda-')}
  ${[1,2,3].map(n=>`<h2 id="plan-${n}"><a href="index.html#kat-${n}">${n}. kat</a></h2>
  <div class="cards">${directory.filter(r=>r.floor===n).map(r=>`<a href="index.html#oda-${r.id}"><b>${esc(r.ad)}</b><span>${r.cihazlar.map(c=>esc(c.ad)).join(" · ")}</span></a>`).join("")}</div>`).join("")}`;
  written.push(write("harita.html", page({ title: "Kat planı", body, script: kitScript() + plate.live.replace(/location\.hash = "oda-" \+ current/, 'location.href = "index.html#oda-" + current'), module: true, extraCss: plate.css + "\n@media(max-width:860px),(max-height:530px) and (pointer:coarse){h2[id^=plan-]{break-before:column}}" })));
}

// Yapım atölyesindeki kit kimlikleri (kits.js metninden okunur; dosya Three.js ister, Node'da çalışmaz).
const KIT_IDS = new Set([...readFileSync(join(SITE, "app", "kits.js"), "utf8").matchAll(/kit\(\{ id: "(m\d\d)"/g)].map((m) => m[1]));
function docPages(slug) {
  const dir = join(ROOT, "docs", slug);
  const no = MODULES.find((m) => m.slug === slug).no, kitId = "m" + String(no).padStart(2, "0");
  const room = no === 0 ? "atolye" : (ROOMS.find((r) => r.cihazlar.some((c) => c.modul === no)) || { id: "atolye" }).id;
  const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
  const link = (href) => {
    if (/^https?:/.test(href)) return href;
    // MODÜL 16 tasarım dosyası dhf/ klasöründedir. Sitede m16-kalite-mevzuat/ altına yazılır (README → tasarim).
    const dhf = href.match(/^\.\.\/\.\.\/dhf\/(.+)\.md$/);
    if (dhf) return (dhf[1] === "README" ? "tasarim" : dhf[1]) + ".html";
    if (href.endsWith(".md")) return href.replace(/\.md$/, ".html").replace(/^README\.html$/, "index.html");
    return `${REPO}/blob/main/docs/${slug}/${href}`;
  };
  for (const f of files) {
    const src = readFileSync(join(dir, f), "utf8");
    const title = (src.match(/^#\s+(.*)$/m) || [, f])[1];
    let body = markdown(src, link);
    if (f === "README.md") {
      const lessons = files.filter((x) => x !== "README.md").sort().map((x) => {
        const t = (readFileSync(join(dir, x), "utf8").match(/^#\s+(.*)$/m) || [, x])[1];
        return `<a href="${x.replace(/\.md$/, ".html")}"><b>${esc(t.split("·")[0].trim())}</b><span>${esc(t.split("·").slice(1).join("·").trim())}</span></a>`;
      });
      const sims = SIMS.filter((x) => x.modul === no).map((x) => `<a href="../sim/${x.file}"><b>Simülatör</b><span>${esc(x.ad)} (tarayıcıda)</span></a>`);
      const kitCard = KIT_IDS.has(kitId) ? [`<a href="../yap/${kitId}.html"><b>Yapım atölyesi (3B)</b><span>Modeli parça parça kur</span></a>`] : [];
      for (const d of DEVICE_META.filter(d => d.modul === no)) {
        kitCard.push(`<a href="../cihaz/${d.id}.html#kullanim"><b>${esc(d.ad)}</b><span>Adım adım kullanım</span></a>`);
      }
      const hardware = join(ROOT, "hardware", slug);
      const resources = [];
      const bom = join(hardware, "bom.csv");
      if (existsSync(bom)) {
        write(slug + "/malzemeler.csv", readFileSync(bom, "utf8"));
        resources.push('<a href="malzemeler.csv" download>Malzeme listesini indir (CSV)</a>');
      }
      const wiring = join(hardware, "wiring.md");
      if (existsSync(wiring)) {
        const diagram = '<p><a href="index.html">Modül rehberine dön</a></p>' + markdown(readFileSync(wiring, "utf8"), link);
        written.push(write(slug + "/baglantilar.html", page({title:"Bağlantı tablosu",depth:1,body:diagram,wide:false})));
        resources.push('<a href="baglantilar.html">Bağlantı tablosunu aç</a>');
      }
      const prefix = slug.split("-")[0] + "-";
      const nb = readdirSync(join(ROOT, "notebooks")).find(file => file.startsWith(prefix) && file.endsWith(".ipynb"));
      if (nb) resources.push('<a href="' + REPO + '/blob/main/notebooks/' + nb + '">Python notebook</a>');
      const fw = readdirSync(join(ROOT, "firmware")).find(file => file.startsWith(prefix));
      if (fw) resources.push('<a href="' + REPO + '/tree/main/firmware/' + fw + '">ESP32 programı</a>');
      if (resources.length) body = body.replace(/<h2 id="e-kod">/, '<section><h3>Deney dosyaları ve bağlantılar</h3><ul>' + resources.map(h => '<li>'+h+'</li>').join("") + '</ul></section>$&');
      body = body.replace(/<h2 id="a-klinikte">/, `<div class="cards">${[...lessons, ...sims, ...kitCard].join("")}</div>$&`);
    }
    const nav = `<p><a href="index.html">MODÜL ${no} ana sayfası</a> · <a href="../rehber.html">Bütün modüller</a> · <a href="../index.html#oda-${room}">Hastanedeki odası (3B)</a>${KIT_IDS.has(kitId) ? ` · <a href="../yap/${kitId}.html">Modeli parça parça kur (3B)</a>` : ""}</p>`;
    written.push(write(`${slug}/${f === "README.md" ? "index.html" : f.replace(/\.md$/, ".html")}`, page({ title, depth: 1, body: nav + body, wide: false })));
  }
}

function simPage() {
  const body = `
<h1>Sinyal laboratuvarı</h1>
<p class="lead">Bir sinyal üret, gürültü ekle, filtrele. Sonucu zamanda ve frekansta gör.</p>
<p>Hesap, <code>notebooks/m00-sinyal.ipynb</code> ile aynıdır. Ders: <a href="../m00-temel-beceriler/06-sinyal-isleme.html">0.6 Sinyal işleme</a>.</p>
<div class="sim">
<div id="rms" aria-live="polite"></div>
<canvas id="time" aria-label="Zaman grafiği: gri ince çizgi ham sinyal, orta gri asıl sinyal, kalın çizgi filtre çıkışı"></canvas>
<canvas id="spec" aria-label="Spektrum grafiği, desibel"></canvas>
<div class="ctl">
<label>Şebeke gürültüsü (50 Hz) genliği <output id="v-mains"></output><input id="mains" type="range" min="0" max="1.5" step="0.05" value="0.4"></label>
<label>Taban kayması (0,15 Hz) genliği <output id="v-drift"></output><input id="drift" type="range" min="0" max="1.5" step="0.05" value="0.8"></label>
<label>Beyaz gürültü <output id="v-white"></output><input id="white" type="range" min="0" max="0.8" step="0.01" value="0.15"></label>
<label>Asıl sinyal frekansı <output id="v-f0"></output><input id="f0" type="range" min="0.5" max="3" step="0.05" value="1.2"></label>
<label>Yüksek geçiren kesimi <output id="v-hp"></output><input id="hp" type="range" min="0.1" max="3" step="0.1" value="0.5"></label>
<label>Alçak geçiren kesimi <output id="v-lp"></output><input id="lp" type="range" min="1" max="40" step="1" value="15"></label>
<label>Örnekleme frekansı (fs) <output id="v-fs"></output><input id="fs" type="range" min="60" max="1000" step="10" value="500"></label>
<label class="chk"><input id="hpOn" type="checkbox" checked> Yüksek geçiren açık</label>
<label class="chk"><input id="notchOn" type="checkbox" checked> Çentik (50 Hz) açık</label>
<label class="chk"><input id="lpOn" type="checkbox" checked> Alçak geçiren açık</label>
<label class="chk"><input id="showRaw" type="checkbox" checked> Ham sinyali göster</label>
</div>
</div>
<h2>Dene</h2>
<ol>
<li>Üç filtreyi kapat. RMS hata değerini oku.</li>
<li>Filtreleri tek tek aç. Her filtre spektrumda hangi tepeyi siler?</li>
<li>Alçak geçiren kesimini 1 Hz yap. Kalın çizginin genliği neden küçülür?</li>
<li>Örnekleme frekansını 80 Hz yap ve çentik filtreyi kapat. 50 Hz tepesi spektrumda nerede görünür? Bu olayın adı örtüşmedir.</li>
</ol>`;
  const app = readFileSync(join(SITE, "sim", "sinyal-app.js"), "utf8");
  const dsp = readFileSync(join(SITE, "sim", "dsp.js"), "utf8");
  const script = dsp.replace(/^export /gm, "") + "\nconst d = { makeSignal, filtfilt, chain, spectrum, rmsBetween };\n" + app.replace(/^import .*$/m, "");
  written.push(write("sim/sinyal.html", page({ title: "Sinyal laboratuvarı", depth: 1, body, script, module: true })));
}

// Simülatörler: her biri bir modüle bağlıdır. Sayfa düz HTML, betik tek dosyada (ES modülleri birleştirilir).
export const SIMS = [
  { file: "ventilator.html", ad: "Test balonu", modul: 9, ozet: "Basınç, akış ve kaçak alarmını iki dolum modunda karşılaştır." },
  { file: "sinyal.html", ad: "Sinyal laboratuvarı", modul: 0, ozet: "Sinyal üret, gürültü ekle, filtrele, spektrumu gör." },
  { file: "atesolcer.html", ad: "Ateşölçer simülatörü", modul: 1, ozet: "Işınım, yayınım katsayısı, görüş alanı ve kalibrasyon." },
  { file: "oksimetre.html", ad: "Nabız oksimetre simülatörü", modul: 2, ozet: "Işık sinyali, süzgeç, atım bulma, R oranı ve SpO2." },
  { file: "ekg.html", ad: "EKG simülatörü", modul: 3, ozet: "P-QRS-T dalgası, 50 Hz gürültü, çentik süzgeç, Pan-Tompkins QRS bulma." },
  { file: "steteskop.html", ad: "Elektronik steteskop simülatörü", modul: 4, ozet: "Kalp sesleri, canlı spektrogram, S1 ve S2 ayırma, üfürüm." },
  { file: "tansiyon.html", ad: "Tansiyon simülatörü", modul: 5, ozet: "Manşon basıncı, salınım zarfı, SYS/MAP/DIA, 200 mmHg güvenlik bekçisi." },
  { file: "monitor.html", ad: "Hasta başı monitörü simülatörü", modul: 6, ozet: "Canlı eğriler, üç öncelikli alarm, onay ve ses duraklaması, alarm yorgunluğu." },
  { file: "spirometre.html", ad: "Spirometre simülatörü", modul: 7, ozet: "Akış-hacim ve hacim-zaman eğrisi, FEV1, FVC, PEF, BTPS, 3 L şırınga kalibrasyonu (±%5)." },
  { file: "pompa.html", ad: "Şırınga pompası simülatörü", modul: 8, ozet: "Hız (mL/sa), adım hızı, verilen hacim, trompet eğrisi, tıkanma alarmı ve bolus. Sadece su." },
  { file: "ritim.html", ad: "Ritim ve iki faz", modul: 10, ozet: "Sentetik ritimleri karşılaştır. Sanal enerji hesabını dene." },
  { file: "sonar.html", ad: "Havada yankı haritası", modul: 11, ozet: "Açıyı ve yankı süresini bir noktaya dönüştür." },
  { file: "optik-bt.html", ad: "Işıkla kesit laboratuvarı", modul: 12, ozet: "Açı sayısını değiştir, sinogramdan kesit oluştur." },
  { file: "mr.html", ad: "MR kontrast laboratuvarı", modul: 13, ozet: "Doku kontrastı ve eksik k-uzayı satırlarının kesite etkisi." },
  { file: "emisyon.html", ad: "Gama kamera ve PET", modul: 14, ozet: "Sentetik odakta yarı ömür, rastlantısal çiftler ve PET kesiti." },
  { file: "isi.html", ad: "Isı haznesi laboratuvarı", modul: 15, ozet: "PID çıkışı, kapak açılması ve bir saatlik kabul aralığı." },
];
// ES modüllerini tek betikte birleştirir. "import * as ad from './x.js'" satırı ad = { dışa aktarılanlar } nesnesine dönüşür.
function bundle(files, app) {
  let out = "";
  const names = {};
  for (const f of files) {
    const src = readFileSync(join(SITE, "sim", f), "utf8");
    names[f] = [...src.matchAll(/^export (?:async )?(?:function|let|class) (\w+)/gm)].map((m) => m[1]);
    // "export const a = 1, b = 2;" satırındaki bütün adlar alınır.
    for (const m of src.matchAll(/^export const (.+)$/gm)) for (const n of m[1].matchAll(/(?:^|,\s*)(\w+)\s*=(?![=>])/g)) names[f].push(n[1]);
    out += src.replace(/^import .*$/gm, "").replace(/^export /gm, "") + "\n";
  }
  const appSrc = readFileSync(join(SITE, "sim", app), "utf8").replace(/^import \* as (\w+) from "\.\/([\w-]+\.js)";$/gm, (_, ns, f) => `const ${ns} = { ${names[f].join(", ")} };`).replace(/^import .*$/gm, "");
  return out + appSrc;
}
function atesolcerPage() {
  const body = `
<h1>Ateşölçer simülatörü</h1>
<p class="lead">Temassız ateşölçer cismin yaydığı kızılötesi ışınımı ölçer. Ayarları değiştir. Ekranın gösterdiği değer ile gerçek sıcaklık arasındaki farkı izle.</p>
<p>Hesap <code>notebooks/m01-atesolcer.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m01-atesolcer/index.html">MODÜL 1</a>.</p>
<div class="sim ir">
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div id="screen-t" class="big">--</div><div class="unit">°C</div><div id="screen-a" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="polite"></div>
</div>
<canvas id="spec" aria-label="Planck eğrileri: cisim ve ortam ışınımı, sensör bandı gölgeli"></canvas>
<canvas id="dist-plot" aria-label="Hata ile uzaklık ilişkisi. Yeşil bant ±0,3 °C"></canvas>
<div class="ctl">
<label>Cismin gerçek sıcaklığı <output id="v-tObj"></output><input id="tObj" type="range" min="25" max="45" step="0.1" value="37"></label>
<label>Ortam sıcaklığı <output id="v-tAmb"></output><input id="tAmb" type="range" min="5" max="40" step="0.5" value="22"></label>
<label>Yüzey türü <select id="surface"><option value="">seç…</option><option value="deri">insan derisi (0,98)</option><option value="kap">siyah boyalı kap içi (0,99)</option><option value="su">su yüzeyi (0,96)</option><option value="kagit">mat kâğıt (0,93)</option><option value="metal">parlak metal (0,10)</option></select></label>
<label>Yüzeyin gerçek ε değeri <output id="v-epsTrue"></output><input id="epsTrue" type="range" min="0.05" max="1" step="0.01" value="0.98"></label>
<label>Programa yazılan ε (config.h EMISSIVITY) <output id="v-epsSet"></output><input id="epsSet" type="range" min="0.5" max="1" step="0.01" value="0.98"></label>
<label>Sensör ile yüzey arası uzaklık <output id="v-dist"></output><input id="dist" type="range" min="0.5" max="30" step="0.5" value="2"></label>
<label>Hedefin çapı <output id="v-target"></output><input id="target" type="range" min="1" max="12" step="0.5" value="5"></label>
<label>Görüş alanı (FOV) <select id="fov"><option value="5">5° (dar, örnek DCI)</option><option value="35">35°</option><option value="90" selected>90° (yaygın GY-906 BAA)</option></select></label>
<label>Kalibrasyon kazancı (CAL_GAIN) <output id="v-gain"></output><input id="gain" type="range" min="0.95" max="1.05" step="0.001" value="1"></label>
<label>Kalibrasyon kayması (CAL_OFFSET) <output id="v-offset"></output><input id="offset" type="range" min="-2" max="2" step="0.01" value="0"></label>
</div>
</div>
<h2>Dene</h2>
<ol>
<li>Uzaklığı 2 cm'den 15 cm'ye çıkar. FOV 90° iken hata neden büyür? FOV 5° seç ve tekrar dene.</li>
<li>Yüzey türünü "parlak metal" yap. Sensör neden ortam sıcaklığına yakın bir değer okur?</li>
<li>Gerçek ε 0,98 iken programa 1,00 yaz. Ortamı 10 °C ve 35 °C yap. Hangisinde hata büyük?</li>
<li>Planck grafiğinde cisim sıcaklığını 25 °C'den 45 °C'ye çıkar. Tepe dalga boyu hangi yöne kayar?</li>
<li>Kayma (CAL_OFFSET) değerini +0,40 yap. Bu hata su banyosu kalibrasyonunda nasıl görünür?</li>
</ol>`;
  const css = `.sim.ir canvas{height:240px;margin-top:10px}.irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:stretch}.oled{background:#05080c;color:#e8f0f4;border-radius:8px;padding:10px 14px;min-width:210px;font-family:var(--anatomy-mono);position:relative}.oled .big{font-size:44px;font-weight:700;line-height:1}.oled .unit{position:absolute;left:150px;top:12px}.oled .amb{font-size:13px;margin-top:6px}.oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}.out{flex:1;min-width:260px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--anatomy-faint);padding:4px 0}.out b{font-family:var(--anatomy-mono);color:var(--anatomy-strong)}.out b.ok{color:var(--anatomy-green)}.out b.bad{color:var(--anatomy-red)}.ctl select{font:inherit;padding:4px}`;
  written.push(write("sim/atesolcer.html", page({ title: "Ateşölçer simülatörü", depth: 1, body, script: bundle(["ir.js", "plot.js"], "atesolcer-app.js"), module: true, extraCss: css })));
}
function oksimetrePage() {
  const body = `
<h1>Nabız oksimetre simülatörü</h1>
<p class="lead">Parmaktan geçen kırmızı ve kızılötesi (IR) ışık her kalp atımında biraz azalır. Model bu küçük dalgadan nabzı ve R oranını bulur. Ayarları değiştir. Ekranı izle.</p>
<p>Hesap <code>notebooks/m02-nabiz-oksimetre.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m02-nabiz-oksimetre/index.html">MODÜL 2</a>. SpO2 değeri eğitim içindir. Gerçek cihaz kan gazı ile kalibre edilir. Bu model edilmez.</p>
<div class="sim ox">
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div class="lbl">NABIZ</div><div id="screen-hr" class="big">--</div><div id="screen-l2" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="off"></div>
</div>
<canvas id="raw" aria-label="Ham sinyal: IR ve kırmızı ışık, son 6 saniye"></canvas>
<p class="cap"><b>1. Ham sinyal.</b> <span class="k">siyah</span> IR (880 nm), <span class="r">kırmızı</span> kırmızı ışık (660 nm). Her renk kendi ortalamasına göre yüzde olarak çizilir. Işık her atımda azalır.</p>
<canvas id="pulse" aria-label="Süzülmüş nabız dalgası, eşik çizgisi ve bulunan atımlar"></canvas>
<p class="cap"><b>2. Süzülmüş ve ters çevrilmiş IR.</b> Mavi: nabız dalgası. Gri kesikli: eşik (zarfın %50'si). Yeşil kesikli: bulunan atım.</p>
<canvas id="rcurve" aria-label="R oranından SpO2 hesabı. Kırmızı çizgi şu anki R"></canvas>
<p class="cap"><b>3. R oranından SpO2.</b> Mavi: ders kitabı doğrusu SpO2 ≈ 110 − 25 × R (eğitim). Kırmızı kesikli: şu anki R.</p>
<div class="ctl">
<label>Hazır durum <select id="preset"><option value="">seç…</option><option value="temiz">dinlenme, sıcak el</option><option value="kosu">koşudan sonra</option><option value="hareket">parmak hareket ediyor</option><option value="soguk">soğuk el (zayıf nabız)</option><option value="dusuk">düşük oksijen (yüksek dağ)</option></select></label>
<label><input id="finger" type="checkbox" checked> Parmak sensörün üstünde</label>
<label>Gerçek nabız <output id="v-hr"></output><input id="hr" type="range" min="40" max="180" step="1" value="72"></label>
<label>Gerçek SpO2 <output id="v-spo2"></output><input id="spo2" type="range" min="70" max="100" step="1" value="97"></label>
<label>Perfüzyon indeksi (PI: atımlı ışık / sabit ışık) <output id="v-pi"></output><input id="pi" type="range" min="0.2" max="5" step="0.1" value="2"></label>
<label>Elektriksel gürültü <output id="v-noise"></output><input id="noise" type="range" min="0" max="1" step="0.05" value="0"></label>
<label>Parmak hareketi <output id="v-motion"></output><input id="motion" type="range" min="0" max="1.5" step="0.05" value="0"></label>
<label>Hız <select id="speed"><option value="1" selected>gerçek zaman</option><option value="0.25">1/4 yavaş</option></select></label>
<button id="pause" type="button">Durdur</button>
</div>
</div>
<h2>Dene</h2>
<ol>
<li>"Parmak sensörün üstünde" kutusunu kaldır. Ekran ne der? Kutuyu geri işaretle. Değerin gelmesi neden birkaç saniye sürer?</li>
<li>Perfüzyon indeksini 0,3 yap ve gürültüyü 0,3 yap. Model neden sayı göstermez? Yanlış sayı göstermek neden daha kötüdür?</li>
<li>Hareketi 0,8 yap. Ham sinyalde ne görürsün? R oranı ve SpO2 nasıl değişir?</li>
<li>Gerçek SpO2 değerini 97'den 85'e indir. Ham sinyalde kırmızı dalga mı, IR dalga mı büyür?</li>
<li>Nabzı 180 yap. İkinci küçük tepe (dikrotik dalga) neden atım sayılmaz?</li>
</ol>`;
  const css = `.sim.ox canvas{height:210px;margin-top:10px}.irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:stretch}.oled{background:#05080c;color:#e8f0f4;border-radius:8px;padding:10px 14px;min-width:210px;font-family:var(--anatomy-mono)}.oled .lbl{font-size:12px}.oled .big{font-size:44px;font-weight:700;line-height:1}.oled .amb{font-size:13px;margin-top:6px}.oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}.out{flex:1;min-width:260px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--anatomy-faint);padding:4px 0}.out b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);text-align:right}.out b.ok{color:var(--anatomy-green)}.out b.bad{color:var(--anatomy-red)}.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}.cap{font-size:13px;color:var(--anatomy-muted);margin:4px 0 0}.cap .k{color:var(--anatomy-strong);font-weight:700}.cap .r{color:var(--anatomy-red);font-weight:700}`;
  written.push(write("sim/oksimetre.html", page({ title: "Nabız oksimetre simülatörü", depth: 1, body, script: bundle(["ppg.js", "plot.js"], "oksimetre-app.js"), module: true, extraCss: css })));
}
function ekgPage() {
  const body = `
<h1>EKG simülatörü</h1>
<p class="lead">Kalbin elektrik sinyali cilde ulaşır. Elektrotlar bu çok küçük voltajı alır. Gürültü ekle, süzgeci aç ve kapat. Pan-Tompkins algoritmasının her QRS'i nasıl bulduğunu izle.</p>
<p>Hesap <code>notebooks/m03-ekg.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m03-ekg/index.html">MODÜL 3</a>. Model ritim yorumu yapmaz.</p>
<div class="sim ox">
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div class="lbl">KALP HIZI</div><div id="screen-hr" class="big">--</div><div id="screen-l2" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="off"></div>
</div>
<canvas id="mon" aria-label="Monitör: süzülmüş EKG, son 5 saniye; kırmızı kesikli çizgi bulunan R tepesi"></canvas>
<p class="cap"><b>1. Monitör.</b> Yeşil: ekran süzgecinden (0,5–40 Hz) geçen EKG. Gri: ham sinyal (isteğe bağlı). Kırmızı kesikli: bulunan R tepesi.</p>
<canvas id="pt" aria-label="Pan-Tompkins kayan pencere çıkışı ve eşik"></canvas>
<p class="cap"><b>2. Pan-Tompkins.</b> Mavi: 5–15 Hz süzgeç, türev, kare ve 150 ms kayan pencere sonrası sinyal. Kırmızı kesikli: EŞİK1. Tümsek eşiği geçince QRS sayılır.</p>
<div class="ctl">
<label>Ritim <select id="rhythm"><option value="normal">düzenli (sinüs ritmi)</option><option value="duzensiz">düzensiz aralıklar</option><option value="ves">her 5. atım erken ventrikül atımı (VES)</option></select></label>
<label>Kalp hızı <output id="v-hr"></output><input id="hr" type="range" min="40" max="200" step="1" value="72"></label>
<label>50 Hz şebeke gürültüsü <output id="v-mains"></output><input id="mains" type="range" min="0" max="0.5" step="0.01" value="0"></label>
<label>Taban kayması (solunum) <output id="v-wander"></output><input id="wander" type="range" min="0" max="1" step="0.05" value="0"></label>
<label>Kas gürültüsü (EMG) <output id="v-emg"></output><input id="emg" type="range" min="0" max="0.4" step="0.01" value="0"></label>
<label><input id="notch" type="checkbox" checked> 50 Hz çentik süzgeci açık (NOTCH_ON)</label>
<label><input id="showraw" type="checkbox"> Ham sinyali de göster</label>
<label><input id="off" type="checkbox"> Elektrot çıktı</label>
<label>Hız <select id="speed"><option value="1" selected>gerçek zaman</option><option value="0.25">1/4 yavaş</option></select></label>
<button id="pause" type="button">Durdur</button>
</div>
</div>
<h2>Dene</h2>
<ol>
<li>Monitörde bir atımın P, QRS ve T dalgasını bul. Hangisi en dik ve en kısa süreli?</li>
<li>50 Hz gürültüyü 0,30 mV yap. Çentik süzgecini kapat ve aç. Ekranda ne değişir? Kalp hızı değişir mi? Neden?</li>
<li>Taban kaymasını 0,8 mV yap ve "Ham sinyali de göster" kutusunu işaretle. Ekran süzgeci kaymayı nasıl siler?</li>
<li>Ritmi "erken ventrikül atımı" yap. Erken atımın QRS'i normal atımdan nasıl farklıdır? Algoritma onu da sayar mı?</li>
<li>"Elektrot çıktı" kutusunu işaretle ve sonra kaldır. Kalp hızı neden hemen gelmez?</li>
</ol>`;
  const css = `.sim.ox canvas{height:220px;margin-top:10px}.irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:stretch}.oled{background:#05080c;color:#e8f0f4;border-radius:8px;padding:10px 14px;min-width:210px;font-family:var(--anatomy-mono)}.oled .lbl{font-size:12px}.oled .big{font-size:44px;font-weight:700;line-height:1;color:#5fe08a}.oled .amb{font-size:13px;margin-top:6px}.oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}.out{flex:1;min-width:260px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--anatomy-faint);padding:4px 0}.out b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);text-align:right}.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}.cap{font-size:13px;color:var(--anatomy-muted);margin:4px 0 0}`;
  written.push(write("sim/ekg.html", page({ title: "EKG simülatörü", depth: 1, body, script: bundle(["ecg.js", "plot.js"], "ekg-app.js"), module: true, extraCss: css })));
}
function steteskopPage() {
  const body = `
<h1>Elektronik steteskop simülatörü</h1>
<p class="lead">Steteskop kalbin kapakçıklarının kapanma seslerini toplar. Mikrofon bu sesi sayıya çevirir. Spektrogramda S1 ve S2'yi ayrı lekeler olarak gör. Sesi dinle.</p>
<p>Hesap <code>notebooks/m04-steteskop.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m04-steteskop/index.html">MODÜL 4</a>. Model üfürüm veya hastalık yorumu yapmaz.</p>
<div class="sim ox">
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div class="lbl">KALP HIZI</div><div id="screen-hr" class="big">--</div><div id="screen-l2" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="off"></div>
</div>
<canvas id="wave" aria-label="Ham kalp sesi, son 4 saniye"></canvas>
<p class="cap"><b>1. Ham ses.</b> Mikrofonun duyduğu ses: kalp sesleri, solunum ve gürültü birlikte.</p>
<canvas id="spec" class="spec" aria-label="Canlı spektrogram, 0–300 Hz, son 4 saniye"></canvas>
<p class="cap"><b>2. Spektrogram (0–300 Hz).</b> Yatay: zaman. Dikey: frekans. Parlaklık: güç. S1 (yaklaşık 50 Hz) ve S2 (yaklaşık 80 Hz) ayrı lekelerdir.</p>
<canvas id="env" aria-label="Zarf ve adlandırılan S1, S2 sesleri"></canvas>
<p class="cap"><b>3. Zarf.</b> 25–150 Hz süzgeçten sonra sesin büyüklüğü. Kırmızı: S1. Yeşil: S2. Ad, bir sonraki ses gelince belli olur.</p>
<div class="ctl">
<label>Kalp hızı <output id="v-hr"></output><input id="hr" type="range" min="40" max="150" step="1" value="72"></label>
<label>Sistolik üfürüm (sentetik) <output id="v-murmur"></output><input id="murmur" type="range" min="0" max="0.5" step="0.01" value="0"></label>
<label>Solunum sesi <output id="v-breath"></output><input id="breath" type="range" min="0" max="1" step="0.05" value="0.2"></label>
<label>Ortam gürültüsü <output id="v-noise"></output><input id="noise" type="range" min="0" max="0.6" step="0.02" value="0.05"></label>
<label>Hız <select id="speed"><option value="1" selected>gerçek zaman</option><option value="0.25">1/4 yavaş</option></select></label>
<button id="play" type="button">Sesi dinle (4 s, kulaklık)</button>
<button id="pause" type="button">Durdur</button>
</div>
</div>
<h2>Dene</h2>
<ol>
<li>Spektrogramda bir atımın S1 ve S2 lekesini bul. Hangisi daha alçak frekanslıdır?</li>
<li>Kalp hızını 60'tan 140'a çıkar. Sistol ve diyastol nasıl değişir? Hangisi daha çok kısalır?</li>
<li>Üfürümü 0,30 yap. Spektrogramda S1 ile S2 arası ne olur? Algoritma S1 ve S2'yi hâlâ ayırır mı?</li>
<li>Solunum sesini 1,00 yap. Ham seste ne değişir? Zarf neden az değişir?</li>
<li>"Sesi dinle" düğmesine bas. Kulaklıkla iki sesi ("lub-dub") duy.</li>
</ol>`;
  const css = `.sim.ox canvas{height:200px;margin-top:10px}.sim.ox canvas.spec{height:170px;background:#000;border-radius:6px}.irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:stretch}.oled{background:#05080c;color:#e8f0f4;border-radius:8px;padding:10px 14px;min-width:210px;font-family:var(--anatomy-mono)}.oled .lbl{font-size:12px}.oled .big{font-size:44px;font-weight:700;line-height:1}.oled .amb{font-size:13px;margin-top:6px;min-height:16px}.oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}.out{flex:1;min-width:260px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--anatomy-faint);padding:4px 0}.out b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);text-align:right}.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}.cap{font-size:13px;color:var(--anatomy-muted);margin:4px 0 0}`;
  written.push(write("sim/steteskop.html", page({ title: "Elektronik steteskop simülatörü", depth: 1, body, script: bundle(["pcg.js", "plot.js"], "steteskop-app.js"), module: true, extraCss: css })));
}
function tansiyonPage() {
  const body = `
<h1>Tansiyon simülatörü</h1>
<p class="lead">Manşon kolu sıkar, sonra basınç yavaşça düşer. Her kalp atımı manşon basıncında küçük bir salınım oluşturur. Salınımın büyüklüğü ortalama arter basıncında (MAP) en büyüktür. Sistolik ve diyastolik değer, salınım zarfından hesaplanır.</p>
<p>Hesap <code>notebooks/m05-tansiyon.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m05-tansiyon/index.html">MODÜL 5</a>. Sentetik veri kullanılır. Bu simülatörün sonucu kimsenin kan basıncı değildir.</p>
<div class="sim ox">
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div class="lbl">SYS/DIA mmHg</div><div id="screen-v" class="big">--/--</div><div id="screen-l2" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="off"></div>
</div>
<canvas id="press" aria-label="Manşon basıncı"></canvas>
<p class="cap"><b>1. Manşon basıncı.</b> Şişirme (12 mmHg/s), sonra kontrollü boşaltma. Kırmızı bant: 200 mmHg üstü; yazılım buraya çıkmaz (B1 kural 6).</p>
<canvas id="osc" aria-label="Salınım"></canvas>
<p class="cap"><b>2. Salınım.</b> 0,5–5 Hz süzgeçten sonra her atımın manşondaki izi.</p>
<canvas id="env" aria-label="Salınım zarfı ve SYS, MAP, DIA"></canvas>
<p class="cap"><b>3. Salınım zarfı.</b> Her nokta bir atımın genliğidir. MAP en büyük genlikte; SYS en büyüğün %55'inde, DIA %85'inde (sabit oran yöntemi; oranlar modelin seçimidir, ÖNERİ).</p>
<div class="ctl">
<label>Sentetik sistolik <output id="v-sys"></output><input id="sys" type="range" min="90" max="190" step="1" value="120"></label>
<label>Sentetik diyastolik <output id="v-dia"></output><input id="dia" type="range" min="50" max="120" step="1" value="80"></label>
<label>Nabız <output id="v-hr"></output><input id="hr" type="range" min="45" max="140" step="1" value="72"></label>
<label>Şişirme hedefi <output id="v-target"></output><input id="target" type="range" min="120" max="260" step="5" value="170"></label>
<label>Boşaltma hızı <output id="v-rate"></output><input id="rate" type="range" min="1" max="8" step="0.5" value="3"></label>
<label>Gürültü <output id="v-noise"></output><input id="noise" type="range" min="0" max="0.6" step="0.02" value="0.1"></label>
<label>Hız <select id="speed"><option value="1">gerçek zaman</option><option value="4" selected>4 kat hızlı</option></select></label>
<label class="chk"><input id="test" type="checkbox"> Güvenlik testi: 180 mmHg hedef sınırını kaldır</label>
<button id="go" type="button">Ölçümü başlat</button>
<button id="move" type="button">Kolu oynat</button>
<button id="halt" type="button">Durdur (valfi aç)</button>
</div>
</div>
<h2>Dene</h2>
<ol>
<li>Ölçümü başlat. Salınım hangi manşon basıncında en büyüktür? Bu değer MAP'tir.</li>
<li>Boşaltma hızını 8 mmHg/s yap. Kaç atım bulunur? Sonuç neden kabalaşır?</li>
<li>Nabzı 45'e indir. Atımlar arasında basınç ne kadar düşer? Bunun SYS ve DIA hassasiyetine etkisi nedir?</li>
<li>Ölçüm sırasında "Kolu oynat" düğmesine bas. Ekranda ne yazar? Neden?</li>
<li>"Güvenlik testi" kutusunu işaretle. Şişirme hedefini 260 yap ve başlat. Basınç nerede durur? Neden?</li>
</ol>`;
  const css = `.sim.ox canvas{height:200px;margin-top:10px}.irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:stretch}.oled{background:#05080c;color:#e8f0f4;border-radius:8px;padding:10px 14px;min-width:210px;font-family:var(--anatomy-mono)}.oled .lbl{font-size:12px}.oled .big{font-size:40px;font-weight:700;line-height:1.1}.oled .amb{font-size:13px;margin-top:6px;min-height:16px}.oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}.out{flex:1;min-width:260px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--anatomy-faint);padding:4px 0}.out b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);text-align:right}.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}.ctl .chk{flex-direction:row;align-items:center;gap:6px}.cap{font-size:13px;color:var(--anatomy-muted);margin:4px 0 0}`;
  written.push(write("sim/tansiyon.html", page({ title: "Tansiyon simülatörü", depth: 1, body, script: bundle(["bp.js", "plot.js"], "tansiyon-app.js"), module: true, extraCss: css })));
}
function monitorPage() {
  const body = `
<h1>Hasta başı monitörü simülatörü</h1>
<p class="lead">Monitör kalp hızını, SpO2'yi, vücut ısısını ve son tansiyon ölçümünü birlikte izler. Bir değer sınırın dışına çıkınca alarm verir. Alarmın önceliği rengi, yanıp sönmeyi ve sesi belirler.</p>
<p>Hesap <code>notebooks/m06-monitor.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m06-hasta-basi-monitoru/index.html">MODÜL 6</a>. Sentetik veri kullanılır. Eşikler eğitim seçimidir (ÖNERİ). Renk, yanıp sönme ve ses değerleri IEC 60601-1-8 standardına göre DOĞRULANMADI.</p>
<div class="sim mon">
<div id="abar" class="abar p0" role="status" aria-live="polite"><b id="a-pri"></b><span id="a-txt">Başlat düğmesine bas</span><small id="a-snd"></small></div>
<p class="w">EĞİTİM MODELİ – TANI İÇİN DEĞİL</p>
<div class="mgrid">
<div class="waves">
<div class="wv"><canvas id="ecg" aria-label="EKG dalgası (sentetik)"></canvas><span id="ecg-off" class="off" hidden>EKG ELEKTRODU ÇIKTI</span></div>
<div class="wv"><canvas id="pleth" aria-label="Pletismogram dalgası (sentetik)"></canvas><span id="pl-off" class="off" hidden>SpO2 PROBU ÇIKTI</span></div>
</div>
<div class="tiles">
<div id="t-hr" class="tile"><span>NABIZ</span><b>--</b><small>atım/dk</small></div>
<div id="t-spo2" class="tile"><span>SpO2</span><b>--</b><small>%</small></div>
<div id="t-temp" class="tile"><span>ISI</span><b>--</b><small>°C</small></div>
<div id="t-nibp" class="tile"><span>TANSİYON</span><b>--/--</b><small>mmHg</small></div>
</div>
</div>
<div class="ctl">
<label>Senaryo <select id="scen">
<option value="karisik" selected>Karışık: üç öncelik</option>
<option value="desaturasyon">SpO2 düşüşü (desatürasyon)</option>
<option value="tasikardi">Hızlanan kalp ve kıpırdama artefaktı</option>
<option value="teknik">Prob ve elektrot çıkması (teknik alarm)</option>
<option value="sinirda">Eşikte salınan SpO2 (alarm yorgunluğu)</option>
<option value="normal">Normal (alarm yok)</option>
</select></label>
<label>Hız <select id="speed"><option value="1">gerçek zaman</option><option value="10" selected>10 kat hızlı</option><option value="30">30 kat hızlı</option></select></label>
<label class="chk"><input id="smart" type="checkbox" checked> Akıllı kip: gecikme ve histerezis açık</label>
<label class="chk"><input id="snd" type="checkbox"> Sesli işaret (tarayıcı hoparlörü)</label>
<button id="go" type="button">Başlat</button>
<button id="ack" type="button" class="ackb">Onay: sesi 120 s durdur</button>
<span id="clock" class="clock">00:00 / 10:00</span>
</div>
<div class="lists">
<div><h3>Etkin alarmlar</h3><ul id="alist" class="al"></ul></div>
<div><h3>Son olaylar</h3><ul id="alog" class="al"></ul></div>
</div>
<div class="fat"><h3>Alarm yorgunluğu</h3><p id="fat-now"></p><p id="fat-all"></p></div>
<canvas id="tr1" class="trend" aria-label="Nabız ve sistolik basınç eğilimi"></canvas>
<canvas id="tr2" class="trend" aria-label="SpO2 eğilimi"></canvas>
<p class="cap"><b>Eğilim (trend).</b> Arka plandaki renkli bantlar alarm anlarıdır: kırmızı YÜKSEK, sarı ORTA, camgöbeği DÜŞÜK.</p>
</div>
<h2>Dene</h2>
<ol>
<li>"Karışık" senaryosunu başlat. DÜŞÜK, ORTA ve YÜKSEK öncelik hangi saniyelerde başlar? Renk ve yanıp sönme nasıl değişir?</li>
<li>SpO2 YÜKSEK alarmı başlayınca SpO2'nin düzelmesini bekle. Alarm neden ekranda kalır? Onay düğmesine bas.</li>
<li>Onaydan sonra ses ne kadar susar? Görsel işaret de durur mu?</li>
<li>Tansiyon alarmını 180 s onaylama. Önceliği ne olur? Bu davranışın adı yükseltmedir.</li>
<li>"Eşikte salınan SpO2" senaryosunu seç. Akıllı kip kutusunu kaldır. Ham kipte kaç alarm çıkar? Hangisi personeli daha çok yorar?</li>
<li>"Hızlanan kalp" senaryosunda 40. saniyedeki kıpırdama artefaktı akıllı kipte neden alarm yapmaz? Gecikmenin bedeli nedir?</li>
</ol>
<h2>Bu modelin sınırları</h2>
<ul>
<li>Asistoli (kalbin durması) ve ritim (aritmi) alarmı yoktur. Gerçek monitör bunları ayrı algoritmayla bulur.</li>
<li>Eşikleri hekim hastaya göre ayarlar. Buradaki sayılar sadece öğretim içindir (ÖNERİ).</li>
<li>Dalga biçimleri görünüm içindir. Alarm hesabı sadece saniyede bir gelen sayıları kullanır.</li>
</ul>`;
  const css = `.mon .abar{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:baseline;border-radius:var(--radius);padding:10px 14px;min-height:64px;font-family:var(--font-mono);border:2px solid var(--color-line);transition:none}
.abar b{font-size:14px;letter-spacing:.04em}.abar span{font-size:20px;font-weight:700;flex:1 1 220px}.abar small{font-size:13px;flex-basis:100%}
.abar.p0{background:var(--color-surface-2);color:var(--color-muted)}
.abar.p3{background:var(--color-danger);color:var(--color-bg);border-color:var(--color-danger)}
.abar.p2{background:var(--color-warn-bg);color:var(--color-warn-ink);border-color:var(--color-warn-bg)}
.abar.p1{background:var(--color-accent);color:var(--color-bg);border-color:var(--color-accent)}
.abar.off{background:var(--color-surface-2);color:var(--color-text)}
.mon .w{font:700 12px/1.2 var(--font-mono);color:var(--color-warn-ink);background:var(--color-warn-bg);display:inline-block;padding:3px 8px;border-radius:var(--radius-sm);margin:8px 0}
.mgrid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px}
.waves{min-width:0}.wv{position:relative}.mon .wv canvas{height:130px;margin:0}
.wv .off{position:absolute;left:52px;top:40px;font:700 14px var(--font-mono);color:var(--color-text);background:var(--color-accent);padding:2px 8px;border-radius:var(--radius-sm)}
.wv .off[hidden]{display:none}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start}
.tile{border:2px solid var(--color-line);border-radius:var(--radius);padding:8px 10px;display:flex;flex-direction:column;min-width:0;background:var(--color-surface-2)}
.tile span{font:12px var(--font-mono);color:var(--color-muted)}.tile b{font:700 30px/1.15 var(--font-mono);color:var(--color-text);white-space:nowrap}#t-nibp b{font-size:24px;line-height:1.4}.tile small{font-size:12px;color:var(--color-muted);overflow-wrap:anywhere}
.tile.p3{border-color:var(--color-danger)}.tile.p3 b{color:var(--color-danger)}
.tile.p2{border-color:var(--color-warn-bg);border-width:3px}
.tile.p1{border-color:var(--color-accent)}
.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}
.ackb{border:2px solid var(--color-accent)}.clock{font:14px var(--font-mono);align-self:end;color:var(--color-muted)}
.lists{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lists h3,.fat h3{font-size:16px;margin:6px 0}
.al{list-style:none;padding:0;margin:0;font-size:14px}.al li{border-left:6px solid var(--color-line);padding:4px 8px;margin:3px 0;background:var(--color-surface-2);border-radius:var(--radius-sm)}
.al li span{font:700 12px var(--font-mono);margin-right:8px}
.al li.p3{border-left-color:var(--color-danger)}.al li.p2{border-left-color:var(--color-warn-bg)}.al li.p1{border-left-color:var(--color-accent)}
.fat p{margin:4px 0;font-size:15px;font-family:var(--font-mono)}
.mon canvas.trend{height:180px;margin-top:10px}
.cap{font-size:13px;color:var(--color-muted);margin:4px 0 0}
@media (max-width:720px){.mgrid{grid-template-columns:1fr}.lists{grid-template-columns:1fr}.tile b{font-size:26px}}`;
  written.push(write("sim/monitor.html", page({ title: "Hasta başı monitörü simülatörü", depth: 1, body, script: bundle(["alarm.js", "plot.js"], "monitor-app.js"), module: true, extraCss: css })));
}
function spiroPage() {
  const body = `
<h1>Spirometre simülatörü</h1>
<p class="lead">Kişi derin nefes alır ve boruya hızlı, güçlü ve sonuna kadar üfler. Borudaki elek küçük bir basınç farkı oluşturur. Model bu farktan akışı, akışın toplamından hacmi hesaplar.</p>
<p>Hesap <code>notebooks/m07-spirometre.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m07-spirometre/index.html">MODÜL 7</a>. Sentetik veri kullanılır. Bu simülatörün sonucu kimsenin akciğer ölçümü değildir. Eğrinin biçimine bakarak tanı koyma.</p>
<div class="sim sp">
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div id="screen-lbl" class="lbl">FEV1/FVC (L)</div><div id="screen-v" class="big">--</div><div id="screen-l2" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="off"></div>
</div>
<div class="plots">
<div><canvas id="fv" aria-label="Akış-hacim eğrisi"></canvas><p class="cap"><b>Akış-hacim eğrisi.</b> Tepe (PEF) başta olur. Sonra akış hacimle azalır.</p></div>
<div><canvas id="vt" aria-label="Hacim-zaman eğrisi"></canvas><p class="cap"><b>Hacim-zaman eğrisi.</b> Kırmızı kesikli çizgi PEF teğetidir. Teğet sıfır zamanını (t0) verir. FEV1, t0'dan 1 s sonraki hacimdir. Kalibrasyonda yeşil bant 3 L ±%5'tir.</p></div>
</div>
<div class="ctl">
<label>Kip <select id="mode"><option value="test" selected>Hasta testi (sentetik kişi)</option><option value="cal">3 L şırınga ile kalibrasyon</option></select></label>
<label class="pat">Sentetik FVC <output id="v-fvc"></output><input id="fvc" type="range" min="1.5" max="6" step="0.1" value="4"></label>
<label class="pat">Sentetik FEV1/FVC <output id="v-ratio"></output><input id="ratio" type="range" min="0.4" max="0.95" step="0.01" value="0.8"></label>
<label class="pat">Sentetik PEF <output id="v-pef"></output><input id="pef" type="range" min="2" max="12" step="0.5" value="8"></label>
<label class="pat">Başlangıç süresi <output id="v-rise"></output><input id="rise" type="range" min="0.05" max="0.8" step="0.05" value="0.1"></label>
<label class="chk pat"><input id="cough" type="checkbox"> İlk saniyede öksürük</label>
<label class="syr" hidden>Şırınga itiş süresi <output id="v-dur"></output><input id="dur" type="range" min="0.4" max="8" step="0.1" value="1"></label>
<label>Eleğin tasarımdan farkı <output id="v-tube"></output><input id="tube" type="range" min="0.9" max="1.15" step="0.01" value="1.08"></label>
<label>Sensör gürültüsü <output id="v-noise"></output><input id="noise" type="range" min="0" max="1.5" step="0.05" value="0.3"></label>
<label class="chk"><input id="quad" type="checkbox" checked> Karesel düzeltme (R2)</label>
<label>Hız <select id="speed"><option value="1" selected>gerçek zaman</option><option value="3">3 kat hızlı</option></select></label>
<button id="go" type="button">Ölçümü başlat</button>
</div>
<div class="ctl pat">
<label>Oda ısısı <output id="v-tamb"></output><input id="tamb" type="range" min="15" max="35" step="1" value="22"></label>
<label>Hava basıncı <output id="v-pamb"></output><input id="pamb" type="range" min="850" max="1050" step="1" value="1013"></label>
<label>Bağıl nem <output id="v-rh"></output><input id="rh" type="range" min="10" max="100" step="5" value="50"></label>
<p class="note">BTPS çarpanı: <b id="btps-v"></b>. Akciğerdeki 37 °C nemli hava, sensörde soğur ve az yer kaplar. Model hacmi bu çarpanla büyütür. Kalibrasyonda çarpan 1'dir.</p>
</div>
<div class="ctl">
<p class="note">Kazanç: <b id="gain-v"></b>. Kalibrasyon itişinden sonra "Kazancı ayarla" düğmesi yeni kazancı hesaplar: eski kazanç × 3 L / ölçülen hacim.</p>
<button id="setgain" type="button" disabled>Kazancı ayarla</button>
<button id="resetgain" type="button">Kazancı 1 yap</button>
</div>
<h3>Şırınga itişleri</h3>
<div class="tw"><table class="cal"><thead><tr><th>İtiş</th><th>Tepe akış (L/s)</th><th>Model</th><th>Kazanç</th><th>Hacim (L)</th><th>Hata (%)</th><th>±%5</th></tr></thead><tbody id="calrows"></tbody></table></div>
</div>
<h2>Dene</h2>
<ol>
<li>Hasta testini başlat. FEV1, FVC ve FEV1/FVC kaç çıkar? Sentetik ayarla karşılaştır. Fark neden oluşur?</li>
<li>Başlangıç süresini 0,6 s yap. BEV ne olur? Ekranda ne yazar? FEV1/FVC neden yanlış büyür?</li>
<li>"İlk saniyede öksürük" kutusunu işaretle. Akış-hacim eğrisinde ne görürsün?</li>
<li>FEV1/FVC'yi 0,5 yap. Akış-hacim eğrisinin biçimi nasıl değişir? Üfleme ne kadar sürer?</li>
<li>Oda ısısını 15 °C ve 35 °C yap. BTPS çarpanı ve FVC nasıl değişir?</li>
<li>Kalibrasyon kipine geç. Kazanç 1 iken şırıngayı 1 s'de it. Hata kaç? "Kazancı ayarla" düğmesine bas ve tekrar it.</li>
<li>Şırıngayı 0,5 s ve 6 s'de it. Sonra "Karesel düzeltme" kutusunu kaldır, kalibrasyonu yenile ve aynı hızları dene. Hangisi ±%5 içinde kalır?</li>
</ol>
<h2>Bu modelin sınırları</h2>
<ul>
<li>Model sadece soluk vermeyi (ekspirasyon) ölçer. Gerçek spirometre soluk almayı da ölçer ve kapalı akış-hacim halkası çizer.</li>
<li>Yorum için yaş, boy ve cinsiyete göre referans değer gerekir. Bu model referans değer kullanmaz ve yorum yapmaz.</li>
<li>BTPS hesabı havanın sensörde oda ısısına indiğini kabul eder. Gerçek cihaz sensördeki ısıyı ölçer (ISO 26782; DOĞRULANMADI).</li>
</ul>`;
  const css = `.sp .oled{background:#05080c;color:#e8f0f4;border-radius:var(--radius);padding:10px 14px;min-width:210px;font-family:var(--font-mono)}.sp .oled .lbl{font-size:12px}.sp .oled .big{font-size:34px;font-weight:700;line-height:1.15;white-space:nowrap}.sp .oled .amb{font-size:13px;margin-top:6px;min-height:16px}.sp .oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}
.irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:stretch}.out{flex:1;min-width:240px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--color-line);padding:4px 0}.out b{font-family:var(--font-mono);color:var(--color-text);text-align:right}
.plots{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}.plots>div{min-width:0}.sp canvas{height:260px;margin:0}
.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}.ctl .chk{flex-direction:row;align-items:center;gap:6px}.sp [hidden]{display:none!important}.ctl .note{flex-basis:100%;margin:4px 0;font-size:14px;color:var(--color-text-2)}.ctl .note b{font-family:var(--font-mono);color:var(--color-text)}
.cap{font-size:13px;color:var(--color-muted);margin:4px 0 0}.sp h3{font-size:16px;margin:12px 0 6px}
table.cal{font-size:14px;font-family:var(--font-mono)}table.cal td.ok{color:var(--color-ok);font-weight:700}table.cal td.bad{color:var(--color-danger);font-weight:700}
@media (max-width:720px){.plots{grid-template-columns:1fr}.sp canvas{height:220px}}`;
  written.push(write("sim/spirometre.html", page({ title: "Spirometre simülatörü", depth: 1, body, script: bundle(["spiro.js", "plot.js"], "spiro-app.js"), module: true, extraCss: css })));
}
function pompaPage() {
  const body = `
<h1>Şırınga pompası simülatörü</h1>
<p class="lead">Step motor vidalı mili döndürür. Mil itici bloğu ilerletir. İtici şırınganın pistonunu iter ve su hortumdan çıkar. Hız (mL/sa), şırınganın iç çapından ve milin adımından adım hızına çevrilir.</p>
<p>Hesap <code>notebooks/m08-siringa-pompasi.ipynb</code> ve firmware ile aynıdır. Rehber: <a href="../m08-siringa-pompasi/index.html">MODÜL 8</a>. Model sadece su ile çalışır. Hortum insana bağlanmaz (B1 kural 5). Sayılar tasarım önerisidir (ÖNERİ); şırınga çapları markaya göre değişir (DOĞRULANMADI).</p>
<div class="sim pu">
<p class="warn">EĞİTİM MODELİ – TANI İÇİN DEĞİL · SADECE SU, İNSANA BAĞLANMAZ</p>
<div id="abar" class="abar off" role="status" aria-live="polite"><span id="a-txt">Alarm yok</span><button id="ack" type="button" disabled>Alarmı onayla (sesi kes)</button></div>
<div class="irtop">
<div class="oled" role="img" aria-label="Modelin ekranı"><div id="screen-v" class="big">--</div><div id="screen-l2" class="amb"></div><div id="screen-l3" class="amb"></div><div id="screen-l4" class="amb"></div><div class="w">EĞİTİM MODELİ<br>TANI İÇİN DEĞİL</div></div>
<div id="out" class="out" aria-live="off"></div>
</div>
<p id="geo" class="note"></p>
<div class="ctl">
<label>Hız <output id="v-rate"></output><input id="rate" type="range" min="0.5" max="100" step="0.5" value="10"></label>
<label>Şırınga <select id="syr"><option value="5">5 mL</option><option value="10">10 mL</option><option value="20" selected>20 mL</option><option value="50">50 mL</option></select></label>
<label>Şırıngadaki su <output id="v-fill"></output><input id="fill" type="range" min="1" max="20" step="1" value="20"></label>
<label>Gerçek iç çapın ayardan farkı <output id="v-derr"></output><input id="derr" type="range" min="-3" max="3" step="0.5" value="0"></label>
<label>Tıkanma eşiği <select id="palarm"><option value="100">100 mmHg</option><option value="300" selected>300 mmHg</option><option value="600">600 mmHg</option></select></label>
<label class="chk"><input id="approach" type="checkbox" checked> YAKLAŞ: boşluğu kuvvet sensörüyle al</label>
<label class="chk"><input id="backoff" type="checkbox" checked> Alarmdan sonra geri çek</label>
<label>Hız çarpanı <select id="speed"><option value="1">gerçek zaman</option><option value="10" selected>10 kat</option><option value="60">60 kat</option><option value="300">300 kat</option></select></label>
<button id="go" type="button">Başlat</button>
<button id="clamp" type="button">Hattı tıka (klemp)</button>
<button id="reset" type="button">Yeni şırınga (sıfırla)</button>
</div>
<div class="plots">
<div><canvas id="vol" aria-label="Verilen hacim ve zaman"></canvas><p class="cap"><b>Verilen hacim.</b> Mavi: hortumdan çıkan gerçek su. Yeşil: ekrandaki hacim (adım sayısından). Gri kesikli: hedef (hız × çalışma süresi).</p></div>
<div><canvas id="pres" aria-label="Hat basıncı"></canvas><p class="cap"><b>Hat basıncı.</b> Mavi: gerçek basınç. Kırmızı kesikli: kuvvet sensöründen tahmin. Kırmızı bant: tıkanma eşiğinin üstü.</p></div>
<div><canvas id="flow" aria-label="Başlangıç eğrisi: 30 saniyelik akış"></canvas><p class="cap"><b>Başlangıç eğrisi.</b> Teraziden her 30 s hesaplanan akış (mL/sa). Gri: ayarlanan hız.</p></div>
<div><canvas id="trumpet" aria-label="Trompet eğrisi"></canvas><p class="cap"><b>Trompet eğrisi.</b> Her pencere boyunda en büyük ve en küçük hacim hatası. Yeşil kesikli: bütün analiz süresinin hatası.</p></div>
</div>
<div class="ctl"><button id="trbtn" type="button">Trompet testini seçili ayarla hesapla (70 dk)</button></div>
<p id="tr-note" class="note"></p>
<h3>Tıkanmadan alarma süre</h3>
<p class="note">Hat kapanınca su çıkamaz. Basınç, hattın esnekliğini (kompliyans C = <b id="c-v"></b>) doldurarak yükselir: t = C · P<sub>alarm</sub> / Q. Düşük hızda alarm çok geç gelir. Klemp açılınca sıkışan hacim (C · P) bolus olarak çıkar. Bolus, alarm süresi boyunca verilmesi gereken hacme eşittir: 1 mL/sa hızda alarm 30 dakikada gelir ve bolus 30 dakikalık ilaçtır.</p>
<div class="tw"><table class="cal"><thead><tr><th>Hız (mL/sa)</th><th>Alarm süresi</th><th>Bolus = C · P (µL)</th></tr></thead><tbody id="atbl"></tbody></table></div>
</div>
<h2>Dene</h2>
<ol>
<li>20 mL şırınga ve 10 mL/sa ile başlat. Hız çarpanını 60 yap. 30. dakikada hacim hatası kaç? Kabul ölçütü %5'tir.</li>
<li>"YAKLAŞ" kutusunu kaldır ve hızı 1 mL/sa yap. Su ne zaman çıkmaya başlar? Başlangıç eğrisinde ne görürsün?</li>
<li>Gerçek iç çapı +1,5 % yap. Ekrandaki hacim ile çıkan su arasında fark kaç olur? Neden yaklaşık iki katıdır?</li>
<li>10 mL/sa'de çalışırken hattı tıka. Alarm kaç saniyede gelir? Sonra 1 mL/sa ile dene. Tabloya bak.</li>
<li>Alarmdan sonra klempi aç. Kaç µL bolus çıkar? "Geri çek" kutusunu kaldır ve tekrarla.</li>
<li>Tıkanma eşiğini 100 mmHg yap. Alarm daha erken gelir. Bu ayarın sakıncası ne olabilir?</li>
<li>Şırıngaya 2 mL su koy. "ŞIRINGA BİTİYOR" uyarısı ve "ŞIRINGA BOŞ" alarmı ne zaman gelir?</li>
</ol>
<h2>Bu modelin sınırları</h2>
<ul>
<li>Gerçek pompada ilaç kütüphanesi, doz sınırları, çift kontrol ve hava kabarcığı algılama vardır. Bu modelde yoktur.</li>
<li>Kompliyans, sürtünme ve mil yalpalaması tasarım değerleridir (ÖNERİ). Kompliyansı kendi modelinde notebook bölüm 5 ile ölç.</li>
<li>Trompet eğrisi IEC 60601-2-24 yöntemine benzetildi. Standardın pencere, süre ve terazi koşulları DOĞRULANMADI.</li>
</ul>`;
  const css = `.pu .oled{background:#05080c;color:#e8f0f4;border-radius:var(--radius);padding:10px 14px;min-width:210px;font-family:var(--font-mono)}.pu .oled .big{font-size:30px;font-weight:700;line-height:1.15;white-space:nowrap}.pu .oled .amb{font-size:13px;margin-top:4px;min-height:16px}.pu .oled .w{color:#ffcf5a;font-size:11px;font-weight:700;margin-top:6px}
.pu .warn{font:700 12px/1.3 var(--font-mono);color:var(--color-warn-ink);background:var(--color-warn-bg);display:inline-block;padding:3px 8px;border-radius:var(--radius-sm);margin:0 0 8px}
.abar{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;border-radius:var(--radius);padding:8px 12px;margin-bottom:10px;font-family:var(--font-mono);border:2px solid var(--color-line);background:var(--color-surface-2);color:var(--color-muted)}
.abar span{flex:1 1 220px;font-weight:700;font-size:16px}.abar.on{background:var(--color-danger);color:var(--color-bg);border-color:var(--color-danger)}.abar.near{background:var(--color-warn-bg);color:var(--color-warn-ink);border-color:var(--color-warn-bg)}
.abar button{font:inherit;font-size:13px;padding:4px 10px}
.pu .irtop{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}.out{flex:1;min-width:240px;font-size:14px}.out div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--color-line);padding:4px 0}.out b{font-family:var(--font-mono);color:var(--color-text);text-align:right}
.plots{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}.plots>div{min-width:0}.pu canvas{height:240px;margin:0}
.ctl select{font:inherit;padding:4px}.ctl button{font:inherit;padding:6px 14px;align-self:end;height:auto}.ctl .chk{flex-direction:row;align-items:center;gap:6px}
.pu .note{margin:6px 0;font-size:14px;color:var(--color-text-2)}.pu .note b{font-family:var(--font-mono);color:var(--color-text)}
.cap{font-size:13px;color:var(--color-muted);margin:4px 0 0}.pu h3{font-size:16px;margin:12px 0 6px}table.cal{font-size:14px;font-family:var(--font-mono)}
@media (max-width:720px){.plots{grid-template-columns:1fr}.pu canvas{height:210px}}`;
  written.push(write("sim/pompa.html", page({ title: "Şırınga pompası simülatörü", depth: 1, body, script: bundle(["pump.js", "plot.js"], "pump-app.js"), module: true, extraCss: css })));
}
function measurementPage() {
  const body = `<h1>Ölçümün sınırları</h1>
<p>Sensörün algıladığı sinyal ile ekrandaki sayı farklı olabilir. Bu dört örnekte sinyalin nasıl bir ölçüme dönüştüğünü görebilirsin.</p>
<h2>Parmakta ışık, ekranda doygunluk</h2>
<p>Oksimetre iki dalga boyunda ışık değişimini ölçer. Atıma bağlı değişimden, atardamar kanındaki hemoglobinin oksijen doygunluğunu tahmin eder. Hareket ve zayıf dolaşım bu değişimi maskeleyebilir.</p>
<p>Eğitim modelinin eğrisi klinik olarak doğrulanmadı. <a href="m02-nabiz-oksimetre/01-ppg.html">Işıktan nabız sinyaline</a> · <a href="cihaz/oksimetre.html#kullanim">Kullanımı incele</a></p>
<h2>Manşette basınç, ekranda iki değer</h2>
<p>Otomatik tansiyon aleti manşet basıncındaki küçük salınımları izler. Büyük ve küçük tansiyon algoritmayla tahmin edilir. Manşetin boyu, konumu ve hareket sonucu etkiler. Eğitim formülündeki katsayılar her cihazda aynı değildir.</p>
<p><a href="m05-tansiyon/01-osilometri.html">Salınımların yorumu</a> · <a href="cihaz/tansiyon.html#kullanim">Kullanımı incele</a></p>
<h2>Akıştan hacme</h2>
<p>Spirometrede akışı zaman boyunca topladığında hacmi bulursun. Örneğin saniyede bir litre sabit akış iki saniyede iki litre eder. Kaçan hava ölçüme girmeyebilir. İlk saniyedeki öksürük özellikle ilk saniye hacmini etkileyebilir.</p>
<p><a href="m07-spirometre/04-dogrulama.html">Ölçüm kalitesi</a> · <a href="cihaz/spirometre.html#kullanim">Kullanımı incele</a></p>
<h2>Monitörde zaman ve alarm</h2>
<p>Manşetle ölçülen son basınç değeri, yeni bir ölçüm yapılana kadar ekranda kalabilir. Zaman damgasını kontrol et. Modeldeki alarm renkleri ve süreleri eğitim amaçlıdır. Gerçek cihazın anlamlarını kendi kılavuzundan doğrula.</p>
<p><a href="m06-hasta-basi-monitoru/01-alarm-tasarimi.html">Alarm önceliği</a> · <a href="cihaz/monitor.html#kullanim">Kullanımı incele</a></p>
<h2>Eğitim modelinin sınırları</h2>
<p>Ders kaydı yalnızca kaldığın yeri gösterir. 3B parçalar, montaj sırası ve üretim örnekleri kavramsaldır. Gerçek cihazın servis, üretim veya hasta başı uygulama talimatı olarak kullanılamaz.</p>
<p>Simülasyon hesabının yazılımla uyuşması, fiziksel cihazın doğruluğunu kanıtlamaz. <a href="m16-kalite-mevzuat/dogrulama.html">Doğrulama ve kanıt kaydı</a></p>
<h2>İleri okuma önerileri</h2>
<p>Bu yayınların tam metinleri bu sürümün denetiminde çevrim içi doğrulanamadı. Konuları araştırmak için aşağıdaki yayın adlarını kullanabilirsin.</p>
<ul>
<li>Jubran A. <i>Pulse oximetry.</i> Critical Care, 2015.</li>
<li>Muntner P ve arkadaşları. <i>Measurement of Blood Pressure in Humans.</i> American Heart Association bilimsel bildirisi, Hypertension, 2019.</li>
<li>Graham BL ve arkadaşları. <i>Standardization of Spirometry 2019 Update.</i> ATS ve ERS teknik bildirisi, 2019.</li>
</ul><p><a href="kullanim.html">Kullanım derslerine dön</a></p>`;
  written.push(write("olcum.html", page({title:"Ölçümün sınırları",body,wide:false})));
}

function directoryHtml() {
  return '<h2 id="ekipman">Üst katlardaki cihazlar</h2><p>Şematik modellerdeki ölçüler ve bağlantılar temsilidir. Gerçek cihazın kurulumu ve kullanımı için üretici kılavuzuna ve kurum protokolüne başvur.</p>'+directory.map(room=>
    `<h3 id="bolum-${room.id}"><a href="index.html#oda-${room.id}">${room.floor}. kat · ${esc(room.ad)}</a></h3><div class="cards">${room.cihazlar.map(d=>`<a href="cihaz/${d.id}.html#kullanim"><b>${esc(d.ad)}</b><span>${esc(clinical[d.id].contexts[0][1])}</span></a>`).join("")}</div>`
  ).join("");
}
function rehberPage() {
  const rows = MODULES.map((m) => `<tr><td>${m.no}</td><td>${m.durum === "hazir" ? `<a href="${m.slug}/index.html">${esc(m.ad)}</a>` : esc(m.ad)}</td><td>${m.durum === "hazir" ? "<b>yazıldı</b>" : "yakında"}</td></tr>`).join("");
  written.push(write("rehber.html", page({ title: "Rehber", body: `<h1>Rehber: bütün modüller</h1><p class="lead">Sırayla ilerle. MODÜL 0 sonraki bütün modüllerin temelidir.</p><p><a href="olcum.html">Ölçümün sınırları ve okuma kaynakları</a></p><div class="tw"><table><thead><tr><th>No</th><th>Modül</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table></div>${directoryHtml()}` })));
}
function simIndexPage() {
  const cards = SIMS.map((s) => `<a href="${s.file}"><b>${esc(s.ad)}</b><span>MODÜL ${s.modul} · ${esc(s.ozet)}</span></a>`).join("");
  written.push(write("sim/index.html", page({ title: "Simülatörler", depth: 1, body: `<h1>Simülatörler</h1><p class="lead">Donanım almadan öğren. Her simülatör, notebook ve firmware ile aynı hesabı yapar.</p><div class="cards">${cards}</div>` })));
}

indexPage();
usagePage();
yapPage();
kitPages();
devicePages();
for (const m of MODULES.filter((x) => x.durum === "hazir")) if (existsSync(join(ROOT, "docs", m.slug))) docPages(m.slug);
for (const file of readdirSync(join(ROOT, "dhf")).filter(f => f.endsWith(".md"))) {
  const src = readFileSync(join(ROOT, "dhf", file), "utf8");
  const title = src.split("\n")[0].replace(/^# /, "");
  const body = '<p><a href="index.html">MODÜL 16 rehberi</a></p>' + markdown(src, href => href.endsWith(".md") ? href.replace(/\.md$/, ".html") : href);
  written.push(write("m16-kalite-mevzuat/" + (file === "README.md" ? "tasarim" : file.slice(0,-3)) + ".html", page({title, depth:1, body, wide:false})));
}
simPage();
atesolcerPage();
oksimetrePage();
ekgPage();
steteskopPage();
tansiyonPage();
monitorPage();
spiroPage();
pompaPage();
written.push(write("sim/ventilator.html", page({ title: "Test balonu", depth: 1,
  body: `<h1>Test balonu</h1><p>Balonun dolmasını ve boşalmasını karşılaştır. Kaçak açıldığında dönüş akışını izle.</p>
  <form id="balloon-settings"><label>Dolum <select name="mode"><option value="pressure">Basınç hedefi</option><option value="volume">Hacim hedefi</option></select></label>
  <label>Kompliyans (mL/Pa) <select name="compliance"><option>1</option><option selected>2</option><option>3</option></select></label>
  <label>Boşalma basıncı (Pa) <select name="peep"><option>0</option><option selected>12</option><option>20</option></select></label>
  <label><input type="checkbox" name="leak"> Balonda kaçak</label></form><p id="balance" role="status"></p>
  <canvas id="pressure" aria-label="Balon basıncının zamana göre değişimi"></canvas><canvas id="flow" aria-label="Yönlü akışın zamana göre değişimi"></canvas>
  <a href="../m09-ventilator/index.html">Test balonu dersi</a>`,
  extraCss: "#balloon-settings{display:flex;flex-wrap:wrap;gap:12px}canvas{width:100%;height:200px;display:block}",
  module: true, script: 'import "./vent-app.js";' })));
written.push(write("sim/ritim.html", page({ title: "Ritim ve iki faz", depth: 1,
  body: `<h1>Ritim ve iki faz</h1><p>Etiketli VFDB kayıtları ve sentetik örüntüleri karşılaştır. Ekrandaki sınıf yalnız eğitim içindir.</p>
<label>Örüntü <select id="ritim"><option value="ventricular">VFDB · ventriküler dönem</option><option value="normal">VFDB · normal dönem</option><option value="synthNormal">Sentetik · düzenli</option><option value="hizli">Sentetik · hızlı</option></select></label>
<p id="sourceWindow"></p><canvas id="ritimPlot" class="lab-plot" aria-label="Dört saniyelik ritim"></canvas><p id="sinif" role="status"></p>
<h2>Algılayıcı nerede yanılıyor?</h2><p id="vfStats"></p><p>Sekiz kaydın ilk kanalındaki dört saniyelik pencereler. VT ve VF/VFL etiketleri birlikte sayılır. Yüksek yanlış alarm oranı karar eşiğinin sınırını gösterir. <a href="https://physionet.org/content/vfdb/1.0.0/">PhysioNet VFDB 1.0.0</a> · <a href="vfdb-report.json">Kayıt bazında rapor</a></p><h2>Sanal enerji hesabı</h2><label>Sanal gerilim (V) <input id="sanalV" type="range" min="0" max="20" value="10"></label> <output id="joule"></output>
<p>Hesapta kapasitans 1 mF. Grafik iki fazın işaretini gösterir.</p><canvas id="ikiFaz" class="lab-plot" aria-label="İki fazlı örnek dalga"></canvas><p><a href="../m10-defibrilator/index.html">MODÜL 10 rehberi</a></p>`,
  extraCss: ".lab-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lab-plot{width:100%;height:215px;display:block}.lab-image{width:min(100%,340px);height:auto;image-rendering:pixelated}",
  module: true, script: 'import "./ritim-app.js";' })));
written.push(write("sim/sonar.html", page({ title: "Havada yankı haritası", depth: 1,
  body: `<h1>Havada yankı haritası</h1><p>Noktalar ilk yankının geldiği yüzeyi gösterir. Kutuyu hareket ettir veya ESP32 taramanı aç.</p>
<div class="lab-controls"><label>Nesne konumu (cm) <input id="ofset" type="range" min="-12" max="28" value="9"></label><label>İncelenen açı (°) <input id="aci" type="range" min="-60" max="60" value="0"></label></div>
<canvas id="harita" width="600" height="255" style="width:100%;height:auto" aria-label="Masa nesnelerinin üstten yankı haritası"></canvas><p id="yanki" role="status"></p>
<section><h3>Kendi seri kaydımı aç</h3><label>Açı ve süre, satır başına bir çift <textarea id="kayit" rows="5"></textarea></label><button type="button" id="yukle">Kaydı çiz</button><button type="button" id="ornek">Örnek taramaya dön</button><p id="kayitDurumu" role="status"></p></section><p><a href="../m11-ultrason/index.html">MODÜL 11 rehberi</a></p>`,
  extraCss: ".lab-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lab-plot{width:100%;height:215px;display:block}.lab-image{width:min(100%,340px);height:auto;image-rendering:pixelated}",
  module: true, script: 'import "./sonar-app.js";' })));
written.push(write("sim/optik-bt.html", page({ title: "Işıkla kesit laboratuvarı", depth: 1,
  body: `<h1>Işıkla kesit laboratuvarı</h1><p>Soldan sağa sensörleri, yukarıdan aşağıya açıları oku. Kesitte ek parçanın konumunu bul.</p><div class="lab-controls"><label>Açı sayısı <select id="angles"><option>8</option><option>16</option><option selected>32</option><option>64</option></select></label><label><input type="checkbox" id="ramp" checked> Ramp filtresi</label></div><figure><figcaption>Sinogram</figcaption><canvas id="sinogram" class="lab-image"></canvas></figure><figure><figcaption>Yeniden oluşturulan kesit</figcaption><canvas id="slice" class="lab-image"></canvas></figure><label>Tezgâh CSV kaydı <input id="ctFile" type="file" accept=".csv,text/plain"></label><p id="scanStatus" role="status"></p><p><a href="../m12-bt/index.html">MODÜL 12 rehberi</a></p>`,
  extraCss: ".lab-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lab-plot{width:100%;height:215px;display:block}.lab-image{width:min(100%,340px);height:auto;image-rendering:pixelated}",
  module: true, script: 'import "./bt-app.js";' })));
written.push(write("sim/mr.html", page({ title: "MR kontrast laboratuvarı", depth: 1,
  body: `<h1>MR kontrast laboratuvarı</h1><p>İki dairenin parlaklığını karşılaştır. Ardından merkezden tutulan satır sayısını azalt.</p><div class="lab-controls"><label>Sekans <select id="sequence"><option>T1</option><option>T2</option></select></label><label>k-uzayı satırları <select id="lines"><option>8</option><option>16</option><option selected>32</option></select></label></div><figure><figcaption>k-uzayı · merkezde düşük uzamsal frekanslar</figcaption><canvas class="lab-image" id="spectrum"></canvas></figure><figure><figcaption>Ters Fourier dönüşümünden kesit</figcaption><canvas class="lab-image" id="mrImage"></canvas></figure><p id="contrast" role="status"></p><p><a href="../m13-mri/index.html">MODÜL 13 rehberi</a></p>`,
  extraCss: ".lab-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lab-plot{width:100%;height:215px;display:block}.lab-image{width:min(100%,340px);height:auto;image-rendering:pixelated}",
  module: true, script: 'import "./mr-app.js";' })));
written.push(write("sim/emisyon.html", page({ title: "Gama kamera ve PET", depth: 1,
  body: `<h1>Gama kamera ve PET</h1><p>Aynı sentetik odağı iki algılama yöntemiyle bul. Süre, yaklaşık 110 dakikalık yarı ömre göre ayarlanır.</p><div class="lab-controls"><label>Geçen süre <select id="decay"><option value="0">Başlangıç</option><option value="110">110 dakika</option><option value="220">220 dakika</option></select></label><label>Çakışma penceresi <select id="gate"><option>2</option><option selected>6</option><option>16</option></select> ns</label></div><figure><figcaption>Gama kamera · düzlemsel sayım</figcaption><canvas id="gamma" class="lab-image"></canvas></figure><figure><figcaption>PET · yanıt doğrularının sinogramı</figcaption><canvas id="lor" class="lab-image"></canvas></figure><figure><figcaption>PET · yeniden oluşturulan kesit</figcaption><canvas id="petSlice" class="lab-image"></canvas></figure><p id="pairs" role="status"></p><p><a href="../m14-nukleer-tip/index.html">MODÜL 14 rehberi</a></p>`,
  extraCss: ".lab-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lab-plot{width:100%;height:215px;display:block}.lab-image{width:min(100%,340px);height:auto;image-rendering:pixelated}",
  module: true, script: 'import "./pet-app.js";' })));
written.push(write("sim/isi.html", page({ title: "Isı haznesi laboratuvarı", depth: 1,
  body: `<h1>Isı haznesi laboratuvarı</h1><p>İlk saat ısınmayı, ikinci saat kabul ölçümünü gösterir. Grafik tek kütleli boş hazne modelinden hesaplanır.</p><div class="lab-controls"><label>Oda sıcaklığı <select id="ambient"><option>18</option><option selected>22</option><option>26</option></select> °C</label><label><input id="door" type="checkbox"> 75. dakikada kapağı bir dakika aç</label></div><canvas id="thermalPlot" class="lab-plot" aria-label="İki saat boyunca hazne sıcaklığı"></canvas><p id="thermalResult" role="status"></p><section><h3>Bağımsız termometre kaydını değerlendir</h3><p>Kararlı duruma ulaştıktan sonraki bir saati yükle. İlk sütun tam saniyeyi, ikinci sütun bağımsız probun °C değerini içerir. Dosyanın başlığı <code>second,reference_c</code> olmalı. Ondalık ayırıcı olarak nokta kullan.</p><label>Referans CSV dosyası <input id="referenceLog" type="file" accept=".csv,text/csv,text/plain"></label><p id="referenceResult" role="status"></p></section><p><a href="../m15-ameliyathane-laboratuvar/index.html">MODÜL 15 rehberi</a></p>`,
  extraCss: ".lab-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lab-plot{width:100%;height:215px;display:block}.lab-image{width:min(100%,340px);height:auto;image-rendering:pixelated}",
  module: true, script: 'import "./incubator-app.js";' })));
simIndexPage();
measurementPage();
rehberPage();
writeFileSync(join(SITE, ".nojekyll"), "");
console.log(`site: ${written.length} sayfa yazıldı`);
for (const w of written) console.log("  site/" + w);

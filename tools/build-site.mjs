// Siteyi üretir: site/ klasörüne düz HTML yazar. GitHub Pages bu klasörü yayınlar.
// Çalıştır: node tools/build-site.mjs
// Kaynaklar: docs/ (rehber), visuals/src/ (figürler), visuals/src/hastane.mjs (oda ve modül kaydı).

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ISO_CSS } from "../visuals/kit/iso-kit.mjs";
import { kitScript } from "./inline-kit.mjs";
import { ROOMS, MODULES, BICIM, moduleOf } from "../visuals/src/hastane.mjs";
import { hastanePlate } from "../visuals/src/build-hastane.mjs";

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
    if (/^(GEREKENLER|BAŞARI KONTROLÜ.*|OLMAZSA.*|NEDEN|Cevap anahtarı)$/.test(line.trim())) {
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
html{color-scheme:light dark}
body{margin:0;background:var(--anatomy-page);color:var(--anatomy-text);font:16px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--anatomy-strong)}
.warnbar{position:sticky;top:0;z-index:5;background:var(--anatomy-strong);color:var(--anatomy-page);text-align:center;font:600 12px/1 var(--anatomy-mono);letter-spacing:.08em;padding:8px 12px}
header.top{display:flex;gap:16px;align-items:center;justify-content:space-between;width:min(1000px,100% - 32px);margin:20px auto 0;font-size:14px}
header.top a{text-decoration:none}
header.top nav{display:flex;gap:16px;flex-wrap:wrap}
main{width:min(1000px,100% - 32px);margin:24px auto 96px}
main.doc{width:min(760px,100% - 32px)}
h1,h2,h3,h4{color:var(--anatomy-strong);line-height:1.25;margin:2em 0 .6em}
h1{font-size:30px;margin-top:.6em}
h2{font-size:22px;border-top:1px solid var(--anatomy-faint);padding-top:1.2em}
h3{font-size:18px}
p,li{max-width:70ch}
code{font:13px var(--anatomy-mono);background:var(--anatomy-card);padding:1px 5px;border-radius:4px;box-shadow:0 0 0 1px var(--anatomy-faint)}
pre{background:var(--anatomy-card);padding:14px;border-radius:8px;overflow:auto;box-shadow:0 0 0 1px var(--anatomy-faint)}
pre code{box-shadow:none;padding:0}
.tw{overflow-x:auto}
table{border-collapse:collapse;font-size:14px;margin:1em 0;min-width:60%}
th,td{border-bottom:1px solid var(--anatomy-faint);padding:7px 10px;text-align:left;vertical-align:top}
th{color:var(--anatomy-strong);font-weight:600}
.warn{border-left:3px solid var(--anatomy-red);background:color-mix(in srgb,var(--anatomy-red) 8%,transparent);padding:10px 14px;margin:1em 0;border-radius:0 6px 6px 0;color:var(--anatomy-strong)}
.quote{border-left:3px solid var(--anatomy-mid);padding:6px 14px;margin:1em 0}
.step-label{font:700 12px/1 var(--anatomy-mono);letter-spacing:.08em;margin:1.4em 0 .4em;color:var(--anatomy-strong)}
.step-label[data-k="ok"]{color:var(--anatomy-green)}
.step-label[data-k="fail"]{color:var(--anatomy-red)}
.step-label[data-k="why"],.step-label[data-k="key"]{color:var(--anatomy-blue)}
.lead{font-size:18px;color:var(--anatomy-strong);max-width:62ch}
.rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px;margin-top:20px}
.room{background:var(--anatomy-card);border-radius:10px;padding:16px 18px;box-shadow:var(--anatomy-lift);scroll-margin-top:60px}
.room:target{outline:2px solid var(--anatomy-lit)}
.room h3{margin:0 0 .3em;font-size:17px}
.room p{font-size:14px;margin:.2em 0 .8em}
.room ul{list-style:none;padding:0;margin:0;font-size:14px}
.room li{padding:6px 0;border-top:1px solid var(--anatomy-faint);display:flex;justify-content:space-between;gap:10px}
.tag{font:11px var(--anatomy-mono);color:var(--anatomy-muted);white-space:nowrap}
.tag[data-on]{color:var(--anatomy-green)}
.btn{display:inline-block;padding:9px 16px;border-radius:8px;background:var(--anatomy-strong);color:var(--anatomy-page);text-decoration:none;font-weight:600;font-size:14px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.cards a{display:block;background:var(--anatomy-card);border-radius:10px;padding:14px 16px;text-decoration:none;box-shadow:var(--anatomy-lift)}
.cards b{display:block;color:var(--anatomy-strong)}
.cards span{font-size:13px}
footer{width:min(1000px,100% - 32px);margin:0 auto 40px;font-size:13px;color:var(--anatomy-muted)}
.iso-figure{margin:0}
.sim{background:var(--anatomy-card);border-radius:12px;padding:16px;box-shadow:var(--anatomy-lift)}
.sim canvas{width:100%;height:220px;display:block}
.ctl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px 20px;margin:14px 0}
.ctl label{font-size:13px;display:flex;flex-direction:column;gap:2px}
.ctl label.chk{flex-direction:row;align-items:center;gap:8px}
.ctl output{font:12px var(--anatomy-mono);color:var(--anatomy-strong)}
#rms{font:13px var(--anatomy-mono);color:var(--anatomy-strong);margin:8px 0}
`;
const THEME_JS = `document.body.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";`;

function page({ title, depth = 0, body, script = "", module = false, extraCss = "", wide = true }) {
  const up = "../".repeat(depth);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · Tıbbi Cihaz Atölyesi</title><style>${ISO_CSS}${PAGE_CSS}${extraCss}</style></head><body class="iso" data-theme="light"><script>${THEME_JS}</script><div class="warnbar" role="note">${WARN}</div><header class="top"><a href="${up}index.html"><strong>Tıbbi Cihaz Atölyesi</strong></a><nav><a href="${up}index.html#harita">Sanal hastane</a><a href="${up}m00-temel-beceriler/index.html">Başla: MODÜL 0</a><a href="${up}sim/sinyal.html">Sinyal laboratuvarı</a><a href="${REPO}">GitHub</a></nav></header><main class="${wide ? "" : "doc"}">${body}</main><footer>Bu sitedeki hiçbir model tıbbi cihaz değildir. Modeller tanı, tedavi veya izleme için kullanılmaz. Kaynak ve lisans: <a href="${REPO}">${REPO.replace("https://", "")}</a>.</footer>${script ? `<script type="${module ? "module" : "text/javascript"}">${script.replace(/<\/(script)/gi, "<\\/$1")}</script>` : ""}</body></html>`;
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

function indexPage() {
  const plate = hastanePlate();
  const rooms = ROOMS.map((r) => `<section class="room" id="oda-${r.id}"><h3>${esc(r.ad)}</h3><p>${esc(r.ozet)}</p><ul>${r.cihazlar
    .map((c) => {
      const href = moduleHref(c.modul, 0);
      const name = href ? `<a href="${href}">${esc(c.ad)}</a>` : esc(c.ad);
      return `<li><span>${name}<br><span class="tag">${esc(BICIM[c.bicim])}</span></span><span class="tag"${href ? " data-on" : ""}>M${c.modul} · ${href ? "hazır" : "yakında"}</span></li>`;
    })
    .join("")}</ul></section>`).join("");
  const mods = MODULES.map((m) => `<tr><td>${m.no}</td><td>${m.durum === "hazir" ? `<a href="${m.slug}/index.html">${esc(m.ad)}</a>` : esc(m.ad)}</td><td>${m.durum === "hazir" ? "hazır" : "yakında"}</td></tr>`).join("");
  const body = `
<h1>Tıbbi Cihaz Atölyesi</h1>
<p class="lead">Hastanedeki cihazları sıfırdan, yaparak öğren. Her cihazın çalışma ilkesini küçük ve güvenli bir eğitim modeliyle kur. Sonra gerçek cihazla farkı ve gerçek üretimin standartlarını öğren.</p>
<p>Elektronik ve kodlama bilgisi gerekmez. Tüm kod hazırdır. Donanım almadan da öğrenebilirsin: her cihazın tarayıcı simülatörü vardır.</p>
<p><a class="btn" href="m00-temel-beceriler/index.html">MODÜL 0 ile başla</a></p>
<h2 id="harita">Sanal hastane</h2>
<p>Haritada bir odanın üstüne gel. Odaya tıkla. Odadaki cihazlar aşağıda açılır.</p>
${plate.body}
<div class="rooms">${rooms}</div>
<h2>Modüller</h2>
<p>Modülleri sırayla izle. Bir modülün kabul ölçütü geçmeden sonrakine geçme.</p>
<div class="tw"><table><thead><tr><th>No</th><th>Modül</th><th>Durum</th></tr></thead><tbody>${mods}</tbody></table></div>
<h2>Güvenlik kuralları</h2>
<ol>
<li>Vücuda dokunan her devre sadece pil ile çalışır.</li>
<li>Vücuda bağlıyken USB kablosu bilgisayara takılı olmaz.</li>
<li>Vücuda elektrik akımı veya enerji veren hiçbir model yapılmaz.</li>
<li>İyonlaştırıcı radyasyon kullanılmaz. Röntgen, BT, nükleer tıp ve PET simülasyon veya görünür ışık modeli ile öğrenilir.</li>
<li>Ventilatör ve pompa modelleri sadece test balonu ve su ile çalışır.</li>
<li>Tansiyon modelinde basınç yazılımla 200 mmHg, emniyet valfiyle 250 mmHg üstüne çıkamaz.</li>
<li>Modelin sonucu ile tanı koyulmaz.</li>
<li>60 V üstü voltaj sadece isteğe bağlı Ultrason II modülünde, kapalı kutuda kullanılır.</li>
</ol>`;
  written.push(write("index.html", page({ title: "Sanal hastane", body, script: kitScript() + plate.live, module: true, extraCss: plate.css })));
}

function docPages(slug) {
  const dir = join(ROOT, "docs", slug);
  const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
  const link = (href) => {
    if (/^https?:/.test(href)) return href;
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
      body = body.replace(/<h2 id="a-klinikte">/, `<div class="cards">${lessons.join("")}<a href="../sim/sinyal.html"><b>Simülatör</b><span>Sinyal laboratuvarı (tarayıcıda)</span></a></div>$&`);
    }
    const nav = `<p><a href="index.html">MODÜL 0 ana sayfası</a> · <a href="../index.html#oda-atolye">Atölye odası</a></p>`;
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

indexPage();
for (const m of MODULES.filter((x) => x.durum === "hazir")) if (existsSync(join(ROOT, "docs", m.slug))) docPages(m.slug);
simPage();
writeFileSync(join(SITE, ".nojekyll"), "");
console.log(`site: ${written.length} sayfa yazıldı`);
for (const w of written) console.log("  site/" + w);

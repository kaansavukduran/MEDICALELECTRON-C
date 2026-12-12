// Tasarım tokenları (arayuz-tasarim-sorgu skill'i ile, 2026-12-10).
// Kararlar: ton "sakin, klinik, öğretici"; varsayılan karanlık tema, açık tema düğmeyle seçilir (2026-12-11);
// arayüz sistem yazı tipi, kod Atkinson Hyperlegible Mono (OFL 1.1, site/assets/fonts/); vurgu camgöbeği-yeşil.
// Kontrast (WCAG AA, en az 4.5:1): en düşük çift açık zeminde vurgu rengi, 5.09:1.
// Bütün sayfalar (rehber, simülatör, 3B) bu dosyadan beslenir.

const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

const face = (up, fam, file, w) => [["latin", LATIN], ["latin-ext", LATIN_EXT]].map(([s, r]) =>
  `@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};font-display:swap;src:url(${up}assets/fonts/${file}-${s}-${w}-normal.woff2) format("woff2");unicode-range:${r}}`).join("");

export const FONT_SANS = `system-ui,-apple-system,"Segoe UI",Ubuntu,Cantarell,"Noto Sans",sans-serif`;
export const FONT_MONO = `"Atkinson Hyperlegible Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace`;

const LIGHT = `--color-bg:#f5f7f6;--color-surface:#ffffff;--color-surface-2:#eef2f1;--color-text:#1d2b2e;--color-text-2:#4a5a5e;--color-muted:#5b6b6f;
--color-line:#d3dbda;--color-line-strong:#9fb0ae;--color-accent:#0f766e;--color-accent-ink:#ffffff;--color-accent-soft:#e0f2ef;
--color-danger:#b42318;--color-danger-soft:#fdecea;--color-ok:#17663a;--color-warn-bg:#f6c945;--color-warn-ink:#1d2b2e;
--scene-bg:#e9eeed;--scene-grid-1:#b9c6c4;--scene-grid-2:#d3dbda;`;
const DARK = `--color-bg:#0f1514;--color-surface:#162020;--color-surface-2:#1d2928;--color-text:#e2ebe9;--color-text-2:#adbcb9;--color-muted:#93a4a1;
--color-line:#2a3634;--color-line-strong:#4a5b58;--color-accent:#3fd1bd;--color-accent-ink:#0f1514;--color-accent-soft:#163632;
--color-danger:#ff8f86;--color-danger-soft:#3a1d1b;--color-ok:#6fdc9d;--color-warn-bg:#f6c945;--color-warn-ink:#1d2b2e;
--scene-bg:#121a19;--scene-grid-1:#34413f;--scene-grid-2:#222c2b;`;
const SHARED = `--font-sans:${FONT_SANS};--font-mono:${FONT_MONO};
--text-sm:14px;--text-base:15px;--text-lg:17px;--text-h3:18px;--text-h2:20px;--text-h1:26px;--leading:1.5;
--space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:24px;--space-6:32px;--space-8:48px;
--radius-sm:4px;--radius:8px;--radius-lg:12px;--dur:160ms;--ease:cubic-bezier(.2,.7,.2,1);`;

// Anatomy kitinin değişkenleri tokenlara bağlanır. Figür gölge tonları kitte kalır.
const ANATOMY = `--anatomy-page:var(--color-bg);--anatomy-card:var(--color-surface);--anatomy-text:var(--color-text);--anatomy-strong:var(--color-text);
--anatomy-muted:var(--color-muted);--anatomy-faint:var(--color-line);--anatomy-red:var(--color-danger);--anatomy-green:var(--color-ok);
--anatomy-blue:var(--color-accent);--anatomy-mono:var(--font-mono);`;

export function tokensCss(up = "") {
  return face(up, "Atkinson Hyperlegible Next", "atkinson-hyperlegible-next", 400)
    + face(up, "Atkinson Hyperlegible Next", "atkinson-hyperlegible-next", 700)
    + face(up, "Atkinson Hyperlegible Mono", "atkinson-hyperlegible-mono", 400)
    + `:root{${SHARED}${DARK}color-scheme:dark}`
    + `:root[data-theme="light"]{${LIGHT}color-scheme:light}`
    + `.theme-btn{font:inherit;font-size:14px;color:var(--color-text);background:var(--color-surface);border:1px solid var(--color-line);border-radius:var(--radius);padding:5px 10px;cursor:pointer;white-space:nowrap}`
    + `.theme-btn:hover{border-color:var(--color-accent)}`
    + `.iso,.iso[data-theme="light"],.iso[data-theme="dark"]{${ANATOMY}}`
    + `@media (prefers-reduced-motion:reduce){*{transition-duration:0s!important;animation-duration:0s!important}}`;
}

// Tema: varsayılan karanlık. Seçim tarayıcıda "tca-tema" anahtarıyla saklanır ("acik" veya "karanlik").
// THEME_HEAD <head> içinde çalışır; sayfa ilk çizimde doğru renkle açılır.
export const THEME_HEAD = `<script>(function(){var t;try{t=localStorage.getItem("tca-tema")}catch(e){}document.documentElement.dataset.theme=t==="acik"?"light":"dark"})()</script>`;
// THEME_BODY <body> başında çalışır: anatomy figürleri gövdenin data-theme değerini okur; düğme etiketini kurar.
// Düğmeye basınca seçim saklanır ve sayfa yeniden yüklenir (grafikler ve 3B sahne yeni renkle çizilir).
export const THEME_BTN = `<button class="theme-btn" type="button" data-tema-btn>Açık tema</button>`;
export const THEME_BODY = `<script>(function(){var l=document.documentElement.dataset.theme==="light";document.body.dataset.theme=l?"light":"dark";
addEventListener("DOMContentLoaded",function(){document.querySelectorAll("[data-tema-btn]").forEach(function(b){b.textContent=l?"Karanlık tema":"Açık tema";
b.setAttribute("aria-label","Tema: "+(l?"açık":"karanlık")+". Değiştirmek için bas.");
b.addEventListener("click",function(){try{localStorage.setItem("tca-tema",l?"karanlik":"acik")}catch(e){}location.reload()})})})})()</script>`;

import { showProgress } from "./progress.js";
import { sheets } from "./sheets.js";

const screen = matchMedia("(max-width:860px), (max-height:530px) and (pointer:coarse)");
const root = document.documentElement;
for (const link of document.querySelectorAll("header.top nav a")) {
  if (link.pathname===location.pathname) link.setAttribute("aria-current","page");
}
const main = document.querySelector("main");
const footer = document.querySelector("footer");
const nav = document.createElement("nav");
nav.className = "reader-controls";
nav.setAttribute("aria-label", "Sayfalar");
nav.innerHTML = '<button>Önceki</button><div class="page-pos"><input type="range" min="1" aria-label="Sayfaya git" hidden><span role="status"></span></div><button>Sonraki</button>';
document.body.append(nav);
const [prev, pos, next] = nav.children;
const [seek, status] = pos.children;
seek.oninput = () => book.show(Number(seek.value)-1);

// Simülatörün kendi formu ve hesapları aynı kalır. Her seçenek doğrudan görünür.
for (const select of main.querySelectorAll("label > select")) {
  const label = select.parentElement;
  const group = document.createElement("fieldset");
  group.className = "settings";
  const legend = document.createElement("legend");
  legend.textContent = [...label.childNodes].filter(n => n!==select).map(n=>n.textContent).join("").trim();
  group.append(legend);
  const buttons = [...select.options].map(option => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option.textContent;
    button.disabled = option.disabled;
    button.onclick = () => {
      select.value = option.value;
      for (const type of ["input","change"]) select.dispatchEvent(new Event(type,{bubbles:true}));
    };
    group.append(button);
    return button;
  });
  function sync() {
    buttons.forEach((button,i) => button.setAttribute("aria-pressed", select.selectedIndex===i));
  }
  select.addEventListener("change",sync);
  select.form?.addEventListener("reset",()=>requestAnimationFrame(sync));
  sync();
  label.hidden = true;
  label.after(group);
}

// Dar ekranda sütun başlığı kendi hücresine taşınır.
for (const table of main.querySelectorAll(".tw table")) {
  const titles = [...table.querySelectorAll("thead th")].map(h => h.textContent);
  if (!titles.length) continue;
  table.classList.add("labelled");
  for (const row of table.querySelectorAll("tbody tr")) {
    [...row.cells].forEach((cell,i) => cell.dataset.title = titles[i] || "");
  }
}
const book = sheets(main, (page, count) => {
  if (!screen.matches) return;
  nav.style.visibility = count===1 ? "hidden" : "";
  seek.hidden = count<5;
  seek.max = count;
  seek.value = page+1;
  seek.setAttribute("aria-valuetext", (page+1)+" / "+count);
  prev.disabled = !page;
  next.disabled = page === count-1;
  status.textContent = (page+1)+" / "+count;
  if (history.state?.sheet !== page) history.replaceState({...history.state, sheet:page},"");
});
prev.onclick = () => book.show(book.index-1);
next.onclick = () => book.show(book.index+1);
function locate() {
  if (!screen.matches) return;
  const target = document.querySelector(":target");
  if (target && main.contains(target)) book.reveal(target);
  else book.show(history.state?.sheet || 0);
}
// Başlık ve arama kutusu telefonda sayfaların dışında kalır.
const search = main.querySelector(".lesson-search");
const norm = text => text.toLocaleLowerCase("tr").replaceAll("ı","i")
  .normalize("NFD").replace(/\p{Mark}/gu,"").trim();
if (search) {
  const input = search.querySelector("input");
  const clear = search.querySelector("button");
  const label = search.querySelector("[role=status]");
  const groups = [...main.querySelectorAll(".cards")];
  const cards = groups.flatMap(group=>[...group.querySelectorAll("a")]);
  const texts = cards.map(card=>norm(card.innerText+" "+(card.dataset.place || "")));
  function updateProgress() {
    showProgress(cards, main.querySelector("[data-count]"));
    book.show(book.index);
  }
  showProgress(cards, main.querySelector("[data-count]"));
  addEventListener("pageshow",updateProgress);
  addEventListener("storage",updateProgress);
  search.hidden = false;
  input.value = history.state?.query || "";
  function filter(reset) {
    const query = norm(input.value);
    const terms = query.split(/\s+/);
    let found = 0;
    cards.forEach((card,i) => {
      card.hidden = !terms.every(term => texts[i].includes(term));
      if (!card.hidden) found++;
    });
    for (const group of groups) {
      group.hidden = !group.querySelector("a:not([hidden])");
      group.previousElementSibling.hidden = group.hidden;
    }
    main.querySelectorAll(".intro,.other-modules").forEach(el=>el.hidden=!!query);
    footer.hidden = !!query;
    label.textContent = query ? found+" sonuç" : "";
    clear.hidden = !input.value;
    document.querySelector("#no-match").hidden = found!==0;
    if (reset) {
      history.replaceState({...history.state, query:input.value,sheet:0},"");
      book.show(0);
    }
  }
  filter(false);
  input.oninput = () => filter(true);
  clear.onclick = () => { input.value=""; filter(true); input.focus(); };
  input.onkeydown = e => {
    if (e.key==="Enter") {
      e.preventDefault();
      input.blur();
      main.querySelector(".cards a:not([hidden])")?.focus({preventScroll:true});
    }
  };
}
function layout() {
  root.classList.toggle("paged",screen.matches);
  if (screen.matches) {
    if (search) main.before(search);
    main.append(footer);
    book.show(history.state?.sheet || 0);
    if (location.hash) locate();
  } else {
    if (search) main.querySelector("h1").after(search);
    main.after(footer);
    main.scrollLeft = 0;
  }
}
layout();
screen.addEventListener("change",layout);
addEventListener("hashchange",locate);
addEventListener("keydown", e => {
  if (!screen.matches || e.target.closest("input,textarea,select,button") || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight") next.click();
  if (e.key === "ArrowLeft") prev.click();
});
// Simülatörün yüklü veri ve sonuç alanları çalışma sırasında uzayabilir.
main.addEventListener("input", () => requestAnimationFrame(() => book.show(book.index)));
main.addEventListener("click", () => requestAnimationFrame(() => book.show(book.index)));

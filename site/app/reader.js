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
nav.innerHTML = '<button>Önceki</button><span role="status"></span><button>Sonraki</button>';
document.body.append(nav);
const [prev, status, next] = nav.children;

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
function layout() {
  root.classList.toggle("paged",screen.matches);
  if (screen.matches) {
    main.append(footer);
    book.show(history.state?.sheet || 0);
    if (location.hash) locate();
  } else {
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

// Sadece okunan dersler ve yerleştirilen parçalar saklanır. Eski ders kayıtlarını da oku.
import { resumeAt } from "./bookmark.js";
const prefix = "tca-ders-1:";
export function progressOf(id) {
  try {
    const data = JSON.parse(localStorage.getItem(prefix+id));
    if (data && typeof data==="object" && Array.isArray(data.parts))
      return {completed:data.completed===true || data.passed===true, parts:data.parts.filter(p=>typeof p==="string"),
        total:Number.isSafeInteger(data.total) ? data.total : 0};
  } catch { /* Veri bozuksa veya yerel kayıt kapalıysa ders çalışır. */ }
  return {completed:false, parts:[], total:0};
}
export function record(id, part, order) {
  const data = progressOf(id);
  if (part) {
    const placed = new Set([...data.parts,part]);
    data.parts = order.filter(p=>placed.has(p));
    data.total = order.length;
  } else data.completed = true;
  try { localStorage.setItem(prefix+id, JSON.stringify(data)); } catch {}
  return data;
}

export function showProgress(cards, summary) {
  let done = 0;
  for (const link of cards) {
    const {parts,total,completed} = progressOf(link.dataset.lesson);
    const built = total>0 && total===parts.length;
    if (summary.dataset.count==="kit" ? built : completed) done++;
    const notes = [];
    const start=link.dataset.start ||= link.getAttribute("href");
    const mark=resumeAt(start);
    link.setAttribute("href",mark?.path||start);
    if(mark && mark.step>1) notes.push("Adım "+mark.step+"/"+mark.count);
    if (completed) notes.push("Ders okundu");
    if (built) notes.push("Montaj tamamlandı");
    else if (parts.length) notes.push("Montaj "+parts.length+"/"+total);
    const status = link.querySelector("small");
    status.textContent = notes.join(" · ");
    status.hidden = !notes.length;
  }
  summary.textContent = done+" / "+cards.length+(summary.dataset.count==="kit" ? " kit kuruldu" : " ders okundu");
}

// Yalnızca başarı kaydı. Hasta verisi, cevaplar veya deneme sayısı tutulmaz.
const prefix = "tca-ders-1:";
export function progressOf(id) {
  try {
    const data = JSON.parse(localStorage.getItem(prefix+id));
    if (data && typeof data==="object" && Array.isArray(data.parts))
      return {passed:data.passed===true, parts:data.parts.filter(p=>typeof p==="string"),
        total:Number.isSafeInteger(data.total) ? data.total : 0};
  } catch { /* Veri bozuksa veya yerel kayıt kapalıysa ders çalışır. */ }
  return {passed:false, parts:[], total:0};
}
export function record(id, part, order) {
  const data = progressOf(id);
  if (part) {
    const placed = new Set([...data.parts,part]);
    data.parts = order.filter(p=>placed.has(p));
    data.total = order.length;
  } else data.passed = true;
  try { localStorage.setItem(prefix+id, JSON.stringify(data)); } catch {}
  return data;
}

export function showProgress(cards, summary) {
  let done = 0;
  for (const link of cards) {
    const {parts,total,passed} = progressOf(link.dataset.lesson);
    const built = total>0 && total===parts.length;
    if (summary.dataset.count==="kit" ? built : passed) done++;
    const notes = [];
    if (passed) notes.push("✓ Vaka ve pratik");
    if (built) notes.push("✓ Montaj");
    else if (parts.length) notes.push("Montaj "+parts.length+"/"+total);
    const status = link.querySelector("small");
    status.textContent = notes.join(" · ");
    status.hidden = !notes.length;
  }
  summary.textContent = done+" / "+cards.length+(summary.dataset.count==="kit" ? " kit kuruldu" : " ders tamamlandı");
}

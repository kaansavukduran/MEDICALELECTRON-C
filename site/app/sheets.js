// Bir sütun bir ekran. Sütunlar yazı boyutuna, yatay/dikey konuma ve adres
// çubuğuna göre tarayıcı tarafından yeniden dizilir. Metni kopyalayıp kesmeyiz.
export function sheets(el, onChange) {
  let index = 0, count = 1, stride = 0;
  const gap = 24;
  const clamp = n => Math.max(0, Math.min(n, count-1));

  function show(n) {
    if (!el.clientWidth) return;
    stride = el.getBoundingClientRect().width + gap;
    count = Math.max(1, Math.round((el.scrollWidth + gap)/stride));
    index = clamp(n);
    el.scrollLeft = index * stride;
    onChange(index, count);
  }
  function reveal(target) {
    const left = target.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
    show(Math.floor((left + gap/2)/stride));
  }
  el.addEventListener("focusin", e => { if (stride && e.target !== el) reveal(e.target); });
  el.addEventListener("scroll", () => {
    // Tarayıcının metin araması, odak veya sayfa geri yüklemesi konumu değiştirebilir.
    if (stride && Math.abs(el.scrollLeft-index*stride)>1) show(Math.round(el.scrollLeft/stride));
  });
  new ResizeObserver(() => show(index)).observe(el);
  document.fonts.ready.then(() => show(index));
  return {show, reveal, get index(){return index;}, get count(){return count;}};
}

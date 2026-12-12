// Bağlantılar kamerayla birlikte hareket eder. Düğme boyutlarını yalnız boyut değiştiğinde oku.
export function mapMarkers(nav, lines, highlight) {
  const short = {uyku:"Uyku lab.",estetik:"Estetik cerrahi",cerrahimikroskop:"Cerrahi mikroskop",poliklinik:"Poliklinik",laboratuvar:"Laboratuvar",atolye:"Atölye",solunum:"Solunum",tansiyon:"Tansiyon aleti",steteskop:"Steteskop",atesolcer:"Ateşölçer",oksimetre:"Oksimetre"};
  const ns = "http://www.w3.org/2000/svg";
  let items = [], dirty = true;
  const observer = new ResizeObserver(() => { dirty = true; });
  observer.observe(nav);
  function set(entries, room) {
    for (const {link,obj} of items) {
      if (link.matches(":hover,:focus")) highlight(obj,false);
      observer.unobserve(link);
    }
    nav.replaceChildren();
    lines.replaceChildren();
    nav.setAttribute("aria-label",room ? "Cihazlar" : "Odalar");
    items = entries.map(({id,name,point,obj}) => {
      const link = document.createElement("a");
      link.href = (room ? "#cihaz-" : "#oda-") + id;
      link.textContent = name;
      if (short[id]) {
        const compact = document.createElement("span");
        compact.className = "compact";
        compact.textContent = short[id];
        const full = document.createElement("span");
        full.className = "full";
        full.textContent = name;
        link.replaceChildren(full,compact);
        link.setAttribute("aria-label",name);
      }
      link.dataset.id = id;
      link.addEventListener("pointerenter", () => highlight(obj,true));
      link.addEventListener("pointerleave", () => highlight(obj,false));
      link.addEventListener("focus", () => highlight(obj,true));
      link.addEventListener("blur", () => highlight(obj,false));
      nav.append(link);
      observer.observe(link);
      const line = document.createElementNS(ns,"line");
      const dot = document.createElementNS(ns,"circle");
      dot.setAttribute("r","3.5");
      lines.append(line,dot);
      return {point, projected:point.clone(), link, line, dot, obj};
    });
    dirty = true;
  }
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  function update(camera, changed) {
    if (!items.length || !(changed || dirty)) return;
    const width = nav.clientWidth, height = nav.clientHeight;
    if (!width || !height) return;
    const placed = [];
    for (const item of items) {
      if (dirty) {
        item.w = item.link.offsetWidth;
        item.h = item.link.offsetHeight;
      }
      const v = item.projected.copy(item.point).project(camera);
      item.x = (1+v.x)*width/2;
      item.y = (1-v.y)*height/2;
      item.visible = Math.abs(v.z)<1 && Math.abs(v.x)<=1 && Math.abs(v.y)<=1;
    }
    dirty = false;
    // En üstten başlayarak önce hedefin hemen üstünü dene. Modelin üstüne gelen
    // veya başka bir adı örten adayları ele, en yakın boş konumu seç.
    const visible = items.filter(i=>i.visible).sort((a,b)=>a.y-b.y);
    for (const item of items) {
      item.link.style.visibility = item.visible ? "visible" : "hidden";
      item.dot.style.display = item.line.style.display = item.visible ? "" : "none";
    }
    for (const item of visible) {
      const {x,y,w,h,link,line,dot} = item;
      let best, cost = Infinity;
      const test = (left,top) => {
        const l = clamp(left,5,width-w-5), t = clamp(top,5,height-h-5);
        const r = l+w, b = t+h;
        const d = (l+w/2-x)**2 + (t+h+18-y)**2 + (t>y ? 1600 : 0);
        if (d>=cost) return;
        let score = d;
        for (const q of placed) {
          if (l<q.r+5 && r>q.l-5 && t<q.b+5 && b>q.t-5) score += 1e7;
        }
        for (const p of visible) {
          if (l<p.x+10 && r>p.x-10 && t<p.y+14 && b>p.y-8) score += 1e5;
        }
        if (score < cost) { best = {l,t,r,b}; cost = score; }
      };
      test(x-w/2,y-h-18);
      if (cost>0) {
        const rows = [y-h-18,y-h-10, y-h-30,y+18, 6, height-h-6, ...placed.flatMap(q=>[q.t-h-6,q.b+6])];
        const cols = [x-w/2,x-w/2+12,x-w/2-12, x+18, x-w-18, ...placed.flatMap(q=>[q.l-w-6,q.r+6])];
        for (const top of rows) for (const left of cols) test(left,top);
      }
      placed.push(best);
      link.style.transform = 'translate('+Math.round(best.l)+'px,'+Math.round(best.t)+'px)';
      line.setAttribute("x1",clamp(x,best.l+10,best.r-10));
      line.setAttribute("y1",clamp(y,best.t+5,best.b-5));
      line.setAttribute("x2",x);
      line.setAttribute("y2",y);
      dot.setAttribute("cx",x);
      dot.setAttribute("cy",y);
    }
  }
  return {set,update};
}

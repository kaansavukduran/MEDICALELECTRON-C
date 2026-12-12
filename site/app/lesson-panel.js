const symbols={
pulse:'M0 12h6l3-9 5 18 3-9h7',info:'M12 7h.01M12 11v6M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',sun:'M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',back:'M20 12H4m7-7-7 7 7 7',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',cube:'M12 2 2.5 7.2V17L12 22l9.5-5V7.2ZM2.5 7.2 12 12.5l9.5-5.3M12 12.5V22M7.3 4.7l9.5 5',done:'M6 12l4 4 8-9M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',refresh:'M3 3v6h6M3.5 9a9 9 0 1 1 .5 8',expand:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',minus:'M5 12h14',plus:'M12 5v14M5 12h14',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4'};
export const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[id]}"/></svg>`;

const $ = selector => document.querySelector(selector);
const panes = {
  build: ["tabBuild","build","montaj"], use: ["tabUse","use","kullanim"],
  card: ["tabPart","partsCol","parcalar"], bom: ["tabBom","bom","malzemeler"]
};

export function lessonPanel({page, ORDER, P, S, select, resetView, slider, esc}) {
  const {lesson, kit, id, kitId} = page;
  const {contexts, steps, question, answers, correct, why} = lesson;
  const last = steps.length + 1;
  let build = 0, use = 0, place = 0, answer = null, resume = "build";
  let route = "montaj";
  const hasKit = () => route === "kit" && kitId;
  const next = () => hasKit() ? page.nextKit : page.next;
  const mode = () => hasKit() ? "-kit" : route === "montaj" ? "-montaj" : "";
  function save() {
    const suffix = S.tab === "build" ? "/" + (build+1) :
      S.tab === "use" ? mode() + "/" + (use+1) : "";
    history.replaceState({build, use, place, answer, resume, route}, "", "#"+panes[S.tab][2]+suffix);
  }
  function load() {
    const [hash, index] = location.hash.slice(1).split("/");
    const n = index === "son" ? ORDER.length-1 : Math.max(0, (Number.parseInt(index,10) || 1) - 1);
    const state = history.state || {};
    route = state.route || (hash === "kullanim-kit" && kitId ? "kit" : hash === "kullanim" ? "kullanim" : "montaj");
    build = state.build ?? (hash === "kullanim-montaj" ? ORDER.length-1 : 0);
    use = state.use ?? 0;
    answer = state.answer ?? null;
    place = state.place ?? 0;
    resume = state.resume || resume;
    open(hash === "montaj" ? "build" : hash.startsWith("kullanim") ? "use" : hash === "malzemeler" ? "bom" : "card", n);
  }
  function progress(n, count) {
    $("#progress").max = count;
    $("#progress").value = n+1;
    $("#counter").textContent = "Adım "+(n+1)+" / "+count;
  }
  const part = d => `<button class="part" data-part="${esc(d.id)}">${icon("cube")}${esc(d.name)}<small>${S.tab === "build" ? esc(d.make?.qty || 1)+" adet" : "İncele"}</small></button>`;
  function list(labels, active) {
    return `<details class="step-list"><summary>${S.tab === "build" ? "Montaj sırası" : "Kullanım sırası"}</summary>
      ${labels.map((name,i)=>`<button class="les" data-index="${i}" aria-current="${i === active ? "step" : "false"}">
      ${i<active ? icon("done") : '<span class="dot"></span>'}${esc(name)}</button>`).join("")}</details>`;
  }
  function assembly() {
    const d = P.get(ORDER[build]).def, m = d.make || {};
    S.step = build;
    select(d.id);
    progress(build,ORDER.length);
    const warnings = [...new Set([d.warn,m.safety].filter(Boolean))];
    $("#build").innerHTML = `<div class="label task">Bu adımda</div>
      <h2>${esc(d.action || d.name)}</h2>
      <p>${esc(d.step || m.joins || d.plain)}</p>
      ${part(d)}
      ${d.step && m.joins && d.step !== m.joins ? "<p>"+esc(m.joins)+"</p>" : ""}
      ${m.check ? "<p>"+esc(m.check)+"</p>" : ""}
      ${warnings.map(t => `<p class="caution">${esc(t)}</p>`).join("")}
      ${list(ORDER.map(id=>P.get(id).def.name),build)}
      <button id="materials">${icon("list")} Malzeme listesi ${icon("right")}</button>`;
    $("#prev").disabled = build === 0;
    $("#next span").textContent = build < ORDER.length-1 ? "Sonraki adım" : "Kullanıma geç";
  }
  function usage() {
    const step = steps[use-1];
    select(step?.[0] || null);
    progress(use,last+1);
    let body;
    if (!use) {
      body = `<h2>Nerede, ne için kullanılır?</h2>
        <div class="contexts">${contexts.map(([name],i)=>`<button data-place="${i}" aria-pressed="${place===i}">${esc(name)}</button>`).join("")}</div>
        <p class="context">${esc(contexts[place][1])}</p>
        <p class="caution">${page.clinical ? "Bu çalışma bir simülasyondur. Gerçek cihazı yalnız eğitimli ve yetkili personel, üretici kılavuzu ve kurum protokolüne göre kullanır." : "Bu bir eğitim aracıdır. Deney devresini hastaya bağlama."}</p>`;
    } else if (step) {
      body = `<h2>${esc(step[1])}</h2><p>${esc(step[2])}</p>${part(P.get(step[0]).def)}`;
    } else {
      body = `<h2>${esc(question)}</h2>
        ${answers.map((a,i)=>`<button class="answer" data-answer="${i}" aria-pressed="${answer===i}">${esc(a)}</button>`).join("")}
        ${answer === null ? "<p>Bir yanıt seç.</p>" : `<p class="feedback"><b>${answer===correct ? "Doğru." : "Tekrar dene."}</b> ${esc(why)}</p>`}
        ${answer===correct ? `<p>${next() ? "Sıradaki ders · "+esc(next().ad) : "Bu dizinin son dersini tamamladın."}</p>
        <button id="repeat">Dersi tekrarla</button>` : ""}`;
    }
    $("#use").innerHTML = `<div class="label task">${use === last ? "Pratik" : "Kullanım"}</div>`+body+
      list(["Kullanım alanları", ...steps.map(s=>s[1]),"Pratik"],use);
    $("#prev").disabled = false;
    $("#prev").lastChild.textContent = !use ? (route==="kullanim" ? "Dersler" : "Montaj") : "Önceki";
    $("#next span").textContent = use === last ? (next() ? "Sıradaki ders" : "Derslere dön") : use === last-1 ? "Pratik yap" : "Sonraki adım";
    $("#next").disabled = use === last && answer !== correct;
  }
  function open(name,n) {
    if (name === "use" && kit) {
      location.href = "../cihaz/"+id+".html#kullanim-kit";
      return;
    }
    if (name === "build" || name === "use") {
      resume = name;
      S.isolate = false;
      $("#btnIsolate").setAttribute("aria-pressed", false);
    }
    S.tab = name;
    S.step = null;
    for (const [key,[button,pane]] of Object.entries(panes)) {
      $("#"+button).setAttribute("aria-pressed",key===name);
      $("#"+pane).hidden = key!==name;
    }
    $(".prog").hidden = !["build","use"].includes(name);
    $("#prev").lastChild.textContent = "Önceki";
    $("#next").disabled = $("#prev").disabled = false;
    if (name === "build") {
      route = "montaj";
      build = Math.min(ORDER.length-1, n ?? build);
      assembly();
    } else if (name === "use") {
      use = Math.min(last,n ?? use);
      usage();
    } else {
      select(null);
      $("#prev").lastChild.textContent = name==="bom" ? "Parçalar" : "Malzeme";
      $("#next span").textContent = resume === "use" ? "Kullanıma dön" : (build ? "Montaja dön" : "Montaja başla");
    }
    S.explodeGoal = name === "build" && build && P.get(S.sel).dir.lengthSq() ? .58 : 0;
    slider.value = S.explodeGoal;
    $("#btnExplode").setAttribute("aria-pressed",S.explodeGoal > .5);
    $("#main").scrollTop = 0;
    resetView();
    save();
  }
  for (const [key,[btn]] of Object.entries(panes)) $("#"+btn).onclick = () => {
    if (key === "use" && resume !== "use" && S.tab !== "build") route = "kullanim";
    open(key);
  };
  $("#main").addEventListener("click",e=>{
    const b = e.target.closest("button");
    if (!b) return;
    const data = b.dataset;
    if (data.part) { open("card"); select(data.part); }
    if (b.id==="materials") open("bom");
    if (data.index !== undefined) open(S.tab,+data.index);
    if (data.place !== undefined || data.answer !== undefined) {
      if (data.place !== undefined) place = +data.place;
      else answer = +data.answer;
      usage();
      save();
      $(data.place !== undefined ? '[data-place="'+place+'"]' : '[data-answer="'+answer+'"]').focus({preventScroll:true});
    }
    if (b.id==="repeat") { answer=null; open("use",0); }
  });
  $("#prev").onclick = () => {
    if (S.tab==="build") open("build",Math.max(0,build-1));
    else if (S.tab!=="use") open(S.tab==="card"?"bom":"card");
    else if (use) open("use",use-1);
    else if (hasKit()) location.href = "../yap/"+kitId+".html#montaj/son";
    else if (route==="montaj") open("build");
    else location.href = "../kullanim.html";
  };
  $("#next").onclick = () => {
    if (S.tab==="build") {
      if (build===ORDER.length-1) open("use",0);
      else open("build",build+1);
    } else if (S.tab!=="use") open(resume);
    else if (use < last) open("use",use+1);
    else if (answer===correct) {
      if (!next()) location.href = "../kullanim.html";
      else if (hasKit()) location.href = "../yap/"+next().id+".html#montaj";
      else location.href = next().id+".html#"+route;
    }
  };
  return {load,open};
}

import { theoryLink } from "./application/theory.js";
import { production } from "./production.js";
import { guides } from "./application/guide.js";
import { demoHTML, tryDemo } from "./try-it.js";
import { record, progressOf } from "./progress.js";
import { remember } from "./bookmark.js";
import { sheets } from "./sheets.js";
const symbols={
pulse:'M0 12h6l3-9 5 18 3-9h7',info:'M12 7h.01M12 11v6M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',sun:'M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',back:'M20 12H4m7-7-7 7 7 7',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',cube:'M12 2 2.5 7.2V17L12 22l9.5-5V7.2ZM2.5 7.2 12 12.5l9.5-5.3M12 12.5V22M7.3 4.7l9.5 5',done:'M6 12l4 4 8-9M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',refresh:'M3 3v6h6M3.5 9a9 9 0 1 1 .5 8',expand:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',minus:'M5 12h14',plus:'M12 5v14M5 12h14',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4'};
export const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[id]}"/></svg>`;

const $ = selector => document.querySelector(selector);
const panes = {
  build: ["tabBuild","build","montaj"], use: ["tabUse","use","kullanim"],
  card: ["tabPart","partsCol","parcalar"], bom: ["tabBom","bom","malzemeler"]
};

export function quantity(qty) {
  return /^\d+$/.test(qty || 1) ? (qty || 1)+" adet" : String(qty);
}

export function lessonPanel({application,page, ORDER, P, S, select, resetView, slider, showSeparation, esc}) {
  const {lesson, kit, id, kitId} = page;
  const {contexts, steps, example, summary} = lesson;
  const caseIndex = steps.length + 1, last = caseIndex + 1;
  let build = 0, use = 0, resume = "build";
  let route = "montaj", resumeSheet = 0;
  let source = null;
  let topicIndex = 0, topicCount = 0;
  const touring = () => S.tab==="card" && !!S.sel;
  function unfocus() {
    S.isolate=false;
    $("#btnIsolate").setAttribute("aria-pressed","false");
  }
  function topic(index) {
    const sections=[...document.querySelectorAll("#card > section")];
    topicCount=sections.length;
    topicIndex=Math.max(0,Math.min(index,topicCount-1));
    sections.forEach((s,i)=>s.hidden=i!==topicIndex);
    $("#card .progress-track").innerHTML=sections.map((_,i)=>i<=topicIndex?'<i class="filled"></i>':'<i></i>').join("");
    $("#card [data-focus-part]").textContent="Parçayı yakından gör";
    unfocus();
    slider.value=S.explodeGoal=0;
    showSeparation();
    resetView();
    refresh();
    save();
  }
  let practice = false;
  const recordId = kit ? kitId : id;
  const fitted = new Set();
  let completedBuild = false;

  const hasKit = () => route === "kit" && kitId;
  const next = () => hasKit() ? page.nextKit : page.next;
  const mode = () => hasKit() ? "-kit" : route === "montaj" ? (practice ? "-kur" : "-montaj") : "";
  // Katalogdan açılan derste geri oku, filtrelenmiş listeye döndürür.
  const origin = document.referrer ? new URL(document.referrer) : null;
  const list = new URL(kit ? "../yap.html" : "../kullanim.html",location.href);
  // Tema değişikliği sayfayı yeniler ve document.referrer artık dersin kendisi olur.
  const fromList = history.state?.fromList ?? (origin?.origin===list.origin && origin.pathname===list.pathname);
  if (fromList) {
    const link = $(".home");
    link.href = list.href;
    link.setAttribute("aria-label","Ders listesine dön");
    $(".home span").textContent = "Dersler";
    link.onclick = event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && history.length>1) {
        event.preventDefault();
        history.back();
      }
    };
  }
  const nextPath = () => (hasKit() ? "yap/" : "cihaz/")+next().id+".html#"+(hasKit() ? "montaj" : route==="montaj" && practice ? "kur" : route);
  function save() {
    const suffix = S.tab === "build" ? "/" + (build+1) :
      S.tab === "use" ? mode() + "/" + (use+1) : "";
    const hash = (S.tab==="build" && practice ? "kur" : panes[S.tab][2])+suffix;
    history.replaceState({topicIndex,practice, fitted:[...fitted], fromList, build, use, resume, route, resumeSheet, source, sheet:book.index, part:S.tab==="card" ? S.sel : null}, "", "#"+hash);
    if (reading()) return;
    if (S.tab==="use" && use===last && book.index+1===book.count) {
      record(id);
      remember(next() ? {name:next().ad, path:nextPath()+"/1/0",step:1,count:1,upNext:true} : null,"cihaz/"+id+".html#kullanim");
      return;
    }
    const path = (kit ? "yap/"+kitId : "cihaz/"+id)+".html#"+hash+"/"+book.index;
    const [step,count] = S.tab==="use" ? [use+1,last+1] : [build+1,ORDER.length];
    remember({name:page.ad,path,step,count});
  }
  function load() {
    const [hash, index, sheet] = location.hash.slice(1).split("/");
    const n = index === "son" ? ORDER.length-1 : Math.max(0, (Number.parseInt(index,10) || 1) - 1);
    const state = history.state || {};
    practice = state.practice ?? (hash==="kur" || hash==="kullanim-kur");
    fitted.clear();
    completedBuild = false;
    const prior=practice && sheet!==undefined ? progressOf(recordId).parts : [];
    for (const key of state.fitted ?? prior) if (P.has(key)) fitted.add(key);
    if (practice && fitted.size) {
      const data = progressOf(recordId);
      completedBuild = fitted.size===ORDER.length || data.parts.length===ORDER.length;
    }
    route = state.route || (hash === "kullanim-kit" && kitId ? "kit" : hash === "kullanim" ? "kullanim" : "montaj");
    build = state.build ?? (["kullanim-montaj","kullanim-kur"].includes(hash) ? ORDER.length-1 : 0);
    use = state.use ?? 0;
    resume = state.resume || resume;
    resumeSheet = state.resumeSheet || 0;
    open(hash === "montaj" || hash==="kur" ? "build" : hash.startsWith("kullanim") ? "use" : hash === "malzemeler" ? "bom" : "card", n);
    source = state.source || null;
    if (S.tab==="card" && P.has(state.part)) { select(state.part); if(state.topicIndex) topic(state.topicIndex); }
    book.show(state.sheet ?? (parseInt(sheet,10) || 0));
    save();
  }
  function progress(n, count) {
    $("#progress").max = count;
    $("#progress").value = n+1;
    $("#progress").setAttribute("aria-valuetext", (n+1)+" / "+count);
    $("#counter").textContent = "Adım "+(n+1)+" / "+count;
  }
  function part(d) {
    const note = S.tab==="build" ? quantity(d.make?.qty) : "İncele";
    return `<button class="part" data-part="${esc(d.id)}">${S.tab==="use" ? '<canvas class="mini" aria-hidden="true" width="112" height="80"></canvas>' : icon("cube")}${esc(d.name)}
      <small class="${note.length>10 ? "long" : ""}">${esc(note)}</small></button>`;
  }
  $("#progress").oninput = e => open(S.tab, Number(e.target.value)-1);
  const reading = () => S.tab==="card" || S.tab==="bom";
  const book = sheets($("#main"), (n,total) => {
    const more = n < total-1;
    const inList = reading();
    const step = S.tab==="build" ? build : use;
    $("#sheet").textContent = total>1 ? (inList ? "Sayfa " : "Bölüm ")+(n+1)+" / "+total : "";
    $("#resume").hidden = !inList;
    $("#resume").textContent = resume==="use" ? "Kullanıma dön" : (build ? "Montaja dön" : "Montaja başla");
    const backToList = touring() && !topicIndex && source;
    if (touring()) $("#sheet").textContent = "Konu "+(topicIndex+1)+" / "+topicCount+(total>1 ? " · "+(n+1)+"/"+total : "");
    $("#prev").disabled = false;
    $("#prev").hidden = !n && inList && !backToList && !(touring() && topicIndex);
    $("#toList").hidden = !(S.tab==="card" && S.sel && (!backToList || n>0));
    $("#prev").lastChild.textContent = backToList && !n ? "Liste" : n || step || S.tab!=="use" ? "Önceki" : (route==="kullanim" ? "Dersler" : "Montaj");
    if (S.tab==="build" && !step && !n) $("#prev").lastChild.textContent = fromList ? "Dersler" : kit ? "Kitler" : "Cihaz";
    $("#next").hidden = inList && !more;
    $("#resume").classList.toggle("primary",inList && !more);
    $("#next").disabled = !more && inList;
    $("#next span").textContent = inList ? "İleri" : more ? "Devam" :
      S.tab==="build" ? (build===ORDER.length-1 ? "Kullanıma geç" : "Sonraki adım") :
      use===last ? (next() ? "Sıradaki ders" : "Derslere dön") : use===caseIndex ? "Özet" : use===caseIndex-1 ? "Örneği gör" : "Sonraki adım";
    if (touring()) {
      const end = topicIndex===topicCount-1 && !more;
      const done = end && ORDER.indexOf(S.sel)===ORDER.length-1;
      $("#next").hidden=done;
      $("#next").disabled=done;
      $("#resume").classList.toggle("primary",done);
      $("#next span").textContent = end ? "Sıradaki parça" : more ? "Devam" : "İleri";
    }
  });
  function refresh() {
    application.setActive(S.tab==="use",use,P.get(S.sel));
    document.body.toggleAttribute("data-tour",touring());
    $("#title").textContent = page.ad;
    $(".prog").hidden = reading();
    $("#practice").hidden = S.tab!=="build";
    $("#practice").textContent = practice ? "Rehbere dön" : "Birlikte kur";
    $("#practice").setAttribute("aria-pressed",practice);

    document.body.dataset.view = S.tab;
    book.show(0);
  }
  function assembly() {
    const d = P.get(ORDER[build]).def, m = d.make || {};
    S.step = build;
    select(d.id);
    progress(build,ORDER.length);
    if (practice) S.drill = fitted.has(d.id) ? "done" : "fit";
    const placed = S.drill==="done";
    const warnings = [...new Set([d.warn,m.safety].filter(Boolean))];
    const related=(m.connects||[]).filter(key=>ORDER.indexOf(key)>=0 && ORDER.indexOf(key)<build);
    const example=production(recordId,d.id);
    if(practice){
      const names=related.map(key=>P.get(key).def.name).join(", ");
      const action=m.joins || d.step || d.plain;
      $("#build").innerHTML=`
        <h2 class="${placed?"result":""}">${placed?icon("done"):""}${esc(d.name)}${placed?" yerinde":""}</h2>
        ${placed ? (completedBuild && build===ORDER.length-1 ? "<p>Montaj tamamlandı.</p>" : "") :
          "<p>Parçaya veya + işaretine dokun.</p>"}
        ${names ? '<p class="connection">Bağlantı · '+esc(names)+'</p>' : ""}
        <p>${esc(placed ? d.plain || action : action)}</p>
        ${placed && example ? "<h3>Üretim örneği</h3><p>"+esc(example.process)+"</p>" : ""}
        ${part(d)}
        ${warnings.map(t=>'<p class="caution">'+esc(t)+'</p>').join("")}`;
      return;
    }
    $("#build").innerHTML = `
      <h2>${esc(d.action || d.name)}</h2>
      <p>${esc(d.step || m.joins || d.plain)}</p>
      ${part(d)}
      ${d.step && m.joins && d.step !== m.joins ? "<p>"+esc(m.joins)+"</p>" : ""}
      ${m.check ? "<p>"+esc(m.check)+"</p>" : ""}
      ${warnings.map(t => `<p class="caution">${esc(t)}</p>`).join("")}
      `;
  }
  function usage() {
    const step = steps[use-1];
    select(use===caseIndex ? example.part : step?.[0] || null);
    progress(use,last+1);
    let body;
    if (!use) {
      const [,region,detail] = guides[id];
      body = `<section class="placement"><h2>${esc(region)}</h2><p>${esc(detail)}</p></section>` +
        contexts.map(([name,purpose]) =>
        `<section class="context"><h2>${esc(name)}</h2><p>${esc(purpose)}</p></section>`).join("") +
        `<p class="caution">${page.clinical ? "Klinikte yetkili ekip kurum ve üretici talimatlarını izler." : "Eğitim devresini hastaya bağlama."}</p>`;
    } else if (step) {
      body = `<h2>${esc(step[1])}</h2><p>${esc(step[2])}</p>${demoHTML(id,use)}${part(P.get(step[0]).def)}`;
    } else if (use===caseIndex) {
      body = `<h2>${esc(example.title)}</h2><p>${esc(example.text)}</p>${part(P.get(example.part).def)}`;
    } else {
      body = `<h2>Özet</h2><p>${esc(summary)}</p>
        <div class="finish"><p class="muted">${next() ? "Sıradaki ders · "+esc(next().ad) : "Bu dizinin son dersini tamamladın."}</p>
        <div class="recap"><button id="repeat">Dersi tekrarla</button>${theoryLink(id)}</div></div>`;
    }
    $("#use").innerHTML = body;
  }
  function open(name,n) {
    if (touring()) unfocus();
    if (name === "use" && kit) {
      location.href = "../cihaz/"+id+".html#kullanim-kit";
      return;
    }
    if (name === "build" || name === "use") {
      resume = name;
      S.isolate = false;
      $("#btnIsolate").setAttribute("aria-pressed", false);
    }
    if (name==="card" && reading() && !S.sel) source = {tab:S.tab, sheet:book.index};
    else if (name!=="card" || S.tab!=="card") source = null;
    if (!reading()) resumeSheet = book.index;
    S.drill = null;
    S.tab = name;
    S.step = null;
    for (const [key,[button,pane]] of Object.entries(panes)) {
      $("#"+button).setAttribute("aria-pressed",key===name);
      $("#"+pane).hidden = key!==name;
    }
    if (name === "build") {
      route = "montaj";
      build = Math.min(ORDER.length-1, n ?? build);
      assembly();
    } else if (name === "use") {
      use = Math.min(last,n ?? use);
      usage();
    } else {
      select(null);
    }
    S.explodeGoal = name === "build" && S.drill!=="done" && build && P.get(S.sel).dir.lengthSq() ? .58 : 0;
    slider.value = S.explodeGoal;
    showSeparation();
    refresh();
    resetView();
    save();
  }
  for (const [key,[btn]] of Object.entries(panes)) $("#"+btn).onclick = () => {
    if (key===S.tab && (key!=="card" || !S.sel)) return;
    if (key==="card" && key===S.tab && S.sel && source?.tab==="card") return $("#toList").click();
    if (reading() && key===resume) {
      $("#resume").click();
      return;
    }
    if (key === "use" && resume !== "use" && S.tab !== "build") route = "kullanim";
    open(key);
  };
  $("#practice").onclick = () => {
    practice = !practice;
    if (practice) { fitted.clear(); completedBuild=false; }
    open("build");
  };
  function place() {
    if (S.drill!=="fit") return;
    if (document.body.classList.contains("expanded")) $("#full").click();
    fitted.add(S.sel);
    const data = record(recordId,S.sel,ORDER);
    completedBuild = fitted.size===ORDER.length || data.parts.length===ORDER.length;
    open("build");
    $("#build h2").tabIndex=-1;
    $("#build h2").focus({preventScroll:true});
  }
  $("#socket").onclick = place;
  $("#main").addEventListener("click",e=>{
    const b = e.target.closest("button");
    if (!b) return;
    const data = b.dataset;
    if (data.demo) { tryDemo(b); book.show(book.index); }
    if (data.part) { open("card"); select(data.part); }
    if (b.id==="repeat") open("use",0);
  });
  function turn(n) {
    book.show(n);
    save();
  }
  $("#resume").onclick = () => {
    open(resume);
    turn(resumeSheet);
  };
  $("#toList").onclick = () => {
    const {tab,sheet} = source || {tab:"card",sheet:0};
    open(tab);
    turn(sheet);
  };
  $("#prev").onclick = () => {
    if (book.index) return turn(book.index-1);
    if (touring() && topicIndex) { topic(topicIndex-1); return turn(book.count-1); }
    if (S.tab==="card" && S.sel && source) {
      return $("#toList").click();
    }
    if (S.tab==="build" && !build) return $(".home").click();
    if (S.tab==="build") open("build",build-1);
    else if (reading()) return;
    else if (use) open("use",use-1);
    else if (hasKit()) location.href = "../yap/"+kitId+".html#montaj/son";
    else if (route==="montaj") open("build");
    else if (fromList) $(".home").click();
    else location.href = "../kullanim.html";
    if (book.count>1) turn(book.count-1);
  };
  $("#next").onclick = () => {
    if (book.index+1 < book.count) return turn(book.index+1);
    if (touring()) {
      if (topicIndex+1<topicCount) return topic(topicIndex+1);
      const nextPart=ORDER[ORDER.indexOf(S.sel)+1];
      if (nextPart) select(nextPart);
      return;
    }
    if (S.tab==="build") {
      if (build===ORDER.length-1) open("use",0);
      else open("build",build+1);
    } else if (S.tab!=="use") open(resume);
    else if (use < last) open("use",use+1);
    else {
      if (!next()) location.href = "../kullanim.html";
      else location.href = "../"+nextPath();
    }
  };
  return {load,open,refresh,save,place,topic,unfocus};
}

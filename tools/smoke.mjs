// Duman testi: site/ içindeki her sayfayı Chromium ile açar. Konsol hatası, kırık iç bağlantı veya
// yatay kaydırma varsa hata verir. Çalıştır: node tools/smoke.mjs [--shots klasör]
import { readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { clinical, workshop } from "./lessons.mjs";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
// Playwright: proje klasöründen veya genel kurulumdan (NODE_PATH) yüklenir.
const { chromium } = createRequire(import.meta.url)("playwright");

const lessons = {...clinical, ...workshop};
// Harita bağlantılarını gerçek kullanıcı gibi etkinleştir. Kamera durunca hem
// bağlantıların hem de 3B modelin aynı cihaz sayfasını açtığını doğrula.
async function checkHospital(page) {
  const marker = id => page.locator('#markers a[data-id="'+id+'"]');
  const settle = async mode => {
    await page.waitForFunction(expected => window.__hastane?.state.mode === expected && !window.__hastane.moving, mode);
    // İlk karede ResizeObserver, tek ve çift sütun arasında kamerayı yeniden ayarlayabilir.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await page.waitForFunction(() => !window.__hastane.moving);
  };
  const pose = () => page.evaluate(() => {
    const {state,camera} = window.__hastane;
    if (state.device !== "monitor") throw Error("Monitör yerine açılan cihaz: " + state.device);
    return [state.inspect.group.parent.rotation.y, ...camera.position.toArray(), ...camera.quaternion.toArray()];
  });
  const samePose = (a,b) => a.every((value,i) => Math.abs(value-b[i]) < 1e-7);
  await settle("hastane");
  const viewDir = () => page.evaluate(()=>{
    const {camera,controls}=window.__hastane;
    return camera.position.clone().sub(controls.target).normalize().toArray();
  });
  const entryDir=await viewDir();
  await marker("yogun-bakim").press("Enter");
  await settle("oda");
  await marker("monitor").click();
  await settle("cihaz");
  const first = await pose();
  await page.waitForTimeout(650);
  if (!samePose(first,await pose())) throw Error("İnceleme ekranı kendiliğinden hareket etti");
  await page.locator("#back").click();
  await settle("oda");
  // Piksel uzaklığı yerine monitörün ekran merkezini geçerli kameradan izdüşür.
  const point = await page.evaluate(() => {
    const {devices,camera} = window.__hastane;
    let display;
    devices.monitor.traverse(mesh => {
      if (mesh.isMesh && mesh.material.map && mesh.geometry.type === "PlaneGeometry") display = mesh;
    });
    if (!display) throw Error("Monitör ekranı bulunamadı");
    const v = display.getWorldPosition(display.position.clone()).project(camera);
    const rect = document.querySelector("#scene").getBoundingClientRect();
    return [rect.left+(1+v.x)*rect.width/2, rect.top+(1-v.y)*rect.height/2];
  });
  await page.mouse.click(...point);
  await settle("cihaz");
  if (!samePose(first,await pose())) throw Error("Cihaz ve ad bağlantısı farklı");

  // Farklı kattaki bir cihazı aç ve geri dönüşlerde katın korunduğunu doğrula.
  await page.evaluate(()=>window.__hastane.go("#kat-1"));
  await settle("hastane");
  if (!samePose(entryDir,await viewDir())) throw Error("Kat değiştirirken kamera açısı değişti");
  await marker("kardiyo").click();
  await settle("oda");
  await marker("holter").click();
  await settle("cihaz");
  if (!page.url().endsWith("#cihaz-holter")) throw Error("Holter açılamadı");
  await page.locator("#back").click();
  await settle("oda");
  await page.locator("#back").click();
  await settle("hastane");
  if (await page.locator("#floors [aria-current]").getAttribute("href")!=="#kat-1")
    throw Error("Kat seçimi kayboldu");
}

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const shotsAt = process.argv.indexOf("--shots");
const SHOTS = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const pages = [];
const rel0 = (f) => relative(SITE, f);
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html")) pages.push(p); } })(SITE);

// En dar telefonda gerçek dokunuşlarla bütün bir ders, yeni ders ve liste kaydı.
async function checkFirstLesson(browser) {
  const ctx = await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:"reduce"});
  const page = await ctx.newPage();
  try {
    const tap = selector => page.locator(selector).tap();
    const advance = async () => {
      const next = page.locator("#next");
      for (let i=0; i<15 && (await next.textContent()).includes("Devam"); i++) await next.tap();
      await next.tap();
    };
    await page.goto(BASE+"cihaz/numunekabi.html#kur/1");
    await page.waitForFunction(()=>window.__exploded);
    await page.keyboard.press("c");
    if (await page.evaluate(()=>window.__exploded.S.color)) throw Error("Odak dışı harf kısayolu");
    await page.focus("#c");
    await page.keyboard.press("c");
    if (!await page.evaluate(()=>window.__exploded.S.color)) throw Error("Model kısayolu çalışmıyor");
    for (const id of ["govde","kapak","etiket"]) {
      await page.waitForFunction(k=>window.__exploded.S.sel===k && window.__exploded.S.drill==="fit",id);
      await tap(id==="kapak" ? "#socket" : "#btnExplode");
      await advance();
    }
    await page.waitForSelector("body[data-application] #timeline",{timeout:5000});
    if (await page.inputValue("#timeline")!=="1000") throw Error("Azaltılmış harekette sabit son poz bekleniyor");
    await tap("#playUsage");
    await page.waitForFunction(()=>document.querySelector("#timeline").valueAsNumber<1000);
    await tap("#playUsage");
    if (await page.textContent("#playUsage")!=="Oynat") throw Error("Animasyon duraklatılamadı");
    for (let i=0; i<=clinical.numunekabi.steps.length; i++) await advance();
    for (const text of [clinical.numunekabi.example.text,clinical.numunekabi.summary]) {
      if (!(await page.locator("#use").textContent()).includes(text)) throw Error("Örnek veya özet görünmüyor");
      await advance();
    }
    await page.waitForURL("**/cihaz/atesolcer.html#kur/1");
    await page.goto(BASE+"kullanim.html");
    const result = await page.locator("[data-lesson=numunekabi] small").textContent();
    if (!result.includes("Montaj") || !result.includes("Ders okundu")) throw Error("Ders kaydı listede yok");
  } finally { await ctx.close(); }
}

// ES modülleri file:// adresinden yüklenmez. Bu yüzden site/ küçük bir yerel sunucuyla açılır.
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", png: "image/png", svg: "image/svg+xml" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(req.url.split("?")[0].split("#")[0]);
  const file = join(SITE, path.endsWith("/") ? path + "index.html" : path);
  if (!file.startsWith(SITE) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[file.split(".").pop()] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
let fail = 0;
try { await checkFirstLesson(browser); console.log("320px ilk montaj, örnek, özet ve sıradaki ders geçti"); }
catch (error) {
  fail++;
  console.error("::error::İlk ders geçişi başarısız "+error.message.split("\n")[0]);
  console.error(error);
}
for (const width of [1280, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: width === 390 ? "reduce" : "no-preference" });
  for (const file of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(BASE + relative(SITE, file));
    await page.waitForTimeout(rel0(file) === "index.html" || /^(yap|cihaz)\//.test(rel0(file)) ? 2500 : 400);
    const info = await page.evaluate(() => ({
      fold: !!document.querySelector("details"),
      tall: innerWidth <= 860 && document.documentElement.scrollHeight > innerHeight + 1,
      side: document.documentElement.scrollWidth > innerWidth + 1,
      warn: document.body.innerText.includes("EĞİTİM MODELİ – TANI İÇİN DEĞİL"),
      links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => !/^(https?:|#|mailto:)/.test(h)),
    }));
    const rel = relative(SITE, file);
    for (const h of info.links) {
      const target = join(dirname(file), h.split("#")[0]);
      if (!existsSync(target)) errors.push("kırık bağlantı: " + h);
    }
    if (await page.locator("[data-piece],[data-answer],[data-guess],[data-challenge]").count())
      errors.push("Sınama arayüzü kaldı");
    if (info.fold) errors.push("Açılır ayrıntı bulundu");
    if (info.tall) errors.push("Sayfa telefon ekranından taşıyor");
    if (info.side) errors.push("yatay kaydırma var");
    if (!info.warn) errors.push("'EĞİTİM MODELİ – TANI İÇİN DEĞİL' yazısı yok");
    if (width===390 && rel==="kullanim.html") {
      const works = await page.evaluate(() => {
        const main = document.querySelector("main");
        const [prev,,next] = document.querySelector(".reader-controls").children;
        next.click();
        const moved = main.scrollLeft >= main.clientWidth;
        prev.click();
        return moved && main.scrollLeft===0;
      });
      if (!works) errors.push("Kullanım listesinin sayfaları arasında geçilemiyor");
      const search = page.locator(".lesson-search input");
      const matches = page.locator(".cards a:not([hidden])");
      await search.fill("Yogun bakim");
      if (await matches.count() < 2) errors.push("Türkçe kullanım alanı bulunamadı");
      await search.fill("3. kat diyaliz");
      if (await matches.count()<2) errors.push("Kat ve bölüm araması başarısız");
      await search.fill("MONITOR");
      if (await matches.count()!==1 || !(await matches.first().getAttribute("href")).includes("monitor.html"))
        errors.push("Monitör araması başarısız");
      else {
        // Tema değişikliğindeki yeniden yükleme, filtrelenmiş listeyi unutturmamalı.
        await matches.first().click();
        await page.waitForURL("**/cihaz/monitor.html*");
        await page.waitForFunction(() => !!window.__exploded);
        await page.reload();
        await page.waitForFunction(() => !!window.__exploded);
        await page.locator(".home").click();
        await page.waitForURL("**/kullanim.html");
        if (await search.inputValue()!=="MONITOR" || await matches.count()!==1)
          errors.push("Yenilemeden sonra aramaya dönülemedi");
      }
      await search.fill("xyzxyz");
      if (!await page.isVisible("#no-match")) errors.push("Boş arama bildirimi yok");
      await page.locator(".lesson-search button").click();
      if (await matches.count() !== Object.keys(lessons).length) errors.push("Liste geri gelmedi");
    }
    if (/^(yap|cihaz)\//.test(rel)) {
      const lesson = lessons[rel.split("/")[1].slice(0,-5)];
      if (rel.startsWith("cihaz/") && !lesson) errors.push("Kullanım dersi bulunamadı");
      const failures = await page.evaluate(lesson => {
        const api = window.__exploded, problems = [];
        if (!api) return ["3B motoru yüklenmedi"];
        const $ = s => document.querySelector(s);
        const {S, P, ORDER, camera} = api;
        if (![S.explode,...camera.position.toArray()].every(Number.isFinite) ||
            ![...P.values()].some(p => p.obj.visible && p.fade > 0)) problems.push("3B sahne boş");
        const next = $("#next");
        const visible = () => {
          const r = next.getBoundingClientRect();
          return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1;
        };
        const finishPage = () => {
          for (let n=0; n<20 && next.textContent.includes("Devam"); n++) {
            if (!visible() || next.disabled) { problems.push("Devam görünmüyor"); break; }
            next.click();
          }
          if ($("#main").scrollHeight > $("#main").clientHeight + 1) problems.push("Ders taşması");
        };
        $("#tabBuild").click();
        $("#practice").click();
        if ($("[data-piece],[data-answer],[data-guess],.answer,[data-challenge]")) problems.push("Ders yanıt istiyor");
        if (next.hidden || next.disabled) problems.push("Montajda ilerleme engellendi");
        if (S.drill!=="fit") problems.push("Yerleştirme başlamadı");
        $("#socket").click();
        const saved = () => JSON.parse(localStorage.getItem("tca-ders-1:"+location.pathname.split("/").pop().slice(0,-5)));
        if (!saved()?.parts?.includes(S.sel)) problems.push("Montaj kaydı eksik");
        if (S.drill!=="done" || S.explodeGoal!==0) problems.push("Parça yerine oturmadı");
        $("#practice").click();
        for (let n=0;n<ORDER.length;n++) {
          api.setStep(n);
          if ($("#btnExplode").disabled !== !P.get(S.sel).dir.lengthSq()) problems.push("Ayırma denetimi adımla uyumsuz");
          if ($("#main").scrollHeight > $("#main").clientHeight + 1) problems.push("Montaj adımı taşıyor "+(n+1));
        }
        finishPage();
        if (!visible() || next.disabled || !next.textContent.includes("Kullanıma geç")) problems.push("Montajdan çıkılamıyor");
        const mark = localStorage.getItem("tca-son-ders");
        if (JSON.parse(mark)?.step!==ORDER.length) problems.push("Montaj adımı kaydedilmedi");
        $("#tabBom").click();
        if ($("#main").scrollHeight > $("#main").clientHeight + 1) problems.push("Malzeme listesi taşıyor");
        $("tr.pick button").click();
        if ($("#resume").hidden || !$("#card h2")) problems.push("Parça bilgisi veya dönüş eksik");
        const topics=()=>document.querySelectorAll("#card > section:not([hidden])");
        if (topics().length!==1 || !topics()[0].querySelector("[data-focus-part]")) problems.push("Parça turu ilk konu hatası");
        finishPage();
        if (next.hidden || next.disabled) problems.push("Parça turunda ilerlenemiyor");
        next.click();
        if (topics().length!==1 || topics()[0].querySelector("[data-focus-part]")) problems.push("Parça turu konu değişimi hatası");
        if (localStorage.getItem("tca-son-ders")!==mark) problems.push("Kart ders konumunu sildi");
        $("#resume").click();
        finishPage();
        if (S.step !== ORDER.length - 1) problems.push("Parça kartından dönüşte adım kayboldu");
        if (!lesson) return problems;
        next.click();
        if (S.tab !== "use") return problems.concat("Kullanım dersi açılmadı");
        if (!document.body.hasAttribute("data-application") || !$("#use .placement p")?.textContent) problems.push("3B uygulama eksik");
        const timeline=$("#timeline");
        for(const value of [0,500,1000]) {
          timeline.value=value;
          timeline.dispatchEvent(new Event("input"));
        }
        if ($("#playUsage").textContent!=="Tekrar") problems.push("Animasyon başa alınamıyor");
        const contexts = [...document.querySelectorAll(".context p")];
        if (lesson.contexts.some(([,text],i)=>contexts[i]?.textContent!==text)) problems.push("Kullanım amacı doğrudan gösterilmedi");
        finishPage();
        for (const [id] of lesson.steps) {
          next.click();
          if (!document.body.hasAttribute("data-application") || !$("#use .mini")) problems.push("Adım sahnesi eksik");
          timeline.value=550;
          timeline.dispatchEvent(new Event("input"));
          if ($("#playUsage").textContent!=="Oynat") problems.push("Adım animasyonu durmadı");
          if (S.sel !== id || !P.has(id)) problems.push("Ders parçası bulunamadı: " + id);
          finishPage();
        }
        next.click();
        if (S.sel!==lesson.example.part || !$("#use").textContent.includes(lesson.example.text))
          return problems.concat("Açıklamalı örnek eksik");
        if ($("#progress").max!==String(lesson.steps.length+3)) problems.push("Özet adımına geçilemiyor");
        finishPage();
        if (next.hidden || next.disabled) problems.push("Örnekten özete geçilemiyor");
        next.click();
        if (!$("#use").textContent.includes(lesson.summary)) problems.push("Özet eksik");
        finishPage();
        if (!saved()?.completed) problems.push("Okunan ders kaydedilmedi");
        if (!visible() || next.disabled) problems.push("Sonraki derse geçilemiyor");
        return problems;
      }, lesson);
      errors.push(...failures);
    }
    if (rel === "index.html") {
      try { await checkHospital(page); }
      catch (error) { errors.push("Hastane gezinmesi: " + error.message); }
    }
    if (process.env.GITHUB_ACTIONS && errors.length) {
      const detail = errors.join(" • ").replaceAll("%","%25").replaceAll("\n","%0A").replaceAll("\r","%0D");
      console.log(`::error file=site/${rel}::${width}px · ${detail}`);
    }
    if (errors.length) { fail++; console.log(`HATA ${width}px ${rel}:\n  ` + errors.join("\n  ")); }
    else console.log(`tamam ${width}px ${rel}`);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${rel.replace(/[\/]/g, "_")}-${width}.png`), fullPage: false });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
server.close();
if (fail) { console.log(`${fail} sayfada hata`); process.exit(1); }
console.log("duman testi geçti");

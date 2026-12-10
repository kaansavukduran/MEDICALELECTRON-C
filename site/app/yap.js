// Yapım atölyesi motoru (exploded-3d sözleşmesi): döndür, parçalara ayır, renk kodu, etiket, seçim, birleştirme sırası.
// Kit verisi: kits.js. Adres: yap.html#m03 gibi.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { KITS, SIM_ONLY } from "./kits.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------- sahne ----------
const canvas = $("#c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe3e8);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9098, 0.55));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(40, 80, 50); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun);
const floor = new THREE.Mesh(new THREE.CircleGeometry(300, 64), new THREE.ShadowMaterial({ opacity: 0.2 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 2000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI * 0.495;

// ---------- durum ----------
const S = { kit: null, explode: 0, explodeGoal: 0, color: false, labels: true, isolate: false, sel: null, hover: null, build: 0, buildT: 1 };
const P = new Map();
const limitBox = new THREE.Box3(), boxIn = new THREE.Box3(), boxOut = new THREE.Box3();
// En yakın kamera uzaklığı ekranın en/boy oranına göre değişir: dar ekranda kamera modelin içine girmez.
const baseMin = () => fitDist(radius) * 0.45;
let root = null, order = [], center = new THREE.Vector3(), radius = 10, centerOut = new THREE.Vector3(), radiusOut = 10, maxStage = 0, camGoal = null;
const follow = (c, g, r, dt) => c + (g - c) * (1 - Math.exp(-r * dt));
const ease = (t) => t * t * (3 - 2 * t);
const VIEW_DIR = new THREE.Vector3(0.9, 0.95, 1.5).normalize();
const box3 = new THREE.Box3();
const boundsOf = (o) => { o.updateWorldMatrix(true, true); return box3.setFromObject(o).clone(); };
function fitDist(r) { const v = THREE.MathUtils.degToRad(camera.fov / 2), h = Math.atan(Math.tan(v) * camera.aspect); return (r / Math.sin(Math.min(v, h))) * 1.05; }

// ---------- kit yükle ----------
function dispose() {
  if (!root) return;
  scene.remove(root);
  root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.userData.code?.dispose(); } });
  P.clear(); $("#labels").innerHTML = "";
}
function loadKit(id) {
  const kit = KITS.find((k) => k.id === id) || KITS[0];
  dispose();
  S.kit = kit; S.sel = null; S.explode = S.explodeGoal = 0; S.build = 0; S.buildT = 1;
  $("#explode").value = 0; $("#btnExplode").setAttribute("aria-pressed", "false");
  root = new THREE.Group(); scene.add(root);
  for (const def of kit.parts) {
    const obj = def.build();
    const code = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.55, metalness: 0.05 });
    const meshes = [];
    obj.traverse((o) => {
      o.userData.part = def.id;
      if (o.isMesh) {
        o.material = o.material.clone();
        if (!o.material.emissive) { const m = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: o.material.map, roughness: 0.4 }); m.userData.screen = true; o.material = m; }
        o.material.userData.baseOpacity = o.material.opacity; o.material.userData.baseTransparent = o.material.transparent;
        o.userData.real = o.material; o.userData.code = code.clone(); meshes.push(o);
      }
    });
    root.add(obj);
    P.set(def.id, { def, obj, meshes, home: obj.position.clone(), dir: new THREE.Vector3(...(def.explode || [0, 0, 0])), vis: true, fade: 1, built: 1 });
  }
  order = [...kit.parts].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)).map((d) => d.id);
  maxStage = Math.max(...kit.parts.map((p) => p.stage || 0));
  const all = boundsOf(root); center = all.getCenter(new THREE.Vector3()); radius = all.getSize(new THREE.Vector3()).length() * 0.5;
  for (const [, p] of P) p.obj.position.copy(p.home).add(p.dir);
  const out = boundsOf(root); centerOut = out.getCenter(new THREE.Vector3()); radiusOut = out.getSize(new THREE.Vector3()).length() * 0.5;
  for (const [, p] of P) p.obj.position.copy(p.home);
  // Kamera sınırları: kamera modelin içine girmez; dönme merkezi modelin dışına kaymaz.
  boxIn.copy(all); boxOut.copy(all).union(out);
  controls.minDistance = baseMin(); controls.maxDistance = radiusOut * 4;
  camera.position.copy(center).addScaledVector(VIEW_DIR, fitDist(radius)); controls.target.copy(center); camGoal = null; userMoved = false;
  buildLegend(); buildLabels(); select(null); renderKitHead(); renderSteps();
  document.querySelectorAll("#kits a").forEach((a) => a.setAttribute("aria-current", a.dataset.kit === kit.id ? "page" : "false"));
}
function overview(out) {
  const c = out ? centerOut : center, r = out ? radiusOut : radius;
  const dir = camera.position.clone().sub(controls.target); if (dir.lengthSq() < 1e-6) dir.copy(VIEW_DIR); dir.normalize();
  camGoal = { pos: c.clone().addScaledVector(dir, fitDist(r)), target: c.clone(), t0: performance.now() };
}

// ---------- panel ----------
function renderKitHead() {
  const k = S.kit;
  const rehber = k.rehber ? `<a href="${k.rehber}">MODÜL ${k.modul} rehberi</a>` : `<span class="tag">MODÜL ${k.modul} rehberi yakında</span>`;
  const oneri = k.durum === "oneri" ? `<p class="note">ÖNERİ: Bu parça listesi plandaki modüle göre hazırlandı. Kesin parça, kablo tablosu ve kod modül yazılınca gelir.</p>` : "";
  $("#kit-head").innerHTML = `<h2>MODÜL ${k.modul} · ${esc(k.ad)}</h2><p>${esc(k.ozet)}</p>${oneri}<p class="links">${rehber} · <a href="index.html#oda-${k.oda}">Hastanedeki odası (3B)</a></p>`;
}
function buildLegend() {
  const legend = $("#legend"); legend.innerHTML = "";
  const groups = [...new Set(S.kit.parts.map((p) => p.group))];
  for (const g of groups) {
    const h = document.createElement("li"); h.className = "grp"; h.textContent = g; legend.append(h);
    for (const def of S.kit.parts.filter((p) => p.group === g)) {
      const li = document.createElement("li");
      li.innerHTML = `<input type="checkbox" checked aria-label="${esc(def.name)} görünür"><span class="sw" style="background:${def.color}"></span><button class="name" type="button">${esc(def.name)}</button>${def.kod ? `<span class="tag">${def.kod}</span>` : ""}`;
      li.querySelector("input").addEventListener("change", (e) => { P.get(def.id).vis = e.target.checked; });
      const b = li.querySelector("button.name");
      b.addEventListener("click", () => select(def.id, true));
      b.addEventListener("mouseenter", () => (S.hover = def.id));
      b.addEventListener("mouseleave", () => (S.hover = null));
      P.get(def.id).btn = b;
      legend.append(li);
    }
  }
}
function buildLabels() {
  const el = $("#labels");
  for (const [, p] of P) { const d = document.createElement("div"); d.className = "lbl"; d.textContent = p.def.name; d.style.borderColor = p.def.color; el.append(d); p.lbl = d; }
}
function select(id, focus = false) {
  S.sel = id;
  for (const [k, p] of P) p.btn?.setAttribute("aria-current", k === id ? "true" : "false");
  const info = $("#info");
  if (!id) { controls.minDistance = baseMin(); info.innerHTML = `<h3>Bir parça seç</h3><p class="like">Modele tıkla veya listeden bir ad seç.</p>`; return; }
  const d = P.get(id).def;
  const step = order.indexOf(id) + 1;
  info.innerHTML = `<h3><span class="sw" style="background:${d.color}"></span>${esc(d.name)}${d.kod ? ` <span class="tag">${d.kod}</span>` : ""}</h3>
    ${d.warn ? `<p class="warn">${esc(d.warn)}</p>` : ""}
    <p>${esc(d.plain)}</p>${d.like ? `<p class="like">Benzetme: ${esc(d.like)}</p>` : ""}
    ${d.without ? `<p class="without">Bu parça olmazsa: ${esc(d.without)}</p>` : ""}
    <p class="stepline"><b>Birleştirme adımı ${step}:</b> ${esc(d.step)}</p>
    ${d.detail ? `<details><summary>Ayrıntı</summary><p>${esc(d.detail)}</p></details>` : ""}`;
  if (focus) {
    const b = boundsOf(P.get(id).obj), c = b.getCenter(new THREE.Vector3()), r = Math.max(b.getSize(new THREE.Vector3()).length(), radius * 0.4);
    controls.minDistance = Math.max(fitDist(r * 0.5) * 0.6, radius * 0.25);
    const dir = camera.position.clone().sub(controls.target).normalize();
    camGoal = { pos: c.clone().addScaledVector(dir, Math.max(fitDist(r * 0.5) * 1.4, controls.minDistance * 1.1)), target: c, t0: performance.now() };
  }
}

// ---------- birleştirme sırası ----------
// S.build = 0: tam model (normal görünüm). S.build = n (1..N): ilk n parça takılı, n. parça yerine iniyor.
function renderSteps() {
  const n = order.length, k = S.build;
  const box = $("#steps");
  if (!k) {
    box.innerHTML = `<p><b>Birleştirme sırası:</b> ${n} adım. Model sıfırdan, parça parça kurulur.</p><button id="stepStart" type="button">Adım adım kur</button>
      <ol class="steplist">${order.map((id) => `<li>${esc(P.get(id).def.name)}</li>`).join("")}</ol>`;
    $("#stepStart").addEventListener("click", () => setBuild(1));
    return;
  }
  const d = P.get(order[k - 1]).def;
  box.innerHTML = `<p class="prog">Adım ${k} / ${n}</p><h3><span class="sw" style="background:${d.color}"></span>${esc(d.name)}</h3>
    ${d.warn ? `<p class="warn">${esc(d.warn)}</p>` : ""}<p><b>Yap:</b> ${esc(d.step)}</p><p class="like">Bu parça: ${esc(d.plain)}</p>
    <div class="stepnav"><button id="stepPrev" type="button" ${k === 1 ? "disabled" : ""}>Önceki</button><button id="stepNext" type="button">${k === n ? "Bitir" : "Sonraki"}</button><button id="stepExit" type="button">Kurmayı kapat</button></div>`;
  $("#stepPrev").addEventListener("click", () => setBuild(k - 1));
  $("#stepNext").addEventListener("click", () => (k === n ? setBuild(0, true) : setBuild(k + 1)));
  $("#stepExit").addEventListener("click", () => setBuild(0));
}
function setBuild(k, done = false) {
  S.build = k; S.buildT = 0;
  if (k) { S.explodeGoal = 0; $("#explode").value = 0; select(order[k - 1]); }
  renderSteps();
  if (done) $("#steps").insertAdjacentHTML("afterbegin", `<p class="done">Model tamam: ${order.length} parçanın hepsini yerine taktın.</p>`);
}

// ---------- seçim ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  for (const h of ray.intersectObject(root, true)) {
    const p = P.get(h.object.userData.part);
    if (!p || !p.obj.visible || p.fade < 0.3) continue;
    return h.object.userData.part;
  }
  return null;
}
let downAt = null;
let userMoved = false;
canvas.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; camGoal = null; userMoved = true; });
canvas.addEventListener("wheel", () => (userMoved = true), { passive: true });
canvas.addEventListener("pointerup", (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const id = pick(e); select(id, !!id);
});
const tip = $("#tip");
canvas.addEventListener("pointermove", (e) => {
  if (e.buttons) { tip.hidden = true; return; }
  const id = pick(e); S.hover = id; canvas.style.cursor = id ? "pointer" : "grab";
  if (id) { tip.hidden = false; tip.textContent = P.get(id).def.name; tip.style.left = e.clientX + 14 + "px"; tip.style.top = e.clientY + 12 + "px"; } else tip.hidden = true;
});
canvas.addEventListener("pointerleave", () => { tip.hidden = true; S.hover = null; });

// ---------- araç çubuğu ----------
const slider = $("#explode");
const toggle = (btn, key) => { S[key] = !S[key]; btn.setAttribute("aria-pressed", S[key]); };
slider.addEventListener("input", () => { if (S.build) setBuild(0); S.explodeGoal = +slider.value; $("#btnExplode").setAttribute("aria-pressed", S.explodeGoal > 0.5); });
slider.addEventListener("change", () => { if (!S.sel) overview(S.explodeGoal > 0.5); });
$("#btnExplode").addEventListener("click", () => { if (S.build) setBuild(0); S.explodeGoal = S.explodeGoal > 0.5 ? 0 : 1; slider.value = S.explodeGoal; $("#btnExplode").setAttribute("aria-pressed", S.explodeGoal > 0.5); if (!S.sel) overview(S.explodeGoal > 0.5); });
$("#btnColor").addEventListener("click", (e) => toggle(e.currentTarget, "color"));
$("#btnLabels").addEventListener("click", (e) => toggle(e.currentTarget, "labels"));
$("#btnIsolate").addEventListener("click", (e) => toggle(e.currentTarget, "isolate"));
$("#btnReset").addEventListener("click", () => { setBuild(0); S.explodeGoal = 0; slider.value = 0; select(null); camera.position.copy(center).addScaledVector(VIEW_DIR, radius); overview(false); $("#btnExplode").setAttribute("aria-pressed", "false"); });
addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea")) return;
  const k = e.key.toLowerCase();
  if (k === "escape") select(null);
  else if (k === "e") $("#btnExplode").click();
  else if (k === "c") $("#btnColor").click();
  else if (k === "l") $("#btnLabels").click();
  else if (k === "i") $("#btnIsolate").click();
  else if (k === "r") $("#btnReset").click();
  else if (S.build && k === "arrowright") $("#stepNext")?.click();
  else if (S.build && k === "arrowleft") $("#stepPrev")?.click();
});

// ---------- kit listesi ----------
$("#kits").innerHTML = KITS.map((k) => `<a href="#${k.id}" data-kit="${k.id}"><b>${String(k.modul).padStart(2, "0")}</b> ${esc(k.ad.replace(/ modeli.*$/, "").replace(/ \(.*$/, ""))}</a>`).join("")
  + `<details class="simonly"><summary>Donanımı olmayan modüller</summary><ul>${SIM_ONLY.map((s) => `<li><b>MODÜL ${s.modul}</b> · ${esc(s.ad)}: ${esc(s.not)}</li>`).join("")}</ul></details>`;
function route() { const id = location.hash.slice(1); loadKit(KITS.some((k) => k.id === id) ? id : KITS[0].id); }
addEventListener("hashchange", route);

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();
  if (root && !S.sel) controls.minDistance = baseMin();
  if (root && !userMoved && !S.sel) { camera.position.copy(center).addScaledVector(VIEW_DIR, fitDist(S.explodeGoal > 0.5 ? radiusOut : radius)); controls.target.copy(S.explodeGoal > 0.5 ? centerOut : center); }
}
new ResizeObserver(resize).observe(canvas.parentElement); resize();
route();

// ---------- kare döngüsü ----------
const tmp = new THREE.Vector3(), HL = new THREE.Color(), cand = [];
let last = performance.now();
// Kademeli ayırma: stage 0 önce gider, sonraki aşama öncekinin yarısında başlar.
function placeExploded(p, t) {
  const span = maxStage + 1;
  const local = Math.min(Math.max(t * (span * 0.5 + 0.5) - (p.def.stage || 0) * 0.5, 0), 1);
  p.obj.position.copy(p.home).addScaledVector(p.dir, ease(local));
}
const clampTmp = new THREE.Vector3();
function clampView() {
  if (boxIn.isEmpty()) return;
  // Sınır kutusu: toplu modelden ayrılmış modele, ayırma oranıyla büyür.
  const k = Math.min(Math.max(S.explode, 0), 1), m = radius * 0.15;
  limitBox.min.lerpVectors(boxIn.min, boxOut.min, k).subScalar(m);
  limitBox.max.lerpVectors(boxIn.max, boxOut.max, k).addScalar(m);
  clampTmp.copy(controls.target).clamp(limitBox.min, limitBox.max).sub(controls.target);
  if (clampTmp.lengthSq() > 0) { controls.target.add(clampTmp); camera.position.add(clampTmp); }
  if (camera.position.y < 1) camera.position.y = 1;
}
function frame(now) {
  if (S.audit) { requestAnimationFrame(frame); return; }
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const rate = reduced ? 1e3 : 1;
  S.explode = follow(S.explode, S.explodeGoal, 3.2 * rate, dt);
  S.buildT = Math.min(1, S.buildT + dt * (reduced ? 1e3 : 0.9));
  if (camGoal) {
    camera.position.lerp(camGoal.pos, 1 - Math.exp(-4 * rate * dt));
    controls.target.lerp(camGoal.target, 1 - Math.exp(-4 * rate * dt));
    if (camera.position.distanceTo(camGoal.pos) < 0.2 || now - camGoal.t0 > 2200) camGoal = null;
  }
  controls.update();
  clampView();
  const span = maxStage + 1;
  const r = canvas.getBoundingClientRect();
  for (const [id, p] of P) {
    let off, buildVis = true;
    if (S.build) {
      const idx = order.indexOf(id) + 1;
      if (idx < S.build) off = 0;
      else if (idx === S.build) off = 1 - ease(S.buildT);
      else { off = 1; buildVis = false; }
      const lift = p.dir.lengthSq() > 0 ? p.dir.clone().normalize().multiplyScalar(Math.max(8, p.dir.length())) : new THREE.Vector3(0, 8, 0);
      p.obj.position.copy(p.home).addScaledVector(lift, off);
    } else {
      placeExploded(p, S.explode);
    }
    const fadeGoal = !p.vis || !buildVis ? 0 : S.sel && S.sel !== id && !S.build ? (S.isolate ? 0 : 0.28) : 1;
    p.fade = follow(p.fade, fadeGoal, 8 * rate, dt);
    p.obj.visible = p.fade > 0.02;
    const hot = S.hover === id || S.sel === id;
    for (const m of p.meshes) {
      const mt = S.color ? m.userData.code : m.userData.real;
      if (m.material !== mt) m.material = mt;
      const base = S.color ? 1 : mt.userData.baseOpacity ?? 1;
      const tr = p.fade < 0.99 || (!S.color && mt.userData.baseTransparent);
      if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; }
      mt.opacity = base * p.fade; mt.depthWrite = p.fade > 0.6 && !(mt.userData.baseTransparent && !S.color);
      if (mt.userData.screen && !S.color) continue;
      HL.set(p.def.color).multiplyScalar(hot ? (S.hover === id ? 0.3 : 0.16) : 0);
      mt.emissive.copy(HL);
    }
    const show = S.labels && p.obj.visible && p.fade > 0.5 && (S.explode > 0.35 || S.sel === id || S.hover === id || (S.build && order.indexOf(id) + 1 === S.build));
    if (show) {
      const b = boundsOf(p.obj); tmp.set((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2).project(camera);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      const pri = S.sel === id || S.hover === id ? 0 : 1 + (p.def.stage || 0) * 0.01;
      if (vis) cand.push({ p, x: ((tmp.x + 1) / 2) * r.width, y: ((1 - tmp.y) / 2) * r.height - 4, pri });
      else p.lbl.style.opacity = 0;
    } else p.lbl.style.opacity = 0;
  }
  // Etiket çakışması: öncelikli etiket önce yerleşir; çakışan etiket gizlenir.
  cand.sort((a, b) => a.pri - b.pri);
  const placed = [];
  for (const c of cand) {
    const w = (c.p.lblW ||= c.p.lbl.offsetWidth || 90), h = 20;
    const rc = [c.x - w / 2, c.y - h, c.x + w / 2, c.y];
    const hit = placed.some((q) => rc[0] < q[2] + 4 && rc[2] + 4 > q[0] && rc[1] < q[3] + 2 && rc[3] + 2 > q[1]);
    c.p.lbl.style.opacity = hit ? 0 : 1;
    if (!hit) { placed.push(rc); c.p.lbl.style.left = c.x + "px"; c.p.lbl.style.top = c.y + "px"; }
  }
  cand.length = 0;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Fizik denetimi bağlantısı (tools/physics.mjs, exploded-3d audit sözleşmesi).
window.__exploded = { S, get P() { return P; }, get root() { return root; }, MOTIONS: [], ctx: {}, applyExplode(t) { for (const [, p] of P) placeExploded(p, t); } };
window.__yap = { S, P, select, setBuild, loadKit, KITS, camera, controls, get center() { return center; }, get radius() { return radius; } };

// Sanal hastane 3B uygulaması. Üç görünüm: hastane (genel) -> oda -> cihaz incelemesi (parça parça).
// Fare: sürükle = döndür, tekerlek = yakınlaştır, sağ tuş veya iki parmak = kaydır.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildHospital } from "./hospital.js";
import { DEVICES, makeDevice, tickScreens } from "./devices.js";

const DATA = JSON.parse(document.getElementById("hastane-data").textContent);
const { ROOMS, MODULES, BICIM } = DATA;
const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const moduleOf = (no) => MODULES.find((m) => m.no === no);

// ---------- sahne ----------
const canvas = $("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
const scene = new THREE.Scene();
// Sahne zemini tema tokenından okunur (tools/tokens.mjs, --scene-bg). Tema düğmesi sayfayı yeniden yükler.
const SCENE_BG = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--scene-bg").trim() || "#d9dee4");
scene.background = SCENE_BG;
scene.fog = new THREE.Fog(SCENE_BG, 45, 90);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;
scene.add(new THREE.HemisphereLight(0xffffff, 0x7a8088, 0.5));
const sun = new THREE.DirectionalLight(0xfff6ea, 2.0);
sun.position.set(14, 26, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun);

const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;

const { root: hospital, rooms, devices } = buildHospital(ROOMS);
scene.add(hospital);

// İnceleme sahnesi: cihaz tek başına, döner tabla üstünde.
const stage = new THREE.Group();
stage.visible = false;
const turntable = new THREE.Group();
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.08, 64), new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.6 }));
pedestal.position.y = -0.04; pedestal.receiveShadow = true;
stage.add(pedestal, turntable);
scene.add(stage);

const VIEW_LIMIT = { hastane: new THREE.Box3(new THREE.Vector3(-10, 0, -8.5), new THREE.Vector3(10, 3, 8.5)), cihaz: new THREE.Box3(new THREE.Vector3(-1.2, 0, -1.2), new THREE.Vector3(1.2, 1.8, 1.2)) };
const limTmp = new THREE.Vector3();
// ---------- durum ----------
const labelAnchor = new THREE.Vector3(), labelPoint = new THREE.Vector3();
const modelLabel = $("#model-label");
const state = { mode: "hastane", room: null, device: null, inspect: null, explode: 0, explodeGoal: 0, spin: !reduced, hover: null, selPart: null };

// ---------- kamera uçuşu ----------
let fly = null;
function flyTo(pos, target, ms = 900) {
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos.clone(), t1: target.clone(), start: performance.now(), ms: reduced ? 1 : ms };
}
function overviewPose() {
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  // Dikey görünümde 55°, yatayda 40° görüş alanı var. Yan odaların başlıklarına pay bırak.
  const k = aspect < 1 ? Math.max(1.05, .84 / aspect) : Math.max(1.04, 1.34 / aspect);
  return [new THREE.Vector3(13 * k, 15 * k, 17 * k), new THREE.Vector3(0, 0, 0.5)];
}
function roomPose(id) {
  const c = rooms[id].center;
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const k = aspect < 1 ? 1.25 : 1;
  return [c.clone().add(new THREE.Vector3(5.2 * k, 5.6 * k, 6.4 * k)), c.clone().add(new THREE.Vector3(0, 0.6, 0))];
}

// ---------- vurgu ----------
const hlCache = new Map();
function hlMat(m) {
  if (!hlCache.has(m)) { const h = m.clone(); h.emissive = new THREE.Color(0x1f9e8f); h.emissiveIntensity = 0.45; hlCache.set(m, h); }
  return hlCache.get(m);
}
function highlight(obj, on) {
  if (!obj) return;
  obj.traverse((o) => {
    if (!o.isMesh || !o.material || o.material.isMeshBasicMaterial) return;
    if (on) { if (!o.userData.base) o.userData.base = o.material; o.material = hlMat(o.userData.base); }
    else if (o.userData.base) o.material = o.userData.base;
  });
}

// ---------- seçme (raycast) ----------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function hitAt(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const target = state.mode === "cihaz" ? turntable : hospital;
  for (const h of ray.intersectObject(target, true)) {
    if (h.object.isSprite) continue;
    let o = h.object, room = null, device = null, part = null;
    while (o) {
      if (!part && o.userData.part) part = o;
      if (!device && o.userData.device) device = o;
      if (!room && o.userData.room) room = o.userData.room;
      o = o.parent;
    }
    return { room, device, part };
  }
  return null;
}
function hoverTarget(h) {
  if (!h) return null;
  if (state.mode === "hastane") return h.room ? { kind: "room", id: h.room, obj: rooms[h.room].floor, name: ROOMS.find((r) => r.id === h.room).ad } : null;
  if (state.mode === "oda") {
    if (h.device) { const id = h.device.userData.device; return { kind: "device", id, obj: h.device, name: DEVICES[id].ad }; }
    if (h.room && h.room !== state.room) return { kind: "room", id: h.room, obj: rooms[h.room].floor, name: ROOMS.find((r) => r.id === h.room).ad };
    return null;
  }
  if (h.part) { const key = h.part.userData.part; const info = DEVICES[state.device].parts[key]; return { kind: "part", id: key, obj: h.part, name: info ? info[0] : key }; }
  return null;
}
const tip = $("#tip");
let downAt = null;
canvas.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; fly = null; });
canvas.addEventListener("pointermove", (e) => {
  if (e.buttons) { tip.hidden = true; return; }
  const t = hoverTarget(hitAt(e));
  if (state.hover?.obj !== t?.obj) {
    if (state.hover && state.hover.obj !== state.selPart) highlight(state.hover.obj, false);
    if (t) highlight(t.obj, true);
    state.hover = t;
  }
  canvas.style.cursor = t ? "pointer" : "grab";
  if (t) { tip.hidden = false; tip.textContent = t.name; tip.style.left = e.clientX + 14 + "px"; tip.style.top = e.clientY + 12 + "px"; }
  else tip.hidden = true;
});
canvas.addEventListener("pointerleave", () => { tip.hidden = true; if (state.hover && state.hover.obj !== state.selPart) highlight(state.hover.obj, false); state.hover = null; });
canvas.addEventListener("pointerup", (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const t = hoverTarget(hitAt(e));
  if (!t) return;
  if (t.kind === "room") go(`#oda-${t.id}`);
  else if (t.kind === "device") go(`#cihaz-${t.id}`);
  else if (t.kind === "part") selectPart(t.id);
});

// ---------- görünümler ----------
function clearHover() { if (state.hover) highlight(state.hover.obj, false); state.hover = null; tip.hidden = true; }
function showHospital() {
  clearHover();
  leaveInspect();
  state.mode = "hastane"; state.room = null;
  for (const r of Object.values(rooms)) r.tag.visible = true;
  controls.minDistance = 6; controls.maxDistance = 70;
  const [p, t] = overviewPose(); flyTo(p, t);
  panel(overviewHtml());
}
function showRoom(id) {
  clearHover();
  leaveInspect();
  state.mode = "oda"; state.room = id;
  for (const [rid, r] of Object.entries(rooms)) r.tag.visible = rid !== id;
  controls.minDistance = 1.2; controls.maxDistance = 40;
  const [p, t] = roomPose(id); flyTo(p, t);
  panel(roomHtml(id));
}
function leaveInspect() {
  if (!state.inspect) return;
  turntable.remove(state.inspect.group);
  state.inspect = null; state.device = null; state.selPart = null;
  stage.visible = false; hospital.visible = true;
  scene.fog.near = 45; scene.fog.far = 90;
}
function showDevice(id) {
  clearHover();
  leaveInspect();
  const info = DEVICES[id];
  state.mode = "cihaz"; state.device = id; state.room = ROOMS.find((r) => r.cihazlar.some((c) => c.id === id))?.id || state.room;
  const g = makeDevice(id);
  const bb = new THREE.Box3().setFromObject(g);
  const size = bb.getSize(new THREE.Vector3());
  const max = Math.max(size.x, size.y, size.z);
  const s = 1.3 / max;
  g.scale.setScalar(s);
  const c = bb.getCenter(new THREE.Vector3());
  g.position.set(-c.x * s, -bb.min.y * s, -c.z * s);
  turntable.rotation.y = 0;
  turntable.add(g);
  state.inspect = { group: g, size, scale: s, parts: [] };
  g.traverse((o) => { if (o.userData.part) state.inspect.parts.push(o); });
  // Parçalama mesafesini cihaz boyuna göre sınırla: en uzak parça en çok 0,6 × en büyük boyut kayar.
  const maxOut = Math.max(1e-9, ...state.inspect.parts.map((p) => p.userData.out.length()));
  const k = Math.min(1, (0.6 * max) / maxOut);
  for (const p of state.inspect.parts) { if (!p.userData.out0) p.userData.out0 = p.userData.out.clone(); p.userData.out = p.userData.out0.clone().multiplyScalar(k); }
  state.explode = 0; state.explodeGoal = 0;
  hospital.visible = false; stage.visible = true;
  scene.fog.near = 20; scene.fog.far = 60;
  controls.minDistance = 0.8; controls.maxDistance = 8;
  { const a = canvas.clientWidth / Math.max(1, canvas.clientHeight); const k = a < 1 ? 1.1 : 1; flyTo(new THREE.Vector3(1.9 * k, 1.5 * k, 2.4 * k), new THREE.Vector3(0, (size.y * s) / 2, 0)); }
  panel(deviceHtml(id, size));
  $("#explode").addEventListener("input", (e) => { state.explodeGoal = Number(e.target.value) / 100; });
  $("#spin").addEventListener("change", (e) => { state.spin = e.target.checked; });
  document.querySelectorAll("[data-part]").forEach((b) => {
    b.addEventListener("click", () => selectPart(b.dataset.part));
    b.addEventListener("pointerenter", () => { const p = state.inspect.parts.find((x) => x.userData.part === b.dataset.part); if (p && p !== state.selPart) highlight(p, true); });
    b.addEventListener("pointerleave", () => { const p = state.inspect.parts.find((x) => x.userData.part === b.dataset.part); if (p && p !== state.selPart) highlight(p, false); });
  });
}
function selectPart(key) {
  if (!state.inspect) return;
  if (state.selPart) highlight(state.selPart, false);
  const p = state.inspect.parts.find((x) => x.userData.part === key);
  state.selPart = p;
  highlight(p, true);
  const info = DEVICES[state.device].parts[key] || [key, ""];
  new THREE.Box3().setFromObject(p).getCenter(labelAnchor);
  p.worldToLocal(labelAnchor);
  modelLabel.textContent = info[0];
  $("#part-info").innerHTML = `<b>${info[0]}</b><span>${info[1]}</span>`;
  document.querySelectorAll("[data-part]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.part === key));
  if (state.explodeGoal < 0.5) { state.explodeGoal = 0.7; $("#explode").value = 70; }
}

// ---------- panel ----------
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function panel(html) { $("#panel-body").innerHTML = html; $("#panel").scrollTop = 0; }
function moduleLink(no) {
  const m = moduleOf(no);
  return m.durum === "hazir" ? `<a href="${m.slug}/index.html">MODÜL ${no} rehberi</a>` : `<span class="tag">MODÜL ${no} · yakında</span>`;
}
function overviewHtml() {
  return `<h2>Hastane atölyesi</h2>
<p>Önce üç parçalı bir kabı kur. Sonra sensörün, ekranın ve alarmın birlikte nasıl çalıştığını incele.</p>
<p><a class="btn" href="cihaz/numunekabi.html#montaj">İlk montaja başla</a></p>
<p><a href="kullanim.html">Kullanım derslerinden bir cihaz seç</a></p>
<h3>Öğrenme sırası</h3>
<ol class="route-list">
<li><a href="yap/m00.html#montaj">Devreyi kur</a><small>Deney kartı ve ESP32</small></li>
<li><a href="yap/m01.html#montaj">Bir sensör ekle</a><small>Dijital ateşölçer</small></li>
<li><a href="yap/m06.html#montaj">Ölçümleri birleştir</a><small>Hasta başı monitörü</small></li></ol>
<details><summary>Odaya göre cihaz seç</summary><ul class="list">${ROOMS.map((r) => `<li><a href="#oda-${r.id}">${esc(r.ad)}</a></li>`).join("")}</ul></details><p><a href="harita.html">Kat planı</a> · <a href="sim/index.html">Simülatörler</a></p>`;
}
function roomHtml(id) {
  const r = ROOMS.find((x) => x.id === id);
  return `<p class="crumb"><a href="#">Hastane</a> / ${esc(r.ad)}</p><h2>${esc(r.ad)}</h2><p>${esc(r.ozet)}</p>
<h3>Cihazlar</h3><ul class="list">${r.cihazlar.map((c) => `<li><span>${c.id ? `<a href="#cihaz-${c.id}">${esc(c.ad)}</a>` : esc(c.ad)}<br><span class="tag">${esc(BICIM[c.bicim])}</span></span>${moduleLink(c.modul)}</li>`).join("")}</ul>
<p class="hint">Cihaza 3B sahnede veya listede tıkla. Cihaz tek başına açılır.</p>`;
}
// Cihazın tarayıcı simülatörü (site/sim/). Her modül yazılınca buraya eklenir.
const SIM_OF = { inkubator: "isi.html", gamaKamera: "emisyon.html", pet: "emisyon.html", mri: "mr.html", bt: "optik-bt.html", ultrason: "sonar.html", defibrilator: "ritim.html", ventilator: "ventilator.html", atesolcer: "atesolcer.html", oksimetre: "oksimetre.html", ekg: "ekg.html", monitor: "monitor.html", steteskop: "steteskop.html", tansiyon: "tansiyon.html", spirometre: "spirometre.html", pompa: "pompa.html", esp32: "sinyal.html", multimetre: "sinyal.html" };
const KIT_OF = { atesolcer: "m01", oksimetre: "m02", ekg: "m03", steteskop: "m04", tansiyon: "m05", spirometre: "m07", pompa: "m08", ventilator: "m09", defibrilator: "m10", ultrason: "m11", bt: "m12", inkubator: "m15", monitor: "m06", esp32: "m00", breadboard: "m00", multimetre: "m00", havya: "m00" };
function deviceHtml(id, size) {
  const d = DEVICES[id];
  const room = ROOMS.find((r) => r.cihazlar.some((c) => c.id === id));
  const dims = [size.x, size.y, size.z].map((v) => (v >= 1 ? `${v.toFixed(1)} m` : `${Math.round(v * 100)} cm`)).join(" × ");
  return `<p class="crumb"><a href="#">Hastane</a> / ${room ? `<a href="#oda-${room.id}">${esc(room.ad)}</a> / ` : ""}${esc(d.ad)}</p>
<h2>${esc(d.ad)}</h2><p>${esc(d.klinikte)}</p><p>${moduleLink(d.modul)}</p>
<p><a class="btn" href="cihaz/${id}.html#kullanim">Kullanımı öğren</a></p>
<p><a href="cihaz/${id}.html#montaj">Montajı izle</a> · <a href="cihaz/${id}.html">Parçaları incele</a></p>
${KIT_OF[id] ? `<p><a href="yap/${KIT_OF[id]}.html#montaj">Eğitim modelini parça parça kur (3B)</a></p>` : `<p class="hint">Şematik montajı cihazın parça sayfasında inceleyebilirsin.</p>`}
${SIM_OF[id] ? `<p><a href="sim/${SIM_OF[id]}">Simülatörü aç</a></p>` : ""}
<p class="dims">Yaklaşık boyut: ${dims}. Model şematiktir.</p>
<label class="slider">Parçala <input id="explode" type="range" min="0" max="100" value="0"></label>
<label class="chk"><input id="spin" type="checkbox" ${state.spin ? "checked" : ""}> Kendiliğinden dön</label>
<div id="part-info" class="partinfo"><span>Bir parçaya tıkla: adı ve görevi burada görünür.</span></div>
<h3>Parçalar</h3><div class="parts">${Object.entries(d.parts).map(([k, [ad]]) => `<button data-part="${k}" aria-pressed="false">${esc(ad)}</button>`).join("")}</div>`;
}

// ---------- adres (hash) yönlendirme ----------
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith("oda-") && rooms[h.slice(4)]) showRoom(h.slice(4));
  else if (h.startsWith("cihaz-") && DEVICES[h.slice(6)]) showDevice(h.slice(6));
  else showHospital();
}
addEventListener("hashchange", route);
$("#btn-home").addEventListener("click", () => go("#"));
$("#btn-panel").addEventListener("click", e => {
  const hidden = document.body.classList.toggle("nopanel");
  e.currentTarget.textContent = hidden ? "Paneli göster" : "Paneli gizle";
  e.currentTarget.setAttribute("aria-expanded", String(!hidden));
  resize();
});

// ---------- boyut ----------
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 55 : 40;
  camera.updateProjectionMatrix();
  if (state.mode === "hastane") flyTo(...overviewPose(), 300);
}
new ResizeObserver(resize).observe(canvas);
resize();
{ const [p, t] = overviewPose(); camera.position.copy(p); controls.target.copy(t); }
route();

// ---------- döngü ----------
const ease = (x) => 1 - Math.pow(1 - x, 3);
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (fly) {
    const k = Math.min(1, (performance.now() - fly.start) / fly.ms);
    camera.position.lerpVectors(fly.p0, fly.p1, ease(k));
    controls.target.lerpVectors(fly.t0, fly.t1, ease(k));
    if (k >= 1) fly = null;
  }
  if (state.inspect) {
    state.explode += (state.explodeGoal - state.explode) * (reduced ? 1 : 1 - Math.exp(-dt / 0.18));
    for (const p of state.inspect.parts) p.position.copy(p.userData.home).addScaledVector(p.userData.out, state.explode);
    if (state.spin && !state.hover && !fly) turntable.rotation.y += dt * 0.25;
  }
  tickScreens(t);
  controls.update();
  // Dönme merkezi sahnenin dışına kaymaz: kaydırınca model kaybolmaz.
  const lim = state.mode === "cihaz" ? VIEW_LIMIT.cihaz : VIEW_LIMIT.hastane;
  limTmp.copy(controls.target).clamp(lim.min, lim.max).sub(controls.target);
  if (limTmp.lengthSq() > 0) { controls.target.add(limTmp); camera.position.add(limTmp); }
  modelLabel.hidden = !state.selPart;
  if (state.selPart) {
    state.selPart.localToWorld(labelPoint.copy(labelAnchor)).project(camera);
    modelLabel.hidden = Math.abs(labelPoint.x) > 1 || Math.abs(labelPoint.y) > 1 || Math.abs(labelPoint.z) > 1;
    modelLabel.style.left = ((labelPoint.x + 1) * 50) + "%";
    modelLabel.style.top = ((1 - labelPoint.y) * 50) + "%";
  }
  renderer.render(scene, camera);
});
window.__hastane = { state, go, camera, controls, VIEW_LIMIT };

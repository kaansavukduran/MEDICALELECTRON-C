// Sanal hastane 3B uygulaması. Üç görünüm: hastane (genel) -> oda -> cihaz incelemesi (parça parça).
// Fare: sürükle = döndür, tekerlek = yakınlaştır, sağ tuş veya iki parmak = kaydır.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { lastLesson, resumeAt } from "./bookmark.js";
import { mapMarkers } from "./markers.js";
import { buildHospital, buildWardFloor } from "./hospital.js";
import { DEVICES, tickScreens } from "./devices.js";

const DATA = JSON.parse(document.getElementById("hastane-data").textContent);
const { ROOMS, MODULES } = DATA;
const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const moduleOf = (no) => MODULES.find((m) => m.no === no);

// ---------- sahne ----------
const canvas = $("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
const scene = new THREE.Scene();
// Sahne zemini tema tokenından okunur (tools/tokens.mjs, --scene-bg). Tema düğmesi sayfayı yeniden yükler.
const SCENE_BG = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--scene-bg").trim() || "#d9dee4");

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

const levels = [...new Set(ROOMS.map(r=>r.floor || 0))];
const buildings = new Map();
let hospital, rooms, devices, shell, floor, activeRooms;
function useFloor(number) {
  if (floor===number) return;
  if (hospital) {
    clearHover();
    leaveInspect();
    scene.remove(hospital);
  }
  floor=number;
  activeRooms=ROOMS.filter(r=>(r.floor||0)===floor);
  if (!buildings.has(floor)) buildings.set(floor, floor ? buildWardFloor(activeRooms) : buildHospital(activeRooms));
  ({root:hospital, rooms, devices, shell}=buildings.get(floor));
  scene.add(hospital);
  hospital.updateMatrixWorld(true);
  for(const [id,obj] of Object.entries(devices)){
    const bounds=new THREE.Box3().setFromObject(obj);
    const point=bounds.getCenter(new THREE.Vector3());
    point.y=bounds.max.y;
    devicePoints[id]=point;
  }
}

// İnceleme sahnesi: cihaz tek başına, döner tabla üstünde.
const stage = new THREE.Group();
stage.visible = false;
const turntable = new THREE.Group();
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(.86,.89,.055,64), new THREE.MeshStandardMaterial({ color: 0x486863, roughness: 0.7 }));
pedestal.position.y = -.0275; pedestal.receiveShadow = true;
const rim = new THREE.Mesh(new THREE.RingGeometry(.808,.822,96),
  new THREE.MeshStandardMaterial({color:0x72e1cf,roughness:.55}));
rim.rotation.x = -Math.PI/2;
rim.position.y = .001;
stage.add(pedestal, rim, turntable);
scene.add(stage);

const VIEW_LIMIT = { hastane: new THREE.Box3(new THREE.Vector3(-10, 0, -8.5), new THREE.Vector3(10, 3, 8.5)), cihaz: new THREE.Box3(new THREE.Vector3(-1.2, 0, -1.2), new THREE.Vector3(1.2, 1.8, 1.2)) };
const limTmp = new THREE.Vector3();
// ---------- durum ----------
const labelAnchor = new THREE.Vector3(), labelPoint = new THREE.Vector3();
const modelLabel = $("#model-label");
const state = { mode: "hastane", room: null, device: null, inspect: null, explode: 0, explodeGoal: 0, hover: null, selPart: null };

// ---------- kamera uçuşu ----------
let fly = null;
function flyTo(pos, target, ms = 560) {
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos.clone(), t1: target.clone(), start: performance.now(), ms: reduced ? 1 : ms };
}
// Aynı kamera açısında hem yatay hem dikey görüş alanına sığdır.
function pose(target, dir, halfWidth, halfHeight) {
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = Math.max(halfWidth / camera.aspect, halfHeight) / tan;
  return [target.clone().addScaledVector(dir.normalize(),distance),target];
}
function overviewPose() {
  return pose(new THREE.Vector3(0,.18,1.22),new THREE.Vector3(.64,1.32,1),13.6,10.65);
}
function roomPose(id) {
  const c = rooms[id].center.clone();
  if (floor) return pose(c.add(new THREE.Vector3(0,.6,.32)),new THREE.Vector3(.09,1.2,1),3.82,3.48);
  const focus = {
    poliklinik: [-1.5,.8,-.8,1.7], atolye: [-1.4,.95,-.2,1.95], solunum: [-1,.75,-.7,1.8],
    acil: [1.05,.85,-.2,2.6], laboratuvar: [-.85,.94,-.25,3.45]
  }[id];
  if (focus) {
    const [x,y,z,r] = focus;
    return pose(c.add(new THREE.Vector3(x,y,z)),new THREE.Vector3(.64,1.5,1),r,r*.89);
  }
  return pose(c.add(new THREE.Vector3(0,.66,.46)),new THREE.Vector3(.39,1.04,1),4.32,3.72);
}
function frameView() {
  if (state.mode === "cihaz") {
    // İnceleme doğrudan sabit açıyla açılır.
    const {size,scale} = state.inspect;
    const [p,t] = pose(new THREE.Vector3(0,size.y*scale/2,0),new THREE.Vector3(.6,.37,1),1.02,1.02);
    fly = null;
    camera.position.copy(p);
    controls.target.copy(t);
  } else {
    flyTo(...(state.mode === "oda" ? roomPose(state.room) : overviewPose()));
  }
}

// ---------- vurgu ----------
let repaint = true;
const hlCache = new Map(), originals = new WeakMap();
function hlMat(m) {
  if (!hlCache.has(m)) { const h = m.clone(); h.emissive = new THREE.Color(0x1f9e8f); h.emissiveIntensity = 0.45; hlCache.set(m, h); }
  return hlCache.get(m);
}
function highlight(obj, on) {
  repaint = true;
  if (!obj) return;
  obj.traverse((o) => {
    if (!o.isMesh || !o.material || o.material.isMeshBasicMaterial) return;
    if (on) {
      if (!originals.has(o)) originals.set(o,o.material);
      o.material = hlMat(originals.get(o));
    } else if (originals.has(o)) o.material = originals.get(o);
  });
}

// ---------- seçme (raycast) ----------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function hitAt(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const target = state.mode === "cihaz" ? turntable : state.mode === "oda" ? rooms[state.room].group : hospital;
  for (const h of ray.intersectObject(target, true)) {
    if (!h.object.visible || !h.object.parent.visible) continue;
    let o = h.object, room = null, device = null, part = null;
    while (o) {
      if (!part && o.userData.part) part = o;
      if (!device && o.userData.device) device = o;
      if (!room && o.userData.room) room = o.userData.room;
      o = o.parent;
    }
    if (!device && state.mode === "oda") {
      // Küçük aletlerin hemen çevresindeki dokunuşları da kabul et.
      let nearest = ev.pointerType === "touch" ? 22 : 10;
      for (const {id} of ROOMS.find(r=>r.id===state.room).cihazlar) {
        if (!id) continue;
        const point = devicePoints[id].clone().project(camera);
        if (Math.abs(point.z)>1) continue;
        const distance = Math.hypot((point.x-ndc.x)*r.width/2,(point.y-ndc.y)*r.height/2);
        if (distance < nearest) { nearest = distance; device = devices[id]; }
      }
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
  if (t?.kind === "part") { tip.hidden = false; tip.textContent = t.name; tip.style.left = e.clientX + 14 + "px"; tip.style.top = e.clientY + 12 + "px"; }
  else tip.hidden = true;
});
canvas.addEventListener("pointerleave", () => { tip.hidden = true; if (state.hover && state.hover.obj !== state.selPart) highlight(state.hover.obj, false); state.hover = null; });
canvas.addEventListener("pointerup", (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  downAt = null;
  const t = hoverTarget(hitAt(e));
  if (!t) return;
  if (t.kind === "room") go(`#oda-${t.id}`);
  else if (t.kind === "device") go(`#cihaz-${t.id}`);
  else if (t.kind === "part") selectPart(t.id);
});

// ---------- görünümler ----------
function clearHover() { if (state.hover) highlight(state.hover.obj, false); state.hover = null; tip.hidden = true; }
const markers = mapMarkers($("#markers"), $("#leaders"), highlight);
const devicePoints = {};
function mapMode(selected) {
  clearHover();
  leaveInspect();
  shell.visible = !selected;
  for (const [id,r] of Object.entries(rooms)) {
    r.group.visible = !selected || selected === id;
    r.frame.visible = selected === id;
  }
  state.room = selected;
  state.mode = selected ? "oda" : "hastane";
  controls.minDistance = selected ? 1.2 : 6;
  controls.maxDistance = selected ? 40 : 70;
}
function showHospital() {
  mapMode(null);
  panel("Bir oda seç",overviewHtml());
  markers.set(activeRooms.map(({id,ad}) => ({
    id, name: ad.split(" (")[0], point:rooms[id].center.clone().setY(1.05), obj:rooms[id].floor
  })), false);
  frameView();
}
function showRoom(id) {
  mapMode(id);
  const room = ROOMS.find(r => r.id === id);
  panel(room.ad, roomHtml(room), [floor ? "#kat-"+floor : "#", floor ? floor+". kat" : "Hastane"]);
  markers.set(room.cihazlar.filter(c => c.id).map(({id,ad}) => ({
    id, name:ad.split(" (")[0], point:devicePoints[id], obj:devices[id]
  })), true);
  frameView();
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
  markers.set([],false);
  const info = DEVICES[id];
  state.mode = "cihaz"; state.device = id; state.room = ROOMS.find((r) => r.cihazlar.some((c) => c.id === id))?.id || state.room;
  const g = devices[id].clone();
  g.position.set(0,0,0);
  g.rotation.set(0,0,0);
  // Object3D.clone, userData içindeki vektörleri düz nesneye dönüştürür.
  g.traverse(o=>{
    if (!o.userData.part) return;
    o.userData.home = o.position.clone();
    o.userData.out = new THREE.Vector3().copy(o.userData.out);
  });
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
  for (const p of state.inspect.parts) p.userData.out.multiplyScalar(k);
  state.explode = 0; state.explodeGoal = 0;
  hospital.visible = false; stage.visible = true;
  scene.fog.near = 20; scene.fog.far = 60;
  controls.minDistance = 0.8; controls.maxDistance = 8;
  const room = ROOMS.find(r=>r.id===state.room);
  panel(info.ad,deviceHtml(id,size),room ? ["#oda-"+room.id,room.ad] : ["#","Hastane"]);
  frameView();
  $("#explode").addEventListener("input", (e) => { state.explodeGoal = Number(e.target.value) / 100; });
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
  if (state.explodeGoal < 0.5) { state.explodeGoal = 0.7; $("#explode").value = 70; }
}

// ---------- panel ----------
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function panel(title,html,back) {
  repaint = true;
  $(".app").dataset.mode = state.mode;
  $("#place").textContent = title;
  const nav=$("#floors");
  nav.hidden=state.mode!=="hastane";
  if (!nav.hidden) nav.innerHTML=levels.map(n=>`<a href="#kat-${n}" ${n===floor?'aria-current="page"':""}>${n?n+". kat":"Giriş"}</a>`).join("");
  $("#back").hidden = !back;
  if (back) {
    $("#back").href = back[0];
    $("#back").textContent = back[1];
    $("#back").setAttribute("aria-label",back[1]+" görünümüne dön");
  }
  $("#panel-body").innerHTML = html;
  $("#panel").scrollTop = 0;
  $("#place").focus({preventScroll:true});
}
function moduleLink(no, label = `Modül ${no} rehberi`) {
  if (no===undefined) return `<a href="rehber.html#bolum-${state.room}">Rehber</a>`;
  const m = moduleOf(no);
  return m.durum === "hazir" ? `<a href="${m.slug}/index.html">${label}</a>` : "";
}
function shortcuts() {
  return `<nav class="resources" aria-label="Çalışmalar">
    <a href="yap.html">Kitler</a><a href="rehber.html">Rehber</a>
    <a href="sim/index.html">Simülatörler</a><a href="harita.html">Kat planı</a></nav>`;
}
function overviewHtml() {
  const mark = lastLesson();
  const kind = mark?.path.includes("#kur") ? "Birlikte kur" : mark?.path.includes("#montaj") ? "Montaj" : "Kullanım";
  const last = mark ? `<a class="continue" href="${esc(mark.path)}">
    <div><strong>${esc(mark.name)}</strong><span>${mark.upNext ? "Sıradaki ders" : kind+" · Adım "+mark.step+" / "+mark.count}</span></div>
    <b>${mark.upNext ? "Başla" : "Devam et"} →</b>
    ${mark.upNext ? "" : `<progress aria-label="Ders adımı" max="${mark.count}" value="${mark.step}"></progress>`}
  </a>` : "";
  return `${last}<div class="choices">
    <a class="action${mark ? "" : " primary"}" href="kullanim.html">Kullanımı öğren</a>
    <a class="action" href="cihaz/numunekabi.html#kur">Birlikte kur</a></div>${shortcuts()}`;
}
// Geri önbelleğinden dönerken tarayıcı hastane sayfasını yeniden çalıştırmaz.
addEventListener("pageshow", event => {
  if (event.persisted && state.mode==="hastane") $("#panel-body").innerHTML = overviewHtml();
});
function roomHtml(room) {
  return `<div class="choices">Bir cihaz seç ${room.cihazlar.filter(c=>!c.id).map(c=>moduleLink(c.modul)).join("")}</div>${shortcuts()}`;
}
// Cihazın tarayıcı simülatörü (site/sim/). Her modül yazılınca buraya eklenir.
const SIM_OF = { inkubator: "isi.html", gamaKamera: "emisyon.html", pet: "emisyon.html", mri: "mr.html", bt: "optik-bt.html", ultrason: "sonar.html", defibrilator: "ritim.html", ventilator: "ventilator.html", atesolcer: "atesolcer.html", oksimetre: "oksimetre.html", ekg: "ekg.html", monitor: "monitor.html", steteskop: "steteskop.html", tansiyon: "tansiyon.html", spirometre: "spirometre.html", pompa: "pompa.html", esp32: "sinyal.html", multimetre: "sinyal.html" };
const KIT_OF = { atesolcer: "m01", oksimetre: "m02", ekg: "m03", steteskop: "m04", tansiyon: "m05", spirometre: "m07", pompa: "m08", ventilator: "m09", defibrilator: "m10", ultrason: "m11", bt: "m12", inkubator: "m15", monitor: "m06", esp32: "m00", breadboard: "m00", multimetre: "m00", havya: "m00" };
function deviceHtml(id, size) {
  const d = DEVICES[id];
  const activity=(mode,label,primary=false)=>{
    const path="cihaz/"+id+".html#"+mode;
    const mark=resumeAt(path);
    const caption=mark && mark.step>1 ? (primary?"Kullanım":"Montaj")+" · "+mark.step+"/"+mark.count : label;
    return `<a class="action${primary?" primary":""}" href="${esc(mark?.path||path)}">${caption}</a>`;
  };
  const dims = [size.x,size.y,size.z].map(v=>v>=1 ? v.toFixed(1)+" m" : Math.round(v*100)+" cm").join(" × ");
  return `<label class="slider">Parçaları ayır <input id="explode" type="range" min="0" max="100" value="0"></label>
<div class="dimensions">${floor ? "Şematik model" : "Yaklaşık ölçüler"} · ${dims}</div>
<div id="part-info" aria-live="polite">${esc(d.klinikte)}</div>
<div class="actions">${activity("kullanim","Kullanımı öğren",true)}${activity("kur","Birlikte kur")}</div>
<nav class="resources" aria-label="Cihaz kaynakları"><a href="cihaz/${id}.html">Parçalar</a>
${KIT_OF[id] ? `<a href="yap/${KIT_OF[id]}.html#montaj">Kit</a>` : ""}
${SIM_OF[id] ? `<a href="sim/${SIM_OF[id]}">Simülatör</a>` : ""}
${moduleLink(d.modul,"Rehber")}</nav>`;
}

// ---------- adres (hash) yönlendirme ----------
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const h = location.hash.slice(1);
  const wanted = ROOMS.find(r=>h==="oda-"+r.id || r.cihazlar.some(c=>c.id && h==="cihaz-"+c.id));
  useFloor(wanted?.floor || levels.find(n=>h==="kat-"+n) || 0);
  if (h.startsWith("oda-") && Object.hasOwn(rooms,h.slice(4))) showRoom(h.slice(4));
  else if (h.startsWith("cihaz-") && Object.hasOwn(DEVICES,h.slice(6))) showDevice(h.slice(6));
  else showHospital();
}
addEventListener("hashchange", route);
$("#reset-view").addEventListener("click",()=>{
  if (state.inspect && state.mode === "cihaz") {
    if (state.selPart) highlight(state.selPart,false);
    state.selPart = null;
    state.explodeGoal = 0;
    $("#explode").value = 0;
    $("#part-info").textContent = DEVICES[state.device].klinikte;
    modelLabel.hidden = true;
  }
  frameView();
});

// ---------- boyut ----------
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  repaint = true;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 55 : 40;
  camera.updateProjectionMatrix();
  frameView();
}
new ResizeObserver(resize).observe(canvas);
resize();
{ const [p, t] = overviewPose(); camera.position.copy(p); controls.target.copy(t); }
route();

// ---------- döngü ----------
const ease = (x) => 1 - Math.pow(1 - x, 3);
const clock = new THREE.Clock();
const lastView = new THREE.Matrix4();
let lastTick = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (fly) {
    const k = Math.min(1, (performance.now() - fly.start) / fly.ms);
    camera.position.lerpVectors(fly.p0, fly.p1, ease(k));
    controls.target.lerpVectors(fly.t0, fly.t1, ease(k));
    if (k >= 1) fly = null;
  }
  if (state.inspect && state.explode !== state.explodeGoal) {
    repaint = true;
    state.explode += (state.explodeGoal - state.explode) * (reduced ? 1 : 1 - Math.exp(-dt / 0.18));
    if (Math.abs(state.explodeGoal-state.explode)<.0001) state.explode = state.explodeGoal;
    for (const p of state.inspect.parts) p.position.copy(p.userData.home).addScaledVector(p.userData.out, state.explode);
  }
  if (state.inspect && !reduced && t-lastTick>.08 && ["monitor","defibrilator","ultrason","ventilator","ekg"].includes(state.device)) {
    tickScreens(t);
    lastTick = t;
    repaint = true;
  }
  controls.update();
  // Dönme merkezi sahnenin dışına kaymaz: kaydırınca model kaybolmaz.
  const lim = state.mode === "cihaz" ? VIEW_LIMIT.cihaz : VIEW_LIMIT.hastane;
  limTmp.copy(controls.target).clamp(lim.min, lim.max).sub(controls.target);
  if (limTmp.lengthSq() > 0) { controls.target.add(limTmp); camera.position.add(limTmp); }
  // Uzak planda 1 cm'lik sabit yakın düzlem, 4 mm'lik atölye matıyla ahşabı
  // aynı derinliğe yuvarlayabiliyor. Cihaz incelemesinde yakın görüşü koru.
  const near = state.mode === "cihaz" ? 0.01 : controls.getDistance() / 20;
  if (camera.near !== near) {
    camera.near = near;
    camera.updateProjectionMatrix();
    repaint = true;
  }
  camera.updateMatrixWorld();
  const moved = !lastView.equals(camera.matrixWorld);
  markers.update(camera,moved || repaint);
  if (!moved && !repaint) return;
  repaint = false;
  lastView.copy(camera.matrixWorld);
  modelLabel.hidden = !state.selPart;
  if (state.selPart) {
    state.selPart.localToWorld(labelPoint.copy(labelAnchor)).project(camera);
    modelLabel.hidden = Math.abs(labelPoint.x) > 1 || Math.abs(labelPoint.y) > 1 || Math.abs(labelPoint.z) > 1;
    modelLabel.style.left = ((labelPoint.x + 1) * 50) + "%";
    modelLabel.style.top = ((1 - labelPoint.y) * 50) + "%";
  }
  renderer.render(scene, camera);
});
window.__hastane = {
  state, go, camera, controls, VIEW_LIMIT,
  get moving() { return !!fly; },
  get devices(){return devices;}
};

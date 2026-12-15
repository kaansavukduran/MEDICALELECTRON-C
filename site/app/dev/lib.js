// Hastane cihazı modellerinin ortak yapıcıları. Birim: metre. y yukarı. Taban y = 0.
// Her parça userData.part (anahtar) taşır. userData.out: tam ayırmada parçanın kayma vektörü (metre).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// ---------- malzemeler ----------
const std = (color, roughness = 0.55, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const M = {
  white: std(0xeef0f2, 0.5),
  shell: std(0xdfe3e8, 0.5),
  grey: std(0xb4bac2, 0.55),
  dark: std(0x2b3036, 0.5),
  black: std(0x15171a, 0.45),
  blue: std(0x2f6fd6, 0.45),
  teal: std(0x1f9e8f, 0.45),
  red: std(0xd23b32, 0.45),
  yellow: std(0xe3b43a, 0.5),
  orange: std(0xe0782a, 0.5),
  green: std(0x3fae5a, 0.5),
  steel: std(0xb8bec4, 0.3, 0.8),
  zinc: std(0x8f9499, 0.4, 0.65),
  copper: std(0xb87333, 0.35, 0.85),
  gold: std(0xc9a54a, 0.3, 0.9),
  rubber: std(0x1f2125, 0.9),
  cable: std(0x30343a, 0.8),
  cableGrey: std(0x9aa1a8, 0.75),
  pcb: std(0x1f5a3a, 0.55),
  chip: std(0x1b1b1d, 0.45),
  glass: std(0xcfe6f2, 0.05, 0, { transparent: true, opacity: 0.32 }),
  clear: std(0xe8f4fa, 0.08, 0, { transparent: true, opacity: 0.45 }),
  water: std(0x9fd3ea, 0.1, 0, { transparent: true, opacity: 0.55 }),
  mattress: std(0x7fa7c9, 0.85),
  sheet: std(0xf4f6f8, 0.9),
  wood: std(0x9b7652, 0.7),
  lens: std(0x2a1020, 0.15, 0.2),
  ledRed: std(0xff3b30, 0.3, 0, { emissive: 0xff2010, emissiveIntensity: 0.9 }),
  ledIr: std(0x5a1830, 0.3, 0, { emissive: 0x401020, emissiveIntensity: 0.6 }),
  ledBlue: std(0x3b82ff, 0.3, 0, { emissive: 0x2a60ff, emissiveIntensity: 0.9 }),
  ledGreen: std(0x3bff7a, 0.3, 0, { emissive: 0x20d060, emissiveIntensity: 0.8 }),
  lampLight: std(0xffffff, 0.2, 0, { emissive: 0xfff6e0, emissiveIntensity: 0.9 }),
};

// ---------- küçük yapıcılar ----------
function shadow(m) { m.castShadow = true; m.receiveShadow = true; return m; }
export function box(w, h, d, mat, x = 0, y = 0, z = 0, r = 0) {
  const rr = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const g = rr > 0.0005 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d);
  const m = shadow(new THREE.Mesh(g, mat));
  m.position.set(x, y, z);
  return m;
}
export function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 28, open = false) {
  const m = shadow(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat));
  m.position.set(x, y, z);
  return m;
}
const rotX = (m, a = Math.PI / 2) => { m.rotation.x = a; return m; };
const rotZ = (m, a = Math.PI / 2) => { m.rotation.z = a; return m; };
export function tube(points, r, mat, seg = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return shadow(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), mat));
}
// Ortası delik, kalın bir halka gövde (BT, MRI, PET). Delik ekseni z yönündedir.
function ringBody(w, h, holeR, depth, mat, r = 0.12) {
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = -h / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const hole = new THREE.Path(); hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  return shadow(new THREE.Mesh(g, mat));
}
function shell(rOut, rIn, len, mat, seg = 64) {
  const pts = [new THREE.Vector2(rIn, -len / 2), new THREE.Vector2(rOut, -len / 2), new THREE.Vector2(rOut, len / 2), new THREE.Vector2(rIn, len / 2), new THREE.Vector2(rIn, -len / 2)];
  const m = shadow(new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat));
  m.rotation.x = Math.PI / 2; // eksen z yönünde
  return m;
}
function wheels(w, d, r = 0.035, y = 0) {
  const g = new THREE.Group();
  for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
    g.add(cyl(0.012, 0.012, 0.05, M.zinc, x, y + r * 2 + 0.02, z, 10));
    g.add(rotZ(cyl(r, r, 0.025, M.rubber, x, y + r, z, 18)));
  }
  return g;
}

// ---------- ekran dokuları ----------
const screens = [];
export function screenTexture(kind, w = 512, h = 320) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.name = kind;
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = { c, g: c.getContext("2d"), tex, kind, phase: Math.random() * 10 };
  drawScreen(s, 0);
  if (kind === "monitor" || kind === "ecg" || kind === "vent" || kind === "defib" || kind === "us") screens.push(s);
  return tex;
}
function wave(g, x0, y0, w, h, f, color, t, shape) {
  g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath();
  for (let i = 0; i <= w; i += 2) {
    const ph = ((i / w) * f + t) % 1;
    let v = 0;
    if (shape === "ecg") v = ph < 0.08 ? Math.sin((ph / 0.08) * Math.PI) * 0.12 : ph > 0.14 && ph < 0.16 ? -0.2 : ph >= 0.16 && ph < 0.19 ? 1 : ph >= 0.19 && ph < 0.22 ? -0.35 : ph > 0.34 && ph < 0.46 ? Math.sin(((ph - 0.34) / 0.12) * Math.PI) * 0.25 : 0;
    else if (shape === "ppg") v = Math.max(0, Math.sin(ph * Math.PI * 2)) * 0.8 + Math.max(0, Math.sin(ph * Math.PI * 4 - 1)) * 0.15;
    else if (shape === "resp") v = Math.sin(ph * Math.PI * 2) * 0.7;
    else if (shape === "vf") v = Math.sin(ph * 31 + Math.sin(ph * 11) * 2) * 0.5 * (0.6 + 0.4 * Math.sin(ph * 7));
    const y = y0 + h / 2 - v * h * 0.45;
    if (i === 0) g.moveTo(x0 + i, y); else g.lineTo(x0 + i, y);
  }
  g.stroke();
}
function text(g,str,x,y,size,color,weight=500,align='left'){g.fillStyle=color;g.font=weight+' '+size+'px system-ui';g.textAlign=align;g.fillText(str,x,y)}
function line(g,x1,y1,x2,y2,c,t=1){g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function drawMonitor(g,tt) {
 g.fillStyle='#071110';g.fillRect(0,0,375,263);
 g.fillStyle='#152526';g.fillRect(0,0,375,20);
 text(g,'YB  06',8,14,9,'#e2ebe9',700);text(g,'DEMO',55,14,8,'#8cacaa',600);text(g,'10:24',343,14,9,'#e2ebe9',500);
 g.strokeStyle='#b1c8c4';g.strokeRect(319,7,13,6);g.fillStyle='#8cd7cb';g.fillRect(320,8,10,4);g.fillRect(333,9,1,2);
 const colors=['#6ede98','#57d9f5','#f1c86f'];
 const vals=['72','98','16'];
 const gauss=(x,center,sigma)=>Math.exp(-(((x-center)/sigma)**2));
 for(let k=0;k<3;k++){
   let v=22+k*60;
   text(g,['EKG   II','SpO₂','SOLUNUM'][k],9,v+10,8,colors[k],600);
   text(g,vals[k],333,v+44,38,colors[k],600,'right');text(g,['/dk','%','/dk'][k],342,v+41,9,colors[k],600);
   for(let i=0;i<24;i++)line(g,9+i*10,v+14,9+i*10,v+55,'#11221f',.4);
   for(let i=0;i<5;i++)line(g,9,v+15+i*10,250,v+15+i*10,'#11221f',.4);
   g.strokeStyle=colors[k];g.lineWidth=1.45;g.beginPath();
   for (let x=0;x<=241;x+=.5){
     let u=(x/48+tt)%1;
     let value= k===0? (.16*gauss(u,.15,.05)-.12*gauss(u,.28,.025)+gauss(u,.32,.018)-.36*gauss(u,.36,.026)+.3*gauss(u,.60,.083)) :
       k===1? (.88*gauss(u,.36,.135)+.36*gauss(u,.58,.09)+.2*gauss(u,.69,.16)) : .62*Math.sin(x/14+tt*1.4)+.07*Math.sin(x/7+tt*2.8);
     g.lineTo(x+9,v+(k===2?34:42)-value*23);
   }
   g.stroke();
 }
 line(g,8,205,367,205,'#283535',.75);
 text(g,'KAN BASINCI   10:19',9,220,8,'#e0e8e6',600);text(g,'118/76',9,250,27,'#e7f1ec',600);text(g,'mmHg',115,249,10,'#aabab5');
 text(g,'SICAKLIK',263,220,8,'#b6d7ee',600);text(g,'36.6',263,250,26,'#b6d7ee',600);text(g,'°C',336,249,11,'#b6d7ee');
}

function drawScreen(s, t) {
  const { g, c, kind } = s;
  const W = c.width, H = c.height;
  g.fillStyle = "#061016"; g.fillRect(0, 0, W, H);
  g.font = "600 20px ui-monospace, Menlo, monospace";
  const tt = t * 0.25 + s.phase;
  if (kind === "monitor") {
    g.save();
    g.scale(W/375,H/263);
    drawMonitor(g,tt);
    g.restore();
  } else if (kind === "ecg" || kind === "defib") {
    for (let i = 0; i < W; i += 16) { g.fillStyle = "#0c2230"; g.fillRect(i, 0, 1, H); }
    wave(g, 10, 30, W - 20, 120, 4, kind === "defib" ? "#ffd23b" : "#3bff7a", tt, kind === "defib" ? "vf" : "ecg");
    wave(g, 10, 150, W - 20, 100, 4, "#3bff7a", tt + 0.1, "ecg");
    if (kind === "defib") { g.fillStyle = "#ffd23b"; g.font = "700 30px ui-monospace, monospace"; g.fillText("SİMÜLASYON", 20, 290); }
  } else if (kind === "vent") {
    wave(g, 10, 20, W - 20, 110, 1.5, "#ffd23b", tt * 0.5, "resp");
    wave(g, 10, 140, W - 20, 110, 1.5, "#4cc9ff", tt * 0.5 + 0.25, "resp");
    g.fillStyle = "#e6e6e6"; g.fillText("TEST BALONU · SİMÜLASYON", 20, 285);
  } else if (kind === "us") {
    g.save(); g.beginPath(); g.moveTo(W / 2, 20); g.arc(W / 2, 20, H - 50, Math.PI * 0.28, Math.PI * 0.72); g.closePath(); g.clip();
    for (let i = 0; i < 2200; i++) { const a = Math.random(); g.fillStyle = `rgba(220,220,220,${a * 0.35})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.fillStyle = "#000"; g.beginPath(); g.ellipse(W / 2 + Math.sin(tt) * 4, H * 0.55, 60, 34, 0, 0, Math.PI * 2); g.fill(); g.restore();
  } else if (kind === "temp") {
    g.fillStyle = "#9ff3ff"; g.font = "700 120px ui-monospace, monospace"; g.fillText("36.8", 40, 190);
  } else if (kind === "spo2") {
    g.fillStyle = "#ffd23b"; g.font = "700 110px ui-monospace, monospace"; g.fillText("98", 30, 160);
    g.fillStyle = "#3bff7a"; g.fillText("72", 280, 160);
  } else if (kind === "bp") {
    g.fillStyle = "#e6e6e6"; g.font = "700 90px ui-monospace, monospace"; g.fillText("120", 40, 120); g.fillText(" 80", 40, 230);
  } else if (kind === "dmm") {
    g.fillStyle = "#b9c7a8"; g.fillRect(0, 0, W, H); g.fillStyle = "#1b2310"; g.font = "700 140px ui-monospace, monospace"; g.fillText("3.30", 50, 210);
  } else {
    g.fillStyle = "#4cc9ff"; g.font = "700 60px ui-monospace, monospace"; g.fillText(kind === "pump" ? "10.0 mL/h" : kind === "spiro" ? "FEV1 3.2 L" : kind === "lab" ? "37.0 °C" : "HAZIR", 30, 170);
  }
  // Uyarı yazısı her ekranda görünür (CLAUDE.md 3.7). Açık zeminli multimetre ekranında yazı koyu olur.
  g.fillStyle = kind === "dmm" ? "rgba(27,35,16,.85)" : "rgba(255,255,255,.75)"; g.font = "600 15px ui-sans-serif, sans-serif"; g.fillText("EĞİTİM MODELİ – TANI İÇİN DEĞİL", 10, H - 8);
  s.tex.needsUpdate = true;
}
let lastScreen = 0;
export function tickScreens(t) {
  if (t - lastScreen < 0.05) return;
  lastScreen = t;
  for (const s of screens) drawScreen(s, t);
}
function screen(w, h, kind, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: kind === "monitor" ? screenTexture(kind,1125,789) : screenTexture(kind), toneMapped: false }));
  m.position.set(x, y, z); m.rotation.y = ry;
  return m;
}

// ---------- parça kaydı ----------
function part(g, key, obj, out = [0, 0, 0]) {
  const holder = obj.isGroup ? obj : new THREE.Group().add(obj);
  holder.userData.part = key;
  holder.userData.out = new THREE.Vector3(...out);
  g.add(holder);
  return holder;
}
const grp = (...items) => { const g = new THREE.Group(); items.forEach((i) => g.add(i)); return g; };

// ---------- içi boş gövde yapıcıları (exploded-3d-q fizik kuralı: içi boş parça dolu kutu olmaz) ----------
// Kapak: üst yüz + 4 yan duvar, altı açık. (x, y, z) dış kutunun merkezi. t: duvar kalınlığı.
export function cover(w, h, d, t, mat, x = 0, y = 0, z = 0, r = 0) {
  return grp(box(w, t, d, mat, x, y + h / 2 - t / 2, z, Math.min(r, t / 2)),
    box(t, h - t, d, mat, x - w / 2 + t / 2, y - t / 2, z), box(t, h - t, d, mat, x + w / 2 - t / 2, y - t / 2, z),
    box(w - 2 * t, h - t, t, mat, x, y - t / 2, z - d / 2 + t / 2), box(w - 2 * t, h - t, t, mat, x, y - t / 2, z + d / 2 - t / 2));
}
// Tepsi: alt yüz + 4 yan duvar, üstü açık.
export function tray(w, h, d, t, mat, x = 0, y = 0, z = 0) {
  return grp(box(w, t, d, mat, x, y - h / 2 + t / 2, z),
    box(t, h - t, d, mat, x - w / 2 + t / 2, y + t / 2, z), box(t, h - t, d, mat, x + w / 2 - t / 2, y + t / 2, z),
    box(w - 2 * t, h - t, t, mat, x, y + t / 2, z - d / 2 + t / 2), box(w - 2 * t, h - t, t, mat, x, y + t / 2, z + d / 2 - t / 2));
}
// Dikme (mesafe parçası): alt ucu y0, üst ucu y1.
export function post(x, y0, y1, z, mat = M.zinc, r = 0.002) { return cyl(r, r, y1 - y0, mat, x, (y0 + y1) / 2, z, 10); }
export { std, shadow, rotX, rotZ, ringBody, shell, wheels, screen, part, grp };
// Bütün cihazı döndürür ve kaldırır (ör. ateşölçeri yan yatırmak için). Her parçanın konumu, yönü ve ayrılma vektörü birlikte döner.
export function turnDevice(g, axis, angle, lift = [0, 0, 0]) {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis).normalize(), angle), t = new THREE.Vector3(...lift);
  for (const h of g.children) {
    h.position.applyQuaternion(q).add(t);
    h.quaternion.premultiply(q);
    if (h.userData.out) h.userData.out.applyQuaternion(q);
  }
  return g;
}
// Düz levhadan dikdörtgen pencere çıkarır: levha 4 kutudan kurulur. Levha xy düzleminde, kalınlık z yönünde.
// (x0,x1,y0,y1): levha. (wx0,wx1,wy0,wy1): pencere. z: levhanın orta düzlemi. t: kalınlık.
export function plateWithWindow(x0, x1, y0, y1, wx0, wx1, wy0, wy1, z, t, mat) {
  const g = new THREE.Group(), add = (a, b, c, d) => { if (b - a > 1e-5 && d - c > 1e-5) g.add(box(b - a, d - c, t, mat, (a + b) / 2, (c + d) / 2, z)); };
  add(x0, x1, y0, wy0); add(x0, x1, wy1, y1); add(x0, wx0, wy0, wy1); add(wx1, x1, wy0, wy1);
  return g;
}

// Hastane cihazlarının 3B modelleri. Birim: metre. y yukarı. Her cihazın tabanı y = 0'da, ortası x = z = 0'dadır.
// Her parça userData.part (anahtar) taşır. Parçanın adı ve görevi DEVICES[id].parts içindedir.
// userData.out: "Parçala" kaydırıcısı tam açıkken parçanın kayma vektörü (metre).
// Modeller şematiktir: gerçek cihazın parça düzenini öğretir, ölçüleri yaklaşıktır.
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
function drawScreen(s, t) {
  const { g, c, kind } = s;
  const W = c.width, H = c.height;
  g.fillStyle = "#061016"; g.fillRect(0, 0, W, H);
  g.font = "600 20px ui-monospace, Menlo, monospace";
  const tt = t * 0.25 + s.phase;
  if (kind === "monitor") {
    wave(g, 10, 20, W - 150, 80, 3, "#3bff7a", tt, "ecg");
    wave(g, 10, 110, W - 150, 70, 3, "#4cc9ff", tt, "ppg");
    wave(g, 10, 190, W - 150, 70, 1, "#ffd23b", tt * 0.3, "resp");
    g.fillStyle = "#3bff7a"; g.font = "700 46px ui-monospace, monospace"; g.fillText("72", W - 120, 75);
    g.fillStyle = "#4cc9ff"; g.fillText("98", W - 120, 160);
    g.fillStyle = "#ffd23b"; g.font = "700 30px ui-monospace, monospace"; g.fillText("16", W - 110, 235);
  } else if (kind === "ecg" || kind === "defib") {
    for (let i = 0; i < W; i += 16) { g.fillStyle = "#0c2230"; g.fillRect(i, 0, 1, H); }
    wave(g, 10, 30, W - 20, 120, 4, kind === "defib" ? "#ffd23b" : "#3bff7a", tt, kind === "defib" ? "vf" : "ecg");
    wave(g, 10, 150, W - 20, 100, 4, "#3bff7a", tt + 0.1, "ecg");
    if (kind === "defib") { g.fillStyle = "#ffd23b"; g.font = "700 30px ui-monospace, monospace"; g.fillText("150 J", 20, 290); }
  } else if (kind === "vent") {
    wave(g, 10, 20, W - 20, 110, 1.5, "#ffd23b", tt * 0.5, "resp");
    wave(g, 10, 140, W - 20, 110, 1.5, "#4cc9ff", tt * 0.5 + 0.25, "resp");
    g.fillStyle = "#e6e6e6"; g.fillText("PEEP 5  VT 450 mL", 20, 285);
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
  if (kind !== "dmm") { g.fillStyle = "rgba(255,255,255,.75)"; g.font = "600 15px ui-sans-serif, sans-serif"; g.fillText("EĞİTİM MODELİ – TANI İÇİN DEĞİL", 10, H - 8); }
  s.tex.needsUpdate = true;
}
let lastScreen = 0;
export function tickScreens(t) {
  if (t - lastScreen < 0.05) return;
  lastScreen = t;
  for (const s of screens) drawScreen(s, t);
}
function screen(w, h, kind, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: screenTexture(kind), toneMapped: false }));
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

// ---------- cihazlar ----------
const BUILD = {
  // MODÜL 1 · Alın tipi kızılötesi ateşölçer (tabancı biçimli).
  atesolcer() {
    const g = new THREE.Group();
    part(g, "kabuk_sol", box(0.032, 0.11, 0.012, M.white, 0, 0.055, -0.009, 0.006), [0, 0, -0.06]);
    part(g, "kabuk_sag", box(0.032, 0.11, 0.012, M.white, 0, 0.055, 0.009, 0.006), [0, 0, 0.06]);
    part(g, "bas", box(0.1, 0.045, 0.03, M.white, 0.03, 0.13, 0, 0.012), [0, 0.05, 0]);
    part(g, "mercek", rotZ(cyl(0.011, 0.011, 0.006, M.lens, 0.083, 0.13, 0, 24)), [0.07, 0, 0]);
    part(g, "termopil", rotZ(cyl(0.0045, 0.0045, 0.006, M.steel, 0.072, 0.13, 0, 16)), [0.04, 0.03, 0]);
    part(g, "ekran", grp(box(0.034, 0.024, 0.004, M.dark, -0.015, 0.13, 0.016, 0.002), screen(0.03, 0.019, "temp", -0.015, 0.13, 0.0185)), [0, 0, 0.05]);
    part(g, "kart", box(0.06, 0.03, 0.002, M.pcb, 0.025, 0.13, 0), [0, 0.09, 0]);
    part(g, "pil", rotX(cyl(0.0052, 0.0052, 0.044, M.blue, 0, 0.05, 0, 16), 0), [-0.05, 0, 0]);
    part(g, "tetik", box(0.008, 0.02, 0.01, M.blue, 0.02, 0.095, 0, 0.003), [0.04, -0.02, 0]);
    return g;
  },
  // MODÜL 2 · Parmak tipi nabız oksimetre.
  oksimetre() {
    const g = new THREE.Group();
    part(g, "alt_govde", box(0.06, 0.018, 0.035, M.shell, 0, 0.009, 0, 0.008), [0, -0.03, 0]);
    part(g, "ust_kapak", box(0.06, 0.018, 0.035, M.blue, 0, 0.032, 0, 0.008), [0, 0.04, 0]);
    part(g, "yay", rotZ(cyl(0.003, 0.003, 0.02, M.steel, -0.03, 0.022, 0, 10)), [-0.04, 0, 0]);
    part(g, "led", grp(box(0.004, 0.003, 0.004, M.ledRed, 0.005, 0.0225, -0.004), box(0.004, 0.003, 0.004, M.ledIr, 0.005, 0.0225, 0.004)), [0, 0.02, 0.03]);
    part(g, "fotodiyot", box(0.006, 0.003, 0.006, M.chip, 0.005, 0.0185, 0), [0, -0.015, 0.03]);
    part(g, "ekran", grp(box(0.03, 0.002, 0.02, M.dark, 0, 0.0415, 0), rotX(screen(0.027, 0.017, "spo2", 0, 0.0427, 0), -Math.PI / 2)), [0, 0.06, 0]);
    part(g, "kart", box(0.05, 0.0015, 0.03, M.pcb, 0, 0.004, 0), [0, -0.05, 0]);
    part(g, "pil", grp(rotZ(cyl(0.005, 0.005, 0.044, M.yellow, 0, 0.009, -0.008, 14)), rotZ(cyl(0.005, 0.005, 0.044, M.yellow, 0, 0.009, 0.008, 14))), [0, -0.07, 0]);
    return g;
  },
  // MODÜL 4 · Elektronik steteskop.
  steteskop() {
    const g = new THREE.Group();
    part(g, "gogus_basligi", cyl(0.024, 0.026, 0.014, M.steel, 0, 0.007, 0, 36), [0, -0.03, 0]);
    part(g, "diyafram", cyl(0.023, 0.023, 0.002, M.dark, 0, 0.0005, 0, 36), [0, -0.06, 0]);
    part(g, "mikrofon", cyl(0.004, 0.004, 0.003, M.chip, 0, 0.012, 0, 16), [0.04, 0, 0]);
    part(g, "yukselteç", box(0.03, 0.012, 0.018, M.dark, 0, 0.11, 0, 0.004), [0.06, 0, 0]);
    part(g, "hortum", tube([[0, 0.014, 0], [0, 0.06, 0], [0, 0.104, 0], [0, 0.12, 0], [0, 0.2, 0], [0, 0.26, 0]], 0.004, M.black), [0, 0, 0]);
    part(g, "kulaklik", grp(tube([[0, 0.26, 0], [-0.03, 0.3, 0], [-0.06, 0.36, 0], [-0.07, 0.4, 0.01]], 0.0025, M.steel), tube([[0, 0.26, 0], [0.03, 0.3, 0], [0.06, 0.36, 0], [0.07, 0.4, 0.01]], 0.0025, M.steel), cyl(0.006, 0.004, 0.01, M.rubber, -0.07, 0.405, 0.01, 12), cyl(0.006, 0.004, 0.01, M.rubber, 0.07, 0.405, 0.01, 12)), [0, 0.06, 0]);
    return g;
  },
  // MODÜL 5 · Otomatik (osilometrik) tansiyon aleti.
  tansiyon() {
    const g = new THREE.Group();
    part(g, "govde", box(0.14, 0.05, 0.11, M.white, 0, 0.025, 0, 0.015), [0, 0.06, 0]);
    part(g, "ekran", grp(box(0.07, 0.004, 0.05, M.dark, -0.015, 0.051, -0.01), rotX(screen(0.064, 0.044, "bp", -0.015, 0.0535, -0.01), -Math.PI / 2)), [0, 0.12, 0]);
    part(g, "dugme", cyl(0.009, 0.009, 0.004, M.blue, 0.045, 0.052, 0.02, 20), [0, 0.1, 0.03]);
    part(g, "pompa", rotZ(cyl(0.012, 0.012, 0.03, M.grey, 0.03, 0.02, -0.02, 18)), [0.05, 0.03, -0.04]);
    part(g, "valf", box(0.012, 0.012, 0.012, M.zinc, 0.045, 0.02, 0.025, 0.002), [0.06, 0.03, 0.03]);
    part(g, "basinc_sensoru", box(0.01, 0.004, 0.01, M.chip, -0.03, 0.02, 0.02), [-0.05, 0.03, 0.03]);
    part(g, "emniyet_valfi", cyl(0.005, 0.005, 0.012, M.red, -0.045, 0.02, -0.025, 12), [-0.06, 0.03, -0.04]);
    part(g, "hortum", tube([[-0.07, 0.025, 0], [-0.12, 0.02, 0.02], [-0.16, 0.012, 0.08], [-0.17, 0.02, 0.15]], 0.003, M.cableGrey), [-0.03, 0, 0]);
    const cuff = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 40, 1, true, 0, Math.PI * 1.7), std(0x2d4f7a, 0.85, 0, { side: THREE.DoubleSide })));
    cuff.position.set(-0.17, 0.08, 0.22); cuff.rotation.z = Math.PI / 2;
    part(g, "manset", cuff, [-0.06, 0, 0.08]);
    return g;
  },
  // MODÜL 3 · Taşınabilir EKG cihazı (elektrokardiyograf).
  ekg() {
    const g = new THREE.Group();
    part(g, "govde", box(0.34, 0.08, 0.26, M.white, 0, 0.04, 0, 0.02), [0, 0, 0]);
    part(g, "ekran", grp(box(0.2, 0.13, 0.012, M.dark, -0.04, 0.15, -0.1, 0.006), screen(0.185, 0.115, "ecg", -0.04, 0.15, -0.093)), [0, 0.12, -0.06]);
    const keys = new THREE.Group();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) keys.add(box(0.022, 0.008, 0.018, M.grey, 0.09 + j * 0.026, 0.084, -0.02 + i * 0.024, 0.003));
    part(g, "tus_takimi", keys, [0, 0.06, 0]);
    part(g, "yazici", grp(box(0.12, 0.012, 0.06, M.grey, -0.07, 0.086, 0.08, 0.004), rotZ(cyl(0.02, 0.02, 0.1, M.sheet, -0.07, 0.1, 0.08, 24))), [0, 0.09, 0.08]);
    part(g, "izolasyon_karti", box(0.12, 0.004, 0.09, M.pcb, 0.06, 0.03, 0.03), [0.18, 0, 0]);
    part(g, "pil", box(0.1, 0.025, 0.05, M.dark, -0.09, 0.02, -0.06, 0.004), [-0.18, 0, 0]);
    const leads = new THREE.Group();
    const ends = [[0.35, 0.01, 0.2], [0.4, 0.01, 0.1], [0.42, 0.01, -0.02], [0.38, 0.01, -0.12], [0.3, 0.01, 0.28]];
    const cols = [M.red, M.yellow, M.green, M.black, M.white];
    ends.forEach((e, i) => { leads.add(tube([[0.17, 0.04, 0.05], [0.24, 0.03, 0.06], [e[0] - 0.05, 0.02, e[2]], e], 0.0025, M.cableGrey)); leads.add(cyl(0.014, 0.014, 0.006, cols[i], e[0], 0.006, e[2], 20)); });
    part(g, "elektrot_kablolari", leads, [0.12, 0, 0]);
    return g;
  },
  // MODÜL 6 · Hasta başı monitörü, duvar kolunda.
  monitor() {
    const g = new THREE.Group();
    part(g, "kol", grp(cyl(0.03, 0.03, 1.35, M.zinc, 0, 0.675, 0, 18), box(0.25, 0.04, 0.05, M.zinc, 0.1, 1.35, 0, 0.01)), [0, 0, 0]);
    part(g, "kasa", box(0.4, 0.3, 0.1, M.white, 0.25, 1.5, 0, 0.025), [0, 0, -0.18]);
    part(g, "ekran", grp(box(0.34, 0.22, 0.008, M.dark, 0.23, 1.5, 0.052), screen(0.32, 0.2, "monitor", 0.23, 1.5, 0.057)), [0, 0, 0.18]);
    part(g, "alarm_isigi", box(0.16, 0.02, 0.05, M.ledRed, 0.25, 1.66, 0, 0.008), [0, 0.12, 0]);
    part(g, "hoparlor", box(0.03, 0.1, 0.004, M.black, 0.43, 1.48, 0.051), [0.12, 0, 0.05]);
    part(g, "olcum_modulleri", grp(box(0.06, 0.22, 0.08, M.grey, 0.48, 1.5, -0.005, 0.008), box(0.02, 0.04, 0.02, M.blue, 0.515, 1.55, 0.02), box(0.02, 0.04, 0.02, M.red, 0.515, 1.49, 0.02), box(0.02, 0.04, 0.02, M.yellow, 0.515, 1.43, 0.02)), [0.18, 0, 0]);
    part(g, "guc_ve_pil", box(0.2, 0.12, 0.04, M.dark, 0.25, 1.46, -0.07, 0.008), [0, -0.05, -0.3]);
    part(g, "hasta_kablolari", grp(tube([[0.515, 1.55, 0.03], [0.56, 1.3, 0.1], [0.5, 1.0, 0.3], [0.4, 0.75, 0.5]], 0.005, M.blue), tube([[0.515, 1.49, 0.03], [0.57, 1.25, 0.06], [0.55, 0.95, 0.25], [0.48, 0.74, 0.45]], 0.005, M.red)), [0.1, 0, 0.1]);
    return g;
  },
  // MODÜL 7 · El tipi spirometre.
  spirometre() {
    const g = new THREE.Group();
    part(g, "govde", box(0.07, 0.15, 0.04, M.white, 0, 0.075, 0, 0.012), [0, -0.06, 0]);
    part(g, "ekran", grp(box(0.05, 0.04, 0.004, M.dark, 0, 0.1, 0.021), screen(0.046, 0.034, "spiro", 0, 0.1, 0.0235)), [0, 0, 0.05]);
    part(g, "akis_borusu", rotZ(cyl(0.02, 0.02, 0.16, M.clear, 0, 0.17, 0, 28, true)), [0, 0.05, 0]);
    part(g, "elek", rotZ(cyl(0.019, 0.019, 0.002, M.steel, 0, 0.17, 0, 28)), [0, 0.12, 0]);
    part(g, "basinc_sensoru", grp(box(0.018, 0.008, 0.016, M.chip, 0, 0.14, 0), cyl(0.002, 0.002, 0.02, M.clear, -0.008, 0.15, 0, 8), cyl(0.002, 0.002, 0.02, M.clear, 0.008, 0.15, 0, 8)), [0, 0, 0.07]);
    part(g, "agizlik_filtresi", grp(rotZ(cyl(0.022, 0.022, 0.04, M.white, 0.1, 0.17, 0, 28)), rotZ(cyl(0.014, 0.02, 0.03, M.blue, 0.135, 0.17, 0, 24))), [0.08, 0, 0]);
    return g;
  },
  // MODÜL 8 · Şırınga pompası.
  pompa() {
    const g = new THREE.Group();
    part(g, "govde", box(0.32, 0.12, 0.14, M.white, 0, 0.06, 0, 0.02), [0, 0, -0.1]);
    part(g, "ekran", grp(box(0.09, 0.05, 0.006, M.dark, -0.09, 0.08, 0.071), screen(0.084, 0.044, "pump", -0.09, 0.08, 0.0745)), [0, 0, 0.08]);
    part(g, "siringa", grp(rotZ(cyl(0.014, 0.014, 0.16, M.clear, 0.03, 0.14, 0.03, 28)), rotZ(cyl(0.012, 0.012, 0.1, M.water, 0.0, 0.14, 0.03, 24)), box(0.004, 0.05, 0.04, M.clear, -0.05, 0.14, 0.03), rotZ(cyl(0.003, 0.003, 0.03, M.clear, 0.125, 0.14, 0.03, 10))), [0, 0.12, 0.06]);
    part(g, "piston", grp(rotZ(cyl(0.004, 0.004, 0.08, M.white, -0.09, 0.14, 0.03, 10)), rotZ(cyl(0.013, 0.013, 0.004, M.rubber, -0.05, 0.14, 0.03, 20))), [-0.06, 0.12, 0.06]);
    part(g, "itici_blok", box(0.03, 0.06, 0.05, M.grey, -0.14, 0.135, 0.03, 0.006), [-0.1, 0.12, 0.04]);
    part(g, "mil", rotZ(cyl(0.004, 0.004, 0.2, M.steel, -0.04, 0.09, -0.03, 12)), [0, 0.06, -0.12]);
    part(g, "step_motor", box(0.042, 0.042, 0.042, M.dark, 0.1, 0.06, -0.03, 0.004), [0.12, 0, -0.12]);
    part(g, "kuvvet_sensoru", box(0.012, 0.012, 0.012, M.yellow, -0.13, 0.12, 0.03), [-0.14, 0.06, 0.1]);
    part(g, "kelepce", box(0.03, 0.01, 0.04, M.blue, 0.03, 0.162, 0.03, 0.003), [0, 0.18, 0.06]);
    return g;
  },
  // MODÜL 9 · Ventilatör (test akciğeri ile).
  ventilator() {
    const g = new THREE.Group();
    part(g, "araba", grp(wheels(0.44, 0.44), box(0.5, 0.04, 0.5, M.grey, 0, 0.12, 0, 0.01), cyl(0.03, 0.03, 0.6, M.zinc, 0, 0.44, 0, 16)), [0, -0.2, 0]);
    part(g, "ana_unite", box(0.42, 0.3, 0.32, M.white, 0, 0.88, 0, 0.03), [0, 0, -0.25]);
    part(g, "ekran", grp(box(0.36, 0.26, 0.03, M.dark, 0, 1.2, 0.02, 0.01), screen(0.33, 0.22, "vent", 0, 1.2, 0.037)), [0, 0.22, 0.1]);
    part(g, "turbin", rotX(cyl(0.07, 0.07, 0.05, M.blue, -0.08, 0.86, -0.02, 32)), [-0.3, 0, 0]);
    part(g, "inspirasyon_valfi", box(0.06, 0.06, 0.06, M.zinc, 0.1, 0.86, 0.12, 0.01), [0.15, 0, 0.25]);
    part(g, "ekspirasyon_valfi", box(0.06, 0.06, 0.06, M.zinc, 0.1, 0.78, 0.12, 0.01), [0.25, -0.05, 0.25]);
    part(g, "akis_sensoru", rotZ(cyl(0.015, 0.015, 0.05, M.clear, 0.17, 0.86, 0.12, 16)), [0.3, 0.05, 0.25]);
    part(g, "hasta_devresi", grp(tube([[0.2, 0.86, 0.12], [0.35, 0.8, 0.2], [0.45, 0.7, 0.35], [0.5, 0.62, 0.45]], 0.014, M.clear), tube([[0.2, 0.78, 0.12], [0.3, 0.7, 0.18], [0.42, 0.63, 0.32], [0.5, 0.62, 0.45]], 0.014, M.clear)), [0.15, 0, 0.15]);
    const lung = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.08, 32, 16), std(0x3c3f44, 0.6)));
    lung.scale.set(1, 1.4, 1); lung.position.set(0.52, 0.48, 0.5);
    part(g, "test_akcigeri", grp(lung, cyl(0.015, 0.015, 0.04, M.blue, 0.52, 0.6, 0.48, 12)), [0.2, -0.1, 0.25]);
    return g;
  },
  // MODÜL 10 · Defibrilatör (sadece eğitim; yüksek gerilim parçaları kesitte gösterilir).
  defibrilator() {
    const g = new THREE.Group();
    part(g, "govde", box(0.32, 0.22, 0.22, M.orange, 0, 0.11, 0, 0.03), [0, 0, -0.1]);
    part(g, "ekran", grp(box(0.17, 0.11, 0.008, M.dark, -0.05, 0.15, 0.111), screen(0.16, 0.1, "defib", -0.05, 0.15, 0.116)), [0, 0.05, 0.12]);
    part(g, "enerji_dugmesi", grp(rotX(cyl(0.025, 0.025, 0.012, M.dark, 0.1, 0.16, 0.112, 28)), rotX(cyl(0.012, 0.012, 0.01, M.red, 0.1, 0.08, 0.112, 20))), [0.06, 0, 0.12]);
    part(g, "kaşıklar", grp(box(0.07, 0.03, 0.1, M.dark, -0.08, 0.235, -0.02, 0.01), box(0.07, 0.03, 0.1, M.dark, 0.08, 0.235, -0.02, 0.01), box(0.065, 0.004, 0.09, M.steel, -0.08, 0.218, -0.02), box(0.065, 0.004, 0.09, M.steel, 0.08, 0.218, -0.02)), [0, 0.16, 0]);
    part(g, "kondansator", cyl(0.04, 0.04, 0.12, M.dark, 0.08, 0.1, -0.03, 28), [0.22, 0, 0]);
    part(g, "yuksek_gerilim_karti", box(0.14, 0.004, 0.14, M.pcb, -0.05, 0.06, -0.02), [-0.22, 0, 0]);
    part(g, "pil", box(0.12, 0.05, 0.08, M.dark, -0.06, 0.03, -0.05, 0.006), [-0.15, -0.08, -0.12]);
    return g;
  },
  // MODÜL 11 · Ultrason cihazı (araba tipi).
  ultrason() {
    const g = new THREE.Group();
    part(g, "araba", grp(wheels(0.44, 0.5), box(0.5, 0.06, 0.56, M.grey, 0, 0.12, 0, 0.02), box(0.14, 0.55, 0.14, M.white, 0, 0.42, -0.08, 0.03)), [0, -0.25, 0]);
    part(g, "isleme_unitesi", box(0.42, 0.2, 0.36, M.white, 0, 0.26, 0, 0.03), [0, 0, -0.35]);
    part(g, "kontrol_paneli", grp(box(0.55, 0.06, 0.38, M.white, 0, 0.73, 0.05, 0.03), box(0.3, 0.012, 0.12, M.grey, 0, 0.766, 0.14, 0.004), cyl(0.03, 0.03, 0.02, M.dark, 0.18, 0.77, 0.05, 24)), [0, 0.15, 0.15]);
    part(g, "ekran", grp(box(0.02, 0.32, 0.02, M.zinc, 0, 0.9, -0.1), box(0.46, 0.3, 0.03, M.dark, 0, 1.12, -0.1, 0.01), screen(0.42, 0.26, "us", 0, 1.12, -0.084)), [0, 0.3, 0]);
    const probe = grp(box(0.03, 0.09, 0.05, M.white, 0.25, 0.8, 0.0, 0.012), box(0.032, 0.012, 0.052, M.dark, 0.25, 0.75, 0.0, 0.004));
    part(g, "prob", probe, [0.25, 0.15, 0.1]);
    part(g, "prob_kablosu", tube([[0.25, 0.85, 0.0], [0.3, 0.9, -0.05], [0.33, 0.7, -0.12], [0.24, 0.4, -0.15], [0.2, 0.3, -0.18]], 0.005, M.cableGrey), [0.15, 0, 0]);
    return g;
  },
  // MODÜL 12 · BT (bilgisayarlı tomografi). Hasta ekseni z yönünde.
  bt() {
    const g = new THREE.Group();
    const cz = 1.05;
    part(g, "gantri_kapagi", (() => { const m = ringBody(2.0, 2.0, 0.38, 0.7, M.white, 0.35); m.position.set(0, cz, 0); return m; })(), [0, 0, -0.9]);
    part(g, "kaide", box(1.3, 0.12, 0.8, M.grey, 0, 0.06, 0, 0.03), [0, -0.2, 0]);
    const ring = shell(0.82, 0.62, 0.25, M.zinc); ring.position.set(0, cz, 0);
    part(g, "doner_halka", ring, [0, 0, 0.2]);
    part(g, "xray_tupu", grp(box(0.3, 0.22, 0.2, M.dark, 0, cz + 0.72, 0, 0.03), box(0.1, 0.05, 0.12, M.zinc, 0, cz + 0.6, 0)), [0, 0.7, 0.5]);
    const det = new THREE.Group();
    for (let i = -8; i <= 8; i++) { const a = -Math.PI / 2 + i * 0.07; const b = box(0.09, 0.08, 0.18, M.yellow, Math.cos(a) * 0.7, cz + Math.sin(a) * 0.7, 0, 0.005); b.rotation.z = a + Math.PI / 2; det.add(b); }
    part(g, "dedektor_dizisi", det, [0, -0.6, 0.5]);
    part(g, "kolimator", box(0.16, 0.03, 0.14, M.steel, 0, cz + 0.55, 0), [0, 0.45, 0.6]);
    part(g, "masa", grp(box(0.4, 0.55, 0.9, M.white, 0, 0.275, 1.6, 0.04), box(0.45, 0.06, 2.4, M.shell, 0, 0.6, 1.1, 0.03), box(0.38, 0.03, 2.2, M.mattress, 0, 0.645, 1.1, 0.015)), [0, 0, 1.0]);
    return g;
  },
  // MODÜL 13 · MRI.
  mri() {
    const g = new THREE.Group();
    const cz = 1.15;
    part(g, "dis_kapak", (() => { const m = ringBody(2.3, 2.3, 0.4, 1.7, M.white, 0.5); m.position.set(0, cz, 0); return m; })(), [0, 0, -1.3]);
    const mag = shell(1.0, 0.62, 1.5, M.steel); mag.position.set(0, cz, 0);
    part(g, "superiletken_miknatis", mag, [0, 0, -0.4]);
    const grad = shell(0.6, 0.52, 1.45, M.copper); grad.position.set(0, cz, 0);
    part(g, "gradyan_bobini", grad, [0, 0, 0.6]);
    const rf = new THREE.Group();
    for (const zz of [-0.4, 0.4]) { const t = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 8, 48), M.copper)); t.position.set(0, cz, zz); rf.add(t); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; rf.add(rotX(cyl(0.008, 0.008, 0.8, M.copper, Math.cos(a) * 0.47, cz + Math.sin(a) * 0.47, 0, 6))); }
    part(g, "rf_bobini", rf, [0, 0, 1.5]);
    part(g, "soguk_kafa", grp(cyl(0.12, 0.12, 0.35, M.zinc, 0.3, cz + 1.25, -0.3, 24), cyl(0.06, 0.06, 0.2, M.steel, 0.3, cz + 1.5, -0.3, 16)), [0, 0.6, 0]);
    part(g, "masa", grp(box(0.5, 0.65, 1.1, M.white, 0, 0.325, 2.0, 0.05), box(0.5, 0.06, 2.6, M.shell, 0, 0.7, 1.4, 0.03), box(0.42, 0.03, 2.4, M.mattress, 0, 0.745, 1.4, 0.015)), [0, 0, 1.2]);
    return g;
  },
  // MODÜL 14 · PET tarayıcı.
  pet() {
    const g = new THREE.Group();
    const cz = 1.0;
    part(g, "gantri_kapagi", (() => { const m = ringBody(1.9, 1.9, 0.36, 0.9, M.white, 0.4); m.position.set(0, cz, 0); return m; })(), [0, 0, -1.0]);
    const ring = new THREE.Group();
    const n = 48;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const b = box(0.05, 0.1, 0.4, M.teal, Math.cos(a) * 0.5, cz + Math.sin(a) * 0.5, 0, 0.004); b.rotation.z = a + Math.PI / 2; ring.add(b); }
    part(g, "sintilator_halkasi", ring, [0, 0, 0.4]);
    const pmt = new THREE.Group();
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const c = cyl(0.03, 0.03, 0.1, M.steel, Math.cos(a) * 0.62, cz + Math.sin(a) * 0.62, 0, 12); c.rotation.z = a + Math.PI / 2; pmt.add(c); }
    part(g, "fotocogaltici_tupler", pmt, [0, 0, 0.9]);
    part(g, "kaide", box(1.2, 0.1, 0.8, M.grey, 0, 0.05, 0, 0.03), [0, -0.2, 0]);
    part(g, "masa", grp(box(0.4, 0.55, 0.9, M.white, 0, 0.275, 1.5, 0.04), box(0.42, 0.06, 2.2, M.shell, 0, 0.6, 1.0, 0.03)), [0, 0, 0.9]);
    return g;
  },
  // MODÜL 14 · Gama kamera (çift başlı).
  gamaKamera() {
    const g = new THREE.Group();
    part(g, "ayak", grp(box(0.5, 0.1, 1.2, M.grey, -0.6, 0.05, 0, 0.03), box(0.2, 1.6, 0.9, M.white, -0.6, 0.9, 0, 0.04)), [-0.4, 0, 0]);
    part(g, "kol", box(0.5, 0.15, 0.3, M.zinc, -0.3, 1.55, 0, 0.03), [-0.2, 0.3, 0]);
    part(g, "ust_bas_kasasi", box(0.7, 0.25, 0.6, M.white, 0.05, 1.32, 0, 0.04), [0, 0.6, 0]);
    part(g, "kristal", box(0.6, 0.02, 0.5, M.teal, 0.05, 1.18, 0), [0, 0.3, 0.5]);
    const col = new THREE.Group();
    col.add(box(0.62, 0.04, 0.52, M.zinc, 0.05, 1.15, 0));
    for (let i = -5; i <= 5; i++) col.add(box(0.005, 0.042, 0.52, M.dark, 0.05 + i * 0.055, 1.15, 0));
    part(g, "kolimator", col, [0, 0.05, 0.9]);
    const pm = new THREE.Group();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) pm.add(cyl(0.035, 0.035, 0.1, M.steel, -0.2 + i * 0.13, 1.25, -0.15 + j * 0.15, 14));
    part(g, "fotocogaltici_tupler", pm, [0, 0.9, 0.3]);
    part(g, "masa", grp(box(0.3, 0.5, 0.4, M.white, 0.05, 0.25, 0.9, 0.03), box(0.45, 0.05, 2.0, M.shell, 0.05, 0.6, 0.3, 0.02)), [0.6, 0, 0.3]);
    return g;
  },
  // MODÜL 15 · Anestezi makinesi.
  anestezi() {
    const g = new THREE.Group();
    part(g, "araba", grp(wheels(0.6, 0.55), box(0.7, 0.75, 0.6, M.white, 0, 0.5, 0, 0.03), box(0.75, 0.04, 0.65, M.grey, 0, 0.9, 0, 0.01)), [0, -0.2, 0]);
    part(g, "ekran", grp(box(0.04, 0.3, 0.04, M.zinc, 0, 1.25, -0.2), box(0.4, 0.28, 0.03, M.dark, 0, 1.45, -0.18, 0.01), screen(0.37, 0.24, "monitor", 0, 1.45, -0.164)), [0, 0.3, 0]);
    const fm = new THREE.Group();
    [M.green, M.blue, M.yellow].forEach((m, i) => { fm.add(cyl(0.012, 0.012, 0.22, M.clear, -0.22 + i * 0.05, 1.05, 0.2, 12)); fm.add(new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), m).translateX(-0.22 + i * 0.05).translateY(1.0 + i * 0.03).translateZ(0.2)); });
    part(g, "akis_olcerler", fm, [-0.2, 0.15, 0.2]);
    part(g, "buharlastirici", grp(box(0.1, 0.2, 0.12, M.yellow, 0.25, 1.02, 0.05, 0.02), cyl(0.03, 0.03, 0.02, M.dark, 0.25, 1.13, 0.05, 18)), [0.3, 0.1, 0.1]);
    const bellows = new THREE.Group();
    bellows.add(cyl(0.08, 0.08, 0.25, M.clear, 0.25, 0.65, 0.32, 24, true));
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), M.blue); t.rotation.x = Math.PI / 2; t.position.set(0.25, 0.56 + i * 0.035, 0.32); bellows.add(t); }
    part(g, "korukler", bellows, [0.3, 0, 0.3]);
    part(g, "co2_emici", grp(cyl(0.07, 0.07, 0.18, M.clear, -0.2, 0.62, 0.32, 24), cyl(0.06, 0.06, 0.16, std(0xeaeaf5, 0.9), -0.2, 0.62, 0.32, 20)), [-0.3, 0, 0.3]);
    part(g, "gaz_tupleri", grp(cyl(0.05, 0.05, 0.6, M.green, -0.2, 0.55, -0.36, 20), cyl(0.05, 0.05, 0.6, M.blue, 0.0, 0.55, -0.36, 20), cyl(0.05, 0.05, 0.6, M.white, 0.2, 0.55, -0.36, 20)), [0, 0, -0.35]);
    return g;
  },
  // MODÜL 15 · Elektrokoter (sadece kesit; enerji veren cihaz modeli yapılmaz).
  elektrokoter() {
    const g = new THREE.Group();
    part(g, "jenerator", box(0.36, 0.14, 0.4, M.white, 0, 0.07, 0, 0.02), [0, 0, -0.15]);
    part(g, "ekran", grp(box(0.18, 0.07, 0.006, M.dark, -0.05, 0.08, 0.201), screen(0.17, 0.06, "default", -0.05, 0.08, 0.205)), [0, 0.05, 0.12]);
    part(g, "aktif_kalem", grp(rotZ(cyl(0.008, 0.006, 0.18, M.blue, 0.3, 0.02, 0.25, 14), Math.PI / 2.2), rotZ(cyl(0.001, 0.001, 0.03, M.steel, 0.4, 0.02, 0.25, 6))), [0.15, 0.05, 0.1]);
    part(g, "kalem_kablosu", tube([[0.12, 0.06, 0.2], [0.16, 0.04, 0.26], [0.22, 0.03, 0.26], [0.2, 0.02, 0.25]], 0.003, M.cableGrey), [0.08, 0, 0.05]);
    part(g, "donus_elektrodu", grp(box(0.12, 0.004, 0.18, M.grey, -0.3, 0.002, 0.25, 0.01), tube([[-0.12, 0.05, 0.2], [-0.2, 0.03, 0.22], [-0.28, 0.01, 0.24]], 0.003, M.cableGrey)), [-0.15, 0, 0.1]);
    part(g, "guc_karti", box(0.3, 0.004, 0.3, M.pcb, 0, 0.04, -0.02), [0, 0.18, -0.1]);
    return g;
  },
  // MODÜL 15 · Video endoskop sistemi.
  endoskop() {
    const g = new THREE.Group();
    part(g, "kule", grp(wheels(0.4, 0.4), box(0.46, 0.04, 0.46, M.grey, 0, 0.12, 0, 0.01), box(0.05, 1.1, 0.05, M.zinc, -0.2, 0.68, -0.2)), [0, -0.2, 0]);
    part(g, "isik_kaynagi", box(0.4, 0.12, 0.4, M.white, 0, 0.5, 0, 0.02), [0, 0, -0.3]);
    part(g, "video_islemci", box(0.4, 0.12, 0.4, M.white, 0, 0.66, 0, 0.02), [0, 0.05, -0.4]);
    part(g, "ekran", grp(box(0.5, 0.32, 0.04, M.dark, 0, 1.2, -0.05, 0.01), screen(0.46, 0.28, "us", 0, 1.2, -0.028)), [0, 0.25, 0]);
    part(g, "kontrol_govdesi", grp(box(0.05, 0.16, 0.05, M.dark, 0.32, 0.95, 0.15, 0.012), cyl(0.025, 0.025, 0.012, M.grey, 0.32, 1.0, 0.18, 18)), [0.25, 0.1, 0.1]);
    part(g, "esnek_tup", tube([[0.32, 0.87, 0.15], [0.36, 0.7, 0.25], [0.32, 0.5, 0.35], [0.2, 0.4, 0.4], [0.1, 0.35, 0.45]], 0.006, M.black, 64), [0.2, 0, 0.15]);
    part(g, "uc_kamera_isik", grp(cyl(0.0065, 0.0065, 0.02, M.steel, 0.1, 0.34, 0.45, 12), box(0.006, 0.004, 0.004, M.ledBlue, 0.1, 0.33, 0.456)), [0.15, -0.1, 0.25]);
    return g;
  },
  // MODÜL 15 · Masa üstü santrifüj.
  santrifuj() {
    const g = new THREE.Group();
    part(g, "govde", cyl(0.16, 0.17, 0.2, M.white, 0, 0.1, 0, 40), [0, 0, 0]);
    part(g, "kapak", grp(cyl(0.16, 0.16, 0.03, M.clear, 0, 0.215, 0, 40), cyl(0.04, 0.04, 0.035, M.grey, 0, 0.22, 0, 20)), [0, 0.3, -0.1]);
    const rotor = new THREE.Group();
    rotor.add(cyl(0.11, 0.07, 0.05, M.steel, 0, 0.17, 0, 32));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const t = cyl(0.008, 0.006, 0.08, M.clear, Math.cos(a) * 0.085, 0.18, Math.sin(a) * 0.085, 10); t.rotation.z = Math.cos(a) * 0.6; t.rotation.x = -Math.sin(a) * 0.6; rotor.add(t); }
    part(g, "rotor_ve_tupler", rotor, [0, 0.18, 0]);
    part(g, "motor", cyl(0.05, 0.05, 0.08, M.dark, 0, 0.06, 0, 24), [0, -0.12, 0]);
    part(g, "kilit", box(0.04, 0.02, 0.02, M.red, 0, 0.21, 0.165, 0.004), [0, 0.1, 0.12]);
    return g;
  },
  // MODÜL 15 · İnkübatör.
  inkubator() {
    const g = new THREE.Group();
    part(g, "kabin", box(0.5, 0.55, 0.45, M.white, 0, 0.275, 0, 0.02), [0, 0, -0.2]);
    part(g, "cam_kapi", box(0.44, 0.48, 0.01, M.glass, 0, 0.28, 0.23), [0, 0, 0.35]);
    part(g, "raflar", grp(box(0.44, 0.008, 0.38, M.steel, 0, 0.2, 0), box(0.44, 0.008, 0.38, M.steel, 0, 0.36, 0)), [0.35, 0, 0]);
    part(g, "isitici", grp(box(0.44, 0.01, 0.02, M.copper, 0, 0.05, -0.18), box(0.44, 0.01, 0.02, M.copper, 0, 0.07, -0.18)), [0, -0.15, -0.3]);
    part(g, "fan", rotX(cyl(0.05, 0.05, 0.02, M.dark, 0, 0.45, -0.2, 24)), [0, 0.15, -0.35]);
    part(g, "sicaklik_sensoru", cyl(0.005, 0.005, 0.06, M.steel, 0.18, 0.45, -0.15, 10), [0.2, 0.1, -0.2]);
    part(g, "kontrolcu", grp(box(0.12, 0.06, 0.01, M.dark, 0.15, 0.5, 0.226), screen(0.1, 0.045, "lab", 0.15, 0.5, 0.232)), [0.1, 0.15, 0.2]);
    return g;
  },
  // MODÜL 15 · Otoklav (buharlı sterilizatör).
  otoklav() {
    const g = new THREE.Group();
    part(g, "cerceve", box(0.7, 0.55, 0.6, M.white, 0, 0.275, 0, 0.03), [0, 0, -0.35]);
    const ch = rotX(cyl(0.22, 0.22, 0.55, M.steel, 0, 0.3, 0, 40, true));
    part(g, "basinc_haznesi", ch, [0, 0.4, 0]);
    part(g, "kapak", grp(rotX(cyl(0.25, 0.25, 0.04, M.steel, 0, 0.3, 0.3, 40)), rotX(cyl(0.03, 0.03, 0.06, M.dark, 0, 0.3, 0.34, 16))), [0, 0, 0.45]);
    part(g, "basinc_gostergesi", grp(rotX(cyl(0.04, 0.04, 0.02, M.steel, 0.25, 0.48, 0.3, 24)), rotX(cyl(0.035, 0.035, 0.002, M.white, 0.25, 0.48, 0.311, 24))), [0.25, 0.15, 0.2]);
    part(g, "emniyet_valfi", cyl(0.015, 0.015, 0.06, M.red, -0.25, 0.58, 0.1, 12), [-0.15, 0.25, 0]);
    part(g, "su_tanki", box(0.5, 0.1, 0.4, M.clear, 0, 0.6, -0.05, 0.02), [0, 0.5, -0.1]);
    return g;
  },
  // MODÜL 0 · ESP32 DevKit V1 geliştirme kartı.
  esp32() {
    const g = new THREE.Group();
    part(g, "kart", box(0.028, 0.0016, 0.052, M.black, 0, 0.0108, 0), [0, 0, 0]);
    part(g, "modul", grp(box(0.018, 0.0008, 0.025, M.blue, 0, 0.0119, -0.0105), box(0.016, 0.0028, 0.017, M.steel, 0, 0.0131, -0.007)), [0, 0.03, -0.02]);
    part(g, "anten", box(0.016, 0.0002, 0.006, M.gold, 0, 0.0124, -0.021), [0, 0.04, -0.04]);
    part(g, "usb_soketi", box(0.008, 0.003, 0.006, M.steel, 0, 0.0131, 0.0245), [0, 0.02, 0.03]);
    part(g, "usb_cipi", box(0.005, 0.001, 0.005, M.chip, 0.004, 0.0121, 0.013), [0.02, 0.02, 0.01]);
    part(g, "regulator", box(0.0065, 0.0016, 0.0035, M.chip, -0.006, 0.0124, 0.016), [-0.02, 0.02, 0.01]);
    part(g, "dugmeler", grp(box(0.004, 0.0015, 0.003, M.zinc, -0.009, 0.0123, 0.021), box(0.004, 0.0015, 0.003, M.zinc, 0.009, 0.0123, 0.021)), [0, 0.025, 0.02]);
    part(g, "led", box(0.0016, 0.0008, 0.001, M.ledBlue, 0.007, 0.012, 0.006), [0.015, 0.02, 0]);
    const pins = new THREE.Group();
    for (const x of [-0.0127, 0.0127]) for (let i = 0; i < 19; i++) { pins.add(box(0.0025, 0.0025, 0.0025, M.black, x, 0.0088, -0.0229 + i * 0.00254)); pins.add(box(0.0006, 0.0085, 0.0006, M.gold, x, 0.004, -0.0229 + i * 0.00254)); }
    part(g, "pinler", pins, [0, -0.02, 0]);
    return g;
  },
  // MODÜL 0 · Dijital multimetre.
  multimetre() {
    const g = new THREE.Group();
    part(g, "kilif", box(0.09, 0.03, 0.18, M.yellow, 0, 0.015, 0, 0.012), [0, -0.04, 0]);
    part(g, "on_panel", box(0.078, 0.004, 0.165, M.dark, 0, 0.031, 0, 0.004), [0, 0.03, 0]);
    part(g, "ekran", grp(box(0.06, 0.002, 0.035, M.grey, 0, 0.0335, -0.055), rotX(screen(0.056, 0.031, "dmm", 0, 0.0347, -0.055), -Math.PI / 2)), [0, 0.06, -0.02]);
    part(g, "doner_anahtar", grp(cyl(0.022, 0.022, 0.008, M.dark, 0, 0.036, 0.01, 32), box(0.006, 0.004, 0.036, M.grey, 0, 0.042, 0.01, 0.002)), [0, 0.07, 0.01]);
    part(g, "soketler", grp(rotX(cyl(0.004, 0.004, 0.002, M.red, -0.022, 0.034, 0.068, 14), 0), cyl(0.004, 0.004, 0.002, M.black, 0, 0.034, 0.068, 14), cyl(0.004, 0.004, 0.002, M.red, 0.022, 0.034, 0.068, 14)), [0, 0.05, 0.03]);
    part(g, "problar", grp(tube([[0, 0.034, 0.068], [0.02, 0.02, 0.12], [0.06, 0.005, 0.16], [0.1, 0.005, 0.2]], 0.0018, M.black), tube([[0.022, 0.034, 0.068], [0.05, 0.02, 0.11], [0.1, 0.005, 0.13], [0.14, 0.005, 0.16]], 0.0018, M.red), rotZ(cyl(0.004, 0.003, 0.08, M.black, 0.13, 0.005, 0.2, 12)), rotZ(cyl(0.004, 0.003, 0.08, M.red, 0.17, 0.005, 0.16, 12))), [0.06, 0, 0.06]);
    part(g, "pil_ve_sigorta", grp(box(0.026, 0.017, 0.048, M.dark, 0, 0.012, 0.045, 0.002), rotZ(cyl(0.003, 0.003, 0.02, M.glass, 0.02, 0.012, 0.03, 10))), [0, -0.08, 0.04]);
    return g;
  },
  // MODÜL 0 · Havya istasyonu.
  havya() {
    const g = new THREE.Group();
    part(g, "istasyon", box(0.12, 0.09, 0.15, M.dark, 0, 0.045, 0, 0.01), [0, 0, -0.05]);
    part(g, "sicaklik_ayari", grp(rotX(cyl(0.015, 0.015, 0.012, M.red, 0, 0.05, 0.081, 24)), box(0.05, 0.02, 0.003, M.black, 0, 0.075, 0.0765)), [0, 0, 0.05]);
    part(g, "stand", grp(cyl(0.04, 0.045, 0.012, M.zinc, 0.18, 0.006, 0.02, 28), (() => { const c = cyl(0.012, 0.022, 0.09, M.steel, 0.18, 0.06, 0.02, 20, true); c.rotation.z = -0.6; return c; })()), [0.05, 0, 0]);
    part(g, "uc_temizleyici", cyl(0.02, 0.02, 0.015, M.yellow, 0.14, 0.02, 0.08, 20), [0.03, 0.05, 0.05]);
    const iron = grp(cyl(0.009, 0.01, 0.1, M.black, 0, 0, 0, 16), cyl(0.0045, 0.0045, 0.05, M.steel, 0, 0.075, 0, 12), cyl(0.0015, 0.0045, 0.02, M.copper, 0, 0.11, 0, 10));
    iron.position.set(0.17, 0.09, 0.02); iron.rotation.z = -0.95;
    part(g, "havya_kalemi", iron, [0.05, 0.08, 0]);
    part(g, "kablo", tube([[0.04, 0.05, 0.06], [0.08, 0.02, 0.1], [0.12, 0.02, 0.06], [0.135, 0.06, 0.03]], 0.003, M.cable), [0, 0, 0.03]);
    return g;
  },
  // MODÜL 0 · Breadboard.
  breadboard() {
    const g = new THREE.Group();
    part(g, "govde", box(0.165, 0.009, 0.055, M.white, 0, 0.0045, 0, 0.002), [0, 0, 0]);
    part(g, "guc_raylari", grp(box(0.16, 0.0004, 0.002, M.red, 0, 0.0092, -0.024), box(0.16, 0.0004, 0.002, M.blue, 0, 0.0092, -0.021), box(0.16, 0.0004, 0.002, M.red, 0, 0.0092, 0.021), box(0.16, 0.0004, 0.002, M.blue, 0, 0.0092, 0.024)), [0, 0.02, 0]);
    part(g, "orta_kanal", box(0.16, 0.0005, 0.003, M.grey, 0, 0.0091, 0), [0, 0.01, 0]);
    part(g, "metal_klipsler", (() => { const c = new THREE.Group(); for (let i = 0; i < 30; i++) { c.add(box(0.0012, 0.004, 0.012, M.steel, -0.075 + i * 0.0052, 0.004, -0.009)); c.add(box(0.0012, 0.004, 0.012, M.steel, -0.075 + i * 0.0052, 0.004, 0.009)); } return c; })(), [0, -0.03, 0]);
    return g;
  },
};

// ---------- cihaz bilgileri ----------
// parts: { anahtar: [ad, görev] }. klinikte: cihaz hastanede ne yapar.
export const DEVICES = {
  atesolcer: { ad: "Dijital ateşölçer (alın tipi)", modul: 1, klinikte: "Hemşire ve hekim, alından veya kulaktan dokunmadan vücut sıcaklığını ölçer.", parts: {
    kabuk_sol: ["Sol kabuk", "Elektroniği tozdan ve darbeden korur."], kabuk_sag: ["Sağ kabuk", "Sol kabukla birleşir. Pil kapağını taşır."],
    bas: ["Ölçüm başı", "Merceği ve sensörü hedefe yöneltir."], mercek: ["Kızılötesi mercek", "Deriden gelen kızılötesi ışınımı sensöre toplar."],
    termopil: ["Termopil sensör", "Kızılötesi ışınımı küçük bir voltaja çevirir. MODÜL 1'deki MLX90614 bu tür bir sensördür."],
    ekran: ["Ekran", "Ölçülen sıcaklığı gösterir."], kart: ["Devre kartı", "Sensör voltajını ölçer, ortam sıcaklığını düzeltir, sonucu hesaplar."],
    pil: ["Pil", "Cihazın tek güç kaynağıdır."], tetik: ["Ölçüm tetiği", "Basınca ölçüm başlar."] } },
  oksimetre: { ad: "Nabız oksimetre (parmak tipi)", modul: 2, klinikte: "Kandaki oksijen doygunluğunu (SpO2) ve nabzı parmaktan, iğnesiz ölçer.", parts: {
    alt_govde: ["Alt gövde", "Fotodiyotu ve pili taşır. Parmak bu yüzeye oturur."], ust_kapak: ["Üst kapak", "LED'leri taşır. Parmağı yayla hafifçe sıkar."],
    yay: ["Yay", "Kapağı parmağa bastırır. Dış ışığı engeller."], led: ["Kırmızı ve kızılötesi LED", "İki farklı dalga boyunda ışığı sırayla parmaktan geçirir."],
    fotodiyot: ["Fotodiyot", "Parmaktan geçen ışığı ölçer. Kalp her attığında ışık biraz azalır (PPG sinyali)."],
    ekran: ["Ekran", "SpO2 yüzdesini ve nabzı gösterir."], kart: ["Devre kartı", "LED'leri sürer, ışığı örnekler, R oranından SpO2 hesaplar."], pil: ["Piller", "Cihazı şebekeden ayrı çalıştırır."] } },
  steteskop: { ad: "Elektronik steteskop", modul: 4, klinikte: "Hekim kalp, akciğer ve bağırsak seslerini dinler. Elektronik model sesi yükseltir ve kaydeder.", parts: {
    gogus_basligi: ["Göğüs başlığı", "Deriye değen metal başlık. Sesi toplar."], diyafram: ["Diyafram", "Deri titreşimini havaya aktaran ince zar."],
    mikrofon: ["Mikrofon", "Sesi elektrik sinyaline çevirir. MODÜL 4'te INMP441 MEMS mikrofon kullanılır."],
    "yukselteç": ["Yükselteç ve filtre", "Sinyali büyütür, gürültüyü azaltır."], hortum: ["Hortum", "Sesi kulaklığa taşır."], kulaklik: ["Kulaklık", "Sesi hekimin kulağına iletir."] } },
  tansiyon: { ad: "Otomatik tansiyon aleti", modul: 5, klinikte: "Kol manşonuyla kan basıncını ölçer. Poliklinikte ve evde en sık kullanılan cihazlardandır.", parts: {
    govde: ["Gövde", "Pompayı, valfleri ve kartı taşır."], ekran: ["Ekran", "Sistolik ve diastolik basıncı gösterir."], dugme: ["Başlat düğmesi", "Ölçümü başlatır."],
    pompa: ["Mini pompa", "Manşonu şişirir."], valf: ["Boşaltma valfi", "Basıncı yavaş ve kontrollü düşürür."],
    basinc_sensoru: ["Basınç sensörü", "Manşon basıncını ve atardamar salınımlarını ölçer (osilometrik yöntem)."],
    emniyet_valfi: ["Mekanik emniyet valfi", "Basınç sınırı aşılırsa havayı kendiliğinden boşaltır. MODÜL 5'te 250 mmHg (B1 kural 6)."],
    hortum: ["Hortum", "Gövdeyi manşona bağlar."], manset: ["Manşon", "Kolu sararak atardamarı sıkıştırır."] } },
  ekg: { ad: "EKG cihazı (elektrokardiyograf)", modul: 3, klinikte: "Kalbin elektriksel etkinliğini deriye yapıştırılan elektrotlarla kaydeder. Acil serviste ilk tetkiklerdendir.", parts: {
    govde: ["Gövde", "Tüm bileşenleri taşır."], ekran: ["Ekran", "Derivasyon eğrilerini canlı gösterir."], tus_takimi: ["Tuş takımı", "Hasta bilgisi ve ayar girişi."],
    yazici: ["Termal yazıcı", "EKG'yi milimetrik kâğıda basar."], izolasyon_karti: ["İzolasyon kartı", "Hastayı şebekeden elektriksel olarak ayırır. Kaçak akımı sınırlar."],
    pil: ["Pil", "Cihazı taşınabilir yapar."], elektrot_kablolari: ["Elektrot kabloları", "Deriden alınan milivolt düzeyindeki sinyali taşır. Renkler elektrot yerini gösterir."] } },
  monitor: { ad: "Hasta başı monitörü", modul: 6, klinikte: "Yoğun bakımda EKG, SpO2, solunum ve kan basıncını sürekli izler. Değer sınır dışına çıkınca alarm verir.", parts: {
    kol: ["Duvar kolu", "Monitörü yatağın yanında tutar."], kasa: ["Kasa", "Elektroniği taşır."], ekran: ["Ekran", "Eğrileri ve sayıları gösterir."],
    alarm_isigi: ["Alarm ışığı", "Alarm önceliğini renkle gösterir: kırmızı yüksek, sarı orta."], hoparlor: ["Hoparlör", "Alarm sesini verir."],
    olcum_modulleri: ["Ölçüm modülleri", "EKG, SpO2 ve basınç ölçüm devreleri. Takılıp çıkarılabilir."], guc_ve_pil: ["Güç kaynağı ve pil", "Elektrik kesilince izlemeyi sürdürür."],
    hasta_kablolari: ["Hasta kabloları", "Sensörleri monitöre bağlar."] } },
  spirometre: { ad: "Spirometre", modul: 7, klinikte: "Hastanın üflediği havanın hacmini ve hızını ölçer. Astım ve KOAH değerlendirmesinde kullanılır.", parts: {
    govde: ["Gövde", "Kartı ve pili taşır."], ekran: ["Ekran", "FEV1 ve FVC değerlerini gösterir."], akis_borusu: ["Akış borusu", "Hava bu borudan geçer."],
    elek: ["Elek (direnç)", "Akışa küçük bir direnç koyar. Elek önü ve arkası arasında basınç farkı oluşur."],
    basinc_sensoru: ["Diferansiyel basınç sensörü", "Basınç farkını ölçer. Fark, akış hızıyla orantılıdır."], agizlik_filtresi: ["Ağızlık ve filtre", "Tek kullanımlıktır. Mikropların cihaza geçmesini önler."] } },
  pompa: { ad: "Şırınga (infüzyon) pompası", modul: 8, klinikte: "İlacı damar yoluna saatte birkaç mililitre gibi küçük ve sabit hızla verir.", parts: {
    govde: ["Gövde", "Motoru ve kartı taşır."], ekran: ["Ekran", "Akış hızını ve verilen hacmi gösterir."], siringa: ["Şırınga", "İlacı taşır. Modelde sadece su kullanılır (B1 kural 5)."],
    piston: ["Piston", "İtildikçe sıvıyı şırıngadan çıkarır."], itici_blok: ["İtici blok", "Pistonu mil hareketiyle iter."],
    mil: ["Vidalı mil", "Motorun dönüşünü doğrusal harekete çevirir."], step_motor: ["Step motor", "Küçük ve sayılabilir adımlarla döner. Hızı hassas ayarlar."],
    kuvvet_sensoru: ["Kuvvet sensörü", "İtme kuvveti artarsa tıkanma (oklüzyon) alarmı verir."], kelepce: ["Kelepçe", "Şırıngayı yerinde tutar."] } },
  ventilator: { ad: "Mekanik ventilatör", modul: 9, klinikte: "Kendi başına yeterli nefes alamayan hastanın akciğerine kontrollü hava verir.", parts: {
    araba: ["Araba", "Cihazı yatak başına taşır."], ana_unite: ["Ana ünite", "Türbini, valfleri ve kontrol kartını taşır."], ekran: ["Ekran", "Basınç-zaman ve akış-zaman eğrilerini gösterir."],
    turbin: ["Türbin", "Havayı basınçlandırır."], inspirasyon_valfi: ["İnspirasyon valfi", "Nefes vermeyi (hastaya hava) açar ve kapatır."],
    ekspirasyon_valfi: ["Ekspirasyon valfi", "Hastanın nefes vermesini kontrol eder. PEEP basıncını korur."], akis_sensoru: ["Akış sensörü", "Verilen hava hacmini ölçer."],
    hasta_devresi: ["Hasta devresi", "İki hortum: biri hastaya gider, biri geri döner."], test_akcigeri: ["Test akciğeri", "Eğitim modelinde hasta yerine kullanılan balon (B1 kural 5)."] } },
  defibrilator: { ad: "Defibrilatör", modul: 10, klinikte: "Kalp ritmi ölümcül biçimde bozulunca (VF, nabızsız VT) kalbe kontrollü elektrik şoku verir. Bu depoda sadece yazılımla öğrenilir.", parts: {
    govde: ["Gövde", "Tüm bileşenleri taşır."], ekran: ["Ekran", "Ritmi ve seçilen enerjiyi (joule) gösterir."], enerji_dugmesi: ["Enerji ve şok düğmeleri", "Enerjiyi seçer, kondansatörü doldurur, şoku verir."],
    "kaşıklar": ["Kaşıklar", "Göğse konulan metal plakalar. Ritmi okur ve şoku iletir."], kondansator: ["Kondansatör", "Enerjiyi depolar ve çok kısa sürede boşaltır. Gerçek cihazda binlerce volt taşır."],
    yuksek_gerilim_karti: ["Yüksek gerilim kartı", "Pil voltajını yükseltir ve bifazik dalga şeklini üretir."], pil: ["Pil", "Cihazı şebekeden bağımsız çalıştırır."] } },
  ultrason: { ad: "Ultrason cihazı", modul: 11, klinikte: "Yüksek frekanslı ses dalgasıyla organların görüntüsünü oluşturur. Radyasyon kullanmaz.", parts: {
    araba: ["Araba", "Cihazı taşır."], isleme_unitesi: ["İşleme ünitesi", "Yankıları görüntüye çevirir (hüzme oluşturma)."], kontrol_paneli: ["Kontrol paneli", "Derinlik, kazanç ve mod ayarı."],
    ekran: ["Ekran", "B-mod görüntüyü gösterir."], prob: ["Prob (dönüştürücü)", "Ses dalgası gönderir ve yankıyı alır. İçinde yüzlerce piezoelektrik eleman vardır."],
    prob_kablosu: ["Prob kablosu", "Her elemanın sinyalini ayrı taşır."] } },
  bt: { ad: "BT (bilgisayarlı tomografi)", modul: 12, klinikte: "Hastanın etrafında dönen X-ışını ile vücudun kesit görüntüsünü oluşturur. Bu depoda görünür ışık modeli ile öğrenilir.", parts: {
    gantri_kapagi: ["Gantri kapağı", "Dönen parçaları örter."], kaide: ["Kaide", "Gantriyi zemine sabitler."], doner_halka: ["Döner halka", "Tüpü ve dedektörü hastanın etrafında saniyede birkaç tur döndürür."],
    xray_tupu: ["X-ışını tüpü", "Işın kaynağıdır. İyonlaştırıcı radyasyon üretir (B1 kural 4: modelde yok)."], dedektor_dizisi: ["Dedektör dizisi", "Hastadan geçen ışını ölçer. Her açıdan bir projeksiyon alır."],
    kolimator: ["Kolimatör", "Işını ince bir yelpazeye daraltır."], masa: ["Hasta masası", "Hastayı halkanın içinden geçirir."] } },
  mri: { ad: "MRI (manyetik rezonans görüntüleme)", modul: 13, klinikte: "Güçlü manyetik alan ve radyo dalgasıyla yumuşak dokuları ayrıntılı gösterir. Radyasyon kullanmaz.", parts: {
    dis_kapak: ["Dış kapak", "Mıknatısı ve bobinleri örter."], superiletken_miknatis: ["Süperiletken mıknatıs", "Sıvı helyumla soğutulan bobin. 1,5–3 tesla sabit alan üretir."],
    gradyan_bobini: ["Gradyan bobini", "Alanı konuma göre değiştirir. Sinyalin nereden geldiğini kodlar. Çalışırken yüksek ses çıkarır."],
    rf_bobini: ["RF bobini", "Radyo dalgası gönderir ve dokudan dönen sinyali alır."], soguk_kafa: ["Soğuk kafa", "Helyumu sıvı tutan soğutucu."], masa: ["Hasta masası", "Hastayı tünele taşır."] } },
  pet: { ad: "PET tarayıcı", modul: 14, klinikte: "Vücuda verilen radyoaktif izleyicinin yaydığı ışınımı ölçer. Metabolizmayı gösterir. Bu depoda sadece simülasyon.", parts: {
    gantri_kapagi: ["Gantri kapağı", "Dedektör halkasını örter."], sintilator_halkasi: ["Sintilatör halkası", "Gama ışınını görünür ışığa çeviren kristaller. Karşılıklı iki çarpma aynı olayı gösterir (çakışma)."],
    fotocogaltici_tupler: ["Fotoçoğaltıcı tüpler", "Kristaldeki zayıf ışığı elektrik sinyaline çevirir."], kaide: ["Kaide", "Gantriyi taşır."], masa: ["Hasta masası", "Hastayı halkadan geçirir."] } },
  gamaKamera: { ad: "Gama kamera (SPECT)", modul: 14, klinikte: "İzleyici maddenin vücuttaki dağılımını görüntüler. Bu depoda sadece simülasyon.", parts: {
    ayak: ["Ayak", "Dedektör başını taşır."], kol: ["Kol", "Başı hastaya yaklaştırır."], ust_bas_kasasi: ["Dedektör başı kasası", "Kristali ve tüpleri ışıktan korur."],
    kristal: ["Sintilasyon kristali", "Gama ışınını ışığa çevirir."], kolimator: ["Kolimatör", "Sadece dik gelen ışınları geçiren kurşun petek."],
    fotocogaltici_tupler: ["Fotoçoğaltıcı tüpler", "Işığı sinyale çevirir. Sinyal oranlarından olayın yeri bulunur."], masa: ["Hasta masası", "Hastayı başın altına yerleştirir."] } },
  anestezi: { ad: "Anestezi makinesi", modul: 15, klinikte: "Ameliyatta hastaya oksijen, hava ve anestezik gaz karışımı verir. Solunumu destekler.", parts: {
    araba: ["Araba", "Tüm sistemi taşır."], ekran: ["Ekran", "Solunum ve gaz değerlerini izler."], akis_olcerler: ["Akış ölçerler", "Oksijen, hava ve diazot monoksit akışını gösterir."],
    buharlastirici: ["Buharlaştırıcı", "Sıvı anestezik ilacı ölçülü oranda gaza karıştırır."], korukler: ["Körükler", "Hastanın akciğerine hava iter."],
    co2_emici: ["CO2 emici", "Geri dönen gazdaki karbondioksiti tutar."], gaz_tupleri: ["Gaz tüpleri", "Merkezi gaz kesilince yedek kaynak."] } },
  elektrokoter: { ad: "Elektrokoter", modul: 15, klinikte: "Yüksek frekanslı akımla dokuyu keser ve kanamayı durdurur. Enerji veren cihaz olduğu için bu depoda sadece kesit figürü vardır (B1 kural 3).", parts: {
    jenerator: ["Jeneratör", "Yüksek frekanslı akım üretir."], ekran: ["Ekran", "Kesme ve pıhtılaştırma gücünü gösterir."], aktif_kalem: ["Aktif kalem", "Akımı küçük bir noktada dokuya verir."],
    kalem_kablosu: ["Kalem kablosu", "Kalemi jeneratöre bağlar."], donus_elektrodu: ["Dönüş elektrodu", "Hastaya yapıştırılan geniş plaka. Akımı geniş alandan geri toplar, yanığı önler."],
    guc_karti: ["Güç kartı", "Akımı üretir ve sınırlar."] } },
  endoskop: { ad: "Video endoskop sistemi", modul: 15, klinikte: "Ucunda kamera olan esnek bir tüple mide ve bağırsak içini görüntüler.", parts: {
    kule: ["Kule", "Sistemi taşır."], isik_kaynagi: ["Işık kaynağı", "Ucu aydınlatan ışığı üretir."], video_islemci: ["Video işlemci", "Kamera görüntüsünü işler."],
    ekran: ["Ekran", "Canlı görüntüyü gösterir."], kontrol_govdesi: ["Kontrol gövdesi", "Hekimin tuttuğu sap. Tekerlekler ucu büker."],
    esnek_tup: ["Esnek tüp", "Vücut içine giren tüp. İçinden ışık lifi, kamera kablosu ve çalışma kanalı geçer."], uc_kamera_isik: ["Uç: kamera ve ışık", "Görüntüyü alır ve alanı aydınlatır."] } },
  santrifuj: { ad: "Laboratuvar santrifüjü", modul: 15, klinikte: "Kan örneğini hızla döndürür. Ağır hücreler dibe, plazma üste ayrılır.", parts: {
    govde: ["Gövde", "Motoru ve kartı taşır."], kapak: ["Kapak", "Dönme sırasında kapalı ve kilitli kalır."], rotor_ve_tupler: ["Rotor ve tüpler", "Tüpleri açılı tutar ve döndürür."],
    motor: ["Motor", "Rotoru dakikada binlerce tur döndürür."], kilit: ["Kapak kilidi", "Rotor dururken kapağın açılmasını önler."] } },
  inkubator: { ad: "Laboratuvar inkübatörü", modul: 15, klinikte: "Hücre ve mikroorganizma kültürünü sabit sıcaklıkta (çoğunlukla 37 °C) tutar.", parts: {
    kabin: ["Kabin", "Yalıtımlı iç hacim."], cam_kapi: ["Cam kapı", "İçeriyi açmadan izlemeyi sağlar."], raflar: ["Raflar", "Kültür kaplarını taşır."],
    isitici: ["Isıtıcı", "Kabin havasını ısıtır."], fan: ["Fan", "Isıyı eşit dağıtır."], sicaklik_sensoru: ["Sıcaklık sensörü", "İç sıcaklığı ölçer."],
    kontrolcu: ["Kontrolcü (PID)", "Sensör ile hedefi karşılaştırır, ısıtıcıyı ayarlar. MODÜL 15'te bu kontrolü sen yaparsın."] } },
  otoklav: { ad: "Otoklav (buharlı sterilizatör)", modul: 15, klinikte: "Cerrahi aletleri basınçlı buharla (çoğunlukla 121–134 °C) mikroplardan arındırır.", parts: {
    cerceve: ["Çerçeve", "Hazneyi ve tesisatı taşır."], basinc_haznesi: ["Basınç haznesi", "Aletlerin konduğu, basınca dayanıklı çelik hazne."], kapak: ["Kapak", "Hazneyi sızdırmaz kapatır."],
    basinc_gostergesi: ["Basınç göstergesi", "Hazne basıncını gösterir."], emniyet_valfi: ["Emniyet valfi", "Basınç sınırı aşılırsa buharı boşaltır."], su_tanki: ["Su tankı", "Buhar için suyu tutar."] } },
  esp32: { ad: "ESP32 DevKit V1 kartı", modul: 0, klinikte: "Bu depodaki her eğitim modelinin beyni. Ölçer, hesaplar, Wi-Fi ve Bluetooth ile veri gönderir.", parts: {
    kart: ["Devre kartı", "Bileşenleri ve bakır yolları taşır."], modul: ["ESP32 modülü", "İşlemci, bellek ve radyo. Metal kapak gürültüyü azaltır."], anten: ["Anten", "Wi-Fi ve Bluetooth sinyalini yayar."],
    usb_soketi: ["USB soketi", "Program yükleme ve seri port. Vücuda bağlıyken takılı olmaz (B1 kural 2)."], usb_cipi: ["USB-seri çipi", "USB'yi işlemcinin seri portuna çevirir (CP210x veya CH340)."],
    regulator: ["Voltaj regülatörü", "5 V girişi 3,3 V'a indirir."], dugmeler: ["BOOT ve EN düğmeleri", "EN yeniden başlatır. BOOT program yükleme moduna geçirir."],
    led: ["Mavi LED", "GPIO 2'ye bağlıdır. İlk program bu LED'i yakar."], pinler: ["Pin header", "38 bacak: güç, toprak, GPIO, ADC girişleri."] } },
  multimetre: { ad: "Dijital multimetre", modul: 0, klinikte: "Klinik mühendisliğin ilk ölçüm aleti: voltaj, direnç ve süreklilik ölçer.", parts: {
    kilif: ["Koruyucu kılıf", "Düşmeye karşı korur."], on_panel: ["Ön panel", "Döner anahtarı ve soketleri taşır."], ekran: ["Ekran", "Ölçülen değeri gösterir."],
    doner_anahtar: ["Döner anahtar", "Ölçüm türünü ve aralığını seçer."], soketler: ["Soketler", "COM (siyah), VΩ ve A soketleri."],
    problar: ["Problar", "Ölçülen noktaya değen uçlar."], pil_ve_sigorta: ["Pil ve sigorta", "Pil cihazı besler. Sigorta yanlış bağlantıda cihazı korur."] } },
  havya: { ad: "Havya istasyonu", modul: 0, klinikte: "Elektronik bileşenleri lehimler. Bakım ve onarımın temel aletidir.", parts: {
    istasyon: ["İstasyon", "Sıcaklığı ölçer ve ısıtıcıyı ayarlar."], sicaklik_ayari: ["Sıcaklık ayarı", "Uç sıcaklığını seçer (ders 0.3: 350 °C)."], stand: ["Stand", "Sıcak havyayı güvenle tutar."],
    uc_temizleyici: ["Uç temizleyici", "Islak sünger veya pirinç tel. Ucu temiz tutar."], havya_kalemi: ["Havya kalemi", "Isıtıcı ve bakır uç. Uç 300–380 °C olur."], kablo: ["Kablo", "Kalemi istasyona bağlar."] } },
  breadboard: { ad: "Breadboard", modul: 0, klinikte: "Lehimsiz deneme tahtası. Devre önce burada denenir.", parts: {
    govde: ["Plastik gövde", "Delikleri taşır."], guc_raylari: ["Güç rayları", "Kırmızı artı, mavi eksi. Uzun yönde bağlıdır."],
    orta_kanal: ["Orta kanal", "Çipleri iki yana ayırır."], metal_klipsler: ["Metal klipsler", "Her 5 delik bir klipsle birbirine bağlıdır."] } },
};

export function makeDevice(id) {
  const g = BUILD[id]();
  g.userData.device = id;
  g.traverse((o) => { if (o.userData.part) o.userData.home = o.position.clone(); });
  return g;
}
export const DEVICE_IDS = Object.keys(BUILD);

// 3B hastane binası: 3 x 3 oda, alçak bölme duvarlar (kesit görünümü), mobilya ve cihazlar.
// Birim: metre. y yukarı. Oda 6 m (x) x 5 m (z). Arka duvarlar x = min ve z = min kenarındadır.
import * as THREE from "three";
import { M, box, cyl, makeDevice } from "./devices.js";

export const RW = 6, RD = 5;
export const X0 = -RW * 1.5, Z0 = -RD * 1.5;

// Odalar: ad, açıklama ve cihazlar visuals/src/hastane.mjs ile aynıdır (site üreticisi ROOMS verisini sayfaya gömer).
// place: [cihaz, x, z, dönüş (derece), yükseklik (m)] oda yerel koordinatında (0..RW, 0..RD).
const LAYOUT = {
  goruntuleme: { tint: 0xc9dbee, place: [["mri", 1.9, 2.1, 0, 0], ["bt", 4.6, 1.6, 0, 0], ["ultrason", 5.2, 4.2, -30, 0]] },
  nukleer: { tint: 0xdad0ee, place: [["pet", 2.0, 1.6, 0, 0], ["gamaKamera", 4.6, 2.0, 0, 0]] },
  ameliyathane: { tint: 0xc4e8dc, place: [["anestezi", 1.0, 1.4, 20, 0], ["elektrokoter", 4.9, 1.3, -20, 0.78], ["endoskop", 5.0, 3.9, -40, 0]], furniture: ["orTable", "surgicalLamp", "trolley"] },
  laboratuvar: { tint: 0xeee2c4, place: [["numunekabi", 0.55, 3.65, 0, 0.92], ["santrifuj", 0.6, 1.2, 90, 0.92], ["inkubator", 0.6, 2.4, 90, 0.92], ["otoklav", 3.4, 0.6, 0, 0]], furniture: ["labBench"] },
  "yogun-bakim": { tint: 0xcfe2f3, place: [["monitor", 1.0, 1.4, 0, 0], ["ventilator", 1.0, 3.5, 40, 0], ["pompa", 4.6, 1.2, 0, 1.25]], furniture: ["bedICU", "ivPole"] },
  acil: { tint: 0xf2d5cf, place: [["ekg", 4.4, 1.3, -10, 0.92], ["defibrilator", 4.4, 3.3, -20, 0.92]], furniture: ["stretcher", "crashCart", "erCart"] },
  solunum: { tint: 0xcde8ec, place: [["spirometre", 2.0, 1.8, 0, 0.76]], furniture: ["deskSpiro", "chairA", "chairB"] },
  poliklinik: { tint: 0xdde6d4, place: [["atesolcer", 1.3, 1.1, 30, 0.76], ["oksimetre", 1.7, 1.5, 0, 0.76], ["steteskop", 1.2, 1.9, 0, 0.76], ["tansiyon", 1.8, 2.3, 0, 0.76]], furniture: ["deskPol", "exam", "chairP"] },
  atolye: { tint: 0xeadcc0, place: [["esp32", 1.65, 1.6, 0, 0.924], ["breadboard", 1.7, 1.95, 90, 0.924], ["multimetre", 1.65, 2.55, 10, 0.924], ["havya", 1.6, 3.2, 90, 0.924]], furniture: ["workbench", "chairW", "cabinet"] },
};

// ---------- mobilya ----------
function table(w, d, h, mat = M.white, legMat = M.zinc) {
  const g = new THREE.Group();
  g.add(box(w, 0.04, d, mat, 0, h - 0.02, 0, 0.01));
  for (const [x, z] of [[-w / 2 + 0.05, -d / 2 + 0.05], [w / 2 - 0.05, -d / 2 + 0.05], [-w / 2 + 0.05, d / 2 - 0.05], [w / 2 - 0.05, d / 2 - 0.05]]) g.add(cyl(0.02, 0.02, h - 0.04, legMat, x, (h - 0.04) / 2, z, 12));
  return g;
}
function chair() {
  const g = new THREE.Group();
  g.add(cyl(0.25, 0.25, 0.03, M.dark, 0, 0.05, 0, 20), cyl(0.025, 0.025, 0.4, M.zinc, 0, 0.25, 0, 12), box(0.45, 0.07, 0.45, M.dark, 0, 0.48, 0, 0.03), box(0.42, 0.4, 0.05, M.dark, 0, 0.75, -0.21, 0.03));
  return g;
}
function bed(w = 1.0, d = 2.1) {
  const g = new THREE.Group();
  for (const [x, z] of [[-w / 2 + 0.06, -d / 2 + 0.08], [w / 2 - 0.06, -d / 2 + 0.08], [-w / 2 + 0.06, d / 2 - 0.08], [w / 2 - 0.06, d / 2 - 0.08]]) g.add(cyl(0.05, 0.05, 0.04, M.rubber, x, 0.05, z, 16), cyl(0.02, 0.02, 0.3, M.zinc, x, 0.25, z, 10));
  g.add(box(w, 0.12, d, M.grey, 0, 0.45, 0, 0.03));
  g.add(box(w - 0.06, 0.14, d - 0.06, M.mattress, 0, 0.58, 0, 0.05));
  g.add(box(w - 0.1, 0.02, d * 0.6, M.sheet, 0, 0.655, d * 0.15, 0.01));
  g.add(box(w * 0.6, 0.1, 0.35, M.sheet, 0, 0.7, -d / 2 + 0.3, 0.05));
  g.add(box(w + 0.04, 0.5, 0.05, M.white, 0, 0.7, -d / 2, 0.02), box(w + 0.04, 0.35, 0.05, M.white, 0, 0.62, d / 2, 0.02));
  g.add(box(0.03, 0.2, d * 0.45, M.zinc, -w / 2 - 0.02, 0.75, -d * 0.12, 0.01), box(0.03, 0.2, d * 0.45, M.zinc, w / 2 + 0.02, 0.75, -d * 0.12, 0.01));
  return g;
}
function cart(w, d, h, mat = M.white, drawers = 4) {
  const g = new THREE.Group();
  for (const [x, z] of [[-w / 2 + 0.04, -d / 2 + 0.04], [w / 2 - 0.04, -d / 2 + 0.04], [-w / 2 + 0.04, d / 2 - 0.04], [w / 2 - 0.04, d / 2 - 0.04]]) g.add(cyl(0.035, 0.035, 0.03, M.rubber, x, 0.04, z, 14));
  g.add(box(w, h, d, mat, 0, 0.08 + h / 2, 0, 0.02));
  for (let i = 0; i < drawers; i++) g.add(box(w - 0.06, 0.004, 0.01, M.grey, 0, 0.08 + (h * (i + 0.5)) / drawers, d / 2 + 0.002));
  g.add(box(w + 0.04, 0.03, d + 0.04, M.grey, 0, 0.1 + h, 0, 0.01));
  return g;
}
const FURN = {
  orTable: () => { const g = new THREE.Group(); g.add(box(0.6, 0.06, 0.5, M.grey, 0, 0.03, 0, 0.02), cyl(0.12, 0.12, 0.7, M.steel, 0, 0.42, 0, 24), box(0.55, 0.08, 2.0, M.grey, 0, 0.8, 0, 0.03), box(0.5, 0.06, 1.95, M.dark, 0, 0.87, 0, 0.03)); return [g, 2.9, 2.6, 0]; },
  surgicalLamp: () => { const g = new THREE.Group(); g.add(cyl(0.08, 0.08, 0.6, M.white, 0, 2.7, 0, 16), box(0.06, 0.06, 0.9, M.white, 0, 2.4, 0.45, 0.02), cyl(0.03, 0.03, 0.3, M.white, 0, 2.25, 0.9, 12), cyl(0.38, 0.32, 0.12, M.white, 0, 2.05, 0.9, 40), cyl(0.3, 0.3, 0.01, M.lampLight, 0, 1.985, 0.9, 40)); return [g, 2.9, 1.6, 0]; },
  trolley: () => [table(0.7, 0.5, 0.78, M.steel, M.steel), 4.9, 1.3, 0],
  labBench: () => { const g = table(0.8, 3.6, 0.92, M.white); g.add(box(0.75, 0.5, 3.5, M.grey, 0, 0.3, 0, 0.02)); return [g, 0.55, 2.3, 0]; },
  bedICU: () => [bed(), 2.6, 2.3, 0],
  ivPole: () => { const g = new THREE.Group(); g.add(cyl(0.25, 0.25, 0.03, M.zinc, 0, 0.04, 0, 5), cyl(0.015, 0.015, 1.9, M.steel, 0, 1.0, 0, 10), box(0.3, 0.015, 0.015, M.steel, 0, 1.95, 0), box(0.08, 0.16, 0.04, M.clear, 0.12, 1.8, 0, 0.02)); return [g, 4.6, 1.2, 0]; },
  stretcher: () => [bed(0.75, 2.0), 2.4, 2.5, 0],
  crashCart: () => [cart(0.7, 0.5, 0.82, M.red, 5), 4.4, 1.3, -10],
  erCart: () => [cart(0.6, 0.5, 0.82, M.white, 3), 4.4, 3.3, -20],
  deskSpiro: () => [table(1.4, 0.8, 0.76), 2.0, 1.8, 0],
  chairA: () => [chair(), 2.0, 2.8, 180],
  chairB: () => [chair(), 4.0, 2.2, -90],
  deskPol: () => [table(1.2, 2.0, 0.76), 1.5, 1.7, 0],
  exam: () => { const g = new THREE.Group(); g.add(table(0.7, 1.9, 0.62, M.grey)); g.add(box(0.66, 0.1, 1.86, M.mattress, 0, 0.67, 0, 0.04), box(0.6, 0.08, 0.4, M.mattress, 0, 0.76, -0.72, 0.04)); return [g, 4.6, 2.5, 0]; },
  chairP: () => [chair(), 2.6, 1.7, -90],
  workbench: () => {
    const bench = table(1.0, 2.6, 0.92, M.wood);
    const mat = box(0.86, 0.004, 2.42, M.teal, 0, 0.922, 0);
    bench.add(mat, box(0.95, 0.6, 0.04, M.grey, 0, 1.22, -1.28),
      box(1.0, 0.04, 2.6, M.zinc, 0, 0.15, 0));
    return [bench, 1.6, 2.3, 0];
  },
  chairW: () => [chair(), 2.6, 2.3, -90],
  cabinet: () => { const g = new THREE.Group(); g.add(box(1.0, 1.9, 0.5, M.grey, 0, 0.95, 0, 0.02), box(0.004, 1.8, 0.01, M.dark, 0, 0.95, 0.252), box(0.03, 0.15, 0.02, M.dark, 0.06, 1.0, 0.26), box(0.03, 0.15, 0.02, M.dark, -0.06, 1.0, 0.26)); return [g, 4.8, 0.4, 0]; },
};

// ---------- oda adı etiketi ----------
function label(text) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d");
  g.font = "600 44px ui-sans-serif, system-ui, sans-serif";
  const w = Math.ceil(g.measureText(text).width) + 48;
  c.width = w; c.height = 76;
  g.font = "600 44px ui-sans-serif, system-ui, sans-serif";
  g.fillStyle = "rgba(20,24,30,.82)";
  g.beginPath(); g.roundRect(0, 0, w, 76, 18); g.fill();
  g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(text, 24, 40);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
  const h = 0.027;
  s.scale.set((h * w) / 76, h, 1);
  s.renderOrder = 10;
  return s;
}

export function buildHospital(ROOMS) {
  const root = new THREE.Group();
  const rooms = {};
  const devices = {};
  const W = RW * 3, D = RD * 3;
  // Zemin plakası (bina tabanı) ve dış zemin.
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), std2(0xcfd3d6));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.31; ground.receiveShadow = true;
  root.add(ground);
  root.add(box(W + 0.6, 0.3, D + 0.6, M.grey, 0, -0.15, 0, 0.05));
  // Dış arka duvarlar (pencereli).
  const wallMat = std2(0xf4f2ee);
  const wallH = 3.0;
  root.add(box(W + 0.24, wallH, 0.2, wallMat, 0, wallH / 2, Z0 - 0.1));
  root.add(box(0.2, wallH, D, wallMat, X0 - 0.1, wallH / 2, 0));
  for (let c = 0; c < 3; c++) for (const f of [0.3, 0.7]) root.add(box(1.2, 1.2, 0.04, M.glass, X0 + c * RW + f * RW, 1.7, Z0 + 0.01));
  for (let r = 0; r < 3; r++) for (const f of [0.3, 0.7]) root.add(box(0.04, 1.2, 1.1, M.glass, X0 + 0.01, 1.7, Z0 + r * RD + f * RD));
  // Odalar.
  for (const room of ROOMS) {
    const lay = LAYOUT[room.id];
    const g = new THREE.Group();
    g.position.set(X0 + room.col * RW, 0, Z0 + room.row * RD);
    g.userData.room = room.id;
    const floorMat = std2(lay.tint, 0.85);
    const floor = box(RW - 0.04, 0.02, RD - 0.04, floorMat, RW / 2, 0.01, RD / 2);
    floor.userData.floor = room.id;
    g.add(floor);
    // Bölme duvarlar: odanın arka kenarlarında, kapı boşluklu, 1,1 m (kesit görünümü).
    const ph = 1.1, door = [0.38, 0.62];
    if (room.col > 0) for (const [a, b] of [[0, door[0]], [door[1], 1]]) g.add(box(0.1, ph, (b - a) * RD, wallMat, 0, ph / 2, ((a + b) / 2) * RD));
    if (room.row > 0) for (const [a, b] of [[0, door[0]], [door[1], 1]]) g.add(box((b - a) * RW, ph, 0.1, wallMat, ((a + b) / 2) * RW, ph / 2, 0));
    for (const f of lay.furniture || []) {
      const [obj, x, z, ry] = FURN[f]();
      obj.position.set(x, 0, z); obj.rotation.y = (ry * Math.PI) / 180;
      g.add(obj);
    }
    for (const [id, x, z, ry, y] of lay.place) {
      const d = makeDevice(id);
      d.position.set(x, y, z); d.rotation.y = (ry * Math.PI) / 180;
      d.userData.room = room.id;
      g.add(d);
      devices[id] = d;
    }
    const tag = label(room.ad.split(" (")[0]);
    tag.position.set(RW / 2, 3.2, RD / 2);
    tag.userData.label = true;
    g.add(tag);
    root.add(g);
    rooms[room.id] = { group: g, floor, tag, center: new THREE.Vector3(X0 + room.col * RW + RW / 2, 0, Z0 + room.row * RD + RD / 2) };
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow ?? true; o.receiveShadow = true; } });
  return { root, rooms, devices };
}
function std2(color, roughness = 0.8) { return new THREE.MeshStandardMaterial({ color, roughness }); }

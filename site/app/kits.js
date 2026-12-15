// Yapım atölyesi: okuyucunun kuracağı eğitim modelleri, parça parça.
// Birim: cm. y yukarı. Model y = 0 üstünde durur. İzleyici +z tarafındadır.
// Her parça: id, name, kod (varsa), group, color, explode [x,y,z] (sökme yönü, cm), stage (sökme sırası, 0 önce),
// order (birleştirme sırası, 1 ilk), plain, like, without, step (birleştirme talimatı), warn (güvenlik), build().
// Modül rehberi yazılmamış modellerin parça seçimi ÖNERİ'dir. Modül yazılınca kesinleşir.
// mass (kg) değerleri tahminidir; sadece denge denetimi içindir. Fizik denetimi: node tools/physics.mjs
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MAKE } from "./make.js";

// ---------- malzeme ve yapıcılar ----------
const cache = new Map();
export function mat(color, roughness = 0.55, metalness = 0, extra) {
  const k = `${color}|${roughness}|${metalness}|${extra ? JSON.stringify(extra) : ""}`;
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness, metalness, ...(extra || {}) }));
  return cache.get(k);
}
const PCB = mat(0x1d3f2e, 0.55), PCB_BLUE = mat(0x1f4fa0, 0.5), PCB_RED = mat(0xb0262a, 0.5), PCB_PURPLE = mat(0x5a2d8a, 0.5);
const CHIP = mat(0x161719, 0.45), CAN = mat(0xc4c8cc, 0.3, 0.85), GOLD = mat(0xc9a54a, 0.3, 0.9), BLACK = mat(0x1b1d20, 0.5);
const WHITE = mat(0xf2f2ee, 0.6), GREY = mat(0x9aa0a6, 0.55), STEEL = mat(0xb8bec4, 0.3, 0.8), TRAY = mat(0xd9dde2, 0.6);
const LID = mat(0xcfe3f0, 0.08, 0, { transparent: true, opacity: 0.35 }), RUBBER = mat(0x26282c, 0.9);
const PRINT = mat(0x3d8bd6, 0.6), PRINT2 = mat(0xe8eaec, 0.65), FOAM = mat(0xf0ede4, 0.95);

function sh(o) { o.castShadow = true; o.receiveShadow = true; return o; }
export function box(w, h, d, m, x = 0, y = 0, z = 0, r = 0.08) {
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const g = rr > 0.01 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d);
  const o = sh(new THREE.Mesh(g, m)); o.position.set(x, y, z); return o;
}
export function cyl(r, h, m, x = 0, y = 0, z = 0, seg = 28, r2 = r) {
  const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), m)); o.position.set(x, y, z); return o;
}
const rx = (o, a = Math.PI / 2) => { o.rotation.x = a; return o; };
const rz = (o, a = Math.PI / 2) => { o.rotation.z = a; return o; };
const ry = (o, a) => { o.rotation.y = a; return o; };
export function group(...kids) { const g = new THREE.Group(); kids.flat().forEach((k) => k && g.add(k)); return g; }
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export function wire(pts, color, r = 0.09) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const o = sh(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 8), mat(color, 0.6)));
  o.userData.noCollide = true; // esnek kablo ve hortum: katı cisim sayılmaz (exploded-3d physics.md §9)
  return o;
}
// Canvas dokusu: ekran, etiket.
function textTex(lines, { w = 256, h = 128, bg = "#05080c", fg = "#e8f0f4", size = 22 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.textBaseline = "top";
  let y = 8;
  for (const l of lines) { const s = l.size || size; g.font = `${l.bold ? 700 : 500} ${s}px ui-monospace, monospace`; g.fillStyle = l.color || fg; g.fillText(l.t, 8, y); y += s + 6; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function screenFace(w, d, lines, opts) {
  // Standart malzeme: exploded-3d-q motoru vurgu için emissive rengini değiştirir.
  const m = new THREE.MeshStandardMaterial({ map: textTex(lines, opts), roughness: 0.35 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; return o;
}
const WARN = { t: "EĞİTİM MODELİ", size: 15, color: "#ffcf5a", bold: true };
const WARN2 = { t: "TANI İÇİN DEĞİL", size: 15, color: "#ffcf5a", bold: true };

// ---------- ortak bileşenler (monte yerinde kurulur) ----------
// Breadboard 830 delik: 16,5 × 5,5 × 0,85 cm.
function breadboard(x, z, w = 16.5) {
  const d = 5.5, h = 0.85, g = group(box(w, h, d, WHITE, 0, h / 2, 0, 0.1));
  const c = document.createElement("canvas"); c.width = 660; c.height = 220;
  const q = c.getContext("2d"); q.fillStyle = "#f4f4f0"; q.fillRect(0, 0, 660, 220);
  q.fillStyle = "#d33"; q.fillRect(10, 6, 640, 2); q.fillStyle = "#36c"; q.fillRect(10, 212, 640, 2);
  q.fillStyle = "#3a3a3a";
  for (let i = 0; i < 63; i++) for (let j = 0; j < 14; j++) {
    const yy = [12, 22, 0, 0, 52, 62, 72, 82, 92, 0, 128, 138, 148, 158, 168, 0, 0, 198, 208][j] ?? 0;
    if (yy) q.fillRect(14 + i * 10, yy, 4, 4);
  }
  q.fillStyle = "#ddd"; q.fillRect(10, 106, 640, 8);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, d - 0.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  top.rotation.x = -Math.PI / 2; top.position.y = h + 0.002; g.add(top);
  return at(g, x, 0, z);
}
// ESP32 DevKit V1 (38 pin): kart 5,5 × 2,8 cm. Pin header'ları altta, breadboard'a girer.
function esp32(x, y, z, rot = 0) {
  const g = group(
    box(5.5, 0.16, 2.8, PCB, 0, 0.9, 0, 0.03),
    box(1.8, 0.32, 2.55, CAN, 0.9, 1.14, 0, 0.03),      // ESP32-WROOM modülü (metal kapak)
    box(0.7, 0.1, 2.55, PCB, 2.15, 1.03, 0, 0.02),       // anten bölgesi
    box(0.9, 0.35, 0.8, STEEL, -2.55, 1.15, 0, 0.05),    // USB soketi
    box(0.6, 0.12, 0.6, CHIP, -1.2, 1.04, 0.5, 0.02),    // USB-seri çipi
    box(0.4, 0.12, 0.35, CHIP, -1.4, 1.04, -0.7, 0.02),  // regülatör
    box(0.35, 0.18, 0.35, RUBBER, -2.0, 1.06, 1.05, 0.04), box(0.35, 0.18, 0.35, RUBBER, -2.0, 1.06, -1.05, 0.04),
    box(5.0, 0.85, 0.25, BLACK, 0, 0.42, 1.27, 0.02), box(5.0, 0.85, 0.25, BLACK, 0, 0.42, -1.27, 0.02),
  );
  return ry(at(g, x, y, z), rot);
}
// 2'li 18650 yuvası (hücreler içinde): 7,7 × 2,1 × 4,1 cm.
function cells18650(x, z) {
  const g = group(box(7.7, 1.1, 4.1, BLACK, 0, 0.55, 0, 0.1));
  for (const zz of [-1.0, 1.0]) g.add(rz(cyl(0.93, 6.5, mat(0x2f6fd6, 0.35), 0, 1.15, zz)));
  g.add(rz(cyl(0.4, 0.2, STEEL, 3.3, 1.15, -1.0)), rz(cyl(0.4, 0.2, STEEL, 3.3, 1.15, 1.0)));
  return at(g, x, 0.3, z);
}
// 4'lü AA yuvası (anahtarlı): 6,3 × 1,6 × 5,8 cm.
function cellsAA(x, z) {
  const g = group(box(6.3, 0.9, 5.8, BLACK, 0, 0.45, 0, 0.1));
  for (let i = 0; i < 4; i++) g.add(rz(cyl(0.72, 5.0, mat(0xd8d2b8, 0.4, 0.3), 0, 1.0, -2.1 + i * 1.4)));
  g.add(box(0.8, 0.3, 0.5, mat(0xd23b32, 0.5), -2.4, 0.95, 2.6, 0.05));
  return at(g, x, 0.3, z);
}
function bms(x, z) {
  return at(group(box(4.5, 0.12, 1.6, PCB_BLUE, 0, 0.06, 0, 0.02), box(0.5, 0.15, 0.5, CHIP, -1, 0.19, 0, 0.02), box(0.4, 0.15, 0.3, CHIP, 0.6, 0.19, 0.3, 0.02), box(0.4, 0.15, 0.3, CHIP, 0.6, 0.19, -0.3, 0.02)), x, 0.3, z);
}
function buck(x, z) {
  return at(group(box(2.2, 0.12, 1.7, PCB_BLUE, 0, 0.06, 0, 0.02), box(0.8, 0.45, 0.8, mat(0x3a3d42, 0.5), 0.4, 0.34, 0, 0.08), box(0.4, 0.15, 0.4, CHIP, -0.5, 0.19, 0.3, 0.02), cyl(0.18, 0.4, mat(0x2f6fd6, 0.4), -0.6, 0.3, -0.35)), x, 0.3, z);
}
function rocker(x, y, z) {
  return at(group(box(1.3, 0.9, 0.9, BLACK, 0, 0, 0, 0.08), ry(box(1.0, 0.5, 0.3, mat(0xd23b32, 0.5), 0, 0, 0.55, 0.05), 0)), x, y, z);
}
// 1,3" OLED modülü: 3,5 × 3,3 cm kart, ekran yazılı.
function oled(x, y, z, lines, tilt = 0) {
  const g = group(box(3.5, 0.14, 3.4, PCB_BLUE, 0, 0, 0, 0.03), box(3.3, 0.18, 2.0, BLACK, 0, 0.15, 0.25, 0.02));
  const s = screenFace(3.1, 1.8, lines || [{ t: "SICAKLIK 36.4", size: 22 }, WARN, WARN2], { w: 256, h: 150 });
  s.position.set(0, 0.25, 0.25); g.add(s);
  const o = group(g); g.rotation.x = tilt; return at(o, x, y, z);
}
// 2,8" TFT: 8,6 × 5,0 cm kart.
function tft(x, y, z, lines, tilt = 0) {
  const g = group(box(8.6, 0.16, 5.0, PCB_RED, 0, 0, 0, 0.03), box(7.0, 0.2, 4.6, BLACK, -0.4, 0.15, 0, 0.03));
  const s = screenFace(6.8, 4.4, lines || [{ t: "MONİTÖR", size: 28 }, WARN, WARN2], { w: 340, h: 220 });
  s.position.set(-0.4, 0.27, 0); g.add(s);
  const o = group(g); g.rotation.x = tilt; return at(o, x, y, z);
}
// Basit sensör kartı: renkli PCB + çip.
function board(w, d, m, chips = [[0, 0, 0.6, 0.6]]) {
  const g = group(box(w, 0.12, d, m, 0, 0.06, 0, 0.02));
  for (const [cx, cz, cw, cd] of chips) g.add(box(cw, 0.15, cd, CHIP, cx, 0.19, cz, 0.02));
  return g;
}
// Kutu tabanı (3B baskı) ve şeffaf kapak.
function tray(w, d, h = 3.2) {
  const t = 0.3;
  return group(box(w, t, d, TRAY, 0, t / 2, 0, 0.1), box(w, h, t, TRAY, 0, h / 2, -d / 2 + t / 2, 0.08), box(w, h, t, TRAY, 0, h / 2, d / 2 - t / 2, 0.08),
    box(t, h, d, TRAY, -w / 2 + t / 2, h / 2, 0, 0.08), box(t, h, d, TRAY, w / 2 - t / 2, h / 2, 0, 0.08));
}
const lid = (w, d, h = 3.2) => box(w, 0.3, d, LID, 0, h + 0.15, 0, 0.1);

// ---------- ortak parça metinleri ----------
const C = {
  esp32: { name: "ESP32 DevKit V1", kod: "C-P01", group: "Beyin", color: "#f08c2e",
    plain: "Sensörü okur, hesaplar ve sonucu ekrana veya telefona gönderir.", like: "Modelin beyni.",
    without: "Hiçbir ölçüm okunmaz; ekran boş kalır.", detail: "İçinde iki çekirdekli işlemci, Wi-Fi ve Bluetooth vardır. Analog girişleri voltajı sayıya çevirir (ADC: analog-dijital çevirici)." },
  bb: { name: "Breadboard", kod: "C-P05", group: "Bağlantı", color: "#e9c46a",
    plain: "Lehimsiz deneme tahtası. Delikler altta şeritlerle birbirine bağlıdır.", like: "Lego tabanı.",
    without: "Parçaları birbirine bağlamak için lehim gerekir.", detail: "Ortadaki oluk iki yarıyı ayırır. Kenardaki kırmızı ve mavi şeritler besleme hatlarıdır." },
  wires: { name: "Jumper kablolar", kod: "C-P06", group: "Bağlantı", color: "#f4d35e",
    plain: "Parçaların bacaklarını birbirine bağlar.", like: "Evdeki elektrik kabloları.",
    without: "Akım yol bulamaz; devre çalışmaz.", detail: "Renk kuralı (öneri): kırmızı 3,3 V, siyah GND (toprak), sarı veya yeşil sinyal." },
  cells: { name: "2'li 18650 pil ve yuvası", kod: "C-P03", group: "Güç", color: "#e63946",
    plain: "Modelin tek güç kaynağı. Prizle bağlantı yoktur.", like: "Telefonun bataryası.",
    without: "Model çalışmaz. Prize bağlamak vücuda dokunan modelde yasaktır (B1 kural 1).",
    warn: "UYARI: Hücreyi yuvaya artı (+) işaretine göre tak. Ters takma ve uçları kısa devre yapma.",
    detail: "İki hücre seri bağlıdır: tam doluyken yaklaşık 8,4 V verir." },
  bms: { name: "Pil koruma kartı (BMS)", kod: "C-P04", group: "Güç", color: "#ff6b6b",
    plain: "Lityum hücreyi aşırı şarj, aşırı boşalma ve kısa devreden korur.", like: "Elektrik sigortası.",
    without: "Hücre aşırı boşalır veya ısınır. Yangın riski artar." },
  buck: { name: "Buck dönüştürücü", kod: "C-P15", group: "Güç", color: "#c1121f",
    plain: "Pil voltajını kartın istediği 5 V değerine indirir.", like: "Su basıncını düşüren vana.",
    without: "Kart ya çalışmaz ya da yüksek voltajla bozulur.",
    warn: "UYARI: Çıkışı ESP32'ye bağlamadan önce multimetreyle 5 V'a ayarla.",
    detail: "Ayar vidası çıkış voltajını değiştirir. Verim yüksektir; ısı az çıkar." },
  sw: { name: "Açma-kapama anahtarı", group: "Güç", color: "#9d0208",
    plain: "Pilin akımını keser veya verir.", like: "Lamba düğmesi.",
    without: "Model hep açık kalır; pil boşalır." },
  oled: { name: "1,3\" OLED ekran", kod: "C-P14", group: "Ekran", color: "#9b5de5",
    plain: "Sonucu ve \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazısını gösterir.", like: "Saatin kadranı.",
    without: "Sonucu sadece bilgisayarda veya telefonda görürsün.", detail: "I2C hattıyla bağlanır: iki sinyal kablosu (SDA, SCL), bir besleme, bir toprak." },
  tray: { name: "Kutu tabanı (3B baskı)", group: "Gövde", color: "#8d99ae",
    plain: "Bütün parçaları taşır ve yerinde tutar.", like: "Evin temeli.",
    without: "Parçalar masada dağınık durur; kablo kolayca çıkar.", detail: "STL dosyası modül yazılınca hardware/ klasörüne gelir. 3B yazıcı yoksa plastik saklama kutusu kullanılır." },
  lid: { name: "Şeffaf kapak", group: "Gövde", color: "#adb5bd",
    plain: "Devreyi elden, tozdan ve sıvıdan korur.", like: "Saat camı.",
    without: "Açık devreye el veya sıvı değer." },
};
const P = (base, o) => ({ ...base, ...o });

// Standart kutu düzeni: tabanda pil, koruma, buck; ortada breadboard ve ESP32; kapakta ekran.
// W × D kutu iç ölçüsü. Sensör parçaları kite özeldir.
function boxKit({ W = 22, D = 15, power = "18650", display = "oled", screen, wires = [], extraParts = [], shift = 0, lidStep = null }) {
  // shift: kapağın üstüne takılı parça varsa onlar önce sökülür; kutu parçaları bu kadar aşama sonra gider.
  const H = 3.2, bbZ = 2.6, espX = -3.5;
  const parts = [
    P(C.tray, { id: "tray", mass: 0.15, explode: [0, 0, 0], stage: 9, order: 1, step: "Kutu tabanını masaya koy. Delikli yüz yukarı baksın.", build: () => tray(W, D, H) }),
  ];
  if (power === "18650") parts.push(
    P(C.cells, { id: "cells", mass: 0.11, explode: [-2, 10, -2], stage: 3, order: 2, step: "Pil yuvasını tabanın sol arkasına yapıştır. Hücreleri + işaretine göre tak.", build: () => cells18650(-W / 2 + 5, -D / 2 + 3.2) }),
    P(C.bms, { id: "bms", mass: 0.005, explode: [0, 11, -2], stage: 3, order: 3, step: "Koruma kartını pil yuvasının yanına koy. Pil kablolarını B+, B- ve BM uçlarına lehimle.", build: () => bms(1.2, -D / 2 + 2.0) }),
    P(C.buck, { id: "buck", mass: 0.005, explode: [2, 12, -2], stage: 3, order: 4, step: "Buck dönüştürücüyü koruma kartının yanına koy. Girişini koruma kartının P+ ve P- uçlarına bağla.", build: () => buck(5.8, -D / 2 + 2.2) }),
  );
  else parts.push(P(C.cells, { id: "cells", name: "4'lü AA pil yuvası", kod: "C-P19", mass: 0.12, explode: [-2, 10, -2], stage: 3, order: 2,
    plain: "Modelin tek güç kaynağı: 4 × 1,5 V = 6 V. Prizle bağlantı yoktur.", warn: "UYARI: Pilleri yuvadaki + işaretine göre tak. Şarj edilmeyen pili şarj etme.",
    detail: "AA pil lityum hücreden daha güvenlidir. Koruma kartı gerekmez.", step: "Pil yuvasını tabanın sol arkasına yapıştır. Pilleri takma; en son takılır.", build: () => cellsAA(-W / 2 + 4.3, -D / 2 + 3.4) }),
    P(C.buck, { id: "buck", mass: 0.005, explode: [2, 12, -2], stage: 3, order: 3, step: "Buck dönüştürücüyü pil yuvasının yanına koy. Girişini pil yuvası kablolarına bağla.", build: () => buck(1.0, -D / 2 + 2.2) }));
  parts.push(
    P(C.sw, { id: "sw", mass: 0.005, allowOverlap: { tray: "anahtar kutu duvarındaki deliğe takılır" }, explode: [9, 0, 0], stage: 2, order: 5, step: "Anahtarı kutunun sağ duvarındaki deliğe tak. Pilin artı kablosunu anahtardan geçir.", build: () => ry(rocker(W / 2 - 0.1, H / 2 + 0.2, -D / 2 + 3), Math.PI / 2) }),
    P(C.bb, { id: "bb", mass: 0.06, explode: [0, 10, 3], stage: 4, order: 6, step: "Breadboard'un arkasındaki bandı soy. Breadboard'u tabanın önüne yapıştır.", build: () => at(breadboard(0, bbZ), 0, 0.3, bbZ) }),
    P(C.esp32, { id: "esp32", mass: 0.01, explode: [-2, 10, 5], stage: 2, order: 7, step: "ESP32'yi breadboard'un ortasına, oluğun iki yanına bas. USB soketi sola baksın.", warn: "UYARI: Kartı takarken pil anahtarı kapalı olsun.", build: () => esp32(espX, 1.15, bbZ) }),
    ...extraParts,
  );
  if (display === "oled") parts.push(P(C.oled, { id: "oled", mass: 0.01, explode: [2, 17, 3], stage: 1, order: 20, step: "OLED ekranı kapağın alt yüzüne, pencerenin altına vidala. Dört kablosunu breadboard'a bağla.", build: () => oled(5.5, H - 0.24, 3.2, screen) }));
  if (display === "tft") parts.push(P(C.oled, { id: "oled", name: "2,8\" TFT ekran", kod: undefined, makeKey: "tft", mass: 0.04, explode: [2, 18, 2], stage: 1, order: 20,
    plain: "Eğrileri ve sayıları renkli gösterir. Her ekranda \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazar.", detail: "SPI hattıyla bağlanır. MODÜL 10 ekranı ILI9341 kartıdır. Diğer kitlerde ekranın pin dizilimini bağlantı tablosundan kontrol et.",
    step: "TFT ekranı kapağın penceresine vidala. Kablolarını breadboard'a bağla.", build: () => tft(4.5, H - 0.25, 1.0, screen) }));
  parts.push(
    P(C.wires, { id: "wires", mass: 0.01, floating: true, explode: [0, 13, 0], stage: 1, order: 21, step: "Kabloları kablo tablosuna göre tak. Her kabloyu taktıktan sonra tabloda işaretle.",
      warn: "UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.",
      build: () => group(...wires.map(([pts, c]) => wire(pts, c)), wire([[espX - 1.5, 2.4, bbZ - 1.6], [-W / 2 + 7, 3.0, -2], [1.2, 1.2, -D / 2 + 2.0]], 0xd62828), wire([[espX - 1.0, 2.4, bbZ - 1.6], [-1, 3.0, -2], [5.8, 1.2, -D / 2 + 2.2]], 0x222222)) }),
    P(C.lid, { id: "lid", mass: 0.06, explode: [0, 25, 0], stage: 0, order: 22, step: lidStep || "Kapağı kapat ve dört vidayı tak. Anahtarı aç; ekranda uyarı yazısını gör.", build: () => lid(W, D, H) }),
  );
  // Kablolar esnektir: uçları konnektörlere takılıdır, katı cisim gibi bir yere dayanmaz.
  const base = new Set(["tray", "cells", "bms", "buck", "sw", "bb", "esp32", "oled", "wires", "lid"]);
  if (shift) for (const p of parts) if (base.has(p.id) && p.id !== "tray") p.stage += shift;
  return parts;
}

// ---------- kitler ----------
export const KITS = [];
// Her parçaya yapım verisi (make) eklenir: make.js. joins boşsa montaj adımı (step), safety boşsa uyarı (warn) kullanılır.
// connects içinde kitte olmayan parça kimliği varsa çıkarılır (ortak parçalar her kitte aynı komşulara sahip değildir).
function withMake(k, def) {
  const own = MAKE[`${k.id}.${def.id}`] || {};
  const shared = MAKE[def.makeKey] || MAKE[def.kod] || MAKE[def.id] || {};
  const m = { ...shared, ...own };
  m.joins = m.joins || def.step || "";
  m.safety = m.safety || (def.warn ? def.warn.replace(/^UYARI:\s*/, "") : undefined);
  const ids = new Set(k.parts.map((p) => p.id));
  m.connects = (m.connects || []).filter((c) => c !== def.id && ids.has(c));
  return { ...def, make: m };
}
const kit = (o) => { o.parts = o.parts.map((d) => withMake(o, d)); KITS.push(o); };

// MODÜL 0: ilk deney düzeneği (masada, sadece USB ile; vücuda bağlanmaz).
kit({ id: "m00", modul: 0, ad: "İlk deney düzeneği", oda: "atolye", durum: "hazir",
  ozet: "Breadboard, ESP32, potansiyometre ve USB kablosu. Bu düzenek vücuda bağlanmaz; USB ile çalışır.",
  rehber: "m00-temel-beceriler/04-esp32-ilk-program.html",
  parts: [
    P(C.bb, { id: "bb", mass: 0.06, explode: [0, 0, 0], stage: 9, order: 1, step: "Breadboard'u masaya koy. Kırmızı şerit arkada kalsın.", build: () => breadboard(0, 0) }),
    P(C.esp32, { id: "esp32", mass: 0.01, explode: [0, 7, 0], stage: 1, order: 2, step: "ESP32'yi breadboard'un sol yarısına, oluğun iki yanına bas. USB soketi sola baksın.", build: () => esp32(-4, 0.85, 0) }),
    { id: "pot", name: "10 kΩ potansiyometre", kod: "C-P13", group: "Sensör", color: "#4895ef", mass: 0.005, explode: [4, 6, 3], stage: 1, order: 3,
      plain: "Düğmeyi çevirince orta bacaktaki voltaj 0 ile 3,3 V arasında değişir.", like: "Musluk: çevirdikçe akış değişir.",
      without: "Ölçülecek bir analog sinyal olmaz.", detail: "Bu senin ilk sensörün gibidir. Gerçek sensörler de voltaj üretir; ESP32 bu voltajı sayıya çevirir.",
      step: "Potansiyometrenin üç bacağını breadboard'un sağ yarısında üç ayrı sıraya bas.",
      build: () => at(group(box(1.0, 0.7, 1.0, mat(0x2f6fd6, 0.5), 0, 0.35, 0, 0.08), cyl(0.35, 0.9, WHITE, 0, 1.1, 0), box(0.1, 0.12, 0.5, BLACK, 0, 1.6, 0, 0.02)), 4, 0.85, 1.3) },
    P(C.wires, { id: "wires", mass: 0.005, floating: true, explode: [0, 5, 4], stage: 0, order: 4, step: "Üç kabloyu tabloya göre tak: kırmızı 3V3, siyah GND, sarı D34.",
      warn: "UYARI: Kabloları takarken USB kablosu takılı olmasın.", detail: "Kablo tablosu: hardware/m00-temel-beceriler/wiring.md.",
      build: () => group(wire([[-5.5, 1.9, 1.4], [-2, 2.2, 2.2], [3.6, 1.0, 1.8]], 0xd62828), wire([[-5.0, 1.9, 1.4], [-1, 2.6, 2.6], [4.0, 1.0, 1.9]], 0x222222), wire([[-4.5, 1.9, 1.4], [0, 3.0, 3.0], [4.4, 1.0, 2.0]], 0xe9c46a)) }),
    { id: "usb", name: "USB veri kablosu", kod: "C-P02", group: "Güç", color: "#e63946", mass: 0.02, explode: [-8, 3, 0], stage: 0, order: 5,
      plain: "Programı bilgisayardan karta yükler ve kartı besler.", like: "Göbek bağı: hem besin hem bilgi taşır.",
      without: "Program yüklenmez; kart enerji almaz.", warn: "UYARI: Bu kablo takılıyken hiçbir sensör vücuda bağlanmaz (B1 kural 2).",
      detail: "Sadece şarj eden kablo veri taşımaz. Kablo veri taşımalıdır.", step: "USB kablosunu en son tak: önce karta, sonra bilgisayara.",
      build: () => group(box(1.6, 0.6, 0.9, BLACK, -7.8, 2.05, 0, 0.1), wire([[-8.6, 2.05, 0], [-11, 1.0, 0.5], [-13, 0.4, 2.5]], 0x30343a, 0.2)) },
  ] });

// MODÜL 1: dijital ateşölçer (temassız).
kit({ id: "m01", modul: 1, ad: "Dijital ateşölçer modeli", oda: "poliklinik", durum: "hazir",
  ozet: "MLX90614 kızılötesi sensör, ESP32, OLED ekran ve pil. Sensör cilde değmez; yüzeyin yaydığı ısıyı uzaktan okur.",
  rehber: "m01-atesolcer/02-yap-devre.html",
  parts: boxKit({ screen: [{ t: "36.4 °C", size: 30, bold: true }, WARN, WARN2],
    wires: [[[[ -1, 2.4, 1.0], [6, 4, 0], [11.5, 2.2, 0]], 0x2a9d8f]],
    extraParts: [{ id: "mlx", name: "MLX90614 kızılötesi sensör", kod: "M01-P01", group: "Sensör", color: "#4895ef", mass: 0.003, allowOverlap: { tray: "sensörün metal gözü duvardaki delikten dışarı çıkar" }, explode: [9, 2, 0], stage: 2, order: 8,
      plain: "Cismin yaydığı kızılötesi ışınımı ölçer ve sıcaklığa çevirir.", like: "Güneşi görmeden sıcaklığını yüzünde hissetmek.",
      without: "Sıcaklık ölçülemez.", detail: "Metal kılıfın içinde termopil dedektör vardır. Kablo: VIN 3V3, GND, SDA D21, SCL D22. Dar görüşlü sürüm (örnek: DCI, 5°) uzaktan daha doğru okur. Yayınım katsayısı (ε) deri için yaklaşık 0,98.",
      warn: "UYARI: Sensörü güneşe veya sıcak ocağa yöneltme. Ölçüm penceresine dokunma; yağ ve toz sonucu düşürür.",
      step: "Sensör kartını sağ duvarın iç yüzüne vidala. Metal gözü duvardaki delikten dışarı çıkar.",
      build: () => at(group(rz(board(1.7, 1.7, PCB_BLUE, []), -Math.PI / 2), rz(cyl(0.48, 0.9, CAN, 0.45, 0, 0), Math.PI / 2), rz(cyl(0.28, 0.06, mat(0x222222, 0.2), 0.93, 0, 0), Math.PI / 2)), 10.58, 1.9, 0) }],
  }) });

// MODÜL 2: nabız oksimetre (parmağa dokunur: sadece pil).
kit({ id: "m02", modul: 2, ad: "Nabız oksimetre modeli", oda: "poliklinik", durum: "hazir",
  ozet: "MAX30102 sensör, parmak klipsi, ESP32, OLED ve pil. Parmağa dokunduğu için sadece pille çalışır.",
  rehber: "m02-nabiz-oksimetre/02-yap-devre.html",
  parts: boxKit({ screen: [{ t: "NABIZ 72", size: 26, bold: true }, { t: "SpO2 98 (eğitim)", size: 16 }, WARN],
    wires: [[[[-1, 2.4, 1.0], [7, 4, 2], [13.5, 2.3, 0.2]], 0x2a9d8f]],
    extraParts: [
      { id: "max", name: "MAX30102 sensör", kod: "M02-P01", group: "Sensör", color: "#4895ef", mass: 0.002, explode: [7, 0, 0], stage: 1, order: 8,
        plain: "Kırmızı ve kızılötesi ışık yakar. Parmaktan dönen ışığı ölçer.", like: "Fenerle eli arkadan aydınlatıp damarları görmek.",
        without: "Nabız dalgası (PPG: fotopletismografi) okunmaz.", detail: "Kalp her attığında parmaktaki kan hacmi artar ve daha çok ışık emer. İki rengin oranı (R oranı) SpO2 tahminine girer. Kablo: VIN 3V3, GND, SDA D21, SCL D22.",
        warn: "UYARI: Sensör parmaktayken USB kablosu bilgisayara takılı olmaz (B1 kural 2).",
        step: "Sensör kartını parmak klipsinin alt çenesine yapıştır. Pencere yukarı baksın. Kartı klipsin açık ucundan sok.",
        build: () => at(group(board(1.4, 1.4, PCB_PURPLE, []), box(0.55, 0.14, 0.35, mat(0x111111, 0.15), 0, 0.19, 0, 0.02)), 14.3, 0.8, 0) },
      { id: "clip", name: "Parmak klipsi", kod: "M02-P02", group: "Gövde", color: "#6c757d", mass: 0.02, explode: [6, 0, 7], stage: 2, order: 9,
        plain: "Parmağı sensörün üstünde sabit tutar ve dış ışığı keser.", like: "Mandal.",
        without: "Parmak oynar; dış ışık ölçümü bozar.", detail: "Hareket artefaktı oksimetrenin en büyük hata kaynağıdır. Klipsin içini siyah bantla kapla (M02-P03). Tahta mandal da olur.",
        warn: "UYARI: Klips parmağı sıkmaz. Parmak ucu morarırsa veya uyuşursa klipsi hemen çıkar.",
        step: "Klipsin üst çenesini menteşeye tak. Yayı yerleştir. İç yüzü siyah bantla kapla.",
        build: () => at(group(box(4.0, 0.8, 2.4, PRINT, 0, 0, 0, 0.35), box(4.0, 0.8, 2.4, PRINT, 0, 1.9, 0, 0.35), box(0.6, 2.6, 2.0, PRINT, -1.9, 0.95, 0, 0.2)), 14, 0.4, 0) },
    ] }) });

// MODÜL 3: EKG (elektrot vücuda: sadece pil, USB yok).
kit({ id: "m03", modul: 3, ad: "EKG modeli", oda: "acil", durum: "hazir",
  ozet: "AD8232 EKG kartı, 3 elektrot, ESP32, OLED ekran ve pil. Elektrotlar vücuda değdiği için sadece pil kullanılır.",
  rehber: "m03-ekg/02-yap-devre.html",
  parts: boxKit({ screen: [{ t: "KALP HIZI 72", size: 24, bold: true }, { t: "_/\\_/\\_/\\_", size: 26, color: "#5fe08a" }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [5, 3.5, 4], [6.5, 1.0, 5.2]], 0x2a9d8f]],
    extraParts: [
      { id: "ad8232", name: "AD8232 EKG kartı", kod: "M03-P01", group: "Sensör", color: "#4895ef", mass: 0.005, explode: [0, 16, 0], stage: 2, order: 8,
        plain: "Kalbin cilde ulaşan çok küçük voltajını (milivolt) yükseltir ve süzer.", like: "Fısıltıyı duyulur yapan mikrofon yükselteci.",
        without: "Kalp sinyali gürültünün içinde kaybolur.", detail: "İçinde enstrümantasyon yükselteci vardır: iki elektrot arasındaki farkı yükseltir, ikisinde ortak olan gürültüyü bastırır. Kablo: 3.3V 3V3, GND, OUTPUT D34, LO+ D32, LO- D33.",
        step: "EKG kartını breadboard'un sağ ucuna bas. Elektrot soketi sağa baksın.",
        build: () => at(group(board(3.5, 2.8, PCB_RED, [[0, 0, 0.5, 0.5]]), rz(cyl(0.35, 0.9, BLACK, 1.9, 0.35, 0), Math.PI / 2)), 6.5, 1.15, 5.0) },
      { id: "leads", name: "Elektrot kablosu ve 3 elektrot", kod: "M03-P02", group: "Sensör", color: "#90e0ef", mass: 0.02, explode: [10, 3, 6], stage: 1, order: 9,
        plain: "Cildin üstündeki voltajı karta taşır.", like: "Kulaklık kablosu.",
        without: "Kalp sinyali karta ulaşmaz.", detail: "Elektrot jeli cilt ile metal arasındaki direnci düşürür. Renkler derivasyonu (elektrot dizilimini) gösterir.",
        warn: "UYARI: Elektrotlar vücuttayken USB kablosu bilgisayara takılı olmaz. Sadece pil kullanılır (B1 kural 1 ve 2).",
        step: "Kablonun fişini EKG kartının soketine tak. Elektrotları en son, model açılmadan önce yapıştır.",
        build: () => group(wire([[8.6, 1.5, 5.0], [11, 1.0, 6], [13, 0.4, 4]], 0x333333, 0.15), wire([[13, 0.4, 4], [15, 0.3, 2]], 0xd62828, 0.1), wire([[13, 0.4, 4], [16, 0.3, 5]], 0xf4d35e, 0.1), wire([[13, 0.4, 4], [15, 0.3, 7.5]], 0x2a9d8f, 0.1),
          cyl(1.8, 0.2, WHITE, 15.6, 0.1, 1.5), cyl(1.8, 0.2, WHITE, 16.8, 0.1, 5.2), cyl(1.8, 0.2, WHITE, 15.4, 0.1, 8.2)) },
    ] }) });

// MODÜL 4: elektronik steteskop.
kit({ id: "m04", modul: 4, ad: "Elektronik steteskop modeli", oda: "poliklinik", durum: "hazir",
  ozet: "Steteskop başlığı, INMP441 MEMS mikrofon, ESP32, OLED ve pil. Kalp seslerini sayıya çevirir. Başlık göğse değdiği için sadece pil kullanılır.",
  rehber: "m04-steteskop/02-yap-devre.html",
  parts: boxKit({ screen: [{ t: "S1  S2", size: 28, bold: true }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [8, 4, 1], [13, 1.4, 0]], 0x2a9d8f]],
    extraParts: [
      { id: "mic", name: "INMP441 MEMS mikrofon", kod: "M04-P01", group: "Sensör", color: "#4895ef", mass: 0.002, explode: [8, 5, 0], stage: 2, order: 8,
        plain: "Sesi sayısal veriye çevirir ve doğrudan ESP32'ye gönderir.", like: "Telefonun mikrofonu.",
        without: "Ses kaydedilmez.", detail: "I2S hattıyla bağlanır: sayısal ses için üç sinyal kablosu. Kablo: VDD 3V3, GND, SCK D26, WS D25, SD D32, L/R GND.",
        step: "Mikrofon kartını steteskop başlığının arkasındaki yuvaya yapıştır. Delik başlığa baksın.",
        build: () => at(rz(group(cyl(0.7, 0.12, PCB_BLUE, 0, 0, 0), box(0.4, 0.12, 0.4, CHIP, 0, 0.1, 0, 0.02)), Math.PI / 2), 13.79, 2.3, 0) },
      { id: "head", name: "Steteskop başlığı", kod: "M04-P02", group: "Sensör", color: "#90e0ef", mass: 0.08, explode: [12, 3, 0], stage: 1, order: 9,
        plain: "Diyafram göğüs titreşimini toplar. Kapalı hava odası sesi mikrofona iletir.", like: "Kulağa tutulan bardak.",
        without: "Mikrofon ortam gürültüsünü de duyar; kalp sesi kaybolur.", detail: "Akustik tasarım ses kalitesini belirler. Gerçek cihazda ortam gürültüsü bastırma da vardır.",
        warn: "UYARI: Başlık göğüsteyken USB kablosu bilgisayara takılı olmaz (B1 kural 2).",
        step: "Başlığı mikrofon yuvasına vidala. Arada hava kaçağı kalmasın.",
        build: () => at(rz(group(cyl(2.3, 0.9, STEEL, 0, 0, 0, 40), cyl(2.1, 0.08, mat(0xeeeeee, 0.4), 0, -0.48, 0, 40)), Math.PI / 2), 14.3, 2.3, 0) },
    ] }) });

// MODÜL 5: otomatik tansiyon aleti (önce şişe üstünde test).
kit({ id: "m05", modul: 5, ad: "Otomatik tansiyon aleti modeli", oda: "poliklinik", durum: "hazir",
  ozet: "Manşon, mini pompa, solenoid valf, basınç sensörü ve mekanik emniyet valfi. İlk testler manşon bir şişeye sarılıyken yapılır.",
  rehber: "m05-tansiyon/02-yap-devre.html",
  parts: boxKit({ W: 24, D: 16, screen: [{ t: "120/80 (eğitim)", size: 22, bold: true }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [3, 4, -2], [4.5, 1.2, -3.2]], 0x2a9d8f]],
    extraParts: [
      { id: "pump", name: "Mini hava pompası", kod: "M05-P01", group: "Pnömatik", color: "#2a9d8f", mass: 0.05, explode: [0, 10, 0], stage: 2, order: 10,
        plain: "Manşonu havayla şişirir.", like: "Bisiklet pompası.",
        without: "Manşon şişmez; ölçüm başlamaz.", warn: "UYARI: Yazılım basıncı 200 mmHg'de keser (B1 kural 6).",
        step: "Pompayı kutunun sağ arkasına kelepçeyle bağla.",
        build: () => at(rz(group(cyl(1.35, 4.5, mat(0x3a3d42, 0.4, 0.5), 0, 0, 0), cyl(0.25, 0.8, WHITE, 0, 2.6, 0))), 8.5, 1.7, -3.2) },
      { id: "valve", name: "Solenoid boşaltma valfi", kod: "M05-P02", group: "Pnömatik", color: "#52b788", mass: 0.02, explode: [0, 8, 0], stage: 2, order: 11,
        plain: "Ölçüm sırasında havayı yavaşça, ölçüm sonunda hızla boşaltır.", like: "Balonun ağzını yavaşça açmak.",
        without: "Basınç düşmez; manşon kolda sıkılı kalır.", detail: "Osilometrik yöntem, basınç yavaş düşerken damar titreşimlerini dinler.",
        step: "Valfi pompanın yanına koy. Hava hortumunu T parçasına bağla.",
        build: () => at(group(box(1.8, 2.0, 1.6, mat(0x2b2d31, 0.5), 0, 1.0, 0, 0.12), cyl(0.2, 0.8, WHITE, 0, 2.3, 0)), 3.0, 0.3, -3.6) },
      { id: "psensor", name: "Basınç sensörü kartı", kod: "M05-P03", group: "Sensör", color: "#4895ef", mass: 0.003, explode: [0, 16, 0], stage: 2, order: 8,
        plain: "Hortumdaki hava basıncını ölçer.", like: "Lastik basınç göstergesi.",
        without: "Basınç bilinmez; emniyet sınırı uygulanamaz.", detail: "MPS20N0040D zarı ve HX710B çevirici 0–40 kPa (yaklaşık 0–300 mmHg) aralığını ölçer. ESP32 kartı D19 (OUT) ve D18 (SCK) ile okur.",
        step: "Sensör kartını breadboard'un sağ ucuna bas. İnce hortumu sensör ağzına tak.",
        build: () => at(group(board(2.0, 1.5, PCB_BLUE, [[0.3, 0, 0.5, 0.5]]), cyl(0.15, 0.6, WHITE, -0.5, 0.4, 0)), 6.6, 1.15, 2.6) },
      { id: "relief", name: "Mekanik emniyet valfi", kod: "M05-P04", group: "Pnömatik", color: "#40916c", mass: 0.01, explode: [0, 8, 0], stage: 2, order: 12,
        plain: "Basınç 250 mmHg'yi geçerse yazılımdan bağımsız olarak havayı kendisi boşaltır.", like: "Düdüklü tencerenin emniyet supabı.",
        without: "Yazılım hata yaparsa basınç tehlikeli düzeye çıkabilir.", warn: "UYARI: Bu valf olmadan manşonu hiçbir kola takma (B1 kural 6).",
        detail: "Mekanik emniyet, yazılım arızasına karşı ikinci bağımsız korumadır. Valf seçimi modülde doğrulanır (DOĞRULANMADI).",
        step: "Emniyet valfini T parçasının üçüncü ağzına tak.",
        build: () => at(group(cyl(0.6, 1.4, GOLD, 0, 0.7, 0), cyl(0.3, 0.5, GOLD, 0, 1.6, 0)), 10.6, 0.3, -0.5) },
      { id: "drv", name: "MOSFET sürücü kartı", kod: "M05-P06", group: "Güç", color: "#d00000", mass: 0.008, explode: [0, 14, 0], stage: 2, order: 9,
        plain: "ESP32'nin küçük sinyaliyle pompa ve valf akımını açıp kapatır.", like: "Işık anahtarı.",
        without: "ESP32 pinleri pompa akımını taşıyamaz; kart zarar görür.", detail: "D25 pompayı, D26 valfi sürer. Flyback diyot, bobin kapanınca oluşan ters gerilimi söndürür.",
        warn: "UYARI: Kartı bağlarken pil anahtarı kapalı olsun.",
        step: "Sürücü kartını breadboard'un sol ucuna bas. Giriş pinlerini D25 ve D26'ya bağla.",
        build: () => at(group(board(2.5, 1.8, PCB_BLUE, [[0, 0, 0.8, 0.6]]), box(1.0, 1.2, 0.3, BLACK, -0.6, 0.7, 0.6, 0.05)), -8.0, 1.15, 2.6) },
      { id: "cuff", name: "Manşon ve hortum (şişe üstünde)", kod: "M05-P05", group: "Pnömatik", color: "#74c69d", mass: 0.15, explode: [9, 3, 6], stage: 1, order: 13,
        plain: "Şişince atardamarı sıkar; boşalırken damar titreşimini hortuma iletir.", like: "Kan basıncını dinleyen kulak.",
        without: "Ölçülecek titreşim oluşmaz.", warn: "UYARI: İlk testleri manşon bir plastik şişeye sarılıyken yap. Ölçüm 60 saniyeyi geçmez.",
        step: "Manşonu bir plastik şişeye sar. Hortumunu kutunun sağ duvarındaki rakora tak.",
        build: () => group(cyl(2.4, 9, mat(0xbfe3f5, 0.15, 0, { transparent: true, opacity: 0.5 }), 16.5, 4.5, 4), cyl(2.8, 5, mat(0x1d3557, 0.85), 16.5, 4.5, 4), wire([[12, 1.2, -0.5], [14.5, 2.0, 2.5], [16.0, 4.5, 4]], 0x2b2d31, 0.25)) },
    ] }) });

// MODÜL 6: hasta başı monitörü (MODÜL 1–3 sensörleri tek kutuda; vücuda dokunur: sadece pil).
kit({ id: "m06", modul: 6, ad: "Hasta başı monitörü modeli", oda: "yogun", durum: "hazir",
  ozet: "MODÜL 1–3 sensörleri (ateş, nabız oksimetre, EKG) tek kutuda. Buzzer, RGB LED ve onay düğmesi alarmı üç öncelikte verir. Vücuda dokunduğu için sadece pil kullanılır.",
  rehber: "m06-hasta-basi-monitoru/02-yap-devre.html",
  parts: boxKit({ screen: [{ t: "NB 72  SpO2 98", size: 22, bold: true }, { t: "36.6 °C  ALARM YOK", size: 16 }, WARN, WARN2],
    lidStep: "Kapakta onay düğmesinin üstüne 6 mm delik aç (ÖNERİ). Kapağı kapat ve dört vidayı tak. Anahtarı aç; ekranda uyarı yazısını gör.",
    wires: [[[[-1, 2.4, 1.0], [5, 3.5, 4], [6.5, 1.3, 5.0]], 0x2a9d8f], [[[-1, 2.4, 1.0], [-6, 3.8, 0], [-11.6, 1.2, 0]], 0x8e7dbe], [[[-1, 2.4, 1.0], [6, 4, -2], [10.3, 2.0, -3]], 0xe76f51]],
    extraParts: [
      { id: "ad8232", name: "AD8232 EKG kartı", kod: "M03-P01", makeKey: "m03.ad8232", group: "Sensör", color: "#4895ef", mass: 0.005, explode: [0, 16, 0], stage: 2, order: 8,
        plain: "Kalbin cilde ulaşan çok küçük voltajını yükseltir ve süzer.", like: "Fısıltıyı duyulur yapan mikrofon yükselteci.",
        without: "EKG eğrisi ve kalp hızı alarmı çalışmaz.", detail: "Kablo: OUTPUT D34, LO+ D32, LO- D33. Elektrot çıkarsa model düşük öncelikli teknik alarm verir.",
        step: "EKG kartını breadboard'un sağ ucuna bas. Elektrot soketi sağa baksın.",
        build: () => at(group(board(3.5, 2.8, PCB_RED, [[0, 0, 0.5, 0.5]]), rz(cyl(0.35, 0.9, BLACK, 1.9, 0.35, 0), Math.PI / 2)), 6.5, 1.15, 5.0) },
      { id: "rgb", name: "RGB alarm LED'i", kod: "M06-P02", group: "Alarm", color: "#c77dff", mass: 0.001, explode: [0, 15, 0], stage: 2, order: 9,
        plain: "Alarmın önceliğini renk ve yanıp sönme hızıyla gösterir.", like: "Trafik ışığı.",
        without: "Alarm sadece sesle duyulur; gürültülü odada kaçar.", detail: "Kırmızı hızlı yanıp sönme yüksek, sarı yavaş yanıp sönme orta, camgöbeği sabit ışık düşük önceliktir. Değerler DOĞRULANMADI (IEC 60601-1-8 metni okunmadı). Kablo: R D26, G D27, B D14, ortak bacak GND.",
        step: "RGB LED'i ve üç direncini breadboard'un sağ yarısına bas. En uzun bacak GND hattına gitsin.",
        build: () => group(cyl(0.25, 0.6, mat(0xffffff, 0.3, 0, { emissive: 0xff3040, emissiveIntensity: 0.7 }), 2.2, 1.45, 4.3), cyl(0.25, 0.25, mat(0xffffff, 0.3), 2.2, 1.85, 4.3)) },
      { id: "ack", name: "Alarm onay düğmesi", kod: "M06-P03", group: "Alarm", color: "#e0aaff", mass: 0.002, explode: [0, 14, 0], stage: 2, order: 10,
        plain: "Alarm sesini 120 saniye susturur. Işık yanmaya devam eder.", like: "Çalar saatin erteleme düğmesi.",
        without: "Ses ancak alarm koşulu bitince durur; çalışan kişi yorulur.", detail: "Onay sorunu çözmez, sadece sesi kısa süre durdurur. Orta öncelikli alarm 180 saniye onaylanmazsa yüksek önceliğe çıkar (ÖNERİ). Kapak kapalıyken düğmeye kapaktaki 6 mm delikten kalemle basılır. Kablo: D13 ve çapraz bacaktan GND.",
        step: "Düğmeyi breadboard'un oluğunun üstüne, LED'in yanına bas. Bir bacağı D13'e, çapraz bacağı GND'ye bağla.",
        build: () => group(box(0.7, 0.35, 0.7, BLACK, 3.4, 1.325, 4.3, 0.04), cyl(0.18, 0.2, mat(0x888888, 0.4), 3.4, 1.6, 4.3)) },
      { id: "buzzer", name: "Piezo buzzer", kod: "M06-P01", group: "Alarm", color: "#9d4edd", mass: 0.003, explode: [0, 15, 0], stage: 2, order: 11,
        plain: "Alarm önceliğine göre farklı sayıda bip verir.", like: "Kapı zili.",
        without: "Personel ekrana bakmıyorsa alarmı fark etmez.", detail: "Yüksek öncelik 10 bip, orta 3 bip, düşük 1 bip. Sayılar DOĞRULANMADI (IEC 60601-1-8 metni okunmadı). Kablo: (+) 100 Ω üstünden D25, (-) GND.",
        step: "Buzzer'ı breadboard'un sol ucuna bas. Artı bacağı dirençle D25'e bağla.",
        build: () => group(cyl(0.6, 0.45, mat(0x1b1b1b, 0.5), -8, 1.375, 2.6), cyl(0.12, 0.04, mat(0x666666, 0.4), -8, 1.62, 2.6)) },
      { id: "mlx", name: "MLX90614 kızılötesi sensör", kod: "M01-P01", makeKey: "m01.mlx", group: "Sensör", color: "#3a86ff", mass: 0.003, allowOverlap: { tray: "sensörün metal gözü duvardaki delikten dışarı çıkar" }, explode: [9, 2, 0], stage: 2, order: 12,
        plain: "Cildin yaydığı kızılötesi ışınımdan sıcaklığı okur.", like: "Güneşi görmeden sıcaklığını yüzünde hissetmek.",
        without: "Ateş alarmı çalışmaz.", detail: "Monitörde ikinci I2C hattındadır: SDA D16, SCL D17. Okuma 30 °C altındaysa sensör cilde bakmıyor sayılır ve düşük öncelikli teknik alarm çıkar.",
        step: "Sensör kartını sağ duvarın iç yüzüne vidala. Metal gözü duvardaki delikten dışarı çıkar.",
        build: () => at(group(rz(board(1.7, 1.7, PCB_BLUE, []), -Math.PI / 2), rz(cyl(0.48, 0.9, CAN, 0.45, 0, 0), Math.PI / 2), rz(cyl(0.28, 0.06, mat(0x222222, 0.2), 0.93, 0, 0), Math.PI / 2)), 10.58, 1.9, -3) },
      { id: "max", name: "MAX30102 sensör", kod: "M02-P01", makeKey: "m02.max", group: "Sensör", color: "#48bfe3", mass: 0.002, explode: [-7, 0, 0], stage: 1, order: 13,
        plain: "Parmaktan dönen kırmızı ve kızılötesi ışığı ölçer.", like: "Fenerle eli arkadan aydınlatıp damarları görmek.",
        without: "Nabız dalgası ve SpO2 alarmı çalışmaz.", detail: "Kablo: SDA D21, SCL D22 (OLED ile aynı hat). Parmak çekilirse düşük öncelikli teknik alarm çıkar.",
        warn: "UYARI: Sensör parmaktayken USB kablosu bilgisayara takılı olmaz (B1 kural 2).",
        step: "Sensör kartını parmak klipsinin alt çenesine yapıştır. Pencere yukarı baksın.",
        build: () => at(group(board(1.4, 1.4, PCB_PURPLE, []), box(0.55, 0.14, 0.35, mat(0x111111, 0.15), 0, 0.19, 0, 0.02)), -13.7, 0.8, 0) },
      { id: "clip", name: "Parmak klipsi", kod: "M02-P02", makeKey: "m02.clip", group: "Gövde", color: "#6c757d", mass: 0.02, explode: [-6, 0, 7], stage: 2, order: 14,
        plain: "Parmağı sensörün üstünde sabit tutar ve dış ışığı keser.", like: "Mandal.",
        without: "Parmak oynar; yanlış alarm sayısı artar.", detail: "Hareket, yanlış SpO2 alarmının en sık nedenidir. Alarm gecikmesi kısa hareketleri süzer.",
        warn: "UYARI: Klips parmağı sıkmaz. Parmak ucu morarırsa veya uyuşursa klipsi hemen çıkar.",
        step: "Klipsi kutunun soluna koy. Sensör kablosunu sol duvardaki delikten geçir.",
        build: () => at(group(box(4.0, 0.8, 2.4, PRINT, 0, 0, 0, 0.35), box(4.0, 0.8, 2.4, PRINT, 0, 1.9, 0, 0.35), box(0.6, 2.6, 2.0, PRINT, 1.9, 0.95, 0, 0.2)), -14, 0.4, 0) },
      { id: "leads", name: "Elektrot kablosu ve 3 elektrot", kod: "M03-P02", makeKey: "m03.leads", group: "Sensör", color: "#90e0ef", mass: 0.02, explode: [10, 3, 6], stage: 1, order: 15,
        plain: "Cildin üstündeki voltajı EKG kartına taşır.", like: "Kulaklık kablosu.",
        without: "EKG sinyali karta ulaşmaz.", detail: "Elektrot jeli cilt ile metal arasındaki direnci düşürür.",
        warn: "UYARI: Elektrotlar vücuttayken USB kablosu bilgisayara takılı olmaz. Sadece pil kullanılır (B1 kural 1 ve 2).",
        step: "Kablonun fişini EKG kartının soketine tak. Elektrotları en son, model açılmadan önce yapıştır.",
        build: () => group(wire([[8.6, 1.5, 5.0], [11, 1.0, 6], [13, 0.4, 4]], 0x333333, 0.15), wire([[13, 0.4, 4], [15, 0.3, 2]], 0xd62828, 0.1), wire([[13, 0.4, 4], [16, 0.3, 5]], 0xf4d35e, 0.1), wire([[13, 0.4, 4], [15, 0.3, 7.5]], 0x2a9d8f, 0.1),
          cyl(1.8, 0.2, WHITE, 15.6, 0.1, 1.5), cyl(1.8, 0.2, WHITE, 16.8, 0.1, 5.2), cyl(1.8, 0.2, WHITE, 15.4, 0.1, 8.2)) },
    ] }) });

// MODÜL 7: spirometre.
kit({ id: "m07", modul: 7, ad: "Spirometre modeli", oda: "solunum", durum: "hazir",
  ozet: "3B baskı elekli akış borusu, SDP810 diferansiyel basınç sensörü, tek kullanımlık ağızlık filtresi, TEST ve KALİBRASYON düğmeleri, ESP32 ve pil.",
  rehber: "m07-spirometre/02-yap-devre.html",
  parts: boxKit({ shift: 2, screen: [{ t: "FEV1 3.1 L", size: 24, bold: true }, { t: "FVC 3.9 L", size: 20 }, WARN],
    lidStep: "Kapakta iki düğmenin üstüne birer 6 mm, iki hortum için birer 5 mm delik aç (ÖNERİ). Hortumları deliklerden yukarı geçir. Kapağı kapat ve dört vidayı tak. Anahtarı aç; ESP32'nin güç ışığını gör.",
    wires: [[[[-1, 2.4, 1.0], [5, 3.5, 3], [6.5, 1.3, 2.6]], 0x2a9d8f], [[[-1, 2.4, 1.0], [1, 3.2, 3.5], [2.2, 1.5, 4.3]], 0xf1f1f1], [[[-1, 2.4, 1.0], [2, 3.4, 3.8], [3.6, 1.5, 4.3]], 0xf4a261]],
    extraParts: [
      { id: "dp", name: "SDP810 diferansiyel basınç sensörü", kod: "M07-P02", group: "Sensör", color: "#4895ef", mass: 0.003, explode: [0, 8, 0], stage: 4, order: 8,
        plain: "Eleğin iki yanındaki basınç farkını ölçer.", like: "İki kefeli terazi.",
        without: "Akış ve hacim hesaplanamaz.", detail: "Sensirion SDP810-500Pa: I2C adresi 0x25, ±500 Pa aralık, 60 sayı/Pa ölçek (veri sayfası değerleri, DOĞRULANMADI). 12 L/s akışta elek yaklaşık 372 Pa fark verir; bu aralığın içindedir. Kablo: SDA D21, SCL D22 (OLED ile aynı hat).",
        step: "Sensör kartını breadboard'un sağına bas. İki ince hortumu sensörün iki ağzına tak.",
        build: () => group(at(group(board(2.0, 1.6, PCB_BLUE, [[0, 0, 0.8, 0.8]]), cyl(0.15, 0.5, WHITE, -0.4, 0.4, 0), cyl(0.15, 0.5, WHITE, 0.4, 0.4, 0)), 6.5, 1.15, 2.6),
          wire([[6.1, 1.8, 2.6], [-1.2, 3.6, 1.5], [-1.2, 3.9, 0]], 0xdddddd, 0.12), wire([[6.9, 1.8, 2.6], [1.2, 3.6, 1.5], [1.2, 3.9, 0]], 0xdddddd, 0.12)) },
      { id: "btest", name: "TEST düğmesi", kod: "M07-P04", group: "Kontrol", color: "#e0aaff", mass: 0.002, explode: [0, 14, 0], stage: 4, order: 9,
        plain: "Üfleme testini başlatır. Test sürerken basılırsa testi iptal eder.", like: "Kronometrenin başlat düğmesi.",
        without: "Model teste başlamaz; sıfır basınç alınmaz.", detail: "Düğmeye basınca model 0,5 saniye boyunca sıfır basıncı ölçer. Bu sürede boruya üfleme. Kablo: D27 ve çapraz bacaktan GND; iç çekme direnci kullanılır.",
        step: "TEST düğmesini breadboard'un oluğunun üstüne bas. Bir bacağı D27'ye, çapraz bacağı GND'ye bağla.",
        build: () => group(box(0.7, 0.35, 0.7, BLACK, 2.2, 1.325, 4.3, 0.04), cyl(0.18, 0.2, mat(0xf1f1f1, 0.4), 2.2, 1.6, 4.3)) },
      { id: "bcal", name: "KALİBRASYON düğmesi", kod: "M07-P05", group: "Kontrol", color: "#c77dff", mass: 0.002, explode: [0, 13, 0], stage: 4, order: 10,
        plain: "3 litrelik şırınga ile kalibrasyon vuruşunu başlatır.", like: "Mutfak terazisinin dara düğmesi.",
        without: "Elek tasarımdan farklıysa hacim hatası düzelmez.", detail: "Şırınga itişinden sonra model hatayı ve ±%5 kabulünü yazar. Düğmeye bir daha basarsan yeni kazancı hesaplar ve kalıcı belleğe yazar. Kablo: D14 ve çapraz bacaktan GND.",
        step: "KALİBRASYON düğmesini TEST düğmesinin sağına bas. Bir bacağı D14'e, çapraz bacağı GND'ye bağla.",
        build: () => group(box(0.7, 0.35, 0.7, BLACK, 3.6, 1.325, 4.3, 0.04), cyl(0.18, 0.2, mat(0xf4a261, 0.4), 3.6, 1.6, 4.3)) },
      { id: "tube", name: "Akış borusu (3B baskı)", kod: "M07-P01", group: "Hava yolu", color: "#2a9d8f", mass: 0.04, allowOverlap: { lid: "kelepçe ayakları kapaktaki vida deliklerine girer" }, explode: [0, 4, 14], stage: 0, order: 23,
        plain: "Ortasındaki ince elek havaya küçük bir direnç verir. Direnç iki yanda basınç farkı oluşturur.", like: "Musluktaki süzgeç.",
        without: "Basınç farkı oluşmaz; akış ölçülemez.", detail: "Basınç farkı akışla artar (pnömotakograf ilkesi): dp = R1·Q + R2·Q·|Q|. Tasarım değerleri R1 = 25 Pa·s/L, R2 = 0,5 Pa·s²/L² (ÖNERİ). Akışın zamanla toplamı hacmi verir.",
        step: "Akış borusunu kapağın üstündeki iki kelepçeye oturt. İki ince hortumu borunun ölçüm ağızlarına geçir.",
        build: () => group(box(1.2, 1.1, 2.4, PRINT2, -5, 4.05, 0, 0.1), box(1.2, 1.1, 2.4, PRINT2, 5, 4.05, 0, 0.1), rz(cyl(1.6, 16, PRINT2, 0, 6.2, 0, 36)), rz(cyl(1.62, 0.15, mat(0x888888, 0.5, 0.6), 0, 6.2, 0, 36)), cyl(0.2, 0.8, PRINT2, -1.2, 4.4, 0), cyl(0.2, 0.8, PRINT2, 1.2, 4.4, 0)) },
      { id: "filter", name: "Ağızlık filtresi (tek kullanımlık)", kod: "M07-P03", group: "Hava yolu", color: "#90e0ef", mass: 0.01, allowOverlap: { tube: "filtre borunun ucuna geçirilir (sıkı geçme)" }, explode: [-6, 0, 0], stage: 0, order: 24,
        plain: "Borunun ağza değen ucudur. Her kişi için yenisi takılır.", like: "Pipetin kâğıt kılıfı.",
        without: "Mikrop bir kişiden diğerine geçebilir.", warn: "UYARI: Filtreyi başka biriyle paylaşma. Her kişi yeni filtre kullanır. Ağızlık ağızdayken USB kablosu takılı olmaz (B1 kural 2).",
        step: "Filtreyi borunun sol ucuna tak. Kullanımdan sonra at.",
        build: () => group(rz(cyl(1.9, 3.0, mat(0xe0f2f7, 0.3), -9.4, 6.2, 0)), rz(cyl(1.2, 2.0, mat(0xf4f4f4, 0.5), -11.6, 6.2, 0))) },
    ] }) });

// MODÜL 8: şırınga pompası (sadece su).
kit({ id: "m08", modul: 8, ad: "Şırınga pompası modeli", oda: "yogun-bakim", durum: "hazir",
  ozet: "NEMA 17 step motor, M6 vidalı mil, itici blok, yük hücresi ile tıkanma algılama, 20 mL şırınga ve 3B baskı gövde. Sadece su ile çalışır; insana bağlanmaz.",
  rehber: "m08-siringa-pompasi/02-yap-devre.html",
  parts: (() => {
    const base = boxKit({ W: 20, D: 14, screen: [{ t: "10.0 mL/sa", size: 24, bold: true }, WARN, WARN2],
      lidStep: "Kapakta üç düğmenin üstüne birer 6 mm delik aç (ÖNERİ). On bir uzatma kablosunu kutunun arka duvarındaki 8 mm delikten dışarı geçir (ÖNERİ). Kapağı kapat ve dört vidayı tak. Anahtarı aç; ESP32'nin güç ışığını gör. Uyarı yazısı program yüklenince görünür.",
      wires: [[[[-1, 2.4, 1.0], [2, 4, -8], [0, 2, -10]], 0x2a9d8f], [[[-1, 2.4, 1.0], [4, 3.4, 3.5], [7.2, 1.6, 2.6]], 0xe76f51], [[[-1, 2.4, 1.0], [1, 3.0, 3.6], [2.2, 1.5, 4.3]], 0xf1f1f1]] });
    return base.concat([
      { id: "frame", name: "Pompa gövdesi (3B baskı)", kod: "M08-P01", group: "Mekanik", color: "#6c757d", mass: 0.12, explode: [0, 0, -12], stage: 4, order: 23,
        plain: "Motoru, mili ve şırıngayı aynı eksende tutar.", like: "Mengene gövdesi.",
        without: "Mil eğilir; itme düzensiz olur.", step: "Gövdeyi kutunun arkasına iki vidayla bağla.",
        build: () => group(box(26, 0.6, 5, PRINT2, 0, 0.3, -11, 0.15), box(0.8, 5, 5, PRINT2, -12.6, 2.8, -11, 0.15), box(0.8, 5, 5, PRINT2, 9.6, 2.8, -11, 0.15), box(1.2, 3.0, 2.0, PRINT2, 5, 2.1, -11, 0.1), box(1.2, 3.0, 2.0, PRINT2, 8.2, 2.1, -11, 0.1)) },
      { id: "limits", name: "Sınır anahtarları (2 adet)", kod: "M08-P09", group: "Mekanik", color: "#adb5bd", mass: 0.004, explode: [0, 6, 0], stage: 3, order: 24,
        plain: "Arka anahtar itici bloğun başlangıç yerini, ön anahtar şırınganın boşaldığını bildirir.", like: "Asansörün kat sınır anahtarı.",
        without: "Motor bloğu gövdeye dayar; mil veya şırınga zorlanır.", detail: "Anahtarlar kesmenin (interrupt) içinde okunur; motor aynı adımda durur. Kablo: arka D18, ön D19, öbür uçlar GND.",
        step: "Arka anahtarı motor yatağının önüne, ön anahtarı şırınga yatağının arkasına vidala.",
        build: () => group(box(1.2, 0.6, 1.0, mat(0x222222, 0.5), -11.4, 0.9, -11, 0.05), box(0.15, 0.5, 0.8, STEEL, -10.75, 1.25, -11, 0.02), box(1.2, 0.6, 1.0, mat(0x222222, 0.5), 2.4, 0.9, -11, 0.05), box(0.15, 0.5, 0.8, STEEL, 1.75, 1.25, -11, 0.02)) },
      { id: "motor", name: "NEMA 17 step motor", kod: "M08-P02", group: "Mekanik", color: "#457b9d", mass: 0.28, allowOverlap: { frame: "motor mili gövde duvarındaki delikten geçer" }, explode: [-8, 0, 0], stage: 2, order: 25,
        plain: "Her elektrik darbesinde küçük ve eşit bir adım döner.", like: "Saatin saniye ibresi.",
        without: "Mil dönmez; şırınga itilmez.", detail: "Turda 200 tam adım, sürücüde 1/16 mikro adım: turda 3200 adım. 1 mm adımlı milde bir mikro adım 0,31 µm ilerler. 20 mL şırıngada bu 89,5 nL'dir; 10 mL/saat için saniyede 31 adım gerekir.",
        step: "Step motoru gövdenin sol duvarına dört vidayla bağla. Pil anahtarı kapalıyken dört kablosunu sürücünün uzatma kablolarına bağla.",
        build: () => group(box(4.2, 4.2, 4.2, mat(0x2b2d31, 0.4, 0.5), -15.1, 3.0, -11, 0.2), rz(cyl(1.1, 0.4, STEEL, -12.9, 3.0, -11))) },
      { id: "screw", name: "M6 vidalı mil, kaplin ve kılavuz çubuklar", kod: "M08-P03", group: "Mekanik", color: "#a8dadc", mass: 0.08, allowOverlap: { frame: "mil ve kılavuz çubuklar gövde duvarındaki yataklardan geçer", pusher: "mil itici bloğun somunundan, çubuklar bloğun deliklerinden geçer", motor: "kaplin motor miline geçer" }, explode: [0, 7, 0], stage: 2, order: 26,
        plain: "Dönme hareketini düz itme hareketine çevirir.", like: "Mengene vidası.",
        without: "Motor döner ama şırınga ilerlemez.", detail: "M6 diş adımı 1,0 mm: bir tur 1 mm ilerleme. T8 trapez mil daha az boşluk verir (ÖNERİ); adımı config.h'ye yaz.",
        step: "Kaplini motor miline sık. Vidalı mili kaplinden geçirip sağ yatağa oturt.",
        build: () => group(rz(cyl(0.4, 22, STEEL, -1.5, 3.0, -11)), rz(cyl(0.7, 1.6, mat(0x9aa0a6, 0.3, 0.8), -11.8, 3.0, -11)), rz(cyl(0.3, 22, STEEL, -1.5, 1.4, -12.8)), rz(cyl(0.3, 22, STEEL, -1.5, 1.4, -9.2))) },
      { id: "pusher", name: "İtici blok", kod: "M08-P04", group: "Mekanik", color: "#e76f51", mass: 0.03, explode: [0, 7, -3], stage: 1, order: 27,
        plain: "Mil üstünde kayar ve yük hücresi üstünden şırınganın pistonunu iter.", like: "Mengenenin hareketli çenesi.",
        without: "Piston itilmez; akış olmaz.", detail: "Bloğun içinde M6 somun gömülüdür. Blok dönmez; iki kılavuz çubuk onu tutar.",
        step: "İtici bloğu mile ve iki kılavuz çubuğa geçir.",
        build: () => box(1.8, 4.6, 5, PRINT, -5.3, 2.9, -11, 0.2) },
      { id: "load", name: "Yük hücresi (5 kg, çubuk tipi)", kod: "M08-P07", group: "Tıkanma", color: "#f4a261", mass: 0.03, explode: [0, 10, 0], stage: 0, order: 28,
        plain: "Pistonun bloğa bastırdığı kuvveti ölçer. Hat tıkanınca kuvvet artar.", like: "Banyo tartısının içindeki yay.",
        without: "Tıkanma fark edilmez; basınç yükselmeye devam eder.", detail: "Motor vidayla yaklaşık 377 N itebilir (notebook örneği). 20 mL şırıngada bu, alarm kuvvetinin (11,5 N) yaklaşık 33 katıdır; 5–50 mL şırıngalarda 17–83 katıdır. Bu yüzden motor durması tıkanmayı geç fark eder; kuvvet sensörü seçildi. 10 mL/saatte alarm 3,1 dakikada, 1 mL/saatte 30 dakikada çalar (notebook).",
        step: "Yük hücresinin bir ucunu itici bloğun ön yüzüne iki vidayla bağla. Ok işareti pistona baksın. Dört kablosunu HX711'in uzatma kablolarına bağla.",
        build: () => group(box(1.27, 1.27, 8, mat(0xc0c4c8, 0.35, 0.8), -3.765, 4.55, -11, 0.05), cyl(0.12, 0.3, WHITE, -3.765, 5.3, -14.2), wire([[-3.765, 5.2, -14.6], [-2, 6, -10], [5, 3.5, -6.5]], 0xd62828, 0.08)) },
      { id: "syringe", name: "Şırınga (su dolu) ve hortum", kod: "M08-P05", group: "Sıvı yolu", color: "#48cae4", mass: 0.03, explode: [0, 9, 6], stage: 0, order: 29,
        plain: "İtilen piston suyu hortumdan çıkarır.", like: "Diş macunu tüpü.",
        without: "Pompalanacak sıvı olmaz.", warn: "UYARI: Şırıngada sadece su olur. Hortum insana bağlanmaz. Hortumun ucu terazideki bardağa gider (B1 kural 5).",
        detail: "Kabul ölçütü: 10 mL/saat ayarında 30 dakikada hacim hatası %5'ten az. Çıkan su terazide tartılır. İç çaptaki %1,5 hata hacimde %3 hata yapar; iç çapı kumpasla ölç.",
        step: "Şırıngayı suyla doldur. Gövdeyi sağ yatağa, pistonu yük hücresine oturt.",
        build: () => group(rz(cyl(0.95, 8, mat(0xe8f6fb, 0.1, 0, { transparent: true, opacity: 0.55 }), 4.8, 4.55, -11)), rz(cyl(0.88, 6, mat(0x9fd3ea, 0.1, 0, { transparent: true, opacity: 0.7 }), 5.5, 4.55, -11)), rz(cyl(0.3, 3.4, WHITE, -1.4, 4.55, -11)), rz(cyl(1.1, 0.25, WHITE, -3.0, 4.55, -11)), wire([[8.9, 4.55, -11], [12, 3.5, -10], [14, 0.5, -7]], 0xdddddd, 0.12)) },
      { id: "driver", name: "TMC2209 step motor sürücüsü", kod: "M08-P06", group: "Beyin", color: "#e9c46a", mass: 0.005, explode: [0, 16, 0], stage: 2, order: 8,
        plain: "ESP32'nin küçük adım sinyalini motoru döndürecek akıma çevirir.", like: "Arabadaki direksiyon güçlendiricisi.",
        without: "ESP32 motoru tek başına süremez; motor durur.", detail: "TMC2209 2×18650 pilin 6,0–8,4 V gerilimiyle çalışır; A4988 ve DRV8825 yaklaşık 8 V ister. MS1 ve MS2 3V3'e: 1/16 mikro adım (DOĞRULANMADI). VM girişine 100 µF kondansatör koy. Kablo: STEP D25, DIR D26, EN D33.",
        step: "Sürücüyü breadboard'un sağına bas. VM ile GND arasına 100 µF kondansatör tak. Motor kablosu sonra, pil anahtarı kapalıyken bağlanır.",
        build: () => at(group(board(2.0, 1.5, PCB_RED, [[0, 0, 0.6, 0.6]]), box(0.9, 0.6, 0.9, STEEL, 0, 0.5, 0, 0.05)), 5.0, 1.15, 2.6) },
      { id: "hx711", name: "HX711 yük hücresi yükselteci", kod: "M08-P08", group: "Tıkanma", color: "#f77f00", mass: 0.003, explode: [0, 15, 0], stage: 2, order: 9,
        plain: "Yük hücresinin çok küçük voltajını yükseltir ve sayıya çevirir.", like: "Fısıltıyı duyulur yapan mikrofon yükselteci.",
        without: "ESP32 yük hücresinin sinyalini okuyamaz.", detail: "24 bit analog-sayısal çevirici. Kablo: DT D32, SCK D4. Yük hücresinin dört rengi kartın E+, E-, A+, A- uçlarına gider (renkler karta göre değişir, DOĞRULANMADI).",
        step: "HX711 kartını sürücünün sağına bas. DT ucunu D32'ye, SCK ucunu D4'e bağla. Yük hücresi sonra bağlanır.",
        build: () => at(board(1.8, 1.5, PCB, [[0, 0, 0.5, 0.5]]), 7.2, 1.15, 2.6) },
      { id: "buttons", name: "Düğmeler: BAŞLAT/DUR, HIZ +, HIZ −", kod: "M08-P10", group: "Kontrol", color: "#e0aaff", mass: 0.006, explode: [0, 14, 0], stage: 2, order: 10,
        plain: "Pompayı başlatır, durdurur ve hızı değiştirir.", like: "Müzik çalarda oynat ve ses düğmeleri.",
        without: "Hız ayarlanamaz; pompa başlatılamaz.", detail: "HIZ − düğmesi 2 saniye basılı tutulursa blok geri çekilir. Kablo: BAŞLAT/DUR D13, HIZ + D14, HIZ − D27; öbür bacaklar GND (iç çekme direnci).",
        step: "Üç düğmeyi breadboard'un oluğunun üstüne yan yana bas. Her birinin bir bacağını kendi pinine, çapraz bacağını GND'ye bağla.",
        build: () => group(...[1.0, 2.2, 3.4].flatMap((x, i) => [box(0.7, 0.35, 0.7, BLACK, x, 1.325, 4.3, 0.04), cyl(0.18, 0.2, mat([0x2a9d8f, 0xf1f1f1, 0xf4a261][i], 0.4), x, 1.6, 4.3)])) },
      { id: "buzzer", name: "Piezo buzzer", kod: "M08-P11", group: "Kontrol", color: "#9d4edd", mass: 0.003, explode: [0, 15, 0], stage: 2, order: 11,
        plain: "Tıkanma, şırınga bitiyor ve şırınga boş alarmlarında ses verir.", like: "Kapı zili.",
        without: "Alarmı fark etmek için ekrana bakmak gerekir.", detail: "Kablo: (+) 100 Ω üstünden D23, (-) GND.",
        step: "Buzzer'ı breadboard'un sol ucuna bas. Artı bacağı dirençle D23'e bağla.",
        build: () => group(cyl(0.6, 0.45, mat(0x1b1b1b, 0.5), -8, 1.375, 2.6), cyl(0.12, 0.04, mat(0x666666, 0.4), -8, 1.62, 2.6)) },
    ]);
  })() });

// MODÜL 9: ventilatör modeli (test balonu).
kit({ id: "m09", modul: 9, ad: "Ventilatör modeli", oda: "yogun-bakim", durum: "hazir",
  ozet: "Fan, basınç ve akış sensörü, hortum ve test balonu (yapay akciğer). İnsana bağlanmaz.", rehber: "m09-ventilator/index.html",
  parts: boxKit({ W: 24, D: 16, display: "tft", screen: [{ t: "TEST BALONU · 90 Pa", size: 22, bold: true }, { t: "~~~~~~", size: 26, color: "#f4d35e" }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [4, 4, -2], [7.5, 2.4, -4]], 0x2a9d8f]],
    extraParts: [
      { id: "fan", name: "Radyal fan (üfleyici)", group: "Hava yolu", color: "#2a9d8f", mass: 0.03, allowOverlap: { tray: "fanın çıkış ağzı kutu duvarındaki delikten çıkar" }, explode: [-3, 10, 0], stage: 2, order: 8,
        plain: "Havayı basınçla hortuma iter. Hız arttıkça basınç artar.", like: "Saç kurutma makinesi.",
        without: "Balon şişmez; soluk verilmez.", step: "Fanı kutunun sağ arkasına vidala. Çıkış ağzını sağ duvardaki delikten geçir.",
        build: () => at(group(cyl(2.2, 1.5, mat(0x2b2d31, 0.5), 0, 0.75, 0, 36), box(2.2, 1.2, 1.4, mat(0x2b2d31, 0.5), 2.9, 0.75, 0, 0.1)), 9.2, 0.3, -3.0) },
      { id: "sensors", name: "Basınç ve akış sensörü", group: "Sensör", color: "#4895ef", mass: 0.003, explode: [0, 16, 0], stage: 2, order: 9,
        plain: "Hortumdaki basıncı ve akışı ölçer. Yazılım bu değerlerle fanı ayarlar.", like: "Arabanın hız göstergesi.",
        without: "Basınç sınırı ve alarm çalışmaz.", detail: "İki ayrı SDP810-500Pa sensörü kullanılır. Biri balon basıncını, diğeri direnç üzerindeki basınç farkını ölçer. Basınç-zaman ve akış-zaman eğrileri ekranda çizilir.",
        step: "Sensör kartını breadboard'un sağ ucuna bas. İnce hortumları ana hortumun ölçüm ağzına bağla.",
        build: () => at(group(board(2.2, 1.6, PCB_BLUE, [[0, 0, 0.7, 0.7]]), cyl(0.15, 0.5, WHITE, 0.6, 0.4, 0)), 6.8, 1.15, 2.6) },
      { id: "circuit", name: "Hasta devresi hortumu", group: "Hava yolu", color: "#90e0ef", mass: 0.03, floating: true, explode: [8, 4, 4], stage: 1, order: 10,
        plain: "Havayı fandan test balonuna taşır.", like: "Bahçe hortumu.",
        without: "Hava balona ulaşmaz.", step: "Hortumu fanın çıkış ağzına ve balonun boğazına geçir. Kelepçeyle sık.",
        build: () => wire([[13.2, 1.05, -3], [14.5, 2.5, 0], [12.4, 3.4, 3]], 0xcfd8dc, 0.55) },
      { id: "lung", name: "Test balonu (yapay akciğer)", group: "Hava yolu", color: "#ef476f", mass: 0.08, explode: [7, 2, 6], stage: 0, order: 11,
        plain: "Akciğerin yerine geçer. Esnekliği (kompliyans) akciğer gibi davranır.", like: "Şişirilen balon.",
        without: "Model neyi şişirdiğini ölçemez.", warn: "UYARI: Model sadece test balonuna bağlanır. Hiçbir zaman bir insana bağlanmaz (B1 kural 5).",
        detail: "Balona küçük bir delik açınca kaçak alarmı çalışmalıdır. Bu, kabul ölçütüdür.",
        step: "Balonu masaya yatır. Boğazını hortumun ucuna tak ve kelepçeyle sık.",
        build: () => group(rz(cyl(0.7, 2.0, mat(0x2b2d31, 0.6), 13.1, 3.4, 3)), (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 20), mat(0x2b2d31, 0.85)); m.scale.set(1.3, 1, 1); m.position.set(18.5, 3.4, 3); m.castShadow = true; return m; })()) },
    ] }) });

// MODÜL 10: defibrilatör (sadece yazılım ve düşük voltaj).
kit({ id: "m10", modul: 10, ad: "Defibrilatör modeli (yüksek voltaj yok)", oda: "acil", durum: "hazir",
  ozet: "ESP32, TFT ekran, LED şarj göstergesi ve düğmeler. Kalp ritmi kayıtlı veriden okunur. Vücuda hiçbir enerji verilmez.", rehber: "m10-defibrilator/index.html",
  parts: boxKit({ shift: 2, display: "tft", screen: [{ t: "RİTİM: VF (veri)", size: 22, bold: true }, { t: "RİTİM ÖRNEĞİ", size: 20, color: "#ff6b6b" }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [3, 3.5, 4], [5.0, 1.4, 5.3]], 0x2a9d8f]],
    extraParts: [
      { id: "leds", name: "LED şarj göstergesi", kod: "C-P11", group: "Ekran", color: "#c77dff", mass: 0.002, explode: [0, 16, 0], stage: 4, order: 8,
        plain: "Kondansatörün şarj olmasını LED'lerle taklit eder. Gerçek şarj yoktur.", like: "Telefonun şarj çubuğu.",
        without: "Şarj aşaması görünmez.", detail: "Gerçek cihaz kondansatörü yüksek voltajla doldurur. Bu model sadece LED yakar (B1 kural 3).",
        step: "Beş LED'i ve dirençlerini breadboard'un sağ yarısına sırayla bas.",
        build: () => group(...[0, 1, 2, 3, 4].map((i) => group(cyl(0.25, 0.6, mat(0xff3b30, 0.3, 0, { emissive: 0xff2010, emissiveIntensity: i < 3 ? 0.9 : 0.1 }), 2.2 + i * 1.0, 1.45, 4.3), cyl(0.25, 0.25, mat(0xff3b30, 0.3), 2.2 + i * 1.0, 1.85, 4.3)))) },
      { id: "buttons", name: "ŞARJ ve OLAY düğmeleri", group: "Ekran", color: "#e0aaff", mass: 0.005, allowOverlap: { lid: "düğme kapaktaki deliğe takılır" }, explode: [0, 2, 12], stage: 0, order: 9,
        plain: "Kullanıcı adımlarını taklit eder. OLAY düğmesi sadece ekrana ve seri ekrana bir eğitim olayı yazar.", like: "Oyun kumandası düğmesi.",
        without: "Kullanım sırası öğrenilmez.", step: "İki düğmeyi kapağın ön deliklerine tak. Kablolarını breadboard'a bağla.",
        build: () => group(cyl(0.6, 0.6, mat(0xf4d35e, 0.5), -2, 3.5, 6.2), cyl(0.6, 0.6, mat(0xd62828, 0.5), 1, 3.5, 6.2)) },
    ] }) });

// MODÜL 11: Ultrason I (havada 40 kHz sonar + servo).
kit({ id: "m11", modul: 11, ad: "Ultrason I modeli (havada sonar)", oda: "goruntuleme", durum: "hazir",
  ozet: "40 kHz sonar modülü, servo motor, ESP32 ve pil. Servo döndükçe yankı süreleri 2B bir harita çizer (B-mod).", rehber: "m11-ultrason/index.html",
  parts: boxKit({ shift: 2, screen: [{ t: "B-MOD 42 cm", size: 22, bold: true }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [4, 6, 0], [7, 5.6, -2]], 0x2a9d8f]],
    extraParts: [
      { id: "servo", name: "Servo motor", group: "Mekanik", color: "#457b9d", mass: 0.009, allowOverlap: { lid: "servo kapaktaki dikdörtgen yuvaya oturur" }, explode: [0, 2, 14], stage: 1, order: 8,
        plain: "Sonarı adım adım sağa sola çevirir.", like: "Deniz fenerinin dönen başı.",
        without: "Tek yöne ölçülür: sadece A-mod (tek çizgi).", step: "Servoyu kapağın arkasındaki yuvaya vidala. Mili yukarı baksın.",
        build: () => group(box(2.3, 2.2, 1.2, mat(0x2f6fd6, 0.5), 7, 4.4, -2, 0.08), cyl(0.3, 0.6, WHITE, 7.5, 5.8, -2)) },
      { id: "sonar", name: "40 kHz sonar modülü", group: "Sensör", color: "#4895ef", mass: 0.009, explode: [0, 6, 14], stage: 0, order: 9,
        plain: "Bir dönüştürücü ses darbesi yollar, diğeri yankıyı dinler. Gidip dönme süresi uzaklığı verir.", like: "Yarasanın sesle yön bulması.",
        without: "Yankı ölçülmez; görüntü oluşmaz.", detail: "Havada ses hızı yaklaşık 343 m/s'dir. Tıbbi ultrason dokuda yaklaşık 1540 m/s ve megahertz frekansı kullanır.",
        step: "Sonar kartını tutucusuyla servo koluna vidala. Dönüştürücüler öne baksın.",
        build: () => group(box(1.2, 0.2, 0.5, PRINT2, 7.5, 6.2, -1.95, 0.05), box(4.5, 2.0, 0.15, PCB_BLUE, 7.5, 7.1, -1.6, 0.03), rx(cyl(0.8, 1.2, CAN, 6.2, 7.1, -0.9)), rx(cyl(0.8, 1.2, CAN, 8.8, 7.1, -0.9))) },
    ] }) });

// MODÜL 12: BT modeli (görünür ışık, radyasyon yok).
kit({ id: "m12", modul: 12, ad: "BT modeli (görünür ışık)", oda: "goruntuleme", durum: "hazir",
  ozet: "LED, ışık sensörü dizisi, step motorlu döner tabla ve yarı saydam nesne. Radyasyon yoktur; görünür ışık kullanılır.", rehber: "m12-bt/index.html",
  parts: boxKit({ shift: 2, W: 24, D: 16, screen: [{ t: "SİNOGRAM 64/180", size: 20, bold: true }, WARN, WARN2],
    wires: [[[[-1, 2.4, 1.0], [3, 6, -3], [0, 4, -5]], 0x2a9d8f]],
    extraParts: [
      { id: "table", name: "Döner tabla ve step motor", group: "Mekanik", color: "#457b9d", mass: 0.05, allowOverlap: { lid: "motor gövdesi kapaktaki delikten geçer" }, explode: [0, 3, 15], stage: 1, order: 8,
        plain: "Nesneyi küçük eşit açılarla döndürür. Her açıda bir projeksiyon alınır.", like: "Pastanenin döner vitrini.",
        without: "Tek açıdan bakılır; kesit hesaplanamaz.", detail: "28BYJ-48 ve ULN2003 kullanılır. Tur başına adım sayısı tabla işaretiyle kontrol edilir.",
        step: "Motoru kapağın ortasındaki deliğe vidala. Tablayı mile geçir.",
        build: () => group(cyl(1.4, 1.9, mat(0xc4c8cc, 0.35, 0.6), 0, 4.3, -3.2), cyl(3.2, 0.3, PRINT2, 0, 5.4, -3.2, 40)) },
      { id: "object", name: "Yarı saydam nesne", group: "Örnek", color: "#ffb703", mass: 0.03, explode: [0, 6, 14], stage: 0, order: 9,
        plain: "İçinde daha koyu bir bölge olan nesne. Model bu bölgenin kesit görüntüsünü çizer.", like: "Jöle içinde üzüm.",
        without: "Görüntülenecek bir şey olmaz.", step: "Nesneyi tablanın tam ortasına koy.",
        build: () => group(cyl(1.6, 3.2, mat(0xf6e7b4, 0.2, 0, { transparent: true, opacity: 0.6 }), 0, 7.2, -3.2), cyl(0.5, 2.0, mat(0x8a5a00, 0.5), 0.5, 7.2, -3.0)) },
      { id: "led", name: "LED ışık kaynağı", group: "Işık yolu", color: "#fb8500", mass: 0.01, explode: [-14, 2, 0], stage: 1, order: 10,
        plain: "Nesneye ışık gönderir. Gerçek BT'de bunun yerine X-ışını tüpü vardır.", like: "El feneri.",
        without: "Işık olmaz; ölçüm olmaz.", detail: "Bu model iyonlaştırıcı radyasyon kullanmaz (B1 kural 4).",
        step: "LED tutucusunu tablanın soluna, nesneyle aynı yüksekliğe vidala.",
        build: () => group(box(1.2, 4.0, 1.2, PRINT2, -6, 5.5, -3.2, 0.1), rz(cyl(0.3, 0.6, mat(0xffffff, 0.2, 0, { emissive: 0xfff2c0, emissiveIntensity: 1 }), -5.2, 7.2, -3.2))) },
      { id: "array", name: "Işık sensörü dizisi", group: "Sensör", color: "#4895ef", mass: 0.01, explode: [14, 2, 0], stage: 1, order: 11,
        plain: "Nesneden geçen ışığın her noktadaki şiddetini ölçer. Bir satır ölçüm, bir projeksiyondur.", like: "Bir sıra göz.",
        without: "Sinogram oluşmaz.", detail: "Sekiz fototransistörün çıkışı 74HC4051 ile sırayla okunur. Görüntü, filtrelenmiş geri izdüşüm ile hesaplanır.",
        step: "Sensör dizisini tablanın sağına, LED'in tam karşısına vidala.",
        build: () => group(box(0.4, 4.0, 6.0, PCB, 6, 7.0, -3.2, 0.05), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => box(0.2, 0.4, 0.4, CHIP, 5.75, 7.0, -5.8 + i * 0.75, 0.02)), box(1.0, 4.0, 1.0, PRINT2, 6.7, 5.5, -3.2, 0.1)) },
    ] }) });

// MODÜL 15: sıcaklık kontrollü inkübatör (PID dersi).
kit({ id: "m15", modul: 15, ad: "İnkübatör modeli (PID kontrol)", oda: "laboratuvar", durum: "hazir",
  ozet: "Yalıtımlı kutu, ısıtıcı, fan, sıcaklık sensörü, MOSFET kartı ve ESP32. Hedef: 37 °C ± 0,5 °C. Vücuda bağlanmaz.", rehber: "m15-ameliyathane-laboratuvar/index.html",
  parts: (() => {
    const base = boxKit({ W: 20, D: 14, screen: [{ t: "37.0 °C  PID", size: 22, bold: true }, WARN, WARN2], wires: [[[[-1, 2.4, 1.0], [6, 5, -6], [10, 6, -11]], 0x2a9d8f]] });
    return base.concat([
      { id: "chamber", name: "Yalıtımlı hazne", group: "Gövde", color: "#6c757d", mass: 0.25, explode: [0, 0, -16], stage: 3, order: 8,
        plain: "Isıyı içeride tutar. Duvarlar köpük levhadır.", like: "Termos.",
        without: "Isı kaçar; sıcaklık sabit kalmaz.", step: "Köpük levhaları birleştirip hazneyi kur. Hazneyi kutunun arkasına koy.",
        build: () => group(box(16, 1, 12, FOAM, 0, 0.5, -15, 0.2), box(16, 12, 1, FOAM, 0, 6, -20.5, 0.2), box(1, 12, 12, FOAM, -7.5, 6, -15, 0.2), box(1, 12, 12, FOAM, 7.5, 6, -15, 0.2), box(16, 12, 0.4, mat(0xcfe3f0, 0.08, 0, { transparent: true, opacity: 0.3 }), 0, 6, -9.2, 0.1)) },
      { id: "heater", name: "Isıtıcı ve soğutucu plaka", group: "Isı", color: "#e85d04", mass: 0.1, explode: [0, 14, 0], stage: 1, order: 9,
        plain: "Elektrik akımını ısıya çevirir. Plaka ısıyı yayar.", like: "Kalorifer peteği.",
        without: "Hazne ısınmaz.", warn: "UYARI: Isıtıcı sadece haznenin içinde çalışır. Vücuda ısı veren model yapılmaz (B1 kural 3).",
        detail: "5 V, en çok 5 W PTC plaka kullanılır. Bağımsız termostat ve sigorta seridir. Aşırı ısı koruması gerekir.",
        step: "Isıtıcıyı alüminyum plakaya vidala. Plakayı haznenin tabanına koy.",
        build: () => group(box(6, 0.4, 4, mat(0xb8bec4, 0.35, 0.8), 0, 1.2, -15, 0.05), ...[0, 1, 2, 3, 4].map((i) => box(0.2, 1.2, 4, mat(0xb8bec4, 0.35, 0.8), -2.4 + i * 1.2, 2.0, -15, 0.02)), box(2.5, 0.8, 1.0, mat(0x2b6e3f, 0.5), 0, 2.9, -15, 0.05)) },
      { id: "fanI", name: "Karıştırma fanı", group: "Isı", color: "#f48c06", mass: 0.02, explode: [0, 14, 0], stage: 1, order: 10,
        plain: "Haznedeki havayı karıştırır. Her köşe aynı sıcaklıkta kalır.", like: "Fırının fanı.",
        without: "Hazne katmanlaşır: üst sıcak, alt soğuk kalır.", step: "Fanı haznenin üst duvarına vidala.",
        build: () => group(box(4, 4, 1, mat(0x2b2d31, 0.5), 0, 9, -19.4, 0.15), rx(cyl(1.6, 0.3, mat(0x444444, 0.5), 0, 9, -18.8))) },
      { id: "temp", name: "Sıcaklık sensörü", group: "Sensör", color: "#4895ef", mass: 0.005, explode: [0, 14, 0], stage: 1, order: 11,
        plain: "Hazne havasının sıcaklığını ölçer. PID bu değere bakarak ısıtıcıyı ayarlar.", like: "Termostat.",
        without: "Kontrol kör kalır; ısıtıcı ya hep açık ya hep kapalı olur.", detail: "TMP117 kartı hazne havasını ölçer. Kalibrasyon referans termometreyle yapılır.",
        step: "Sensörü haznenin arka duvarına kelepçeyle tuttur. Kablosunu breadboard'a bağla.",
        build: () => group(cyl(0.3, 2.5, STEEL, 3, 6, -19.7), wire([[3, 7.3, -19.7], [5, 12.5, -15], [6, 4, -6], [4, 1.6, 2.6]], 0x222222, 0.08)) },
      { id: "mosfet", name: "MOSFET güç kartı", group: "Güç", color: "#d00000", mass: 0.01, explode: [0, 16, 0], stage: 2, order: 12,
        plain: "ESP32'nin küçük sinyaliyle ısıtıcının büyük akımını açıp kapatır.", like: "Barajın kapağı.",
        without: "ESP32 ısıtıcıyı süremez.", detail: "PWM ile saniyede çok kez açıp kapatır. Açık kalma oranı ısı gücünü belirler.",
        step: "MOSFET kartını breadboard'un sağına bas. Isıtıcı kablolarını kartın çıkışına bağla.",
        build: () => at(group(board(2.5, 1.8, PCB_BLUE, [[0, 0, 0.8, 0.6]]), box(1.0, 1.2, 0.3, BLACK, -0.6, 0.7, 0.6, 0.05)), 5.5, 1.15, 2.6) },
    ]);
  })() });

// Modülü olan ama yapılacak donanımı olmayanlar (simülasyon): listede açıklanır.
export const SIM_ONLY = [
  { modul: 13, ad: "MRI", not: "Zorunlu bölüm Python simülasyonudur. Yapılacak zorunlu donanım yoktur." },
  { modul: 14, ad: "Nükleer tıp ve PET", not: "Sadece simülasyon. Radyoaktif kaynak kullanılmaz (B1 kural 4)." },
  { modul: 16, ad: "Tasarım dosyası (DHF)", not: "Belge modülüdür. Donanım yoktur." },
];

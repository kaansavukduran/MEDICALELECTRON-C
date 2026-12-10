// MODÜL 14 · PET tarayıcı.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gantri kapağı içi boş kurulur: ön yarı ve arka yarı. Her yarı bir yüz levhası, altı açık bir kemer duvar ve tünel astarından oluşur.
// Kaide zemindeki taban ile sabit çerçeveyi taşır. Sintilatör halkası çerçevenin ön yüzüne, fotoçoğaltıcı tüpler kristallerin dış yüzüne oturur.
// Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, shell, shadow, part, grp } from "./lib.js";

export const info = { ad: "PET tarayıcı", modul: 14, klinikte: "Vücuda verilen radyoaktif izleyicinin yaydığı ışınımı ölçer. Metabolizmayı gösterir. Bu depoda sadece simülasyon.", parts: {
  gantri_kapagi: ["Gantri ön kapağı", "Dedektör halkasını önden örter. Hasta tüneli bu kapağın astarıdır."], arka_kapak: ["Gantri arka kapağı", "Dedektör halkasını arkadan örter."],
  sintilator_halkasi: ["Sintilatör halkası", "Gama ışınını görünür ışığa çeviren kristaller. Karşılıklı iki çarpma aynı olayı gösterir (çakışma)."],
  fotocogaltici_tupler: ["Fotoçoğaltıcı tüpler", "Kristaldeki zayıf ışığı elektrik sinyaline çevirir."], kaide: ["Kaide ve sabit çerçeve", "Gantriyi taşır. Sabit çerçeve dedektör halkasını tutar."], masa: ["Hasta masası", "Hastayı halkadan geçirir."] } };

// ---------- içi boş gantri yapıcıları (bu dosyaya özel) ----------
function sector(cx, cy, rO, rI, a0, a1, z0, z1, mat) {
  const s = new THREE.Shape();
  s.moveTo(cx + rO * Math.cos(a0), cy + rO * Math.sin(a0));
  s.absarc(cx, cy, rO, a0, a1, false);
  s.lineTo(cx + rI * Math.cos(a1), cy + rI * Math.sin(a1));
  s.absarc(cx, cy, rI, a1, a0, true);
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, z0);
  return shadow(new THREE.Mesh(geo, mat));
}
function archWall(W, yb, yt, r, t, z0, z1, mat) {
  const L = z1 - z0, zc = (z0 + z1) / 2, xi = W / 2 - r, hs = yt - r - yb;
  return grp(box(t, hs, L, mat, -W / 2 + t / 2, yb + hs / 2, zc), box(t, hs, L, mat, W / 2 - t / 2, yb + hs / 2, zc),
    sector(-xi, yt - r, r, r - t, Math.PI / 2, Math.PI, z0, z1, mat), sector(xi, yt - r, r, r - t, 0, Math.PI / 2, z0, z1, mat),
    box(2 * xi, t, L, mat, 0, yt - t / 2, zc));
}
function facePlate(W, yb, yt, r, holeR, cy, z0, z1, mat) {
  const s = new THREE.Shape(), xi = W / 2 - r;
  s.moveTo(-W / 2, yb); s.lineTo(W / 2, yb); s.lineTo(W / 2, yt - r); s.absarc(xi, yt - r, r, 0, Math.PI / 2, false);
  s.lineTo(-xi, yt); s.absarc(-xi, yt - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-W / 2, yb);
  const h = new THREE.Path(); h.absarc(0, cy, holeR, 0, Math.PI * 2, true); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, z0);
  return shadow(new THREE.Mesh(geo, mat));
}
function holedPlate(w, yb, yt, holeR, cy, z0, z1, mat) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, yb); s.lineTo(w / 2, yb); s.lineTo(w / 2, yt); s.lineTo(-w / 2, yt); s.lineTo(-w / 2, yb);
  const h = new THREE.Path(); h.absarc(0, cy, holeR, 0, Math.PI * 2, true); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, z0);
  return shadow(new THREE.Mesh(geo, mat));
}
function tubeZ(rO, rI, z0, z1, y, mat) { const m = shell(rO, rI, z1 - z0, mat, 64); m.position.set(0, y, (z0 + z1) / 2); return m; }
function gantryHalf(s, G, mat) {
  const zf = s * G.D / 2, zi = s * (G.D / 2 - G.t), lo = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const [p0, p1] = lo(zf, zi), [w0, w1] = lo(0, zi);
  return grp(facePlate(G.W, G.yb, G.yt, G.r, G.R, G.cy, p0, p1, mat), archWall(G.W, G.yb, G.yt, G.r, G.t, w0, w1, mat), tubeZ(G.R + 0.02, G.R, w0, w1, G.cy, mat));
}

export function build() {
  const g = new THREE.Group();
  const cz = 1.05;
  const G = { W: 1.9, yb: 0.1, yt: 2.0, r: 0.4, t: 0.03, D: 0.9, R: 0.36, cy: cz };
  // Kaide: taban + sabit çerçeve (ortası delik levha, z -0.24..-0.2). Denetim sırası için içteki parçalar kapaktan önce eklenir.
  part(g, "kaide", grp(box(1.9, 0.1, 1.0, M.grey, 0, 0.05, 0, 0.01), holedPlate(1.08, 0.1, cz + 0.8, 0.42, cz, -0.24, -0.2, M.dark)), [0, 0, 0]);
  // 48 kristal bloğu: radyal 0.45..0.55, z -0.2..0.2. Arka yüzleri çerçeveye dayanır.
  const ring = new THREE.Group();
  const n = 48;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const b = box(0.05, 0.1, 0.4, M.teal, Math.cos(a) * 0.5, cz + Math.sin(a) * 0.5, 0, 0.004); b.rotation.z = a + Math.PI / 2; ring.add(b); }
  part(g, "sintilator_halkasi", ring, [0, 0, 0.35]);
  // 24 tüp: radyal 0.55..0.65. İç uçları kristallerin dış yüzüne dayanır.
  const pmt = new THREE.Group();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const c = cyl(0.03, 0.03, 0.1, M.steel, Math.cos(a) * 0.6, cz + Math.sin(a) * 0.6, 0, 12); c.rotation.z = a + Math.PI / 2; pmt.add(c); }
  part(g, "fotocogaltici_tupler", pmt, [0, 0, 0.6]);
  part(g, "gantri_kapagi", gantryHalf(1, G, M.white), [0, 0, 1.0]);
  part(g, "arka_kapak", gantryHalf(-1, G, M.white), [0, 0, -0.8]);
  part(g, "masa", grp(box(0.4, 0.55, 0.9, M.white, 0, 0.275, 1.55, 0.04), box(0.42, 0.06, 2.04, M.shell, 0, 0.58, 1.48, 0.02)), [0, 0, 1.4]);
  return g;
}

const BUY_OUT = "Bu parçanın yapımı bu rehberin kapsamı dışında.";
const ALT14 = "MODÜL 14 PET'i sadece Python simülasyonu ile öğretir: bozunma, çakışma algılama ve görüntü oluşturma.";
const WHERE_MED = ["Medikal görüntüleme cihazı üreticisi", "Medikal cihaz yetkili servisi"];
const SAFE_RAD = "Hastaya verilen izleyici radyoaktiftir. Çekim odasında radyasyon güvenliği kurallarına uy. Eğitim modelinde radyoaktif kaynak kullanma (B1 kural 4).";

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {
  kaide: { group: "Taşıyıcı", color: "#adb5bd", mass: 500, like: "Bir resim çerçevesini dik tutan ayaklı sehpa.", without: "Dedektör halkası yerinde durmaz. Kristaller kayar ve görüntü bozulur.",
    make: { mode: "buy", qty: 1, why: "Çerçeve ağır dedektör halkasını milimetre hassasiyetle taşır. Cihaz modeline özeldir.",
      joins: "Taban zemine cıvatalanır. Sabit çerçeve tabana cıvatalanır.", connects: ["sintilator_halkasi", "gantri_kapagi", "arka_kapak"],
      source: { names: ["PET gantri çerçevesi", "PET gantry frame"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["PET gantry frame"], where: WHERE_MED, alt: ALT14 },
      safety: "Gantri yüzlerce kilogramdır. Taşıma ve kurulumu sadece yetkili ekip yapar." } },
  gantri_kapagi: { group: "Kapak", color: "#90e0ef", mass: 45, stage: 0, like: "Bir çamaşır makinesinin ön paneli.", without: "Dedektörler açıkta kalır. Işık sızar ve tozlanır.",
    make: { mode: "buy", qty: 1, why: "Kapak cihazın tıbbi onayının parçasıdır. Ölçü ve malzeme üreticiye özeldir.",
      joins: "Kapak kemer duvarından kaideye ve arka kapağa vidalanır. Önce kapak çıkar.", connects: ["kaide", "arka_kapak", "masa"],
      source: { names: ["PET gantri ön kapağı", "PET gantry front cover"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["PET gantry cover"], where: WHERE_MED, alt: ALT14 },
      safety: "Kapağı sadece yetkili servis açar. Cihaz açıkken kapağı açma." } },
  arka_kapak: { group: "Kapak", color: "#4895ef", mass: 40, stage: 0, like: "Ön kapağın aynası olan arka yarı.", without: "Dedektör halkası arkadan açıkta kalır.",
    make: { mode: "buy", qty: 1, why: "Kapak cihazın tıbbi onayının parçasıdır. Ölçü ve malzeme üreticiye özeldir.",
      joins: "Ön kapakla kenarından birleşir. Kaideye vidalanır.", connects: ["kaide", "gantri_kapagi"],
      source: { names: ["PET gantri arka kapağı", "PET gantry rear cover"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["PET gantry rear cover"], where: WHERE_MED, alt: ALT14 },
      safety: "Kapağı sadece yetkili servis açar. Cihaz açıkken kapağı açma." } },
  sintilator_halkasi: { group: "Dedektör", color: "#2a9d8f", mass: 120, stage: 2, like: "Çevresi küçük ışık kristalleriyle kaplı bir yüzük.", without: "Gama ışını ışığa çevrilmez. Olay algılanmaz.",
    detail: "İzleyiciden çıkan pozitron bir elektronla karşılaşınca iki gama ışını zıt yönde çıkar. Halkada karşılıklı iki kristal aynı anda parlar. Bu iki noktayı birleştiren çizgide bir olay vardır.",
    make: { mode: "buy", qty: 1, why: "Sintilatör kristalleri özel fırınlarda büyütülür. Evde yapılamaz.",
      joins: "Kristal blokları sabit çerçevenin ön yüzüne halka biçiminde vidalanır.", connects: ["kaide", "fotocogaltici_tupler"],
      source: { names: ["PET dedektör bloğu", "PET detector block", "Sintilatör kristali"], spec: "Cihaz modeline özeldir.", search: ["PET detector block scintillator"], where: WHERE_MED, alt: ALT14 },
      safety: "Kristaller kırılgandır. Darbe ve ani sıcaklık değişiminden koru." } },
  fotocogaltici_tupler: { group: "Dedektör", color: "#e9c46a", mass: 40, stage: 1, like: "Çok zayıf ışığı duyan ve büyüten bir göz.", without: "Kristaldeki ışık elektrik sinyaline dönmez. Bilgisayar olayı göremez.",
    detail: "Fotoçoğaltıcı tüp (PMT: photomultiplier tube) tek bir fotonu milyonlarca elektrona çoğaltır. Yeni cihazlarda bunun yerine silisyum fotoçoğaltıcı (SiPM) kullanılır.",
    make: { mode: "buy", qty: 1, why: "Tüp vakumludur ve yüksek gerilimle çalışır. Fabrikada üretilir.",
      joins: "Tüpler kristal bloklarının dış yüzüne optik jel ile yapışır. Kablolar arkadaki sinyal kartlarına gider.", connects: ["sintilator_halkasi"],
      source: { names: ["Fotoçoğaltıcı tüp", "Photomultiplier tube (PMT)", "SiPM"], spec: "Kristal boyutu ve dalga boyu ile uyum.", search: ["photomultiplier tube PET", "SiPM array"], where: WHERE_MED, alt: ALT14 },
      safety: "Tüp yüksek gerilimle çalışır. Cihaz açıkken dedektöre dokunma." } },
  masa: { group: "Hasta", color: "#c77dff", mass: 200, stage: 0, like: "Raylı, kayan bir sedye.", without: "Hasta halkanın içinde doğru konuma getirilemez.",
    make: { mode: "buy", qty: 1, why: "Hasta taşıyan motorlu masa tıbbi onay ister.",
      joins: "Masa ayağı zemine cıvatalanır. Tabla rayla tünele kayar.", connects: ["gantri_kapagi"],
      source: { names: ["PET hasta masası", "PET patient table"], spec: "Taşıma yükü ve gantri modeliyle uyum.", search: ["PET CT patient table"], where: WHERE_MED, alt: ALT14 },
      safety: SAFE_RAD } },
};

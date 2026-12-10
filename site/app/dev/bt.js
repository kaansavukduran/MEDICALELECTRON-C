// MODÜL 12 · BT (bilgisayarlı tomografi). Hasta ekseni z yönünde.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gantri kapağı içi boş kurulur: ön yarı ve arka yarı. Her yarı bir yüz levhası, altı açık bir kemer duvar ve tünel astarından oluşur.
// Kaide zemindeki taban ile sabit çerçeveyi (stator) taşır. Döner disk statora, tüp ve dedektör döner diskin ön yüzüne oturur.
// Kütleler tahminidir.
import * as THREE from "three";
import { M, box, shell, shadow, part, grp } from "./lib.js";

export const info = { ad: "BT (bilgisayarlı tomografi)", modul: 12, klinikte: "Hastanın etrafında dönen X-ışını ile vücudun kesit görüntüsünü oluşturur. Bu depoda görünür ışık modeli ile öğrenilir.", parts: {
  gantri_kapagi: ["Gantri ön kapağı", "Dönen parçaları önden örter. Hasta tüneli bu kapağın astarıdır."], arka_kapak: ["Gantri arka kapağı", "Dönen parçaları arkadan örter."],
  kaide: ["Kaide ve sabit çerçeve", "Gantriyi zemine sabitler. Sabit çerçeve (stator) döner diskin yatağını taşır."], doner_halka: ["Döner disk", "Tüpü ve dedektörü hastanın etrafında saniyede birkaç tur döndürür."],
  xray_tupu: ["X-ışını tüpü", "Işın kaynağıdır. İyonlaştırıcı radyasyon üretir (B1 kural 4: modelde yok)."], dedektor_dizisi: ["Dedektör dizisi", "Hastadan geçen ışını ölçer. Her açıdan bir projeksiyon alır."],
  kolimator: ["Kolimatör", "Işını ince bir yelpazeye daraltır."], masa: ["Hasta masası", "Hastayı halkanın içinden geçirir."] } };

// ---------- içi boş gantri yapıcıları (bu dosyaya özel) ----------
// Halka dilimi: (cx, cy) merkezli, rO dış ve rI iç yarıçaplı, a0..a1 açı aralığında, z0..z1 kalınlığında.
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
// Kemer duvar: iki yan duvar, iki yuvarlak üst köşe, üst duvar. Altı açıktır.
function archWall(W, yb, yt, r, t, z0, z1, mat) {
  const L = z1 - z0, zc = (z0 + z1) / 2, xi = W / 2 - r, hs = yt - r - yb;
  return grp(box(t, hs, L, mat, -W / 2 + t / 2, yb + hs / 2, zc), box(t, hs, L, mat, W / 2 - t / 2, yb + hs / 2, zc),
    sector(-xi, yt - r, r, r - t, Math.PI / 2, Math.PI, z0, z1, mat), sector(xi, yt - r, r, r - t, 0, Math.PI / 2, z0, z1, mat),
    box(2 * xi, t, L, mat, 0, yt - t / 2, zc));
}
// Yüz levhası: üst köşeleri yuvarlak, altı düz, ortasında tünel deliği vardır.
function facePlate(W, yb, yt, r, holeR, cy, z0, z1, mat) {
  const s = new THREE.Shape(), xi = W / 2 - r;
  s.moveTo(-W / 2, yb); s.lineTo(W / 2, yb); s.lineTo(W / 2, yt - r); s.absarc(xi, yt - r, r, 0, Math.PI / 2, false);
  s.lineTo(-xi, yt); s.absarc(-xi, yt - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-W / 2, yb);
  const h = new THREE.Path(); h.absarc(0, cy, holeR, 0, Math.PI * 2, true); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, z0);
  return shadow(new THREE.Mesh(geo, mat));
}
// Dikdörtgen levha, ortasında dairesel delik (sabit çerçeve).
function holedPlate(w, yb, yt, holeR, cy, z0, z1, mat) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, yb); s.lineTo(w / 2, yb); s.lineTo(w / 2, yt); s.lineTo(-w / 2, yt); s.lineTo(-w / 2, yb);
  const h = new THREE.Path(); h.absarc(0, cy, holeR, 0, Math.PI * 2, true); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, z0);
  return shadow(new THREE.Mesh(geo, mat));
}
// z ekseni boyunca kalın boru (z0..z1).
function tubeZ(rO, rI, z0, z1, y, mat) { const m = shell(rO, rI, z1 - z0, mat, 64); m.position.set(0, y, (z0 + z1) / 2); return m; }
// Gantri kapağının yarısı. s = +1 ön yarı (z 0..D/2), s = -1 arka yarı.
function gantryHalf(s, G, mat) {
  const zf = s * G.D / 2, zi = s * (G.D / 2 - G.t), lo = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const [p0, p1] = lo(zf, zi), [w0, w1] = lo(0, zi);
  return grp(facePlate(G.W, G.yb, G.yt, G.r, G.R, G.cy, p0, p1, mat), archWall(G.W, G.yb, G.yt, G.r, G.t, w0, w1, mat), tubeZ(G.R + 0.02, G.R, w0, w1, G.cy, mat));
}

export function build() {
  const g = new THREE.Group();
  const cz = 1.1;
  const G = { W: 2.0, yb: 0.1, yt: 2.1, r: 0.35, t: 0.03, D: 0.7, R: 0.38, cy: cz };
  // Kaide: zemindeki taban + sabit çerçeve (stator, ortası delik levha). Çerçeve döner diskin arkasındadır.
  part(g, "kaide", grp(box(2.0, 0.1, 0.8, M.grey, 0, 0.05, 0, 0.01), holedPlate(1.7, 0.1, cz + 0.85, 0.5, cz, -0.165, -0.125, M.dark)), [0, 0, 0]);
  part(g, "gantri_kapagi", gantryHalf(1, G, M.white), [0, 0, 0.9]);
  part(g, "arka_kapak", gantryHalf(-1, G, M.white), [0, 0, -0.7]);
  // Döner disk: statorun ön yüzüne dayanır (z -0.125..-0.085).
  part(g, "doner_halka", tubeZ(0.85, 0.5, -0.125, -0.085, cz, M.zinc), [0, 0, 0.3]);
  // Tüp, kolimatör ve dedektör döner diskin ön yüzüne bağlıdır (z ≥ -0.085).
  part(g, "xray_tupu", box(0.3, 0.22, 0.2, M.dark, 0, cz + 0.68, 0.015, 0.03), [0, 0.6, 0]);
  part(g, "kolimator", box(0.16, 0.03, 0.14, M.steel, 0, cz + 0.555, 0.015), [0, 0.5, 0]);
  const det = new THREE.Group();
  for (let i = -8; i <= 8; i++) { const a = -Math.PI / 2 + i * 0.07; const b = box(0.09, 0.08, 0.18, M.yellow, Math.cos(a) * 0.7, cz + Math.sin(a) * 0.7, 0.005, 0.005); b.rotation.z = a + Math.PI / 2; det.add(b); }
  part(g, "dedektor_dizisi", det, [0, 0, 0.5]);
  // Masa gantrinin önünde durur; tabla tünelin ağzına kadar uzanır.
  part(g, "masa", grp(box(0.4, 0.55, 0.9, M.white, 0, 0.275, 1.65, 0.04), box(0.45, 0.06, 2.13, M.shell, 0, 0.58, 1.435, 0.02), box(0.38, 0.03, 2.0, M.mattress, 0, 0.625, 1.435, 0.012)), [0, 0, 1.3]);
  return g;
}

const BUY_OUT = "Bu parçanın yapımı bu rehberin kapsamı dışında.";
const ALT12 = "MODÜL 12 eğitim kiti aynı ilkeyi görünür ışıkla öğretir: LED, ışık sensörü dizisi ve döner tabla. Radyasyon yoktur.";
const WHERE_MED = ["Medikal görüntüleme cihazı üreticisi", "Medikal cihaz yetkili servisi"];
const SAFE_SERVICE = "Bu parçaya sadece yetkili servis teknisyeni dokunur. Cihaz açıkken kapağı açma.";

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {
  kaide: { group: "Taşıyıcı", color: "#adb5bd", mass: 650, like: "Bir dönme dolabın yere sabitlenmiş ayağı.", without: "Gantri dönerken titrer ve yerinden kayar. Görüntü bulanıklaşır.",
    detail: "Sabit çerçeveye stator denir. Döner disk büyük bir rulmanla statora bağlıdır. Güç ve veri dönen diske kayar halka (slip ring: dönen parçaya kablosuz bağlantı sağlayan halka) ile geçer.",
    make: { mode: "buy", qty: 1, why: "Gantri çerçevesi yüzlerce kilogram yükü yüksek hızda taşır. Hassas işleme ve dengeleme ister.",
      joins: "Taban zemine dübel ve cıvatayla sabitlenir. Sabit çerçeve tabana cıvatalanır.", connects: ["doner_halka", "gantri_kapagi", "arka_kapak"],
      source: { names: ["BT gantri çerçevesi", "CT gantry stator"], spec: "Gantri modeline özeldir. Başka cihazın çerçevesi uymaz.", search: ["CT gantry stator", "BT gantri yedek parça"], where: WHERE_MED, alt: ALT12 },
      safety: "Gantri yüzlerce kilogramdır. Taşıma ve kurulumu sadece yetkili ekip yapar." } },
  gantri_kapagi: { group: "Kapak", color: "#90e0ef", mass: 55, stage: 0, like: "Bir çamaşır makinesinin ön paneli.", without: "Dönen parçalar açıkta kalır. Hasta ve personel yaralanabilir.",
    make: { mode: "buy", qty: 1, why: "Kapak cihazın tıbbi onayının parçasıdır. Ölçü ve malzeme üreticiye özeldir.",
      joins: "Kapak kemer duvarından kaideye ve arka kapağa vidalanır. Önce kapak çıkar.", connects: ["kaide", "arka_kapak", "masa"],
      source: { names: ["BT gantri ön kapağı", "CT gantry front cover"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["CT gantry front cover"], where: WHERE_MED, alt: ALT12 },
      safety: SAFE_SERVICE } },
  arka_kapak: { group: "Kapak", color: "#4895ef", mass: 50, stage: 0, like: "Ön kapağın aynası olan arka yarı.", without: "Döner disk arkadan açıkta kalır.",
    make: { mode: "buy", qty: 1, why: "Kapak cihazın tıbbi onayının parçasıdır. Ölçü ve malzeme üreticiye özeldir.",
      joins: "Ön kapakla kenarından birleşir. Kaideye vidalanır. Ön kapakla aynı anda çıkar.", connects: ["kaide", "gantri_kapagi"],
      source: { names: ["BT gantri arka kapağı", "CT gantry rear cover"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["CT gantry rear cover"], where: WHERE_MED, alt: ALT12 },
      safety: SAFE_SERVICE } },
  doner_halka: { group: "Döner kısım", color: "#52b788", mass: 300, stage: 4, like: "Bir pikabın dönen tablası, ama dik duruyor.", without: "Tüp ve dedektör hastanın etrafında dönemez. Kesit görüntü oluşmaz.",
    detail: "Disk saniyede 2 ile 4 tur arası döner (yaklaşık değer). Bu hızda tüp ve dedektör yüksek merkezkaç kuvveti taşır.",
    make: { mode: "buy", qty: 1, why: "Disk yüksek hızda dengeli dönmelidir. Hassas dengeleme ve büyük rulman ister.",
      joins: "Disk büyük rulmanla sabit çerçeveye bağlanır. Motor kayışla diski çevirir.", connects: ["kaide", "xray_tupu", "dedektor_dizisi", "kolimator"],
      source: { names: ["BT döner disk", "CT gantry rotor"], spec: "Cihaz modeline özeldir.", search: ["CT gantry rotor", "CT slip ring"], where: WHERE_MED, alt: "MODÜL 12 eğitim kitinde nesne döner; ışık kaynağı ve sensör sabittir. Bir step motor ve döner tabla bu işi yapar." },
      safety: "Gantri dönerken içine el sokma. Servis öncesi dönmeyi kilitle." } },
  xray_tupu: { group: "Işın yolu", color: "#ef476f", mass: 60, stage: 1, like: "Çok güçlü ve görünmez ışık veren bir ampul.", without: "Işın olmaz. Görüntü alınamaz.",
    detail: "Tüpte ısıtılan katottan çıkan elektronlar yüksek gerilimle hızlanır ve anoda çarpar. Çarpma X-ışını üretir. Bu model X-ışını kullanmaz (B1 kural 4).",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Tüp iyonlaştırıcı radyasyon ve on binlerce voltluk gerilim üretir. Lisanslı kurum ve uzman ister.`,
      joins: "Tüp döner diskin üstüne yuvasıyla cıvatalanır. Soğutma yağı hortumları ve yüksek gerilim kablosu takılır.", connects: ["doner_halka", "kolimator"],
      source: { names: ["BT X-ışını tüpü", "CT X-ray tube"], spec: "Cihaz modeline özeldir. Değişimi radyasyon güvenliği testleriyle yapılır.", search: ["CT X-ray tube"], where: ["Medikal cihaz yetkili servisi"], alt: ALT12 },
      safety: "İyonlaştırıcı radyasyon ve yüksek gerilim vardır. Bu parçayı yapma ve açma. Eğitim modelinde LED kullan (B1 kural 4)." } },
  kolimator: { group: "Işın yolu", color: "#ffb703", mass: 8, stage: 2, like: "Fenerin önüne konan ince yarıklı bir perde.", without: "Işın geniş bir koni olur. Hasta gereksiz doz alır ve görüntü bozulur.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Kolimatör radyasyonu durduran ağır metal plakalardan yapılır ve tüple birlikte test edilir.`,
      joins: "Kolimatör tüpün çıkış penceresinin altına vidalanır.", connects: ["xray_tupu", "doner_halka"],
      source: { names: ["BT kolimatörü", "CT collimator"], spec: "Tüp ve cihaz modeline özeldir.", search: ["CT collimator"], where: ["Medikal cihaz yetkili servisi"], alt: "MODÜL 12 eğitim kitinde LED önüne siyah karton yarık konur. Yarık ışığı ince bir şerit yapar." },
      safety: "Kolimatörü tüpten ayrı çalıştırma. Radyasyon alanına girme." } },
  dedektor_dizisi: { group: "Işın yolu", color: "#e9c46a", mass: 50, stage: 1, like: "Yan yana dizilmiş çok sayıda ışık ölçer göz.", without: "Hastadan geçen ışın ölçülmez. Görüntü hesaplanamaz.",
    detail: "Her dedektör elemanı gelen ışının şiddetini ölçer. Bir açıdaki ölçüm satırına projeksiyon denir. Bütün açıların projeksiyonları sinogramı oluşturur.",
    make: { mode: "buy", qty: 1, why: "Dedektör özel sintilatör (ışınla parlayan kristal) ve yarı iletken üretimidir.",
      joins: "Dedektör modülleri döner diskin ön yüzüne, tüpün tam karşısına cıvatalanır.", connects: ["doner_halka"],
      source: { names: ["BT dedektör modülü", "CT detector module"], spec: "Cihaz modeline özeldir.", search: ["CT detector module"], where: WHERE_MED, alt: "MODÜL 12 eğitim kiti ışık sensörü dizisi kullanır. Her sensör bir dedektör elemanının karşılığıdır." },
      safety: "Modüller statik elektrikten zarar görür. Topraklı bileklik kullanılır." } },
  masa: { group: "Hasta", color: "#c77dff", mass: 250, stage: 0, like: "Raylı, kayan bir sedye.", without: "Hasta tünelin içinde doğru konuma getirilemez.",
    detail: "Masa motorla ileri geri ve yukarı aşağı hareket eder. Sarmal (spiral) çekimde masa sabit hızla ilerlerken gantri döner.",
    make: { mode: "buy", qty: 1, why: "Hasta taşıyan motorlu masa tıbbi onay ister. Yük ve konum hassasiyeti yüksektir.",
      joins: "Masa ayağı zemine cıvatalanır. Tabla rayla tünele doğru kayar.", connects: ["gantri_kapagi"],
      source: { names: ["BT hasta masası", "CT patient table"], spec: "Taşıma yükü ve gantri modeliyle uyum.", search: ["CT patient table"], where: WHERE_MED, alt: "MODÜL 12 eğitim kitinde masa yerine step motorlu döner tabla vardır." },
      safety: "Masa hareket ederken parmağını ray ile tabla arasına koyma." } },
};

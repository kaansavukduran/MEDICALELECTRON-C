// MODÜL 13 · MRI.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Dış kapak içi boş kurulur: ön yarı ve arka yarı. Her yarı bir yüz levhası, altı açık bir kemer duvar ve tünel astarından oluşur.
// Arka yarının üst duvarında soğuk kafa için delik vardır. İçeride iç içe üç boru vardır: mıknatıs, gradyan bobini, RF bobini.
// Borular arasında 0,8 mm boşluk vardır; her boru dıştakine dayanır. Mıknatıs iki ayakla zemine oturur. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, shadow, rotX, shell, part, grp } from "./lib.js";

export const info = { ad: "MRI (manyetik rezonans görüntüleme)", modul: 13, klinikte: "Güçlü manyetik alan ve radyo dalgasıyla yumuşak dokuları ayrıntılı gösterir. Radyasyon kullanmaz.", parts: {
  dis_kapak: ["Dış kapak (ön)", "Mıknatısı ve bobinleri önden örter. Hasta tüneli bu kapağın astarıdır."], arka_kapak: ["Dış kapak (arka)", "Mıknatısı arkadan örter. Üstündeki delikten soğuk kafa çıkar."],
  superiletken_miknatis: ["Süperiletken mıknatıs", "Sıvı helyumla soğutulan bobin. 1,5–3 tesla sabit alan üretir."],
  gradyan_bobini: ["Gradyan bobini", "Alanı konuma göre değiştirir. Sinyalin nereden geldiğini kodlar. Çalışırken yüksek ses çıkarır."],
  rf_bobini: ["RF bobini", "Radyo dalgası gönderir ve dokudan dönen sinyali alır."], soguk_kafa: ["Soğuk kafa", "Helyumu sıvı tutan soğutucu."], masa: ["Hasta masası", "Hastayı tünele taşır."] } };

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
// Kemer duvar: iki yan duvar, iki yuvarlak üst köşe, üst duvar. Altı açıktır. hole: üst duvarda {x0, x1, z0, z1} deliği.
function archWall(W, yb, yt, r, t, z0, z1, mat, hole) {
  const L = z1 - z0, zc = (z0 + z1) / 2, xi = W / 2 - r, hs = yt - r - yb;
  const g = grp(box(t, hs, L, mat, -W / 2 + t / 2, yb + hs / 2, zc), box(t, hs, L, mat, W / 2 - t / 2, yb + hs / 2, zc),
    sector(-xi, yt - r, r, r - t, Math.PI / 2, Math.PI, z0, z1, mat), sector(xi, yt - r, r, r - t, 0, Math.PI / 2, z0, z1, mat));
  const top = (a, b, c, d) => g.add(box(b - a, t, d - c, mat, (a + b) / 2, yt - t / 2, (c + d) / 2));
  if (!hole) top(-xi, xi, z0, z1);
  else { top(-xi, xi, z0, hole.z0); top(-xi, xi, hole.z1, z1); top(-xi, hole.x0, hole.z0, hole.z1); top(hole.x1, xi, hole.z0, hole.z1); }
  return g;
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
function tubeZ(rO, rI, z0, z1, y, mat) { const m = shell(rO, rI, z1 - z0, mat, 64); m.position.set(0, y, (z0 + z1) / 2); return m; }
function gantryHalf(s, G, mat, hole) {
  const zf = s * G.D / 2, zi = s * (G.D / 2 - G.t), lo = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const [p0, p1] = lo(zf, zi), [w0, w1] = lo(0, zi);
  return grp(facePlate(G.W, G.yb, G.yt, G.r, G.R, G.cy, p0, p1, mat), archWall(G.W, G.yb, G.yt, G.r, G.t, w0, w1, mat, hole), tubeZ(G.R + 0.02, G.R, w0, w1, G.cy, mat));
}

export function build() {
  const g = new THREE.Group();
  const cz = 1.15;
  const G = { W: 2.3, yb: 0, yt: 2.3, r: 0.5, t: 0.03, D: 1.7, R: 0.4, cy: cz };
  // Mıknatıs (kriyostat): r 0.60..1.00, iki ayak üstünde. Alt yüzü y = 0.15.
  part(g, "superiletken_miknatis", grp(tubeZ(1.0, 0.6, -0.75, 0.75, cz, M.steel), box(0.7, 0.15, 0.2, M.zinc, 0, 0.075, -0.5), box(0.7, 0.15, 0.2, M.zinc, 0, 0.075, 0.5)), [0, 0, 0]);
  part(g, "gradyan_bobini", tubeZ(0.5992, 0.5008, -0.725, 0.725, cz, M.copper), [0, 0, 0.75]);
  // RF bobini: taşıyıcı boru (r 0.455..0.5) ve iç yüzündeki bakır halkalar ile çubuklar (kuş kafesi biçimi).
  const rf = grp(tubeZ(0.5, 0.455, -0.65, 0.65, cz, M.white));
  for (const zz of [-0.4, 0.4]) { const t = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.008, 8, 64), M.copper)); t.position.set(0, cz, zz); rf.add(t); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; rf.add(rotX(cyl(0.006, 0.006, 0.8, M.copper, Math.cos(a) * 0.44, cz + Math.sin(a) * 0.44, 0, 6))); }
  part(g, "rf_bobini", rf, [0, 0, 1.1]);
  // Soğuk kafa mıknatısın tepesine oturur; arka kapağın üst deliğinden dışarı çıkar.
  part(g, "soguk_kafa", grp(cyl(0.12, 0.12, 0.35, M.zinc, 0, cz + 1.0 + 0.175, -0.3, 32), cyl(0.06, 0.06, 0.2, M.steel, 0, cz + 1.35 + 0.1, -0.3, 16)), [0, 0.6, 0]);
  // Kapaklar en son eklenir: denetim sonraki parçayı kendi merkezine doğru küçültür; iç içe borularda dıştaki önce gelmelidir.
  part(g, "dis_kapak", gantryHalf(1, G, M.white), [0, 0, 1.8]);
  part(g, "arka_kapak", gantryHalf(-1, G, M.white, { x0: -0.15, x1: 0.15, z0: -0.48, z1: -0.12 }), [0, 0, -1.0]);
  part(g, "masa", grp(box(0.5, 0.65, 1.1, M.white, 0, 0.325, 2.1, 0.05), box(0.5, 0.06, 2.14, M.shell, 0, 0.68, 1.93, 0.03), box(0.42, 0.03, 2.0, M.mattress, 0, 0.725, 1.93, 0.015)), [0, 0, 2.2]);
  return g;
}

const BUY_OUT = "Bu parçanın yapımı bu rehberin kapsamı dışında.";
const ALT13 = "MODÜL 13 MRI'ı Python simülasyonu ile öğretir: Bloch denklemleri, k-uzayı ve Fourier dönüşümü.";
const WHERE_MED = ["Medikal görüntüleme cihazı üreticisi", "Medikal cihaz yetkili servisi"];
const SAFE_MAG = "Mıknatıs alanı her zaman açıktır. Odaya metal eşya sokma. Kalp pili olan kişi odaya girmez.";

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {
  superiletken_miknatis: { group: "Mıknatıs", color: "#adb5bd", mass: 4500, like: "Dev bir termos içine konmuş, hiç durmayan bir elektromıknatıs.", without: "Güçlü sabit alan olmaz. Dokudaki protonlar hizalanmaz ve sinyal oluşmaz.",
    detail: "Bobin teli süperiletkendir (çok soğukta direnci sıfır olan malzeme). Sıvı helyum teli yaklaşık -269 °C'de tutar. Akım bir kez verilir ve yıllarca dolaşır.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Mıknatıs tonlarca ağırlıktadır, sıvı helyum ister ve alanı metal nesneleri hızla çeker.`,
      joins: "Mıknatıs iki ayağıyla zemine cıvatalanır. Odanın zemini bu yük için güçlendirilir.", connects: ["gradyan_bobini", "soguk_kafa", "dis_kapak", "arka_kapak"],
      source: { names: ["Süperiletken MRI mıknatısı", "Superconducting MRI magnet"], spec: "Alan şiddeti (1,5 T veya 3 T) ve tünel çapı.", search: ["superconducting MRI magnet 1.5T"], where: WHERE_MED, alt: ALT13 },
      safety: `${SAFE_MAG} Helyum ani boşalırsa (quench: mıknatısın süperiletkenliği kaybetmesi) oda soğuk gazla dolar.` } },
  dis_kapak: { group: "Kapak", color: "#90e0ef", mass: 120, stage: 0, like: "Bir tünelin girişini çevreleyen çerçeve.", without: "Bobinler açıkta kalır. Gürültü artar ve hasta sıcak yüzeye dokunabilir.",
    make: { mode: "buy", qty: 1, why: "Kapak cihazın tıbbi onayının parçasıdır. Manyetik olmayan özel malzemeden yapılır.",
      joins: "Kapak kemer duvarından mıknatıs çerçevesine vidalanır. Önce kapak çıkar.", connects: ["superiletken_miknatis", "arka_kapak", "masa"],
      source: { names: ["MRI ön kapağı", "MRI front cover"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["MRI front cover"], where: WHERE_MED, alt: ALT13 },
      safety: SAFE_MAG } },
  arka_kapak: { group: "Kapak", color: "#4895ef", mass: 110, stage: 1, like: "Ön kapağın aynası olan arka yarı.", without: "Mıknatıs arkadan açıkta kalır.",
    make: { mode: "buy", qty: 1, why: "Kapak cihazın tıbbi onayının parçasıdır. Manyetik olmayan özel malzemeden yapılır.",
      joins: "Ön kapakla kenarından birleşir. Soğuk kafa çıktıktan sonra arkaya doğru çekilir.", connects: ["superiletken_miknatis", "dis_kapak", "soguk_kafa"],
      source: { names: ["MRI arka kapağı", "MRI rear cover"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["MRI rear cover"], where: WHERE_MED, alt: ALT13 },
      safety: SAFE_MAG } },
  gradyan_bobini: { group: "Bobinler", color: "#f4a261", mass: 900, stage: 2, like: "Bir hoparlör bobini gibi titreşen bakır sargı.", without: "Sinyalin vücudun neresinden geldiği bulunamaz. Görüntü oluşmaz.",
    detail: "Üç ayrı sargı x, y ve z yönünde alanı doğrusal değiştirir. Akım çok hızlı açılıp kapanır. Bu yüzden çekim sırasında yüksek tıkırtı duyulur.",
    make: { mode: "buy", qty: 1, why: "Sargı yüksek akım taşır ve su ile soğutulur. Hassas sarım ve güçlü yükselteç ister.",
      joins: "Gradyan borusu mıknatıs tünelinin içine kaydırılır ve uçlarından sabitlenir.", connects: ["superiletken_miknatis", "rf_bobini"],
      source: { names: ["MRI gradyan bobini", "MRI gradient coil"], spec: "Cihaz modeline özeldir.", search: ["MRI gradient coil"], where: WHERE_MED, alt: "MODÜL 13 simülasyonunda gradyan, konuma göre değişen frekans olarak hesaplanır." },
      safety: "Çekim sırasında ses 100 dB üstüne çıkabilir (yaklaşık değer). Hasta kulak tıkacı takar." } },
  rf_bobini: { group: "Bobinler", color: "#e76f51", mass: 60, stage: 1, like: "Radyo vericisi ve alıcısı olan bir anten kafesi.", without: "Protonlar uyarılmaz ve dönen sinyal alınmaz.",
    detail: "Bu biçime kuş kafesi bobini denir. İki halka ve aralarındaki çubuklar düzgün bir radyo frekansı (RF) alanı üretir.",
    make: { mode: "buy", qty: 1, why: "Bobin vücuda radyo frekansı enerjisi verir. Dokuda ısınma (SAR) sınırı ile onaylanır.",
      joins: "Taşıyıcı boru gradyan bobininin içine kaydırılır. Kablo arka uçtan RF yükseltecine bağlanır.", connects: ["gradyan_bobini"],
      source: { names: ["MRI gövde bobini", "MRI body coil", "Birdcage coil"], spec: "Alan şiddetine göre çalışma frekansı (1,5 T için yaklaşık 64 MHz).", search: ["MRI body coil birdcage"], where: WHERE_MED, alt: "MODÜL 13 II isteğe bağlı deneyinde küçük bir bobin ve pusula ile manyetik alan gözlenir. Vücuda enerji verilmez (B1 kural 3)." },
      safety: "Bobin vücuda enerji verir. Eğitim modelinde vücuda RF veren bobin yapma (B1 kural 3)." } },
  soguk_kafa: { group: "Soğutma", color: "#52b788", mass: 40, stage: 0, like: "Bir buzdolabının soğutucu ucu.", without: "Helyum ısınır ve buharlaşır. Mıknatıs süperiletkenliğini kaybeder.",
    detail: "Soğuk kafa bir kompresöre hortumla bağlıdır. Helyum buharını yeniden sıvılaştırır ve kaybı azaltır.",
    make: { mode: "buy", qty: 1, why: "Çok düşük sıcaklık üreten kriyojenik (aşırı soğuk) makinedir. Basınçlı helyum ile çalışır.",
      joins: "Soğuk kafa mıknatısın üstündeki flanşa cıvatalanır. Arka kapağın üst deliğinden çıkar. Önce soğuk kafa sökülür.", connects: ["superiletken_miknatis", "arka_kapak"],
      source: { names: ["Kriyojenik soğuk kafa", "Cryocooler cold head"], spec: "Mıknatıs modeli ve kompresör ile uyum.", search: ["MRI cold head cryocooler"], where: ["Medikal cihaz yetkili servisi", "Kriyojenik sistem servisi"] },
      safety: "Soğuk yüzey deriyi yakar. Basınçlı helyum hattını açma." } },
  masa: { group: "Hasta", color: "#c77dff", mass: 200, stage: 0, like: "Raylı, kayan bir sedye.", without: "Hasta tünelin ortasına getirilemez.",
    make: { mode: "buy", qty: 1, why: "Masa manyetik olmayan malzemeden yapılır ve tıbbi onay ister.",
      joins: "Masa ayağı tünelin önünde zemine oturur. Tabla rayla tünele kayar.", connects: ["dis_kapak"],
      source: { names: ["MRI hasta masası", "MRI patient table"], spec: "Manyetik olmayan (MR koşullu) olmalıdır.", search: ["MRI patient table"], where: WHERE_MED, alt: ALT13 },
      safety: "MR odasına manyetik sedye veya tüp sokma. Mıknatıs onu çeker." } },
};

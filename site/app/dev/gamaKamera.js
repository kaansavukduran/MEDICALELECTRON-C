// MODÜL 14 · Gama kamera (tek dedektör başı gösterilir).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Dedektör başı içi boş kurulur: üstü açık kasa (tepsi) ve üst kapak. Kristal kasanın tabanına, tüpler kristalin üstüne oturur.
// Kolimatör kasanın altına vidalıdır. Kasa kol ile ayağa bağlıdır. Ayağın tabanı başın altına kadar uzanır; böylece cihaz devrilmez.
// Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tray, part, grp } from "./lib.js";

export const info = { ad: "Gama kamera (SPECT)", modul: 14, klinikte: "İzleyici maddenin vücuttaki dağılımını görüntüler. Bu depoda sadece simülasyon.", parts: {
  ayak: ["Ayak", "Dedektör başını taşır."], kol: ["Kol", "Başı hastaya yaklaştırır."], ust_bas_kasasi: ["Dedektör başı kasası", "Kristali ve tüpleri ışıktan korur."],
  bas_kapagi: ["Baş kapağı", "Kasanın üstünü kapatır. Işığın ve tozun girmesini önler."],
  kristal: ["Sintilasyon kristali", "Gama ışınını ışığa çevirir."], kolimator: ["Kolimatör", "Sadece dik gelen ışınları geçiren kurşun petek."],
  fotocogaltici_tupler: ["Fotoçoğaltıcı tüpler", "Işığı sinyale çevirir. Sinyal oranlarından olayın yeri bulunur."], masa: ["Hasta masası", "Hastayı başın altına yerleştirir."] } };

export function build() {
  const g = new THREE.Group();
  const hx = 0.05; // dedektör başının ortası (x)
  // Ayak: geniş taban (x -0.85..0.45) ve dikey kolon (x -0.7..-0.5).
  part(g, "ayak", grp(box(1.3, 0.1, 1.2, M.grey, -0.2, 0.05, 0, 0.01), box(0.2, 1.6, 0.9, M.white, -0.6, 0.9, 0, 0.04)), [0, 0, 0]);
  // Kol: kolonun yan yüzünden (x -0.5) kasanın sol duvarına (x -0.3) uzanır.
  part(g, "kol", box(0.2, 0.15, 0.3, M.zinc, -0.4, 1.32, 0), [0, 0, 0]);
  // Kasa: üstü açık tepsi, x -0.3..0.4, y 1.17..1.42, z -0.3..0.3. Taban kalınlığı 1 cm (giriş penceresi).
  part(g, "ust_bas_kasasi", tray(0.7, 0.25, 0.6, 0.01, M.white, hx, 1.295, 0), [0, 0, 0]);
  // Kapak düz kutudur: alt yüzü kasa duvarlarının üst kenarına (y 1.42) tam oturur.
  part(g, "bas_kapagi", box(0.7, 0.02, 0.6, M.shell, hx, 1.43, 0), [0, 0.4, 0]);
  // Kolimatör: kasanın altına vidalı kurşun petek (y 1.13..1.17).
  const col = new THREE.Group();
  col.add(box(0.7, 0.04, 0.6, M.zinc, hx, 1.15, 0));
  for (let i = -5; i <= 5; i++) col.add(box(0.005, 0.04, 0.52, M.dark, hx + i * 0.055, 1.15, 0));
  part(g, "kolimator", col, [0, 0, 0.75]);
  part(g, "kristal", box(0.6, 0.02, 0.5, M.teal, hx, 1.19, 0), [0, 0.18, 0]);
  // Tüpler: kristalin üstünde 1 cm ışık kılavuzu (y 1.20..1.21), tüpler kılavuzun üstünde (y 1.21..1.31).
  const pm = new THREE.Group();
  pm.add(box(0.58, 0.01, 0.48, M.clear, hx, 1.205, 0));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) pm.add(cyl(0.035, 0.035, 0.1, M.steel, hx - 0.195 + i * 0.13, 1.26, -0.15 + j * 0.15, 14));
  part(g, "fotocogaltici_tupler", pm, [0, 0.3, 0]);
  part(g, "masa", grp(box(0.3, 0.5, 0.4, M.white, hx, 0.25, 0.9, 0.03), box(0.45, 0.05, 2.0, M.shell, hx, 0.525, 0.3, 0.02)), [0.7, 0, 0]);
  return g;
}

const ALT14 = "MODÜL 14 gama kamerayı sadece Python simülasyonu ile öğretir. Radyoaktif kaynak kullanılmaz (B1 kural 4).";
const WHERE_MED = ["Medikal görüntüleme cihazı üreticisi", "Medikal cihaz yetkili servisi"];

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {
  ayak: { group: "Taşıyıcı", color: "#adb5bd", mass: 400, like: "Bir masa lambasının ağır ayağı.", without: "Ağır dedektör başı devrilir.",
    detail: "Taban dedektör başının altına kadar uzanır. Ağırlık merkezi tabanın içinde kalır ve cihaz devrilmez.",
    make: { mode: "buy", qty: 1, why: "Ayak yüzlerce kilogramlık başı taşır ve motorla döndürür. Cihaz modeline özeldir.",
      joins: "Taban zemine cıvatalanır. Kol kolonun yan yüzüne cıvatalanır.", connects: ["kol", "masa"],
      source: { names: ["Gama kamera gantrisi", "Gamma camera gantry"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["gamma camera gantry"], where: WHERE_MED, alt: ALT14 },
      safety: "Cihaz çok ağırdır. Taşıma ve kurulumu sadece yetkili ekip yapar." } },
  kol: { group: "Taşıyıcı", color: "#6c757d", mass: 60, like: "Bir masa lambasının kolu.", without: "Baş hastaya yaklaştırılamaz. Görüntü bulanık olur.",
    make: { mode: "buy", qty: 1, why: "Kol ağır başı taşır ve motorla hareket eder. Cihaz modeline özeldir.",
      joins: "Kol bir uçtan kolona, öbür uçtan kasanın yan duvarına cıvatalanır.", connects: ["ayak", "ust_bas_kasasi"],
      source: { names: ["Gama kamera dedektör kolu", "Gamma camera detector arm"], spec: "Cihaz modeline özeldir.", search: ["gamma camera detector arm"], where: WHERE_MED, alt: ALT14 },
      safety: "Kol hareket ederken baş ile masa arasına el koyma." } },
  ust_bas_kasasi: { group: "Dedektör başı", color: "#90e0ef", mass: 70, like: "Fotoğraf makinesinin ışık geçirmeyen gövdesi.", without: "Oda ışığı kristale ve tüplere ulaşır. Sinyal gürültüyle dolar.",
    detail: "Kasanın yan duvarlarında kurşun kalkan vardır. Kalkan yandan gelen ışınları durdurur.",
    make: { mode: "buy", qty: 1, why: "Kasa kurşun kalkan içerir ve ışık sızdırmaz olmalıdır. Cihaz modeline özeldir.",
      joins: "Kasa yan duvarından kola cıvatalanır. Kolimatör kasanın altına vidalanır.", connects: ["kol", "kristal", "kolimator", "bas_kapagi"],
      source: { names: ["Gama kamera dedektör kasası", "Gamma camera detector housing"], spec: "Cihaz modeline özeldir.", search: ["gamma camera detector head"], where: WHERE_MED, alt: ALT14 },
      safety: "Kasada kurşun vardır. Kurşunlu parçaya çıplak elle dokunma; dokunduysan elini yıka." } },
  bas_kapagi: { group: "Dedektör başı", color: "#4895ef", mass: 10, stage: 0, like: "Bir kutunun kapağı.", without: "Işık ve toz kasaya girer.",
    make: { mode: "buy", qty: 1, why: "Kapak ışık sızdırmaz contalıdır. Cihaz modeline özeldir.",
      joins: "Kapak kasanın üst kenarına vidalarla oturur. Önce kapak çıkar.", connects: ["ust_bas_kasasi"],
      source: { names: ["Dedektör başı arka kapağı", "Detector head back cover"], spec: "Cihaz modeline özeldir.", search: ["gamma camera detector cover"], where: WHERE_MED, alt: ALT14 },
      safety: "Kapağı sadece yetkili servis açar. Açıkken oda ışığı tüplere zarar verebilir." } },
  kolimator: { group: "Dedektör başı", color: "#ffb703", mass: 90, stage: 0, like: "Arı peteği gibi delikli kalın bir kurşun levha.", without: "Işınlar her yönden kristale gelir. Kaynağın yeri bulunamaz.",
    detail: "Deliklerin arasındaki ince kurşun duvarlara septa denir. Septa eğik gelen ışını emer. Sadece deliğe paralel gelen ışın kristale ulaşır.",
    make: { mode: "buy", qty: 1, why: "Kolimatör kurşundan hassas dökülür. Çok ağırdır ve kurşun zehirlidir.",
      joins: "Kolimatör kasanın altına kilitlerle takılır. Değişim arabası ile önden kaydırılarak çıkarılır.", connects: ["ust_bas_kasasi"],
      source: { names: ["Gama kamera kolimatörü", "LEHR collimator", "Gamma camera collimator"], spec: "Enerji aralığı (düşük, orta, yüksek) izleyiciye uygun olmalıdır.", search: ["gamma camera collimator LEHR"], where: WHERE_MED, alt: ALT14 },
      safety: "Kolimatör onlarca kilogramdır ve kurşun içerir. Sadece değişim arabasıyla taşı." } },
  kristal: { group: "Dedektör başı", color: "#2a9d8f", mass: 15, stage: 2, like: "Gama ışını çarpınca kısa bir an parlayan cam levha.", without: "Gama ışını görünür ışığa dönmez. Tüpler hiçbir şey görmez.",
    detail: "Gama kamera kristali çoğunlukla talyumla katkılı sodyum iyodürdür (NaI(Tl)). Kristal nemden bozulur. Bu yüzden kapalı bir zarf içindedir.",
    make: { mode: "buy", qty: 1, why: "Kristal özel fırında büyütülür. Nem ve darbeye çok hassastır.",
      joins: "Kristal kasanın tabanına, giriş penceresinin üstüne oturur. Üstüne ışık kılavuzu ve tüpler gelir.", connects: ["ust_bas_kasasi", "fotocogaltici_tupler"],
      source: { names: ["NaI(Tl) sintilasyon kristali", "Sodium iodide scintillation crystal"], spec: "Boyut ve kalınlık dedektör başına uygun olmalıdır.", search: ["NaI(Tl) scintillation crystal"], where: WHERE_MED, alt: ALT14 },
      safety: "Kristal ani sıcaklık değişiminde çatlar. Oda sıcaklığını sabit tut." } },
  fotocogaltici_tupler: { group: "Dedektör başı", color: "#e9c46a", mass: 18, stage: 1, like: "Çok zayıf ışığı duyan ve büyüten gözler.", without: "Kristaldeki ışık elektrik sinyaline dönmez.",
    detail: "Bir ışık parlaması birkaç tüpe birden ulaşır. Tüplerin sinyal oranlarından parlamanın yeri hesaplanır. Bu yönteme Anger mantığı denir. Tüplerin altındaki saydam levhaya ışık kılavuzu denir. Kılavuz ışığı komşu tüplere dağıtır.",
    make: { mode: "buy", qty: 1, why: "Tüp vakumludur ve yüksek gerilimle çalışır. Fabrikada üretilir.",
      joins: "Işık kılavuzu kristalin üstüne optik jel ile yapışır. Tüpler kılavuzun üstüne aynı jel ile yapışır. Kablolar kasanın içindeki kartlara gider.", connects: ["kristal", "ust_bas_kasasi"],
      source: { names: ["Fotoçoğaltıcı tüp", "Photomultiplier tube (PMT)"], spec: "Çap ve dalga boyu kristale uygun olmalıdır.", search: ["photomultiplier tube gamma camera"], where: WHERE_MED, alt: ALT14 },
      safety: "Tüp yüksek gerilimle çalışır. Cihaz açıkken kasayı açma." } },
  masa: { group: "Hasta", color: "#c77dff", mass: 120, stage: 0, like: "Dar ve uzun bir sedye.", without: "Hasta başın altında sabit tutulamaz.",
    make: { mode: "buy", qty: 1, why: "Hasta masası tıbbi onay ister. Tabla ışını az emen malzemeden yapılır.",
      joins: "Masa ayağı zemine oturur. Tabla başın altına uzanır.", connects: ["ayak"],
      source: { names: ["Gama kamera hasta masası", "Nuclear medicine imaging table"], spec: "Taşıma yükü ve dedektör başı ile uyum.", search: ["nuclear medicine imaging table"], where: WHERE_MED, alt: ALT14 },
      safety: "Hastaya verilen izleyici radyoaktiftir. Çekim odasında radyasyon güvenliği kurallarına uy." } },
};

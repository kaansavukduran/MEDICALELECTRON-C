// MODÜL 1 · Alın tipi kızılötesi ateşölçer (tabanca biçimli). Masada yan yatar: sol kabuk altta.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Kurgu "dik" koordinatta yapılır (sap aşağıda, burun +x yönünde, kalınlık z yönünde). Sonra cihaz x ekseni çevresinde
// -90° döner: dik koordinattaki +z yukarı olur. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotZ, screen, part, grp, post, turnDevice, plateWithWindow, shell } from "./lib.js";

export const info = { ad: "Dijital ateşölçer (alın tipi)", modul: 1, klinikte: "Hemşire ve hekim, alından veya kulaktan dokunmadan vücut sıcaklığını ölçer.", parts: {
  kabuk_sol: ["Sol kabuk", "Elektroniği tozdan ve darbeden korur. Kart, pil ve tetik bu kabuğa oturur."], kabuk_sag: ["Sağ kabuk", "Sol kabukla birleşir. Ekran penceresini taşır."],
  bas: ["Ölçüm başı", "Merceği ve sensörü hedefe yöneltir. Yandan gelen ışınımı keser."], mercek: ["Kızılötesi mercek", "Deriden gelen kızılötesi ışınımı sensöre toplar."],
  termopil: ["Termopil sensör", "Kızılötesi ışınımı küçük bir voltaja çevirir. MODÜL 1'deki MLX90614 bu tür bir sensördür."],
  ekran: ["Ekran", "Ölçülen sıcaklığı gösterir."], kart: ["Devre kartı", "Sensör voltajını ölçer, ortam sıcaklığını düzeltir, sonucu hesaplar."],
  pil: ["Pil", "Cihazın tek güç kaynağıdır."], tetik: ["Ölçüm tetiği", "Basınca ölçüm başlar."] } };

// Kabuk ölçüleri (dik koordinat). Sap: x -0.016..0.016, y 0..0.11. Baş: x -0.016..0.07, y 0.11..0.15. Kalınlık z -0.012..0.012.
// G: oturma payı (0,1 mm). Dayanan parça dayandığı yüze 0,1 mm girer. Denetimin iç içe geçme payı 0,5 mm'dir.
// Neden: aralık veya tam teğet temasta denetimin en yakın nokta araması teması kaçırabilir.
const G = 0.0001, T = 0.0015, Z = 0.012, XB = -0.016, XG = 0.016, XF = 0.07, YH = 0.11, YT = 0.15;
// Yarım kabuk: yan levha + kenar duvarları. s = -1 sol (z < 0), +1 sağ (z > 0). Burun ucu (x = XF) açıktır; ölçüm başı oraya oturur.
// Tetik için sap ön duvarında y 0.084..0.106 arasında boşluk vardır.
// Sağ kabuğun levhasında ekran penceresi vardır: x -0.012..0.026, y 0.118..0.142.
function halfShell(s, mat) {
  const g = new THREE.Group(), zp = s * (Z - T / 2), zr = s * (Z - T) / 2, hr = Z - T;
  g.add(box(XG - XB, YH, T, mat, (XB + XG) / 2, YH / 2, zp));
  if (s > 0) g.add(plateWithWindow(XB, XF, YH, YT, -0.012, 0.026, 0.118, 0.142, zp, T, mat));
  else g.add(box(XF - XB, YT - YH, T, mat, (XB + XF) / 2, (YH + YT) / 2, zp));
  g.add(box(T, YT, hr, mat, XB + T / 2, YT / 2, zr)); // arka duvar
  g.add(box(XG - XB - T, T, hr, mat, (XB + XG + T) / 2, T / 2, zr)); // alt (sap tabanı)
  g.add(box(XF - XB - T, T, hr, mat, (XB + XF + T) / 2, YT - T / 2, zr)); // üst
  g.add(box(XF - XG + T, T, hr, mat, (XG + XF - T) / 2, YH + T / 2, zr)); // baş altı
  g.add(box(T, 0.084 - T, hr, mat, XG - T / 2, (0.084 + T) / 2, zr), box(T, YH - 0.106, hr, mat, XG - T / 2, (0.106 + YH) / 2, zr)); // sap önü (tetik boşluğu)
  return g;
}

export function build() {
  const g = new THREE.Group();
  part(g, "kabuk_sol", halfShell(-1, M.white), [0, 0, 0]);
  part(g, "kabuk_sag", halfShell(1, M.white), [0, 0, 0.07]);
  // Ölçüm başı: burun ucuna oturan açık boru (x 0.07..0.095).
  const nose = shell(0.012, 0.0105, 0.025, M.white); nose.rotation.set(0, 0, Math.PI / 2); nose.position.set(XF + 0.0125, 0.13, 0);
  part(g, "bas", nose, [0.05, 0, 0]);
  part(g, "mercek", rotZ(cyl(0.0101, 0.0101, 0.003, M.lens, 0.09, 0.13, 0, 24)), [0.1, 0, 0]);
  // Kart: z -0.006..-0.0045, sol kabuğa 4 dikmeyle oturur. Termopil kartın ön ucunda.
  const kz0 = -0.006, kz1 = -0.0045;
  const kart = grp(box(0.074, 0.032, kz1 - kz0, M.pcb, 0.031, 0.13, (kz0 + kz1) / 2));
  for (const [x, y] of [[-0.004, 0.117], [-0.004, 0.143], [0.064, 0.117], [0.064, 0.143]]) kart.add(rotX90(post(x, -(Z - T), kz0, y)));
  part(g, "kart", kart, [0, 0, 0.035]);
  part(g, "termopil", rotZ(cyl(0.0045, 0.0045, 0.007, M.steel, 0.0645, 0.13, kz1 + 0.0045 - G, 16)), [0, 0, 0.06]);
  // Ekran modülü kartın üstünde, sağ kabuğun penceresine kadar yükselir.
  const ez0 = kz1, ez1 = Z - 0.0003;
  part(g, "ekran", grp(box(0.036, 0.022, ez1 - ez0 - 0.001, M.dark, 0.007, 0.13, (ez0 + ez1 - 0.001) / 2), screen(0.032, 0.018, "temp", 0.007, 0.13, ez1 - 0.0008)), [0, 0, 0.09]);
  part(g, "pil", cyl(0.0052, 0.0052, 0.044, M.blue, 0, 0.045, -(Z - T) + 0.0052 - G, 16), [0, 0, 0.04]);
  part(g, "tetik", box(0.012, 0.02, 0.016, M.blue, XG + 0.001, 0.095, -(Z - T) + 0.008 - G, 0.002), [0, 0, 0.035]);
  return dense(turnDevice(g, [1, 0, 0], -Math.PI / 2, [0, Z, 0]));
}
// Kutu ve silindir yüzeylerini sık üçgene böler. Biçim aynı kalır.
// Neden: denetim (three-mesh-bvh) 32 üçgenden az bir ağı tek yaprak sayar. Bu durumda en yakın nokta araması
// eski bir kutuyla budama yapar ve gerçek temasları kaçırır. Sık ağ bu hatayı önler.
function dense(g) {
  g.traverse((o) => {
    const p = o.isMesh && o.geometry.parameters;
    if (o.geometry?.type === "BoxGeometry") o.geometry = new THREE.BoxGeometry(p.width, p.height, p.depth, 4, 4, 4);
    else if (o.geometry?.type === "CylinderGeometry") o.geometry = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, Math.max(p.radialSegments, 16), 4, p.openEnded);
  });
  return g;
}
// Dikme y yönünde kurulur; kartın dikmesi z yönünde olmalı: (x, y0, y1, z) → z ekseni boyunca.
function rotX90(m) { const y = m.position.y, z = m.position.z; m.rotation.x = Math.PI / 2; m.position.set(m.position.x, z, y); return m; }

const SAFE_BAT = "Pili ters takma. Pil ısınırsa cihazı kapat ve pili çıkar.";
const shellMake = (side) => ({ mode: "diy", difficulty: "orta", time: "2 saat (baskı dahil)", qty: 1,
  why: "Kabuk sadece taşıyıcıdır; elektriksel görevi yoktur. Eğitim modelinde 3B yazıcıyla veya kalın kartonla yapılır.",
  materials: ["PLA filament (yaklaşık 20 g) veya 2 mm mukavva", "M2 vida ve somun (4 adet)"],
  tools: ["3B yazıcı veya maket bıçağı", "Kumpas", "Küçük tornavida"],
  steps: [`${side} kabuğun dış çizgisini 86 × 150 mm L biçiminde çiz.`, "Kenar duvarlarını 10 mm yükseklikte ekle.", "Kart dikmeleri için 4 delik aç.", side === "Sağ" ? "Ekran için 38 × 24 mm pencere aç." : "Pil için sapta 12 mm genişlikte oluk bırak.", "Parçayı bas veya kes. Çapakları zımparala."],
  check: "İki kabuk aralıksız kapanır. Kart dikmeleri deliklere oturur.",
  joins: "Kabuklar birbirine kenar duvarlarından 2 vidayla bağlanır.", connects: side === "Sağ" ? ["kabuk_sol", "ekran"] : ["kabuk_sag", "kart", "pil", "tetik"],
  safety: "Maket bıçağını kendinden uzağa doğru çek." });

export const q = {
  kabuk_sol: { group: "Kabuk", color: "#cfd8e3", mass: 0.025, make: shellMake("Sol"), like: "Bir telefon kılıfının arka yarısı gibi.", without: "Kart ve pil açıkta kalır; düşünce kırılır." },
  kabuk_sag: { group: "Kabuk", color: "#a9bccf", mass: 0.022, stage: 0, make: shellMake("Sağ"), like: "Kapağı pencereli bir kutu.", without: "Ekran ve kart tozlanır." },
  bas: { group: "Optik", color: "#4895ef", mass: 0.004, stage: 1, like: "El fenerinin önündeki boru.", without: "Yandan gelen ısı da ölçüme karışır; sonuç yükselir.",
    make: { mode: "diy", difficulty: "kolay", time: "30 dk", qty: 1, why: "Basit bir borudur. Kızılötesi geçirmeyen her malzeme olur.",
      materials: ["PLA filament (5 g) veya 24 mm çaplı plastik boru"], tools: ["3B yazıcı veya ince dişli testere", "Zımpara"],
      steps: ["Dış çapı 24 mm, iç çapı 21 mm olan boruyu 25 mm uzunlukta kes.", "Bir ucuna mercek için 3 mm derinlikte yuva aç.", "İç yüzü mat siyaha boya."],
      check: "Boru kabuğun burun ucuna boşluksuz oturur. İçinden bakınca termopil ortada görünür.",
      joins: "Kabuğun burun ucuna geçme ile oturur.", connects: ["kabuk_sol", "mercek"], safety: "Boyayı havalandırılan yerde kullan." } },
  mercek: { group: "Optik", color: "#c77dff", mass: 0.002, stage: 0, like: "Büyüteç, ama görünür ışık yerine ısı ışınımını toplar.", without: "Sensör geniş bir alanı görür; alın dışındaki yüzeyler ölçüme karışır.",
    make: { mode: "buy", qty: 1, why: "Kızılötesi geçiren silisyum veya HDPE mercek özel üretimdir. Cam kızılötesini geçirmez.",
      joins: "Ölçüm başının ucundaki yuvaya yapıştırılır.", connects: ["bas"],
      source: { names: ["Fresnel kızılötesi mercek", "IR mercek (8–14 µm)"], spec: "8–14 µm dalga boyunu geçiren mercek", search: ["fresnel IR lens 8-14um", "kızılötesi fresnel mercek"], where: ["Elektronik komponent satıcısı", "Optik malzeme satıcısı"], alt: "MODÜL 1'deki MLX90614 modülünün kendi penceresi vardır; ayrı mercek gerekmez." },
      safety: "Mercek yüzeyine parmakla dokunma; yağ geçirgenliği düşürür." } },
  termopil: { group: "Elektronik", color: "#e9c46a", mass: 0.001, stage: 1, like: "Çok küçük bir ısı ölçer; ısıyı voltaja çevirir.", without: "Cihaz ölçüm yapamaz.", detail: "Termopil seri bağlı ısıl çiftlerden oluşur. Gelen ışınım bir ucu ısıtır; uçlar arası sıcaklık farkı mikrovolt düzeyinde voltaj üretir.",
    make: { mode: "buy", qty: 1, why: "Yarı iletken üretim gerektirir. Evde yapılamaz.",
      joins: "Kartın ön ucuna 4 bacakla lehimlenir.", connects: ["kart", "bas"],
      source: { names: ["MLX90614 kızılötesi sıcaklık sensörü", "Termopil sensör"], spec: "Dijital çıkışlı (I2C) kızılötesi termometre modülü", search: ["MLX90614 modül", "GY-906"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: "MODÜL 1 eğitim kiti bu sensörü kullanır." },
      safety: "Lehimlerken havya ucunu sensör gövdesine değdirme." } },
  kart: { group: "Elektronik", color: "#2a9d8f", mass: 0.008, stage: 2, like: "Cihazın beyni ve hesap makinesi.", without: "Sensör voltajı sıcaklığa çevrilmez.",
    make: { mode: "mod", difficulty: "orta", time: "1 saat", qty: 1, why: "Gerçek cihazın kartı özel tasarımdır. Eğitim modelinde hazır geliştirme kartı uyarlanır.",
      materials: ["ESP32 DevKit V1", "4 adet M2 mesafe parçası (10 mm)", "Jumper kablolar"], tools: ["Havya", "Küçük tornavida"],
      steps: ["ESP32 kartını mesafe parçalarıyla kabuğa sabitle.", "Sensörü I2C hattına (SDA 21, SCL 22) bağla.", "Ekranı aynı I2C hattına bağla.", "MODÜL 1 firmware'ini yükle."],
      check: "Seri ekranda ortam ve nesne sıcaklığı her saniye görünür.",
      joins: "Kart 4 mesafe parçasıyla sol kabuğa vidalanır.", connects: ["kabuk_sol", "termopil", "ekran", "pil", "tetik"],
      source: { names: ["ESP32 DevKit V1"], search: ["ESP32 DevKit V1"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Vücuda dokunan devre sadece pille çalışır (B1 kural 1)." } },
  ekran: { group: "Elektronik", color: "#9b5de5", mass: 0.006, stage: 1, like: "Hesap makinesi ekranı.", without: "Sonuç görülmez.",
    make: { mode: "buy", qty: 1, why: "Sıvı kristal veya OLED panel üretimi fabrika işidir.",
      joins: "Kartın üstüne oturur. 4 kabloyla I2C hattına bağlanır.", connects: ["kart", "kabuk_sag"],
      source: { names: ["0,96 inç OLED ekran (SSD1306, I2C)"], search: ["SSD1306 0.96 OLED I2C"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  pil: { group: "Güç", color: "#ef476f", mass: 0.012, stage: 1, like: "Cihazın deposu.", without: "Cihaz çalışmaz.",
    make: { mode: "buy", qty: 1, why: "Pil kimyasal üretimdir. Evde yapılmaz.",
      joins: "Sapın içindeki yuvaya oturur. Yaylı kontaklarla karta bağlanır.", connects: ["kart", "kabuk_sol"],
      source: { names: ["AAA alkalin pil", "LR03"], search: ["AAA pil"], where: ["Market", "Elektronik komponent satıcısı"], alt: "Eğitim kitinde 2 adet AA pil veya bir 18650 hücre kullanılır." },
      safety: SAFE_BAT } },
  tetik: { group: "Kabuk", color: "#f4a261", mass: 0.002, stage: 1, like: "Kapı zili düğmesi.", without: "Ölçüm başlatılamaz.",
    make: { mode: "buy", qty: 1, why: "Mikro anahtar ucuzdur ve hazır alınır. Plastik tetik 3B yazıcıyla basılabilir.",
      joins: "Sapın ön yuvasına oturur. Arkasındaki mikro anahtar 2 kabloyla karta bağlanır.", connects: ["kart", "kabuk_sol"],
      source: { names: ["Mikro anahtar (tact switch, 6 × 6 mm)"], search: ["tact switch 6x6"], where: ["Elektronik komponent satıcısı"] },
      safety: "Anahtarı lehimlerken bacaklarını 3 saniyeden uzun ısıtma." } },
};

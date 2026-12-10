// MODÜL 2 · Parmak tipi nabız oksimetre.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// İki yarım kabuk vardır. Alt yarım: pil, fotodiyot ve alt yastık. Üst yarım: kart, ekran, LED ve üst yastık.
// Arka uçta iki kulak arasında yay durur: arka uçları ayırır, ön çeneleri parmağa bastırır. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotX, rotZ, screen, part, grp, post, tray } from "./lib.js";

export const info = { ad: "Nabız oksimetre (parmak tipi)", modul: 2, klinikte: "Kandaki oksijen doygunluğunu (SpO2) ve nabzı parmaktan, iğnesiz ölçer.", parts: {
  alt_govde: ["Alt gövde", "Pili ve fotodiyotu taşır. Parmak bu yarımın üstüne oturur."], ust_kapak: ["Üst kapak", "Kartı, ekranı ve LED'leri taşır. Yay onu parmağa bastırır."],
  yay: ["Yay", "Kapağı parmağa bastırır. Dış ışığı engeller."], led: ["Kırmızı ve kızılötesi LED", "İki farklı dalga boyunda ışığı sırayla parmaktan geçirir."],
  fotodiyot: ["Fotodiyot", "Parmaktan geçen ışığı ölçer. Kalp her attığında ışık biraz azalır (PPG sinyali)."],
  ekran: ["Ekran", "SpO2 yüzdesini ve nabzı gösterir."], kart: ["Devre kartı", "LED'leri sürer, ışığı örnekler, R oranından SpO2 hesaplar."], pil: ["Piller", "Cihazı şebekeden ayrı çalıştırır."],
  ust_yastik: ["Üst yastık", "Parmağın üstüne değen yumuşak silikon. LED penceresi vardır."], alt_yastik: ["Alt yastık", "Parmağın altına değen yumuşak silikon. Fotodiyot penceresi vardır."] } };

// Yatay levha (xz düzleminde) ve dikdörtgen pencere. Levha 4 kutudan kurulur.
function hplate(x0, x1, z0, z1, wx0, wx1, wz0, wz1, y0, y1, mat) {
  const g = new THREE.Group(), h = y1 - y0, y = (y0 + y1) / 2;
  const add = (a, b, c, d) => { if (b - a > 1e-5 && d - c > 1e-5) g.add(box(b - a, h, d - c, mat, (a + b) / 2, y, (c + d) / 2)); };
  add(x0, x1, z0, wz0); add(x0, x1, wz1, z1); add(x0, wx0, wz0, wz1); add(wx1, x1, wz0, wz1);
  return g;
}

const W = 0.06, D = 0.035, T = 0.0015;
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
export function build() {
  const g = new THREE.Group();
  // Alt yarım: y 0..0.016, üstü açık tepsi. Arkada yay kulağı.
  part(g, "alt_govde", grp(tray(W, 0.016, D, T, M.shell, 0, 0.008, 0), box(0.006, 0.008, 0.012, M.shell, -0.033, 0.012, 0)), [0, 0, 0]);
  part(g, "pil", grp(rotZ(cyl(0.005, 0.005, 0.044, M.yellow, 0, T + 0.005, -0.0085, 18)), rotZ(cyl(0.005, 0.005, 0.044, M.yellow, 0, T + 0.005, 0.0085, 18))), [0, 0.022, 0]);
  part(g, "fotodiyot", grp(box(0.006, 0.004, 0.006, M.chip, 0.005, 0.0155, 0), post(0.005, T, 0.0135, 0, M.pcb, 0.0015)), [0, 0.03, 0]);
  part(g, "alt_yastik", hplate(-W / 2, W / 2, -D / 2, D / 2, 0.0015, 0.0085, -0.0035, 0.0035, 0.016, 0.018, M.rubber), [0, 0.003, -0.05]);
  // Üst yarım: y 0.023..0.041, altı açık kapak. Üst yüzde ekran penceresi.
  const top = new THREE.Group(), yb = 0.023, yt = 0.041;
  top.add(box(T, yt - yb - T, D, M.blue, -W / 2 + T / 2, (yb + yt - T) / 2, 0), box(T, yt - yb - T, D, M.blue, W / 2 - T / 2, (yb + yt - T) / 2, 0));
  top.add(box(W - 2 * T, yt - yb - T, T, M.blue, 0, (yb + yt - T) / 2, -D / 2 + T / 2), box(W - 2 * T, yt - yb - T, T, M.blue, 0, (yb + yt - T) / 2, D / 2 - T / 2));
  top.add(hplate(-W / 2, W / 2, -D / 2, D / 2, -0.0155, 0.0155, -0.0105, 0.0105, yt - T, yt, M.blue));
  top.add(box(0.006, 0.007, 0.012, M.blue, -0.033, 0.0265, 0));
  part(g, "ust_kapak", top, [0, 0.06, 0]);
  part(g, "yay", cyl(0.0025, 0.0025, 0.007, M.steel, -0.033, 0.0195, 0, 14), [-0.03, 0, 0]);
  part(g, "ust_yastik", hplate(-W / 2 + T, W / 2 - T, -D / 2 + T, D / 2 - T, 0.0025, 0.0075, -0.0065, 0.0065, 0.023, 0.025, M.rubber), [0, 0.004, 0.05]);
  part(g, "led", grp(box(0.012, 0.0015, 0.016, M.pcb, 0.005, 0.02575, 0), box(0.004, 0.0015, 0.004, M.ledRed, 0.005, 0.02425, -0.004), box(0.004, 0.0015, 0.004, M.ledIr, 0.005, 0.02425, 0.004)), [0, 0.035, 0]);
  const kart = grp(box(0.052, 0.0015, 0.03, M.pcb, 0, 0.03075, 0));
  for (const [x, z] of [[-0.023, -0.012], [0.023, -0.012], [-0.023, 0.012], [0.023, 0.012]]) kart.add(post(x, 0.025, 0.03, z, M.zinc, 0.0015));
  part(g, "kart", kart, [0, 0.01, -0.05]);
  part(g, "ekran", grp(box(0.03, 0.009, 0.02, M.dark, 0, 0.036, 0), rotX(screen(0.027, 0.017, "spo2", 0, 0.0407, 0), -Math.PI / 2)), [0, 0.012, 0.05]);
  return dense(g);
}

const ESD = "Kartı tutmadan önce topraklı bir metale dokun. Statik elektrik çipi bozabilir.";
const SRC_KIT = "MODÜL 2 eğitim kiti MAX30102 modülü kullanır. Modülde LED'ler ve fotodiyot tek pakettedir.";
const pad = (name, win) => ({ mode: "diy", difficulty: 2, time: "1 saat (kalıp ve kuruma dahil)", qty: 1,
  why: "Yastık basit bir silikon levhadır. Ev tipi kalıp silikonuyla dökülür.",
  materials: ["İki bileşenli kalıp silikonu (yaklaşık 10 g, koyu renk)", "Karton veya 3B baskı kalıp (60 × 35 × 2 mm)"],
  tools: ["Plastik karıştırma kabı", "Maket bıçağı", "Cetvel"],
  steps: ["60 × 35 mm iç ölçülü, 2 mm derin bir kalıp hazırla.", `${win} için kalıba 7 × 7 mm bir takoz koy.`, "Silikonu talimatına göre karıştır ve kalıba dök.", "Silikon donunca levhayı çıkar ve kenarları kes."],
  check: "Levha kabuğa boşluksuz oturur. Penceresi sensörün tam üstündedir.",
  joins: `${name} kabuğun açık yüzüne oturur. Kenarlarından ince bir silikon yapıştırıcıyla tutturulur.`,
  safety: "Silikonu havalandırılan yerde karıştır. Eldiven kullan." });

export const q = {
  alt_govde: { group: "Kabuk", color: "#cfd8e3", mass: 0.010, stage: 0, like: "Bir mandalın alt çenesi.", without: "Pil ve fotodiyot açıkta kalır. Parmak düzgün oturmaz.",
    detail: "Arka uçtaki kulak, yayın alt ucunu taşır. Alt yarım masaya oturan tek parçadır.",
    make: { mode: "diy", difficulty: 2, time: "2 saat (baskı dahil)", qty: 1, why: "Kabuk sadece taşıyıcıdır. Elektriksel görevi yoktur.",
      materials: ["PLA filament (yaklaşık 10 g)", "M2 vida (2 adet)"], tools: ["3B yazıcı", "Kumpas", "Zımpara"],
      steps: ["60 × 35 × 16 mm ölçülü, üstü açık bir kutu çiz.", "Duvar kalınlığını 1,5 mm yap.", "Arka duvara 6 × 8 × 12 mm bir yay kulağı ekle.", "Parçayı bas ve çapaklarını zımparala."],
      check: "İki AAA pil yan yana içine sığar. Pil kutunun üst kenarını geçmez.",
      joins: "Alt yastık üstüne oturur. Yay arka kulağa dayanır.", connects: ["pil", "fotodiyot", "alt_yastik", "yay"],
      safety: "Sıcak baskı tablasına dokunma." } },
  pil: { group: "Güç", color: "#ef476f", mass: 0.023, stage: 7, like: "Cihazın deposu.", without: "Cihaz çalışmaz.",
    make: { mode: "buy", qty: 2, why: "Pil kimyasal üretimdir. Evde yapılmaz.",
      joins: "Alt gövdenin tabanına yan yana yatar. Yaylı kontaklarla karta bağlanır.", connects: ["alt_govde", "kart"],
      source: { names: ["AAA alkalin pil", "LR03"], spec: "1,5 V, iki adet seri bağlanır: toplam 3 V.", search: ["AAA alkalin pil", "LR03 pil"], where: ["Market", "Elektronik komponent satıcısı"],
        alt: "MODÜL 2 eğitim kiti 4 adet AA pil veya bir 18650 hücre kullanır (B1 kural 1)." },
      safety: "Pili ters takma. Pil ısınırsa cihazı kapat ve pili çıkar." } },
  fotodiyot: { group: "Optik", color: "#e9c46a", mass: 0.0005, stage: 5, like: "Çok küçük bir ışık ölçer.", without: "Parmaktan geçen ışık ölçülmez. SpO2 hesaplanamaz.",
    detail: "Fotodiyot gelen ışıkla orantılı küçük bir akım üretir. Kart bu akımı voltaja çevirir ve örnekler.",
    make: { mode: "buy", qty: 1, why: "Fotodiyot yarı iletken üretimdir. Evde yapılmaz.",
      joins: "Bir dikme üstünde alt yastığın penceresine oturur. İnce kabloyla karta bağlanır.", connects: ["alt_yastik", "alt_govde", "kart"],
      source: { names: ["Fotodiyot", "Photodiode (silikon)"], spec: "Kırmızı (yaklaşık 660 nm) ve kızılötesi (yaklaşık 880–940 nm) ışığa duyarlı olmalı.", search: ["silicon photodiode 940nm", "MAX30102 modül"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: SRC_KIT },
      safety: ESD } },
  alt_yastik: { group: "Kabuk", color: "#52b788", mass: 0.002, stage: 6, like: "Mandalın lastik ağzı.", without: "Parmak kayar. Dış ışık fotodiyota ulaşır ve ölçüm bozulur.",
    make: pad("Alt yastık", "Fotodiyot penceresi") },
  ust_kapak: { group: "Kabuk", color: "#4895ef", mass: 0.009, stage: 0, like: "Bir mandalın üst çenesi.", without: "Kart ve ekran açıkta kalır. Kapak parmağa bastırmaz.",
    make: { mode: "diy", difficulty: 2, time: "2 saat (baskı dahil)", qty: 1, why: "Kabuk sadece taşıyıcıdır. Elektriksel görevi yoktur.",
      materials: ["PLA filament (yaklaşık 10 g)", "M2 vida (2 adet)"], tools: ["3B yazıcı", "Kumpas", "Zımpara"],
      steps: ["60 × 35 × 18 mm ölçülü, altı açık bir kutu çiz.", "Üst yüzde 31 × 21 mm ekran penceresi aç.", "Arka duvara 6 × 7 × 12 mm bir yay kulağı ekle.", "Parçayı bas ve çapaklarını zımparala."],
      check: "Ekran penceresi ekranın üstüne tam gelir. Kapak alt yarımla aynı hizadadır.",
      joins: "Arka kulağı yayın üst ucuna dayanır. İçine kart, LED ve üst yastık oturur.", connects: ["yay", "kart", "ekran", "ust_yastik"],
      safety: "Sıcak baskı tablasına dokunma." } },
  yay: { group: "Kabuk", color: "#adb5bd", mass: 0.001, stage: 1, like: "Mandal yayı.", without: "Kapak parmağa bastırmaz. Kapak ile parmak arasından dış ışık girer.",
    detail: "Yay arka kulakları birbirinden iter. Bu kuvvet ön çeneleri parmağa kapatır.",
    make: { mode: "buy", qty: 1, why: "Yay çeliği ısıl işlem ister. Hazır yay ucuzdur.",
      joins: "İki kulak arasına sıkışır. Kulaklardaki küçük çıkıntılar yayı ortalar.", connects: ["alt_govde", "ust_kapak"],
      source: { names: ["Basma yayı", "Compression spring"], spec: "Dış çap yaklaşık 5 mm, boy yaklaşık 7–8 mm, yumuşak yay.", search: ["basma yayı 5 mm", "compression spring 5mm"], where: ["Hırdavat", "Elektronik komponent satıcısı"],
        alt: "Eski bir tükenmez kalemin yayı kısaltılarak kullanılabilir." },
      safety: "Yayı sıkıştırırken yüzünden uzak tut. Yay fırlayabilir." } },
  ust_yastik: { group: "Kabuk", color: "#2a9d8f", mass: 0.002, stage: 4, like: "Mandalın lastik ağzı.", without: "LED ışığı parmağa sızdırmadan ulaşmaz. Parmak kayar.",
    make: pad("Üst yastık", "LED penceresi") },
  led: { group: "Optik", color: "#ef476f", mass: 0.001, stage: 3, like: "İki renkli küçük bir el feneri.", without: "Parmağa ışık gitmez. Ölçüm yapılamaz.",
    detail: "Oksijenli hemoglobin kızılötesini, oksijensiz hemoglobin kırmızıyı daha çok soğurur. İki ışığın oranı (R) SpO2 değerini verir.",
    make: { mode: "buy", qty: 1, why: "LED yarı iletken üretimdir. Evde yapılmaz.",
      joins: "Küçük kartı üst yastığın üstüne yatar. LED'ler pencereden parmağa bakar. Kablosu ana karta gider.", connects: ["ust_yastik", "kart"],
      source: { names: ["Kırmızı LED (yaklaşık 660 nm)", "Kızılötesi LED (yaklaşık 880–940 nm)"], spec: "İki LED aynı noktaya yakın olmalı.", search: ["660nm LED", "940nm IR LED", "MAX30102 modül"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: SRC_KIT },
      safety: "Kızılötesi ışık görünmez. LED'e yakından uzun süre bakma." } },
  kart: { group: "Elektronik", color: "#e76f51", mass: 0.004, stage: 2, like: "Cihazın beyni ve hesap makinesi.", without: "Işık sinyali SpO2 ve nabza çevrilmez.",
    make: { mode: "mod", difficulty: 3, time: "2 saat", qty: 1, why: "Gerçek cihazın kartı özel tasarımdır. Eğitim modelinde hazır geliştirme kartı uyarlanır.",
      materials: ["ESP32 DevKit V1", "MAX30102 sensör modülü", "Jumper kablolar", "4 adet M2 mesafe parçası (5 mm)"], tools: ["Havya", "Küçük tornavida", "Bilgisayar (PlatformIO)"],
      steps: ["MAX30102 modülünü I2C hattına bağla: SDA 21, SCL 22.", "Ekranı aynı I2C hattına bağla.", "MODÜL 2 firmware'ini yükle.", "Kartı mesafe parçalarıyla kabuğa sabitle."],
      check: "Parmağı sensöre koyunca seri ekranda düzenli bir PPG dalgası görünür.",
      joins: "4 mesafe parçasıyla üst yastığın üstüne oturur. LED, fotodiyot, ekran ve pil kablolarla buraya bağlanır.", connects: ["ust_kapak", "led", "fotodiyot", "ekran", "pil"],
      source: { names: ["ESP32 DevKit V1", "MAX30102 nabız oksimetre modülü"], spec: "Modül 3,3 V ile çalışmalı ve I2C çıkışlı olmalı.", search: ["ESP32 DevKit V1", "MAX30102 modül"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: SRC_KIT },
      safety: `${ESD} Vücuda dokunan devre sadece pille çalışır (B1 kural 1).` } },
  ekran: { group: "Elektronik", color: "#9b5de5", mass: 0.003, stage: 1, like: "Saat ekranı.", without: "Sonuç görülmez.",
    make: { mode: "buy", qty: 1, why: "OLED panel üretimi fabrika işidir.",
      joins: "Kartın üstüne oturur. Üst kapağın penceresinden görünür. 4 kabloyla I2C hattına bağlanır.", connects: ["kart", "ust_kapak"],
      source: { names: ["0,96 inç OLED ekran (SSD1306, I2C)"], spec: "I2C arayüzlü, 3,3 V ile çalışan model seç.", search: ["SSD1306 0.96 OLED I2C"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Ekran camını bükme. Kırılan cam keser." } },
};

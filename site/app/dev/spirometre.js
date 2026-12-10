// MODÜL 7 · El tipi spirometre. Masada dik durur; akış borusu gövdenin üstünde yatar.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde önü açık bir kutudur; önüne pencereli ön kapak oturur. Kart arka duvara 4 dikmeyle bağlanır.
// Basınç sensörünün iki ince borusu gövdenin üst yüzündeki yarıklardan geçer ve akış borusuna değer. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotX, rotZ, shadow, screen, part, grp } from "./lib.js";

export const info = { ad: "Spirometre", modul: 7, klinikte: "Hastanın üflediği havanın hacmini ve hızını ölçer. Astım ve KOAH değerlendirmesinde kullanılır.", parts: {
  govde: ["Gövde", "Kartı ve pili taşır."], on_kapak: ["Ön kapak", "Gövdenin önünü kapatır. Ekran penceresi vardır."],
  ekran: ["Ekran", "FEV1 ve FVC değerlerini gösterir."], kart: ["Devre kartı", "Basınç farkını akışa, akışı hacme çevirir."], pil: ["Piller", "Cihazı şebekeden ayrı çalıştırır."],
  akis_borusu: ["Akış borusu", "Hava bu borudan geçer."],
  elek: ["Elek (direnç)", "Akışa küçük bir direnç koyar. Elek önü ve arkası arasında basınç farkı oluşur."],
  basinc_sensoru: ["Diferansiyel basınç sensörü", "Basınç farkını ölçer. Fark, akış hızıyla orantılıdır."], agizlik_filtresi: ["Ağızlık ve filtre", "Tek kullanımlıktır. Mikropların cihaza geçmesini önler."] } };

// Lathe boru: ekseni x yönünde. x0..x1 boyunca, iç ve dış yarıçap.
function pipe(rIn, rOut, x0, x1, y, z, mat, rOut1 = rOut, rIn1 = rIn) {
  const L = x1 - x0, prof = [[rIn, -L / 2], [rOut, -L / 2], [rOut1, L / 2], [rIn1, L / 2], [rIn, -L / 2]].map(([r, h]) => new THREE.Vector2(r, h));
  const m = shadow(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), mat));
  m.rotation.set(0, 0, -Math.PI / 2); m.position.set((x0 + x1) / 2, y, z);
  return m;
}

const W = 0.07, H = 0.15, D = 0.04, T = 0.002, YA = 0.17; // gövde ölçüleri; akış borusu ekseni
export function build() {
  const g = new THREE.Group();
  // Gövde: arka duvar, iki yan duvar, taban, üst yüz (iki boru için iki yarık). Önü açık.
  const z0 = -D / 2, z1 = D / 2 - T; // gövde duvarları z -0.02..0.018; ön kapak 0.018..0.02
  const zm = (z0 + T + z1) / 2, dz = z1 - z0 - T;
  const body = grp(box(W, H, T, M.white, 0, H / 2, z0 + T / 2),
    box(T, H, dz, M.white, -W / 2 + T / 2, H / 2, zm), box(T, H, dz, M.white, W / 2 - T / 2, H / 2, zm),
    box(W - 2 * T, T, dz, M.white, 0, T / 2, zm));
  for (const [a, b] of [[-W / 2 + T, -0.0105], [-0.0055, 0.0055], [0.0105, W / 2 - T]]) body.add(box(b - a, T, dz, M.white, (a + b) / 2, H - T / 2, zm));
  part(g, "govde", body, [0, 0, 0]);
  // Ön kapak: z 0.018..0.02, ekran penceresi x ±0.025, y 0.08..0.12.
  const fr = new THREE.Group(), zf = D / 2 - T / 2;
  fr.add(box(W, 0.08, T, M.white, 0, 0.04, zf), box(W, H - 0.12, T, M.white, 0, (0.12 + H) / 2, zf), box(W / 2 - 0.025, 0.04, T, M.white, -(W / 2 + 0.025) / 2, 0.1, zf), box(W / 2 - 0.025, 0.04, T, M.white, (W / 2 + 0.025) / 2, 0.1, zf));
  part(g, "on_kapak", fr, [0, 0, 0.06]);
  // Kart: arka duvara 4 dikmeyle bağlı dik levha (z -0.012..-0.0105).
  const kart = grp(box(0.06, 0.11, 0.0015, M.pcb, 0, 0.085, -0.01125));
  for (const [x, y] of [[-0.025, 0.035], [0.025, 0.035], [-0.025, 0.135], [0.025, 0.135]]) kart.add(rotX(cyl(0.002, 0.002, 0.006, M.zinc, x, y, -0.015, 10)));
  part(g, "kart", kart, [0, 0, 0.035]);
  part(g, "ekran", grp(box(0.05, 0.04, 0.028, M.dark, 0, 0.1, 0.0035), screen(0.046, 0.034, "spiro", 0, 0.1, 0.019)), [0, 0, 0.04]);
  part(g, "pil", grp(rotZ(cyl(0.007, 0.007, 0.05, M.yellow, 0, T + 0.007, -0.0085, 18)), rotZ(cyl(0.007, 0.007, 0.05, M.yellow, 0, T + 0.007, 0.0075, 18))), [0, 0, 0.05]);
  part(g, "basinc_sensoru", grp(box(0.018, 0.008, 0.016, M.chip, 0, 0.129, -0.0025), cyl(0.002, 0.002, 0.017, M.clear, -0.008, 0.1415, 0, 8), cyl(0.002, 0.002, 0.017, M.clear, 0.008, 0.1415, 0, 8)), [0, 0, 0.05]);
  // Akış borusu: dış yarıçap 20 mm, iç 18 mm, x -0.08..0.08. Alt yüzü gövdenin üstüne değer.
  part(g, "akis_borusu", pipe(0.018, 0.02, -0.08, 0.08, YA, 0, M.clear), [0, 0.05, 0]);
  part(g, "elek", rotZ(cyl(0.0177, 0.0177, 0.002, M.steel, 0, YA, 0, 28)), [0.14, 0, 0]);
  // Ağızlık ve filtre: filtre gövdesi x 0.08..0.12, ağızlık x 0.12..0.15.
  part(g, "agizlik_filtresi", grp(pipe(0.0182, 0.022, 0.08, 0.12, YA, 0, M.white), pipe(0.0125, 0.02, 0.12, 0.15, YA, 0, M.blue, 0.014, 0.011)), [0.1, 0, 0]);
  return g;
}

const ESD = "Kartı tutmadan önce topraklı bir metale dokun. Statik elektrik çipi bozabilir.";
const KIT = "MODÜL 7 eğitim kiti ESP32 DevKit V1 ve bir diferansiyel basınç sensörü modülü kullanır.";
const printMake = (what, size, extra) => ({ mode: "diy", difficulty: 2, time: "2–3 saat (baskı dahil)", qty: 1,
  why: `${what} sadece taşıyıcıdır. 3B yazıcıyla basılır.`,
  materials: ["PLA filament (yaklaşık 40 g)", "M2 vida (4 adet)"], tools: ["3B yazıcı", "Kumpas", "Zımpara"],
  steps: [`${size} ölçülerinde parçayı çiz.`, extra, "Duvar kalınlığını 2 mm yap.", "Parçayı bas ve çapaklarını zımparala."],
  check: "Ön kapak gövdeye boşluksuz oturur. Ekran penceresi ekranın tam önüne gelir." });

export const q = {
  govde: { group: "Kasa", color: "#cfd8e3", mass: 0.08, stage: 0, like: "Önü açık bir kitaplık rafı.", without: "Kart ve pil açıkta kalır. Akış borusunun oturacak yeri kalmaz.",
    make: { ...printMake("Gövde", "70 × 150 × 40 mm, önü açık kutu", "Üst yüze sensör boruları için iki adet 5 mm yarık aç."),
      joins: "Masaya dik oturur. Kart arka duvara vidalanır. Akış borusu üst yüze kelepçeyle bağlanır.", connects: ["on_kapak", "kart", "pil", "akis_borusu", "basinc_sensoru"],
      safety: "Sıcak baskı tablasına dokunma." } },
  on_kapak: { group: "Kasa", color: "#a9bccf", mass: 0.02, stage: 0, like: "Pencereli bir kapı.", without: "İç parçalar tozlanır. Parmak karta değebilir.",
    make: { ...printMake("Ön kapak", "70 × 150 × 2 mm levha", "Levhada 50 × 40 mm ekran penceresi aç."),
      joins: "Gövdenin ön kenarına oturur. 4 vidayla bağlanır.", connects: ["govde", "ekran"],
      safety: "Sıcak baskı tablasına dokunma." } },
  ekran: { group: "Elektronik", color: "#9b5de5", mass: 0.015, stage: 1, like: "Hesap makinesi ekranı.", without: "Sonuç görülmez.",
    make: { mode: "buy", qty: 1, why: "OLED panel üretimi fabrika işidir.",
      joins: "Kartın önüne oturur. Ön kapağın penceresinden görünür. 4 kabloyla I2C hattına bağlanır.", connects: ["kart", "on_kapak"],
      source: { names: ["0,96 inç OLED ekran (SSD1306, I2C)"], spec: "I2C arayüzlü, 3,3 V ile çalışan model seç.", search: ["SSD1306 0.96 OLED I2C"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Ekran camını bükme. Kırılan cam keser. Ekranda \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazısı olur (B1 kural 7)." } },
  kart: { group: "Elektronik", color: "#2a9d8f", mass: 0.015, stage: 3, like: "Cihazın beyni ve hesap makinesi.", without: "Basınç farkı akışa ve hacme çevrilmez.",
    detail: "Kart akışı zamanla toplar (integral). Böylece hacim bulunur. FEV1, ilk 1 saniyede çıkan hacimdir.",
    make: { mode: "mod", difficulty: 3, time: "2 saat", qty: 1, why: "Gerçek cihazın kartı özel tasarımdır. Eğitim modelinde hazır geliştirme kartı uyarlanır.",
      materials: ["ESP32 DevKit V1", "4 adet M2 mesafe parçası (6 mm)", "Jumper kablolar"], tools: ["Havya", "Küçük tornavida", "Bilgisayar (PlatformIO)"],
      steps: ["Kartı mesafe parçalarıyla arka duvara vidala.", "Basınç sensörünü ve ekranı I2C hattına bağla: SDA 21, SCL 22.", "MODÜL 7 firmware'ini yükle.", "Sensörü boru bağlı değilken sıfırla."],
      check: "Boruya üflemeden akış sıfır görünür. Hafifçe üfleyince akış artar.",
      joins: "4 mesafe parçasıyla gövdenin arka duvarına vidalanır.", connects: ["govde", "ekran", "basinc_sensoru", "pil"],
      source: { names: ["ESP32 DevKit V1"], spec: "3,3 V mantık seviyeli kart.", search: ["ESP32 DevKit V1"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: KIT },
      safety: ESD } },
  pil: { group: "Güç", color: "#ef476f", mass: 0.046, stage: 3, like: "Cihazın deposu.", without: "Cihaz çalışmaz.",
    make: { mode: "buy", qty: 2, why: "Pil kimyasal üretimdir. Evde yapılmaz.",
      joins: "Gövdenin tabanındaki yuvaya yan yana oturur. Yaylı kontaklarla karta bağlanır.", connects: ["govde", "kart"],
      source: { names: ["AA alkalin pil", "LR6"], spec: "1,5 V. Gerilim düzenleyiciyle 3,3 V elde edilir.", search: ["AA alkalin pil", "LR6 pil"], where: ["Market", "Elektronik komponent satıcısı"],
        alt: "MODÜL 7 eğitim kiti 4 adet AA pil veya bir 18650 hücre kullanır." },
      safety: "Pili ters takma. Pil ısınırsa cihazı kapat ve pili çıkar." } },
  basinc_sensoru: { group: "Ölçüm", color: "#e9c46a", mass: 0.003, stage: 2, like: "İki ucu olan bir basınç terazisi.", without: "Akış ölçülemez.",
    detail: "Elek, akışa küçük bir direnç koyar. Basınç farkı akış hızıyla orantılıdır (pnömotakograf ilkesi).",
    make: { mode: "buy", qty: 1, why: "Basınç sensörü yarı iletken üretimdir. Evde yapılmaz.",
      joins: "Kartın önüne oturur. İki ince boru, gövdenin üst yarıklarından geçip elekten önce ve sonra akış borusuna girer.", connects: ["kart", "akis_borusu", "govde"],
      source: { names: ["Diferansiyel basınç sensörü modülü", "Differential pressure sensor (düşük aralık)"], spec: "Birkaç yüz Pa aralığında, iki girişli sensör seç. DOĞRULANMADI: aralığı veri sayfasından kontrol et.", search: ["differential pressure sensor module I2C", "diferansiyel basınç sensörü"], where: ["Elektronik komponent satıcısı"], alt: KIT },
      safety: ESD } },
  akis_borusu: { group: "Akış", color: "#4895ef", mass: 0.02, stage: 2, like: "Şeffaf bir pipet, ama kalın.", without: "Hava ölçüm noktasından geçmez.",
    make: { mode: "diy", difficulty: 2, time: "1 saat", qty: 1, why: "Basit bir borudur. Akrilik boru veya 3B baskı olur.",
      materials: ["Akrilik boru (dış çap 40 mm, iç çap 36 mm, 160 mm boy) veya PLA filament"], tools: ["İnce dişli testere", "Matkap (3 mm uç)", "Zımpara"],
      steps: ["Boruyu 160 mm boyda kes.", "Ortadan 10 mm önce ve sonra iki adet 3 mm delik aç.", "Elek için ortada bir yuva aç.", "Kesik uçları zımparala."],
      check: "Boru gövdenin üstüne düz oturur. İki delik sensör borularının tam üstündedir.",
      joins: "Gövdenin üstüne iki kelepçeyle bağlanır. Bir ucuna ağızlık ve filtre geçer.", connects: ["govde", "elek", "basinc_sensoru", "agizlik_filtresi"],
      safety: "Testereyle keserken boruyu mengeneye sıkıştır." } },
  elek: { group: "Akış", color: "#adb5bd", mass: 0.002, stage: 1, like: "Mutfak süzgeci.", without: "Basınç farkı oluşmaz. Akış ölçülemez.",
    make: { mode: "mod", difficulty: 2, time: "30 dk", qty: 1, why: "Elek teli hazır alınır. Daire biçiminde kesilir.",
      materials: ["Paslanmaz çelik elek teli (ince gözlü)", "Silikon yapıştırıcı"], tools: ["Makas", "Pergel", "Eldiven"],
      steps: ["Tel üstüne 35 mm çaplı bir daire çiz.", "Daireyi makasla kes.", "Eleği borunun ortasındaki yuvaya yerleştir.", "Kenarını silikonla sabitle."],
      check: "Elek düz durur. Boruya hafifçe üfleyince sensör farkı artar.",
      joins: "Akış borusunun ortasındaki yuvaya oturur. Kenarından silikonla tutturulur.", connects: ["akis_borusu"],
      source: { names: ["Paslanmaz çelik elek teli", "Stainless steel mesh"], spec: "İnce gözlü, paslanmaz tel.", search: ["paslanmaz elek teli", "stainless steel mesh 100"], where: ["Hırdavat", "Yapı market"] },
      safety: "Tel kenarı keskindir. Eldiven kullan." } },
  agizlik_filtresi: { group: "Hasta bağlantısı", color: "#e76f51", mass: 0.008, stage: 0, like: "Tek kullanımlık bir pipet ucu.", without: "Mikroplar cihaza ve sonraki kişiye geçer.",
    make: { mode: "buy", qty: 1, why: "Bakteri ve virüs filtresi tıbbi sertifika ister. Tek kullanımlık hazır ürün kullanılır.",
      joins: "Akış borusunun ucuna sıkı geçer. Her kişide yenisi takılır.", connects: ["akis_borusu"],
      source: { names: ["Spirometre bakteri/virüs filtresi", "Tek kullanımlık ağızlık"], spec: "Boru çapına uymalı. Akış direnci düşük olmalı.", search: ["spirometre filtresi", "spirometry bacterial viral filter"], where: ["Medikal malzeme satıcısı"],
        alt: "MODÜL 7 eğitim kitinde her kullanıcı kendi ağızlığını kullanır." },
      safety: "Ağızlığı başkasıyla paylaşma. Baş dönmesi olursa üflemeyi durdur." } },
};

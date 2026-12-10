// MODÜL 15 · İnkübatör.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Kabin önü açık, içi boş bir kutudur: taban, tavan bölmesi, arka ve yan duvarlar. Raflar yan duvardaki kızaklara oturur.
// Cam kapı yana, kontrolcü öne, raflar ve iç parçalar ön açıklıktan çıkar. Kabin yerinde kalır. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotX, screen, part, grp } from "./lib.js";

export const info = { ad: "Laboratuvar inkübatörü", modul: 15, klinikte: "Hücre ve mikroorganizma kültürünü sabit sıcaklıkta (çoğunlukla 37 °C) tutar.", parts: {
  kabin: ["Kabin", "Yalıtımlı iç hacim."], cam_kapi: ["Cam kapı", "İçeriyi açmadan izlemeyi sağlar."], raflar: ["Raflar", "Kültür kaplarını taşır."],
  isitici: ["Isıtıcı", "Kabin havasını ısıtır."], fan: ["Fan", "Isıyı eşit dağıtır."], sicaklik_sensoru: ["Sıcaklık sensörü", "İç sıcaklığı ölçer."],
  kontrolcu: ["Kontrolcü (PID)", "Sensör ile hedefi karşılaştırır, ısıtıcıyı ayarlar. MODÜL 15'te bu kontrolü sen yaparsın."] } };

// Dış ölçü 0,50 × 0,55 × 0,45 m. Duvar 0,03 m (yalıtımlı). İç hacim: x ±0,22, y 0,03..0,45, z -0,195..0,225 (ön açık).
// Tavan bölmesi y 0,45..0,55 (elektronik bölmesi).
const W = 0.5, H = 0.55, D = 0.45, T = 0.03, XI = W / 2 - T, Y0 = T, Y1 = 0.45, ZB = -D / 2 + T, ZF = D / 2;
const SH = [0.18, 0.3]; // raf yükseklikleri

export function build() {
  const g = new THREE.Group();
  const kab = grp(
    box(W, T, D, M.white, 0, T / 2, 0), box(W, H - Y1, D, M.white, 0, (Y1 + H) / 2, 0, 0.01),
    box(T, Y1 - Y0, D, M.white, -W / 2 + T / 2, (Y0 + Y1) / 2, 0), box(T, Y1 - Y0, D, M.white, W / 2 - T / 2, (Y0 + Y1) / 2, 0),
    box(W - 2 * T, Y1 - Y0, T, M.white, 0, (Y0 + Y1) / 2, -D / 2 + T / 2));
  // Raf kızakları: yan duvarların iç yüzüne bitişik (kabinle tek parça).
  for (const y of SH) for (const s of [-1, 1]) kab.add(box(0.015, 0.01, 0.36, M.grey, s * (XI - 0.0075), y - 0.004 - 0.005, 0));
  part(g, "kabin", kab, [0, 0, 0]);
  // Cam kapı: ön açıklığı kapatır. Sol kenarından menteşelidir; yana çıkar.
  part(g, "cam_kapi", grp(box(0.44, 0.42, 0.01, M.glass, 0, (Y0 + Y1) / 2, ZF + 0.005), box(0.012, 0.12, 0.02, M.steel, 0.19, 0.24, ZF + 0.02)), [-0.56, 0, 0.12]);
  // Raflar: tel raf; kızakların üstüne oturur, öne çekilerek çıkar.
  part(g, "raflar", grp(...SH.map((y) => box(0.439, 0.008, 0.38, M.steel, 0, y, 0))), [0, 0, 0.47]);
  // Isıtıcı: tabana serili ısıtıcı ped (silikon ısıtıcı) ve üstünde alüminyum dağıtıcı plaka.
  part(g, "isitici", grp(box(0.34, 0.003, 0.28, M.orange, 0, Y0 + 0.0015, -0.02), box(0.36, 0.003, 0.3, M.steel, 0, Y0 + 0.0045, -0.02)), [0, 0, 0.42]);
  // Fan: arka duvara vidalı, tavanın hemen altında.
  part(g, "fan", grp(box(0.12, 0.12, 0.025, M.dark, 0, 0.39, ZB + 0.0125, 0.008), rotX(cyl(0.05, 0.05, 0.006, M.grey, 0, 0.39, ZB + 0.028, 24))), [0, 0, 0.5]);
  // Sıcaklık sensörü: arka duvardan öne uzanan paslanmaz çelik prob.
  part(g, "sicaklik_sensoru", rotX(cyl(0.005, 0.005, 0.06, M.steel, 0.15, 0.39, ZB + 0.03, 10)), [0.0, 0, 0.45]);
  // Kontrolcü: tavan bölmesinin önüne vidalı panel ve ekran.
  part(g, "kontrolcu", grp(box(0.16, 0.07, 0.012, M.dark, 0.1, 0.5, ZF + 0.006, 0.003), screen(0.12, 0.05, "lab", 0.1, 0.5, ZF + 0.0125)), [0.1, 0.05, 0.12]);
  return g;
}

const ELEK = "Elektronik komponent satıcısı", LAB = "Laboratuvar cihazı yetkili satıcısı";
const SEBEKE = "Gerçek inkübatör şebeke gerilimiyle (230 V) çalışır. Kasayı açma. Bakımı sadece yetkili servis yapar.";

export const q = {
  kabin: { group: "Gövde", color: "#adb5bd", mass: 22, order: 0,
    like: "Termos: içteki ısıyı dışarı kaçırmaz.", without: "Isı hızla dışarı kaçar. Sıcaklık sabit kalmaz.",
    detail: "Duvarlar iki metal levha arasında yalıtım köpüğüdür. İç yüz paslanmaz çeliktir; kolay temizlenir. Tavan bölmesinde kontrol kartı durur.",
    make: { mode: "mod", difficulty: 2, time: "2 saat",
      why: "Gerçek kabin fabrika işidir. MODÜL 15 eğitim modelinde küçük bir köpük kutu kabin olur.",
      materials: ["XPS köpük levha (2 cm kalınlık)", "Alüminyum bant", "Köpük için yapıştırıcı"], tools: ["Maket bıçağı", "Cetvel", "Kalem"],
      steps: ["Altı duvarı ölçüp köpükten kes.", "Taban, arka ve yan duvarları yapıştırıcıyla birleştir.", "İç yüzü alüminyum bantla kapla.", "Ön duvarı kapak olarak ayrı bırak.", "Sensör ve kablo için küçük bir delik aç."],
      check: "Kapak kapalıyken kutu ısıyı tutar: ısıtıcı kapandıktan sonra iç sıcaklık birkaç dakika yavaşça düşer.",
      joins: "Raflar yan kızaklara, fan ve sensör arka duvara, ısıtıcı tabana oturur. Kapı sol kenara menteşelidir.", connects: ["cam_kapi", "raflar", "isitici", "fan", "sicaklik_sensoru", "kontrolcu"],
      source: { names: ["XPS köpük levha (ısı yalıtım levhası)"], spec: "2 cm kalınlık yeterlidir. Yanmaz olmayan köpüğü ısıtıcıya değdirme.", search: ["XPS köpük levha 2 cm"], where: ["Yapı market", "Hırdavat"], alt: "Gerçek laboratuvar inkübatörü laboratuvar cihazı satıcısından alınır." },
      safety: "Maket bıçağını kendinden uzağa doğru çek. Isıtıcıyı köpüğe doğrudan değdirme; araya alüminyum plaka koy." } },
  cam_kapi: { group: "Gövde", color: "#90e0ef", mass: 3.0, stage: 0,
    like: "Fırın kapağının camı.", without: "Kültürü görmek için kapı açılır. Her açılışta ısı ve nem kaçar.",
    detail: "Çoğu inkübatörde iç cam kapı ve dış dolu kapı vardır. İç cam kapı açılınca ısı daha az kaçar.",
    make: { mode: "mod", difficulty: 1, time: "30 dk",
      why: "Gerçek cam kapı hazır gelir. Eğitim modelinde şeffaf akrilik levha kapak olur.",
      materials: ["Şeffaf akrilik levha (3 mm)", "Küçük menteşe (2 adet)", "M3 vida ve somun"], tools: ["Akrilik kesme bıçağı", "Matkap (3 mm uç)", "Tornavida"],
      steps: ["Akrilik levhayı kutunun ön ölçüsünde kes.", "Menteşe delikleri için 3 mm delik aç.", "Menteşeleri kutunun sol kenarına vidala.", "Kapağın kenarına ince köpük bant yapıştır."],
      check: "Kapak kapanınca kenarda boşluk kalmaz. Kâğıt şerit kapak ile kutu arasından kolay çekilmez.",
      joins: "Sol kenardan iki menteşeyle kabine bağlanır. Sağ kenarda tutamak vardır.", connects: ["kabin"],
      source: { names: ["Şeffaf akrilik levha (pleksiglas)"], spec: "3 mm kalınlık yeterlidir.", search: ["akrilik levha 3 mm şeffaf"], where: ["Hırdavat", "Lazer kesim atölyesi"], alt: "Gerçek inkübatörün cam kapısı yetkili servisten yedek parça olarak alınır." },
      safety: "Akrilik keserken koruyucu gözlük tak. Kesik kenarı zımparala." } },
  kontrolcu: { group: "Kontrol", color: "#9b5de5", mass: 0.4, stage: 0,
    like: "Klimanın termostatı.", without: "Isıtıcı ya hep açık ya hep kapalı kalır. Sıcaklık hedefte durmaz.",
    detail: "PID (oransal-integral-türevsel) denetim hatayı, hatanın toplamını ve hatanın değişim hızını birlikte kullanır. MODÜL 15'te ESP32 bu hesabı yapar.",
    make: { mode: "mod", difficulty: 3, time: "3 saat",
      why: "Gerçek kontrol kartı özel tasarımdır. Eğitim modelinde ESP32 ve MOSFET kartı kontrolcü olur.",
      materials: ["ESP32 DevKit V1", "MOSFET anahtar kartı (lojik seviye)", "Breadboard", "Jumper kablolar", "Küçük OLED ekran (SSD1306)"], tools: ["Bilgisayar ve USB veri kablosu", "Multimetre", "Küçük tornavida"],
      steps: ["ESP32'yi breadboard'a bas.", "Sensörü ESP32'nin bir giriş pinine bağla.", "MOSFET kartının kapı (gate) girişini bir PWM pinine bağla.", "Isıtıcıyı MOSFET kartının çıkışına bağla.", "MODÜL 15 firmware'ini yükle ve hedefi 37 °C yap."],
      check: "Seri ekranda ölçülen sıcaklık hedefe yaklaşır ve hedef çevresinde ± 0,5 °C içinde kalır.",
      joins: "Panel tavan bölmesinin önüne 4 vidayla bağlanır. Sensör, ısıtıcı ve fan kablosu panele gelir.", connects: ["kabin", "sicaklik_sensoru", "isitici", "fan"],
      source: { names: ["ESP32 DevKit V1", "MOSFET anahtar kartı (lojik seviye)"], spec: "MOSFET kapısı 3,3 V ile tam açılmalı (lojik seviye). Akım sınırı ısıtıcı akımından büyük olmalı.", search: ["ESP32 DevKit V1", "MOSFET modül 3.3V lojik seviye"], where: [ELEK, "Maker mağazası"], alt: "MODÜL 15 eğitim kiti bu kontrolü ESP32 ve MOSFET kartıyla yapar." },
      safety: "Eğitim modelini sadece düşük gerilimle (pil veya 12 V adaptör) çalıştır. " + SEBEKE } },
  raflar: { group: "İç donanım", color: "#2a9d8f", mass: 2.4, stage: 1,
    like: "Buzdolabının tel rafı.", without: "Kültür kapları üst üste yığılır. Hava kapların arasında dolaşmaz.",
    detail: "Raflar tel veya delikli levhadır. Delikler havanın raflar arasından geçmesini sağlar.",
    make: { mode: "diy", difficulty: 1, time: "30 dk", qty: 2,
      materials: ["Delikli alüminyum levha (1 mm) veya tel ızgara", "Köpük kutu için küçük L köşebent (4 adet)"], tools: ["Sac makası", "Eğe", "Cetvel"],
      steps: ["Levhayı kutunun iç genişliğinden 2 mm dar kes.", "Kesik kenarları eğeyle düzelt.", "L köşebentleri yan duvarlara aynı yükseklikte yapıştır.", "Rafı köşebentlerin üstüne yerleştir."],
      check: "Raf yatay durur ve sallanmaz. Raf öne çekilince kolay kayar.",
      joins: "Yan duvarlardaki kızaklara oturur. Öne çekilerek çıkar.", connects: ["kabin"],
      source: { names: ["Delikli alüminyum levha"], search: ["delikli alüminyum levha 1 mm"], where: ["Hırdavat", "Yapı market"] },
      safety: "Sac kenarı keskindir. Keserken iş eldiveni giy." } },
  isitici: { group: "Isı", color: "#e76f51", mass: 0.6, stage: 2,
    like: "Kalorifer peteği.", without: "Kabin ısınmaz. Kültür oda sıcaklığında kalır ve üremez.",
    detail: "Isıtıcı elektrik akımını ısıya çevirir. MOSFET kartı ısıtıcıyı saniyede çok kez açıp kapatır (PWM). Açık kalma oranı ısı gücünü belirler.",
    make: { mode: "buy", qty: 1, why: "Isıtıcı eleman güvenlik testinden geçmiş olmalıdır. Elle sarılan direnç teli aşırı ısınabilir.",
      joins: "Alüminyum plakanın altına yapışır. Plaka kabin tabanına oturur. Kablosu MOSFET kartının çıkışına gider.", connects: ["kabin", "kontrolcu"],
      source: { names: ["Silikon ısıtıcı ped (düşük gerilim)", "PTC ısıtıcı eleman (düşük gerilim)", "Alüminyum soğutucu plaka"], spec: "Gerilimi güç hattına uysun (örnek 12 V). PTC ısıtıcı belli bir sıcaklıkta akımı kendiliğinden azaltır. Güç seçimi modülde kesinleşir (ÖNERİ).", search: ["PTC ısıtıcı 12V", "silikon ısıtıcı ped 12V"], where: [ELEK, "Maker mağazası"], alt: "MODÜL 15 eğitim kiti PTC ısıtıcı ve alüminyum plaka kullanır." },
      safety: "Isıtıcı sadece kutunun içinde çalışır. Vücuda ısı veren model yapılmaz (B1 kural 3). Çalışırken plakaya dokunma; yakabilir." } },
  fan: { group: "Isı", color: "#f4a261", mass: 0.15, stage: 2,
    like: "Fırının fanı.", without: "Kabin katmanlaşır: üst sıcak, alt soğuk kalır. Raflardaki kültürler farklı sıcaklıkta kalır.",
    make: { mode: "buy", qty: 1, why: "Fanın motoru fabrikada üretilir.",
      joins: "Arka duvara 4 vidayla bağlanır. Kablosu kontrolcüye gider.", connects: ["kabin", "kontrolcu"],
      source: { names: ["Küçük DC fan (40 mm)", "Kutu fanı (12 V)"], spec: "Gerilimi güç hattına uysun.", search: ["40 mm DC fan 12V"], where: [ELEK], alt: "MODÜL 15 eğitim kiti 40 mm DC fan kullanır." },
      safety: "Fan dönerken kanatlarına parmak sokma." } },
  sicaklik_sensoru: { group: "Kontrol", color: "#4895ef", mass: 0.02, stage: 2,
    like: "Termometre.", without: "Kontrolcü kör kalır. Isıtıcı hedefi bilemez.",
    detail: "Sensör kabin havasının sıcaklığını ölçer. Kalibrasyonu referans bir termometreyle karşılaştırarak yap.",
    make: { mode: "buy", qty: 1, why: "Sensör çipi fabrikada üretilir ve kalibre edilir.",
      joins: "Arka duvardaki delikten geçer. Kablosu kontrolcünün giriş pinine bağlanır.", connects: ["kabin", "kontrolcu"],
      source: { names: ["Dijital sıcaklık sensörü (kablolu, su geçirmez)", "Örnek: DS18B20"], spec: "Seçim modülde kesinleşir (ÖNERİ). Kalibrasyonu referans termometreyle yap.", search: ["DS18B20 su geçirmez"], where: [ELEK], alt: "MODÜL 15 eğitim kiti kablolu bir dijital sensör kullanır." },
      safety: "Sensörü ısıtıcı plakaya değdirme. Okuma yanlış olur ve ısıtıcı kapanmaz." } },
};

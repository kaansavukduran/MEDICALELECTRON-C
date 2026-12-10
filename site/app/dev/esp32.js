// MODÜL 0 · ESP32 DevKit V1 geliştirme kartı.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Kart masada pin bacaklarının üstünde durur (gerçek DevKit de böyle durur veya breadboard'a takılır).
// Pinler yerinde kalan taşıyıcıdır. Kart ve bileşenler yukarı ayrılır. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, part, grp } from "./lib.js";

export const info = { ad: "ESP32 DevKit V1 kartı", modul: 0, klinikte: "Bu depodaki her eğitim modelinin beyni. Ölçer, hesaplar, Wi-Fi ve Bluetooth ile veri gönderir.", parts: {
  kart: ["Devre kartı", "Bileşenleri ve bakır yolları taşır."], modul: ["ESP32 modülü", "İşlemci, bellek ve radyo. Metal kapak gürültüyü azaltır."], anten: ["Anten", "Wi-Fi ve Bluetooth sinyalini yayar."],
  usb_soketi: ["USB soketi", "Program yükleme ve seri port. Vücuda bağlıyken takılı olmaz (B1 kural 2)."], usb_cipi: ["USB-seri çipi", "USB'yi işlemcinin seri portuna çevirir (CP210x veya CH340)."],
  regulator: ["Voltaj regülatörü", "5 V girişi 3,3 V'a indirir."], dugmeler: ["BOOT ve EN düğmeleri", "EN yeniden başlatır. BOOT program yükleme moduna geçirir."],
  led: ["Mavi LED", "GPIO 2'ye bağlıdır. İlk program bu LED'i yakar."], pinler: ["Pin header", "38 bacak: güç, toprak, GPIO, ADC girişleri."] } };

// Ölçüler: kart 28 × 52 mm, 1,6 mm kalınlık. Kartın alt yüzü y = 0,010 (pin header gövdesinin üstü).
const KB = 0.010, KT = 0.0016, TOP = KB + KT;

export function build() {
  const g = new THREE.Group();
  // Pin header: iki sıra, 19'ar bacak, 2,54 mm aralık. Plastik gövde kartın altına değer; bacak ucu masaya değer.
  const pins = new THREE.Group();
  for (const x of [-0.0127, 0.0127]) for (let i = 0; i < 19; i++) {
    const z = -0.0229 + i * 0.00254;
    pins.add(box(0.0025, 0.0025, 0.0025, M.black, x, KB - 0.00125, z));
    pins.add(box(0.0011, 0.0085, 0.0011, M.gold, x, 0.00425, z));
  }
  part(g, "pinler", pins, [0, 0, 0]);
  part(g, "kart", box(0.028, KT, 0.052, M.black, 0, KB + KT / 2, 0), [0, 0.03, 0]);
  // ESP32 modülü: mavi alt kart (anten bölümü hariç) + metal kapak.
  part(g, "modul", grp(box(0.018, 0.001, 0.0195, M.blue, 0, TOP + 0.0005, -0.00775), box(0.016, 0.0028, 0.017, M.steel, 0, TOP + 0.001 + 0.0014, -0.0075)), [0, 0.05, -0.02]);
  // Anten: modülün kapaksız ucu. Bakır yol zikzak biçimindedir (ince altın şerit).
  const ant = grp(box(0.018, 0.0011, 0.006, M.blue, 0, TOP + 0.00055, -0.0205));
  for (let i = 0; i < 5; i++) ant.add(box(0.0006, 0.0001, 0.0045, M.gold, -0.006 + i * 0.003, TOP + 0.00115, -0.0205));
  part(g, "anten", ant, [0, 0.06, -0.05]);
  part(g, "usb_soketi", box(0.008, 0.003, 0.006, M.steel, 0, TOP + 0.0015, 0.0235), [0, 0.05, 0.04]);
  part(g, "usb_cipi", box(0.005, 0.0012, 0.005, M.chip, 0.004, TOP + 0.0006, 0.013), [0.025, 0.05, 0.01]);
  part(g, "regulator", box(0.0065, 0.0016, 0.0035, M.chip, -0.006, TOP + 0.0008, 0.016), [-0.025, 0.05, 0.01]);
  part(g, "dugmeler", grp(box(0.004, 0.0015, 0.003, M.zinc, -0.009, TOP + 0.00075, 0.021), box(0.004, 0.0015, 0.003, M.zinc, 0.009, TOP + 0.00075, 0.021)), [0, 0.07, 0.03]);
  part(g, "led", box(0.0016, 0.0011, 0.0011, M.ledBlue, 0.007, TOP + 0.00055, 0.006), [0.02, 0.06, -0.005]);
  return g;
}

const ELEK = "Elektronik komponent satıcısı", MAKER = "Maker mağazası";
const STATIK = "Karta dokunmadan önce topraklı bir metal yüzeye dokun. Statik elektrik çipi bozabilir.";
const LEHIM = "Havya ucu yaklaşık 350 °C'tur. Ucu sadece standa koy. Lehim dumanını soluma.";
const kitAlt = "MODÜL 0'da ESP32 DevKit V1 kartı hazır alınır. Bu parça kartın üstünde lehimli gelir.";

export const q = {
  pinler: { group: "Bağlantı", color: "#e9c46a", mass: 0.002, order: 0,
    like: "Bir tarağın dişleri: her diş ayrı bir kabloya gider.", without: "Kart breadboard'a takılamaz. Sensör ve ekran bağlanamaz.",
    detail: "Bacak aralığı 2,54 mm'dir (0,1 inç). Breadboard delikleri de aynı aralıktadır. İki sıra arası breadboard'un orta kanalını aşar.",
    make: { mode: "mod", difficulty: 2, time: "30 dk", qty: "2 sıra × 19 bacak",
      why: "Pin header hazır alınır. Kart çıplak gelirse header'ı sen lehimlersin.",
      materials: ["Erkek pin header şeridi (2,54 mm, 19 bacak, 2 adet)", "Lehim teli (0,8 mm, kurşunsuz)"], tools: ["Havya", "Breadboard (header'ı düz tutmak için)", "Yan keski"],
      steps: ["Header şeritlerini 19 bacak boyunda kes.", "Şeritleri breadboard'a 25,4 mm arayla bas.", "Kartı bacakların üstüne oturt.", "Her sıranın iki uç bacağını önce lehimle.", "Kartın düz durduğunu kontrol et. Sonra kalan bacakları lehimle."],
      check: "Her lehim parlak ve koni biçimindedir. Multimetre süreklilik kipinde komşu iki bacak arasında ses vermez.",
      joins: "Bacaklar kartın deliklerinden geçer ve üstten lehimlenir. Plastik gövde kartın altına değer.", connects: ["kart"],
      source: { names: ["Erkek pin header (male header)", "2,54 mm pin header şerit"], spec: "Aralık 2,54 mm olmalı. Tek sıra, düz bacaklı.", search: ["2.54mm erkek pin header", "male pin header 40 pin"], where: [ELEK, MAKER], alt: kitAlt },
      safety: LEHIM } },
  kart: { group: "Taşıyıcı", color: "#2a9d8f", mass: 0.004, stage: 2,
    like: "Bir şehrin yol haritası: bakır yollar bileşenleri birbirine bağlar.", without: "Bileşenler birbirine bağlanamaz; kart çalışmaz.",
    detail: "PCB (baskılı devre kartı), cam elyaf levha üstüne bakır yol basılarak yapılır. Bu kart çok katmanlıdır.",
    make: { mode: "buy", qty: 1, why: "Çok katmanlı PCB ve küçük yüzey montaj lehimi fabrika işidir. Kart bütün olarak hazır alınır.",
      joins: "Bütün bileşenler karta fabrikada lehimlidir. Kart pin header'ın üstüne oturur.", connects: ["pinler", "modul", "usb_soketi", "usb_cipi", "regulator", "dugmeler", "led"],
      source: { names: ["ESP32 DevKit V1", "ESP32 geliştirme kartı (ESP-WROOM-32)"], spec: "Kartın 30 veya 38 bacaklı sürümü vardır. Breadboard'a sığması için genişliğe bak. USB-seri çipini (CP210x veya CH340) not et; bilgisayara sürücü gerekebilir.", search: ["ESP32 DevKit V1", "ESP32 WROOM-32 geliştirme kartı"], where: [ELEK, MAKER], alt: "MODÜL 0 eğitim kiti bu kartı kullanır." },
      safety: STATIK } },
  modul: { group: "Hesap", color: "#e76f51", mass: 0.003, stage: 0,
    like: "Bilgisayarın kasası gibi: işlemci, bellek ve radyo tek metal kutuda.", without: "Kart hiçbir hesap yapamaz.",
    detail: "Metal kapağın altında ESP32 çipi, 4 MB flash bellek ve kristal vardır. Çip iki çekirdeklidir.",
    make: { mode: "buy", qty: 1, why: "İşlemci yarı iletken fabrikasında üretilir. Modül ayrıca radyo izni testinden geçer.",
      joins: "Modülün kenar bacakları karta yüzey montajla lehimlidir.", connects: ["kart", "anten"],
      source: { names: ["ESP-WROOM-32 modülü", "ESP32 modülü"], spec: "Tek başına modül almak yerine hazır DevKit kartı al. Modülü elle lehimlemek uzmanlık ister.", search: ["ESP-WROOM-32"], where: [ELEK], alt: kitAlt },
      safety: STATIK } },
  anten: { group: "Hesap", color: "#f4a261", mass: 0.0005, stage: 0,
    like: "Radyonun teli; burada kartın üstüne basılı bakır bir yoldur.", without: "Wi-Fi ve Bluetooth bağlantısı kurulamaz. Veri kablosuz gitmez.",
    detail: "Anten bakır yolun zikzak biçimidir (PCB anteni). Altında ve çevresinde metal olmamalıdır. Yoksa menzil düşer.",
    make: { mode: "buy", qty: 1, why: "Anten modülün kartına basılıdır. Ayrı yapılmaz; biçimi frekansa göre hesaplanmıştır.",
      joins: "Modülün kartının bir parçasıdır. Ayrı bağlantısı yoktur.", connects: ["modul"],
      source: { names: ["PCB anten (ESP-WROOM-32 üstünde)"], spec: "Harici anten gerekirse U.FL soketli modül sürümünü seç.", search: ["ESP32 PCB anten", "ESP32 U.FL anten"], where: [ELEK], alt: kitAlt },
      safety: "Anteni metal kutu içine kapatma. Bağlantı kopar ve veri gitmez." } },
  usb_soketi: { group: "Güç ve USB", color: "#4895ef", mass: 0.001, stage: 0,
    like: "Telefon şarj girişi.", without: "Kart programlanamaz. Kart USB'den beslenemez.",
    make: { mode: "buy", qty: 1, why: "Soket hazır üretilir. Karta fabrikada lehimlidir.",
      joins: "Soket karta lehimlidir. Kablo takılır ve çıkarılır.", connects: ["kart", "usb_cipi", "regulator"],
      source: { names: ["Mikro USB soket", "USB-C soket (yeni sürümler)"], spec: "Kartının soket türüne uyan veri kablosu al. Sadece şarj kablosu veri taşımaz.", search: ["mikro USB veri kablosu", "USB-C veri kablosu"], where: [ELEK, MAKER], alt: kitAlt },
      safety: "Vücuda bağlıyken USB kablosu bilgisayara takılı olmaz (B1 kural 2). Veri Bluetooth veya Wi-Fi ile gider." } },
  usb_cipi: { group: "Güç ve USB", color: "#90e0ef", mass: 0.0003, stage: 0,
    like: "Bir tercüman: bilgisayarın USB dilini işlemcinin seri port diline çevirir.", without: "Bilgisayar kartı görmez. Program yüklenmez.",
    detail: "Seri port (UART), veriyi tek hattan bit bit gönderir. Çip CP210x ise CP210x sürücüsü, CH340 ise CH340 sürücüsü gerekir.",
    make: { mode: "buy", qty: 1, why: "Yarı iletken çiptir. Karta fabrikada lehimlidir.",
      joins: "Karta yüzey montajla lehimlidir.", connects: ["kart", "usb_soketi", "modul"],
      source: { names: ["CP2102 USB-UART çipi", "CH340 USB-seri çipi"], spec: "Bilgisayar kartı görmezse çipin sürücüsünü kur.", search: ["CP210x sürücü", "CH340 sürücü"], where: [ELEK], alt: kitAlt },
      safety: STATIK } },
  regulator: { group: "Güç ve USB", color: "#ef476f", mass: 0.0003, stage: 0,
    like: "Bir basınç düşürücü vana: 5 V girer, 3,3 V çıkar.", without: "ESP32 5 V ile beslenir ve bozulur.",
    detail: "Lineer regülatör (LDO) fazla gerilimi ısıya çevirir. Bu yüzden VIN pinine 12 V verme; regülatör ısınır.",
    make: { mode: "buy", qty: 1, why: "Yarı iletken çiptir. Karta fabrikada lehimlidir.",
      joins: "Karta yüzey montajla lehimlidir.", connects: ["kart", "usb_soketi", "modul"],
      source: { names: ["3,3 V LDO regülatör", "Örnek: AMS1117-3.3"], spec: "Kartın 3V3 pininden en çok birkaç yüz mA çek. Fazlası için ayrı regülatör kullan.", search: ["AMS1117 3.3V"], where: [ELEK], alt: kitAlt },
      safety: "Regülatör ısınırsa kartın beslemesini kes. 3V3 pinini toprağa kısa devre yapma." } },
  dugmeler: { group: "Kullanıcı", color: "#9b5de5", mass: 0.0005, stage: 0,
    like: "Bilgisayarın yeniden başlat düğmesi.", without: "Kart takılınca yeniden başlatılamaz. Bazı kartlarda program yükleme olmaz.",
    detail: "EN düğmesi kartı yeniden başlatır. BOOT basılıyken EN'e basılırsa kart program yükleme kipine geçer.",
    make: { mode: "buy", qty: 2, why: "Mikro düğme hazır ve ucuzdur. Karta lehimli gelir.",
      joins: "Karta yüzey montajla lehimlidir.", connects: ["kart", "modul"],
      source: { names: ["Mikro buton (tact switch)", "SMD tact switch"], spec: "Yük yüklenmezse BOOT'u basılı tut, sonra yüklemeyi başlat.", search: ["SMD tact switch"], where: [ELEK], alt: kitAlt },
      safety: "Düğmelere metal uçla basma. Komşu bacaklar kısa devre olabilir." } },
  led: { group: "Kullanıcı", color: "#c77dff", mass: 0.0001, stage: 0,
    like: "Bir gösterge lambası.", without: "İlk programın çalıştığı gözle görülmez.",
    detail: "LED, GPIO 2 bacağına bir dirençle bağlıdır. digitalWrite(2, HIGH) LED'i yakar.",
    make: { mode: "buy", qty: 1, why: "LED yarı iletkendir. Karta fabrikada lehimlidir.",
      joins: "Karta yüzey montajla lehimlidir. Bir direnç akımı sınırlar.", connects: ["kart", "modul"],
      source: { names: ["SMD LED (0603, mavi)"], spec: "Harici LED eklersen 220 Ω direnç kullan.", search: ["5 mm LED 220 ohm direnç seti"], where: [ELEK], alt: kitAlt },
      safety: "Harici LED'i dirençsiz bağlama. LED ve pin bozulur." } },
};

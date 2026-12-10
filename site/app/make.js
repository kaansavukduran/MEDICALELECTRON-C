// Yapım atölyesi: her parçanın yapım ve temin verisi (exploded-3d-q "make" alanı).
// Kaynak kuralı: mağaza adı, fiyat ve bağlantı yok. "where" alanı satıcı türüdür. Model kodları "Örnek:" ile yazılır.
// Anahtar sırası (kits.js): "<kit>.<parça>" > makeKey > parça kodu (C-P..) > parça kimliği.
// joins boşsa parçanın "step" metni (rehberdeki montaj adımı) kullanılır. safety boşsa parçanın "warn" metni kullanılır.
// Modülü yazılmamış kitlerin (durum: "oneri") parça seçimi ÖNERİ'dir.

const ELEK = "Elektronik komponent mağazaları";
const PAZAR = "Büyük çevrim içi pazar yerleri";
const HIRDAVAT = "Hırdavat";
const HOBI = "RC model ve hobi mağazaları";
const MEDIKAL = "Medikal malzeme satıcıları";
const BASKI = "3B baskı hizmeti veren atölyeler";
const LAZER = "Lazer kesim atölyeleri";
const LITYUM = "Lityum hücre: kısa devre yangın çıkarır. Hücreyi şişmiş, ezik veya ısınmışsa kullanma. Şarjı sadece uygun şarj cihazıyla, gözetim altında yap.";
const STATIK = "Kartı kenarından tut. Pinlere dokunmadan önce topraklı bir metale dokun (statik elektrik çipi bozar).";

const buy = (why, source, o = {}) => ({ mode: "buy", difficulty: 1, time: "5 dk takma", why, source, ...o });

export const MAKE = {
  // ---------- ortak parçalar ----------
  tray: { mode: "diy", difficulty: 2, time: "3–5 saat baskı, 20 dk delik",
    why: "Kutu basit bir kaptır. 3B yazıcıyla basılır veya hazır plastik kutudan yapılır.",
    materials: ["PLA filament (yaklaşık 60–90 g)", "veya plastik proje kutusu (iç ölçü kitteki kutudan büyük)"],
    tools: ["3B yazıcı veya 3B baskı hizmeti", "Matkap ve 3 mm, 8 mm uç", "Maket bıçağı", "Cetvel"],
    steps: ["Pil yuvası, breadboard ve buck kartını masaya yan yana koy ve ölç.", "Kutu iç ölçüsünü bu ölçüden her yönde 5 mm büyük seç.", "Tabanı 3B yazıcıda bas veya hazır kutuyu kullan.", "Sağ duvara anahtar için dikdörtgen delik aç.", "Sensör kablosu için yan duvara 8 mm delik aç.", "Delik çapaklarını maket bıçağıyla temizle."],
    check: "Pil yuvası, breadboard ve buck tabana boşluksuz yan yana oturur. Anahtar delikte sallanmaz.",
    connects: ["cells", "bb", "sw", "lid"],
    source: { names: ["Plastik proje kutusu", "Project box, enclosure"], spec: "İç yükseklik en az 3 cm olsun: breadboard üstündeki kart ve kablo sığar.", search: ["ABS proje kutusu", "elektronik proje kutusu"], where: [HIRDAVAT, ELEK, BASKI] },
    safety: "Matkap ve bıçak kullanırken gözlük tak. Bıçağı kendinden uzağa doğru çek." },
  lid: { mode: "diy", difficulty: 2, time: "1 saat",
    why: "Düz bir levhadır. Lazer kesim atölyesinde veya elle kesilir.",
    materials: ["3 mm şeffaf akrilik levha", "4 adet M3 × 8 mm vida"],
    tools: ["Lazer kesim hizmeti veya akrilik kesme bıçağı", "Matkap ve 3 mm uç", "Tornavida", "Cetvel"],
    steps: ["Kutunun dış ölçüsünü ölç.", "Levhayı bu ölçüde kes.", "Dört köşeye 3 mm vida deliği del.", "Ekran gelecek yere pencere aç veya levhayı bütün bırak.", "Kapağı kutuya koy ve vidaları tak."],
    check: "Kapak kutuya dört köşede oturur. Ekran yazısı kapağın üstünden okunur.",
    connects: ["tray", "oled"],
    source: { names: ["Şeffaf akrilik levha 3 mm", "Clear acrylic sheet, PMMA"], search: ["3 mm şeffaf akrilik levha"], where: [LAZER, HIRDAVAT], alt: "Hazır proje kutusunun kendi kapağına pencere aç." },
    safety: "Lazerde PVC kesme: zehirli gaz çıkar. Akriliği keserken gözlük tak." },
  esp32: { mode: "mod", difficulty: 2, time: "30 dk",
    why: "Kart hazır alınır; programı sen yüklersin. Mikrodenetleyici çipi evde üretilemez.",
    materials: ["ESP32 DevKit V1 kartı", "USB veri kablosu (C-P02)", "Modülün firmware klasörü (firmware/m<NN>-...)"],
    tools: ["Bilgisayar", "VS Code ve PlatformIO (MODÜL 0, ders 0.4)"],
    steps: ["VS Code'da modülün firmware klasörünü aç.", "include/config.h dosyasındaki pinleri kablo tablosuyla karşılaştır.", "Build düğmesine bas ve SUCCESS yazısını bekle.", "Pil anahtarı kapalıyken USB kablosunu tak ve Upload düğmesine bas.", "Yükleme bitince USB kablosunu çıkar."],
    check: "Pil anahtarını açınca ekranda \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazısı görünür.",
    connects: ["bb", "wires", "oled"],
    source: { names: ["ESP32 DevKit V1", "ESP32 geliştirme kartı (ESP32-WROOM-32)", "Örnek: ESP32 DevKit V1 38 pin"],
      spec: "Kartta ESP32-WROOM-32 modülü olsun. 30 ve 38 pinli sürümün pin dizilimi farklıdır; kablo tabloları 38 pin içindir. USB-seri çipinin sürücüsü bilgisayarında kurulu olsun.",
      search: ["ESP32 DevKit V1", "ESP32-WROOM-32 geliştirme kartı"], where: [ELEK, PAZAR], alt: "30 pinli sürüm: pin numaraları aynıdır, kartın yeri değişir." },
    safety: STATIK + " Sensör vücuttayken USB kablosu bilgisayara takılı olmaz (B1 kural 2)." },
  bb: buy("Breadboard'un içindeki yaylı metal şeritler fabrikada üretilir. Evde yapmanın pratik yolu yoktur.",
    { names: ["Breadboard 830 delik", "Solderless breadboard", "Örnek: MB-102"], spec: "830 delik, iki yanında besleme şeridi olan sürüm. Arkasında yapışkan bant olsun.", search: ["breadboard 830"], where: [ELEK, PAZAR], alt: "400 delikli küçük breadboard: kit daha sıkışık olur." },
    { connects: ["esp32", "wires", "tray"] }),
  wires: buy("Hazır uçlu kablo zaman kazandırır. İstersen tek damarlı zil telinden kendin kesebilirsin.",
    { names: ["Jumper kablo seti (erkek-erkek, erkek-dişi)", "Dupont jumper wire"], spec: "En az 20 cm, iki tür uç: erkek-erkek (breadboard) ve erkek-dişi (kart pini).", search: ["jumper kablo erkek dişi", "dupont kablo"], where: [ELEK, PAZAR], alt: "0,5 mm tek damarlı zil teli: kes, uçlarını 6 mm soy." },
    { connects: ["esp32", "bb"], time: "20–40 dk (kablo tablosuyla)" }),
  "C-P03": buy("Lityum hücre fabrikada üretilir ve güvenlik testinden geçer. Evde yapılmaz ve onarılmaz.",
    { names: ["18650 Li-ion hücre", "2'li 18650 pil yuvası", "Örnek: korumalı 18650 hücre"], spec: "Markalı ve korumalı hücre al. İki hücre aynı model ve aynı dolulukta olsun. Yuva kabloları kırmızı (+) ve siyah (−) olsun. B1 kural 1: en çok 2 hücre.", search: ["18650 pil yuvası 2li", "korumalı 18650 hücre"], where: [ELEK, HOBI], alt: "4'lü AA pil yuvası (C-P19): koruma kartı gerekmez." },
    { connects: ["bms", "tray"], qty: "2 hücre + 1 yuva", safety: LITYUM }),
  "C-P19": buy("Pil fabrikada üretilir. Yuva hazır alınır.",
    { names: ["4'lü AA pil yuvası (anahtarlı)", "4xAA battery holder with switch"], spec: "Anahtarlı ve kablolu sürüm. 4 × 1,5 V = 6 V verir.", search: ["4lü AA pil yuvası anahtarlı"], where: [ELEK, HIRDAVAT] },
    { connects: ["buck", "tray"], qty: "1 yuva + 4 pil", safety: "Şarj edilmeyen pili şarj etme. Pilleri + işaretine göre tak. Eski ve yeni pili karıştırma." }),
  bms: buy("Koruma kartı hücre gerilimini çip ile izler. Bu çip evde yapılmaz.",
    { names: ["2S BMS koruma kartı (18650)", "2S Li-ion protection board"], spec: "2S (iki seri hücre) için olsun. Akım sınırı modelin akımından büyük olsun (model yaklaşık 0,3 A çeker; DOĞRULANMADI, modüle göre değişir).", search: ["2S BMS 18650 koruma kartı"], where: [ELEK, HOBI] },
    { connects: ["cells", "buck"], safety: LITYUM }),
  buck: { mode: "mod", difficulty: 2, time: "20 dk",
    why: "Kart hazır alınır. Çıkış gerilimini sen ayarlarsın.",
    materials: ["Ayarlı buck dönüştürücü kartı", "2 kısa kablo"],
    tools: ["Multimetre (C-P08)", "Küçük düz tornavida"],
    steps: ["Buck girişini pile bağla; çıkışa hiçbir şey bağlama.", "Multimetreyi DC volt kademesine al ve çıkışa değdir.", "Ayar vidasını yavaşça çevir ve çıkışı 5,0 V yap.", "Pili ayır, çıkışı ESP32'nin VIN ve GND uçlarına bağla."],
    check: "Multimetre çıkışta 4,9–5,1 V gösterir.",
    connects: ["bms", "esp32"],
    source: { names: ["Ayarlı buck dönüştürücü (DC-DC step-down)", "Örnek: MP1584 modülü", "Örnek: LM2596 modülü"], spec: "Giriş aralığı pil gerilimini (6–8,4 V) kapsasın. Çıkış en az 1 A versin.", search: ["ayarlı step down modül", "DC-DC buck converter"], where: [ELEK, PAZAR] },
    safety: "Çıkışı ayarlamadan ESP32'ye bağlama: yüksek gerilim kartı bozar." },
  sw: buy("Anahtarın yaylı kontağı fabrikada üretilir.",
    { names: ["Mini rocker (tahterevalli) anahtar", "KCD1 rocker switch"], spec: "En az 2 A ve 12 V DC değerinde olsun. Delik ölçüsünü kutuya göre seç.", search: ["mini rocker anahtar KCD1"], where: [ELEK, HIRDAVAT] },
    { connects: ["tray", "cells"] }),
  oled: buy("Ekran camı ve sürücü çipi fabrikada üretilir.",
    { names: ["1,3\" OLED ekran (I2C, SH1106)", "Örnek: 1.3 inch OLED 128x64 I2C"], spec: "I2C (4 pin: VCC, GND, SCL, SDA) sürümü olsun. Sürücü SH1106 olmalı; 0,96\" sürüm SSD1306 kullanır ve config değişir.", search: ["1.3 OLED I2C SH1106"], where: [ELEK, PAZAR], alt: "0,96\" OLED (SSD1306): daha küçük, kodda sürücü adı değişir." },
    { connects: ["esp32", "lid"] }),
  tft: buy("Ekran camı ve sürücü çipi fabrikada üretilir.",
    { names: ["2,8\" TFT ekran (SPI)", "Örnek: ILI9341 2.8 inch SPI"], spec: "SPI arayüzlü ve 3,3 V uyumlu olsun. Kart seçimi modülde kesinleşir (ÖNERİ).", search: ["2.8 TFT SPI ILI9341"], where: [ELEK, PAZAR] },
    { connects: ["esp32", "lid"] }),
  "C-P02": buy("Kablo hazır alınır.",
    { names: ["USB veri kablosu (Micro-USB veya USB-C, karta göre)"], spec: "Veri taşıyan kablo olsun; sadece şarj eden kablo programı yüklemez.", search: ["micro USB veri kablosu"], where: [ELEK, PAZAR] },
    { connects: ["esp32"] }),
  "C-P13": buy("Direnç izi ve sürgü fabrikada üretilir.",
    { names: ["10 kΩ potansiyometre (doğrusal, B10K)", "Linear potentiometer 10k"], spec: "Breadboard'a uyan üç bacaklı sürüm.", search: ["B10K potansiyometre"], where: [ELEK] },
    { connects: ["bb", "wires"] }),
  "C-P11": buy("LED yarı iletkendir; evde üretilmez.",
    { names: ["5 mm LED", "220 Ω direnç"], spec: "Her LED'e bir seri direnç: 3,3 V çıkışta 220 Ω yaklaşık 5 mA verir.", search: ["5mm LED seti", "220 ohm direnç"], where: [ELEK] },
    { connects: ["bb", "esp32"], qty: "5 LED + 5 direnç" }),

  // ---------- MODÜL 0 ----------
  "m00.bb": { connects: ["esp32", "pot", "wires"] },
  "m00.esp32": { connects: ["bb", "wires", "usb"], safety: STATIK + " Bu düzenek vücuda bağlanmaz; USB ile çalışır." },
  "m00.wires": { connects: ["esp32", "pot"] },

  // ---------- MODÜL 1 ----------
  "m01.mlx": buy("Termopil dedektör ve ölçüm çipi fabrikada üretilir ve kalibre edilir.",
    { names: ["MLX90614 kızılötesi sıcaklık sensörü kartı", "Örnek: GY-906"], spec: "Kartın 3,3 V ile çalıştığına bak. Dar görüşlü sürüm (örnek: DCI) uzaktan daha doğru okur. I2C adresi 0x5A.", search: ["MLX90614 GY-906", "MLX90614 DCI"], where: [ELEK, PAZAR] },
    { connects: ["tray", "wires", "esp32"] }),

  // ---------- MODÜL 2 ----------
  "m02.max": buy("LED'ler, fotodiyot ve ölçüm çipi tek pakettedir. Evde üretilemez.",
    { names: ["MAX30102 nabız ve SpO2 sensör kartı"], spec: "I2C sürümü olsun. Kartın 3,3 V ile çalıştığına bak. I2C adresi 0x57.", search: ["MAX30102 sensör kartı"], where: [ELEK, PAZAR] },
    { connects: ["clip", "wires", "esp32"] }),
  "m02.clip": { mode: "diy", difficulty: 2, time: "2–3 saat (baskı dahil)",
    why: "Klips basit bir mekanik parçadır. 3B baskıyla veya tahta mandaldan yapılır.",
    materials: ["PLA filament (yaklaşık 15 g) veya tahta mandal", "Siyah elektrik bandı (M02-P03)", "Küçük yay (mandal yayı)"],
    tools: ["3B yazıcı veya 3B baskı hizmeti", "Makas", "Sıcak silikon tabancası"],
    steps: ["Klipsin alt ve üst çenesini bas veya mandalın iki kolunu kullan.", "Alt çeneye sensör penceresi kadar delik aç.", "İki çeneyi menteşe ve yayla birleştir.", "Çenelerin iç yüzünü siyah bantla kapla.", "Sensör kartını alt çeneye pencere yukarı bakacak şekilde yapıştır."],
    check: "Parmak klipsin içine girer, sıkışmaz. Klips kapalıyken içeri ışık girmez.",
    connects: ["max", "tray"],
    source: { names: ["Tahta mandal", "Siyah PVC elektrik bandı"], search: ["tahta mandal"], where: [HIRDAVAT] },
    safety: "Sıcak silikon yakar; ucuna dokunma. Klips parmağı sıkmaz; parmak ucu morarırsa klipsi çıkar." },

  // ---------- MODÜL 3 ----------
  "m03.ad8232": buy("Enstrümantasyon yükselteci tek bir çiptir. Evde aynı gürültü bastırmayı elde etmenin pratik yolu yoktur.",
    { names: ["AD8232 EKG ölçüm kartı (3,5 mm elektrot soketli)", "AD8232 heart rate monitor module"], spec: "Elektrot soketli ve 3 uçlu kablo içeren set al. Kart 3,3 V ile çalışır; 5 V verme.", search: ["AD8232 EKG kartı", "AD8232 ECG module"], where: [ELEK, PAZAR] },
    { connects: ["bb", "leads", "wires"] }),
  "m03.leads": buy("Elektrot jeli ve yapışkanı tıbbi üretimdir. Elektrot tek kullanımlıktır.",
    { names: ["3 uçlu EKG elektrot kablosu (3,5 mm fiş, çıtçıtlı)", "Tek kullanımlık jelli EKG elektrodu"], spec: "Kablonun fişi karttaki 3,5 mm sokete uysun. Elektrot çıtçıt (snap) tipli olsun.", search: ["EKG elektrot çıtçıtlı", "AD8232 elektrot kablosu"], where: [MEDIKAL, ELEK] },
    { connects: ["ad8232"], qty: "1 kablo + 3 elektrot (her kullanımda yeni)" }),

  // ---------- MODÜL 4 ----------
  "m04.mic": buy("MEMS mikrofonun zarı ve çevirici çipi tek pakettedir. Evde üretilemez.",
    { names: ["INMP441 I2S MEMS mikrofon kartı"], spec: "Kartta VDD, GND, SCK, WS, SD ve L/R pinleri olsun. Kart 3,3 V ile çalışır.", search: ["INMP441 mikrofon"], where: [ELEK, PAZAR] },
    { connects: ["head", "wires", "esp32"] }),
  "m04.head": { mode: "mod", difficulty: 2, time: "30 dk (yapıştırıcının kuruma süresi hariç)",
    why: "Göğüs başlığı hazır alınır. Hortumu kesip mikrofona sen bağlarsın.",
    materials: ["Ucuz eğitim steteskobu (M04-P02)", "5 cm silikon hortum (M04-P03)", "Sıcak silikon veya hamur yapıştırıcı (M04-P04)"],
    tools: ["Makas", "Sıcak silikon tabancası", "Bant"],
    steps: ["Steteskobun hortumunu başlıktan 5 cm uzakta kes.", "Hortumun kesik ucunu mikrofon kartının ses deliğine getir.", "Hortumun çevresini yapıştırıcıyla boşluksuz kapat.", "Yapıştırıcı deliğe girmesin; kurumasını bekle.", "Kabloları başlığın sapına bantla."],
    check: "Diyaframa parmakla hafifçe vurunca ekrandaki zarf yükselir. Hortum çevresinde ışık geçen boşluk yoktur.",
    connects: ["mic"],
    source: { names: ["Steteskop (tek taraflı, eğitim)", "Stethoscope chest piece"], spec: "Ucuz, diyaframlı bir başlık yeter. Kulaklık kısmı kullanılmaz.", search: ["eğitim steteskobu"], where: [MEDIKAL, PAZAR] },
    safety: "Sıcak silikon yakar. Başlık göğüsteyken USB kablosu bilgisayara takılı olmaz (B1 kural 2)." },

  // ---------- MODÜL 5 (ÖNERİ) ----------
  "m05.pump": buy("Diyafram pompanın motoru ve supapları fabrikada üretilir.",
    { names: ["Mini diyafram hava pompası (3–6 V)", "Örnek: 370 tipi mini hava pompası"], spec: "Gerilimi pil hattına uysun. Hortum ağzı manşon hortumuna uysun. Seçim modülde kesinleşir (ÖNERİ).", search: ["mini hava pompası 6V", "370 air pump"], where: [ELEK, PAZAR] },
    { connects: ["valve", "relief", "esp32"] }),
  "m05.valve": buy("Solenoid valfin bobini ve contası fabrikada üretilir.",
    { names: ["Mini solenoid hava valfi (normalde açık)", "Örnek: 6 V mini solenoid valf"], spec: "Normalde açık (NO) olsun: enerji kesilince hava boşalır. Gerilimi pil hattına uysun (ÖNERİ).", search: ["mini solenoid valf normalde açık"], where: [ELEK, PAZAR] },
    { connects: ["pump", "cuff"] }),
  "m05.psensor": buy("Basınç sensörünün zarı ve ölçüm çipi fabrikada üretilir.",
    { names: ["Basınç sensörü kartı (0–40 kPa)", "Örnek: MPS20N0040D + HX710B kartı"], spec: "Aralık en az 0–300 mmHg (yaklaşık 0–40 kPa) olsun. Seçim modülde kesinleşir (ÖNERİ).", search: ["MPS20N0040D HX710B"], where: [ELEK, PAZAR] },
    { connects: ["bb", "cuff"] }),
  "m05.relief": buy("Emniyet valfi ayarlı ve test edilmiş olmalıdır. Elle yapılan valf açılma basıncını güvenle tutmaz.",
    { names: ["Basınç tahliye valfi (emniyet valfi)", "Pressure relief valve"], spec: "Açılma basıncı 250 mmHg (yaklaşık 33 kPa) olsun. Uygun ürün DOĞRULANMADI; modülde manometreyle sınanır.", search: ["hava emniyet valfi ayarlı"], where: [MEDIKAL, ELEK] },
    { connects: ["pump", "cuff"] }),
  "m05.cuff": buy("Manşonun kumaşı ve hava kesesi dikişlidir. Hazır yedek manşon güvenlidir.",
    { names: ["Yedek tansiyon manşonu (yetişkin, hortumlu)"], spec: "Tek hortumlu manşon al. Hortum ağzı T parçasına uysun.", search: ["yedek tansiyon manşonu"], where: [MEDIKAL] },
    { connects: ["valve", "psensor", "relief"] }),

  // ---------- MODÜL 7 (ÖNERİ) ----------
  "m07.tube": { mode: "diy", difficulty: 3, time: "3 saat (baskı dahil)",
    why: "Akış borusu basit bir 3B baskı parçasıdır. Elek ve ölçüm ağızları baskıyla birlikte çıkar.",
    materials: ["PLA filament (yaklaşık 30 g)", "İnce paslanmaz elek veya ağ (borunun ortası için)", "2 ince silikon hortum"],
    tools: ["3B yazıcı veya 3B baskı hizmeti", "Makas", "Sıcak silikon tabancası"],
    steps: ["Boruyu iki yarım olarak bas.", "Eleği iki yarımın arasına koy.", "Yarımları yapıştır.", "İki ölçüm ağzına ince hortumları geçir.", "Boruyu kapaktaki kelepçelere oturt."],
    check: "Boruya üfleyince iki ağız arasında basınç farkı okunur. Elek kenarından hava kaçmaz.",
    connects: ["dp", "filter", "lid"],
    source: { names: ["PLA filament", "Paslanmaz elek teli"], search: ["paslanmaz elek teli"], where: [BASKI, HIRDAVAT] },
    safety: "Sıcak silikon yakar. Boruyu her kullanımdan sonra yıka; filtre olmadan üfleme." },
  "m07.dp": buy("Diferansiyel basınç sensörünün zarı ve ölçüm çipi fabrikada üretilir.",
    { names: ["Diferansiyel basınç sensörü kartı", "Örnek: MPXV7002DP", "Örnek: SDP31"], spec: "Aralığı küçük basınç farklarını kapsasın (birkaç yüz paskal). Seçim modülde kesinleşir (ÖNERİ).", search: ["diferansiyel basınç sensörü"], where: [ELEK] },
    { connects: ["tube", "bb"] }),
  "m07.filter": buy("Filtre tek kullanımlık tıbbi üründür.",
    { names: ["Tek kullanımlık spirometre filtresi ve ağızlık"], spec: "Filtre ağzı borunun çapına uysun (ÖNERİ: boru ucunu filtreye göre tasarla).", search: ["spirometre filtresi"], where: [MEDIKAL] },
    { connects: ["tube"], qty: "kişi başına 1" }),
};

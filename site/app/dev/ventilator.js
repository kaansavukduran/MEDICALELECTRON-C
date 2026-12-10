// MODÜL 9 · Ventilatör (test akciğeri ile).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Ana ünite üstü açık bir tepsidir; üst kapak onu kapatır. Türbin, valfler ve akış sensörü tepsinin tabanına oturur.
// Test akciğeri arabanın taban levhasında durur; hasta devresi ön duvardaki iki ağızdan ona iner. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, shadow, rotX, rotZ, wheels, screen, part, grp, std, tray } from "./lib.js";

export const info = { ad: "Mekanik ventilatör", modul: 9, klinikte: "Kendi başına yeterli nefes alamayan hastanın akciğerine kontrollü hava verir.", parts: {
  araba: ["Araba", "Cihazı yatak başına taşır."], ana_unite: ["Ana ünite", "Türbini, valfleri ve kontrol kartını taşır."], kapak: ["Üst kapak", "Ana ünitenin üstünü kapatır. Ekranı taşır."],
  ekran: ["Ekran", "Basınç-zaman ve akış-zaman eğrilerini gösterir."],
  turbin: ["Türbin", "Havayı basınçlandırır."], inspirasyon_valfi: ["İnspirasyon valfi", "Nefes vermeyi (hastaya hava) açar ve kapatır."],
  ekspirasyon_valfi: ["Ekspirasyon valfi", "Hastanın nefes vermesini kontrol eder. PEEP basıncını korur."], akis_sensoru: ["Akış sensörü", "Verilen hava hacmini ölçer."],
  hasta_devresi: ["Hasta devresi", "İki hortum: biri hastaya gider, biri geri döner."], test_akcigeri: ["Test akciğeri", "Eğitim modelinde hasta yerine kullanılan balon (B1 kural 5)."] } };

// Ana ünite: x -0.21..0.21, y 0.74..1.04, z -0.16..0.16. Duvar kalınlığı T. Taban üst yüzü YF.
const W = 0.42, H = 0.3, D = 0.32, T = 0.006, Y0 = 0.74, Y1 = Y0 + H, YF = Y0 + T, ZW = D / 2 - T; // ZW: ön duvarın iç yüzü
const PLATE = 0.14; // araba taban levhasının üst yüzü
export function build() {
  const g = new THREE.Group();
  part(g, "araba", grp(wheels(0.44, 0.44), box(0.5, 0.04, 0.5, M.grey, 0, PLATE - 0.02, 0), cyl(0.03, 0.03, Y0 - PLATE, M.zinc, 0, (Y0 + PLATE) / 2, 0, 16)), [0, 0, 0]);
  part(g, "ana_unite", tray(W, H, D, T, M.white, 0, (Y0 + Y1) / 2, 0), [0, 0, 0]);
  part(g, "kapak", box(W, 0.01, D, M.shell, 0, Y1 + 0.005, 0), [0, 0.05, -0.4]);
  // Ekran: kısa ayak kapağın üstüne oturur.
  const ys = Y1 + 0.01, yp0 = ys + 0.03;
  part(g, "ekran", grp(box(0.06, 0.03, 0.02, M.zinc, 0, ys + 0.015, 0.02), box(0.36, 0.26, 0.03, M.dark, 0, yp0 + 0.13, 0.02), screen(0.33, 0.22, "vent", 0, yp0 + 0.13, 0.0352)), [0, 0.1, 0.3]);
  // İç parçalar tabana oturur. Valfler ön duvarın iç yüzüne değer.
  // Türbin düz bir bağlantı levhasına vidalıdır; levha tabana oturur.
  part(g, "turbin", grp(box(0.1, 0.01, 0.06, M.zinc, -0.12, YF + 0.005, 0), rotX(cyl(0.07, 0.07, 0.05, M.blue, -0.12, YF + 0.0802, 0, 32))), [0, 0.45, 0]);
  const vz = ZW - 0.03, vy = YF + 0.03;
  part(g, "inspirasyon_valfi", box(0.06, 0.06, 0.06, M.zinc, 0.03, vy, vz), [0, 0.45, 0]);
  part(g, "ekspirasyon_valfi", box(0.06, 0.06, 0.06, M.zinc, 0.15, vy, vz), [0, 0.45, 0]);
  // Akış sensörü iki valf arasındadır. Küçük bir tutucu ayak onu tabana bağlar.
  part(g, "akis_sensoru", grp(box(0.04, vy - 0.015 - YF, 0.02, M.grey, 0.09, (YF + vy - 0.015) / 2, vz), rotZ(cyl(0.015, 0.015, 0.06, M.clear, 0.09, vy, vz, 16))), [0, 0.6, 0]);
  // Test akciğeri: taban levhasında durur. Boğazı üstte.
  const lx = 0.13, lz = 0.12, ry = 0.08 * 1.4, SB = 0.01, neckY = PLATE + SB + 2 * ry; // SB: akciğer altlığının kalınlığı
  const lung = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.08, 32, 16), std(0x3c3f44, 0.6)));
  lung.scale.set(1, 1.4, 1); lung.position.set(lx, PLATE + SB + ry, lz);
  part(g, "test_akcigeri", grp(box(0.1, SB, 0.1, M.grey, lx, PLATE + SB / 2, lz), lung, cyl(0.015, 0.015, 0.04, M.blue, lx, neckY + 0.02 - 0.004, lz, 12)), [0.25, 0, 0.2]);
  // Hasta devresi: iki hortum ön duvarın dış yüzünden çıkar ve akciğerin boğazında birleşir.
  const zo = D / 2 + 0.014, ny = neckY + 0.036 + 0.0001;
  part(g, "hasta_devresi", grp(
    tube([[0.03, vy, D / 2 + 0.0002], [0.03, vy, zo + 0.04], [0.06, 0.65, 0.27], [0.11, 0.5, 0.2], [lx, ny + 0.03, lz], [lx, ny, lz]], 0.014, M.clear, 64),
    tube([[0.15, vy, D / 2 + 0.0002], [0.15, vy, zo + 0.04], [0.19, 0.65, 0.27], [0.15, 0.5, 0.2], [lx, ny + 0.03, lz], [lx, ny, lz]], 0.014, M.clear, 64)), [0.15, 0, 0.2]);
  return g;
}

const SAFE_B1_5 = "Model sadece test akciğerine bağlanır. Hiçbir zaman bir insana bağlanmaz (B1 kural 5).";
export const q = {
  araba: { group: "Taşıyıcı", color: "#adb5bd", mass: 12, like: "Tekerlekli servis arabası.", without: "Cihaz yatak başına taşınamaz; masaya konur.",
    make: { mode: "buy", difficulty: 1, time: "30 dk montaj", qty: 1,
      why: "Hastane arabası yük ve devrilme testinden geçer. Frenli tekerlek ister.",
      joins: "Ana ünite direğin üst ucuna 4 vidayla bağlanır.", connects: ["ana_unite", "test_akcigeri"],
      source: { names: ["Medikal cihaz arabası", "Ventilator trolley"], spec: "Taşıma yükü cihaz kütlesinden büyük olmalı. Tekerlekte fren olmalı.",
        search: ["ventilatör arabası", "medical device trolley"], where: ["Medikal cihaz yetkili servisi", "Medikal mobilya satıcısı"], alt: "MODÜL 9 eğitim modeli masada durur." },
      safety: "Tekerlek frenlerini kilitle. Arabayı eğimli zeminde bırakma." } },
  ana_unite: { group: "Gövde", color: "#cfd8e3", mass: 6, like: "Üstü açık bir alet kutusu.", without: "Türbin ve valfler açıkta kalır; toz ve sıvı devreye ulaşır.",
    make: { mode: "diy", difficulty: 2, time: "4 saat", qty: 1,
      why: "Eğitim modelinde gövde sadece taşıyıcıdır. Lazer kesim levhayla yapılır.",
      materials: ["3 mm akrilik veya kontrplak levha", "M3 vida ve somun (16 adet)", "Köşe bağlantı parçası (8 adet)"],
      tools: ["Lazer kesim hizmeti veya dekupaj testere", "Matkap ve 3 mm uç", "Tornavida"],
      steps: ["Taban ve dört duvarı ölç ve çiz.", "Ön duvarda hortum ağızları için 2 delik aç.", "Parçaları kes.", "Duvarları köşe parçalarıyla tabana vidala."],
      check: "Kapak üstte boşluksuz oturur. Hortum ağızları ön duvardan dik çıkar.",
      joins: "Taban arabanın direğine 4 vidayla bağlanır.", connects: ["araba", "kapak", "turbin", "inspirasyon_valfi", "ekspirasyon_valfi", "hasta_devresi"],
      source: { names: ["Akrilik levha 3 mm"], search: ["akrilik levha 3 mm"], where: ["Lazer kesim atölyesi", "Yapı market"], alt: "MODÜL 9 eğitim kiti 3B baskı kutu kullanır." },
      safety: "Lazerde PVC kesme; zehirli gaz çıkar." } },
  kapak: { group: "Gövde", color: "#a9bccf", mass: 0.8, stage: 1, like: "Kutunun kapağı.", without: "İç parçalar tozlanır. Ekran bağlanacak yer kalmaz.",
    make: { mode: "diy", difficulty: 1, time: "1 saat", qty: 1,
      why: "Düz bir levhadır. Ana üniteyle aynı malzemeden kesilir.",
      materials: ["3 mm akrilik levha 420 × 320 mm", "M3 vida (4 adet)"], tools: ["Lazer kesim hizmeti", "Matkap", "Tornavida"],
      steps: ["Levhayı 420 × 320 mm kes.", "Köşelere 4 vida deliği aç.", "Ortaya ekran ayağı için 2 delik aç."],
      check: "Kapak duvarların üstüne boşluksuz oturur.",
      joins: "Duvarların üst kenarına 4 vidayla bağlanır.", connects: ["ana_unite", "ekran"],
      safety: "Kesik kenarları zımparala." } },
  ekran: { group: "Arayüz", color: "#4895ef", mass: 1.5, stage: 0, like: "Tablet bilgisayar.", without: "Ayar yapılamaz. Basınç ve akış eğrileri görülmez.",
    make: { mode: "buy", difficulty: 1, time: "20 dk takma", qty: 1,
      why: "Dokunmatik ekran paneli fabrikada üretilir. Evde yapılamaz.",
      joins: "Ayağı kapağa 2 vidayla bağlanır. Düz kabloyla kontrol kartına takılır.", connects: ["kapak"],
      source: { names: ["TFT dokunmatik ekran", "TFT touch display"], spec: "Arayüz (SPI) ve gerilim kartla uyumlu olmalı.", search: ["TFT dokunmatik ekran SPI", "TFT touch display module"],
        where: ["Elektronik komponent satıcısı"], alt: "MODÜL 9 eğitim kiti TFT ekran kullanır." },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  turbin: { group: "Hava yolu", color: "#2a9d8f", mass: 0.6, stage: 2, like: "Saç kurutma makinesinin fanı.", without: "Hava basınçlanmaz; akciğere hava gitmez.",
    detail: "Türbin çok hızlı döner ve havayı basınçlandırır. Hız arttıkça basınç artar.",
    make: { mode: "buy", difficulty: 2, time: "30 dk takma", qty: 1,
      why: "Medikal türbin yüksek hızda döner ve dengeli olmalıdır. Evde yapılamaz.",
      joins: "Bir bağlantı levhasına oturur. Levha ana ünitenin tabanına 4 vida ve titreşim lastiğiyle bağlanır. Çıkışı hortumla inspirasyon valfine gider.", connects: ["ana_unite", "inspirasyon_valfi"],
      source: { names: ["Radyal fan (üfleyici)", "Blower fan", "Medikal türbin"], spec: "Basınç ve akış değeri veri sayfasından okunur.", search: ["radyal fan blower 12V", "centrifugal blower"],
        where: ["Elektronik komponent satıcısı", "Medikal cihaz yetkili servisi"], alt: "MODÜL 9 eğitim kiti küçük bir radyal fan (üfleyici) kullanır." },
      safety: "Fan dönerken içine parmak sokma." } },
  inspirasyon_valfi: { group: "Hava yolu", color: "#e76f51", mass: 0.25, stage: 2, like: "Musluğun açma kapama vanası.", without: "Akciğere giden hava kesilemez; nefes süresi ayarlanmaz.",
    make: { mode: "buy", difficulty: 2, time: "30 dk takma", qty: 1,
      why: "Oransal valf hassas üretimdir ve medikal onay ister.",
      joins: "Ana ünitenin tabanına 2 vidayla bağlanır. Çıkışı ön duvardaki ağıza gider.", connects: ["ana_unite", "turbin", "akis_sensoru"],
      source: { names: ["Oransal solenoid valf", "Proportional solenoid valve"], spec: "Çalışma gerilimi ve debi değeri veri sayfasından okunur.", search: ["oransal solenoid valf", "proportional solenoid valve air"],
        where: ["Pnömatik malzeme satıcısı", "Medikal cihaz yetkili servisi"], alt: "MODÜL 9 eğitim modelinde valf yoktur; fan hızı basıncı ayarlar." },
      safety: "Valfi basınçlı hava kaynağına bağlama. Model sadece fan basıncıyla çalışır." } },
  ekspirasyon_valfi: { group: "Hava yolu", color: "#f4a261", mass: 0.25, stage: 2, like: "Su borusundaki basınç ayar vanası.", without: "PEEP basıncı korunmaz; nefes sonunda akciğer fazla söner.",
    detail: "PEEP: nefes verme sonu pozitif basınç. Akciğerin tamamen sönmesini önler.",
    make: { mode: "buy", difficulty: 2, time: "30 dk takma", qty: 1,
      why: "Valf hassas üretimdir ve medikal onay ister.",
      joins: "Ana ünitenin tabanına 2 vidayla bağlanır. Girişi ön duvardaki dönüş ağzına bağlanır.", connects: ["ana_unite", "hasta_devresi"],
      source: { names: ["Ekspirasyon valfi", "Exhalation valve"], search: ["exhalation valve ventilator", "PEEP valve"], where: ["Medikal cihaz yetkili servisi", "Medikal sarf malzemesi satıcısı"],
        alt: "MODÜL 9 eğitim modelinde valf yoktur (ÖNERİ: ileride elle ayarlı PEEP valfi eklenebilir)." },
      safety: SAFE_B1_5 } },
  akis_sensoru: { group: "Sensör", color: "#4cc9f0", mass: 0.03, stage: 2, like: "Su sayacı.", without: "Verilen hava hacmi bilinmez. Hacim alarmı çalışmaz.",
    detail: "Sensör bir daralmanın iki yanındaki basınç farkını ölçer. Fark büyüdükçe akış büyüktür.",
    make: { mode: "buy", difficulty: 2, time: "30 dk", qty: 1,
      why: "Akış sensörü kalibre edilmiş bir yarı iletken sensör içerir. Evde yapılamaz.",
      joins: "İnspirasyon valfinin çıkışına geçer. Küçük bir tutucu ayak onu tabana bağlar. İnce kabloyla kontrol kartına bağlanır.", connects: ["inspirasyon_valfi", "ekspirasyon_valfi", "ana_unite"],
      source: { names: ["Diferansiyel basınç sensörü", "Differential pressure sensor", "Akış sensörü"], spec: "Ölçüm aralığı ve arayüz (I2C veya analog) kartla uyumlu olmalı.",
        search: ["differential pressure sensor I2C", "diferansiyel basınç sensörü"], where: ["Elektronik komponent satıcısı"],
        alt: "MODÜL 9 eğitim kiti bir basınç ve akış sensörü kartı kullanır. Model kodu modülde kesinleşir." },
      safety: "Sensörün ölçüm ağızlarına üfleme; sensör zarar görür." } },
  hasta_devresi: { group: "Hava yolu", color: "#90e0ef", mass: 0.2, stage: 0, like: "İki bahçe hortumu.", without: "Hava test akciğerine ulaşmaz.",
    make: { mode: "buy", difficulty: 1, time: "5 dk takma", qty: 1,
      why: "Tek kullanımlık hortum seti hazır alınır. Ucuzdur ve temizdir.",
      joins: "İki hortum ön duvardaki ağızlara geçer. Uçları Y bağlantıyla test akciğerinin boğazına takılır.", connects: ["ana_unite", "test_akcigeri", "ekspirasyon_valfi"],
      source: { names: ["Ventilatör hasta devresi", "Breathing circuit 22 mm"], spec: "Bağlantı çapı 22 mm olmalı.", search: ["breathing circuit 22mm", "ventilatör devresi"],
        where: ["Medikal sarf malzemesi satıcısı"], alt: "MODÜL 9 eğitim kiti tek bir esnek hortum kullanır." },
      safety: SAFE_B1_5 } },
  test_akcigeri: { group: "Hava yolu", color: "#ef476f", mass: 0.15, stage: 1, like: "Şişirilen balon.", without: "Model neyi şişirdiğini ölçemez.",
    detail: "Balonun esnekliği akciğerin esnekliğine (kompliyans) benzer. Balona küçük delik açınca kaçak alarmı çalışmalıdır.",
    make: { mode: "mod", difficulty: 1, time: "30 dk", qty: 1,
      why: "Hazır solunum torbası alınır. Boğaz bağlantısını kendin yaparsın.",
      materials: ["2 L solunum torbası veya kalın balon", "22 mm hortum bağlantı parçası", "Hortum kelepçesi"],
      tools: ["Tornavida", "Makas"],
      steps: ["Bağlantı parçasını torbanın boğazına geçir.", "Kelepçeyi boğazın üstüne sık.", "Torbayı arabanın taban levhasına yatır.", "Hasta devresinin Y ucunu bağlantı parçasına tak."],
      check: "Fan çalışınca torba şişer. Fan durunca torba söner.",
      joins: "Boğazı hasta devresinin Y ucuna geçer. Torba bir altlığa oturur. Altlık arabanın taban levhasında durur.", connects: ["hasta_devresi", "araba"],
      source: { names: ["Test akciğeri", "Test lung", "Solunum torbası"], search: ["test lung ventilator", "solunum torbası 2 L"], where: ["Medikal sarf malzemesi satıcısı"],
        alt: "MODÜL 9 eğitim kiti test balonu kullanır." },
      safety: SAFE_B1_5 } },
};

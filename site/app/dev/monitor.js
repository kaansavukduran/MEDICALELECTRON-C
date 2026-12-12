// MODÜL 6 · Hasta başı monitörü, tekerlekli ayakta.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Kasa içi boştur (ön yüzü açık); ekran ön yüzü kapatır. Güç kaynağı ve hoparlör kasanın alt duvarına oturur.
// Ayak ağır bir taban ve 4 tekerlekle durur; ağırlık merkezi tabanın ortasına yakındır. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, screen, part, grp, wheels } from "./lib.js";

export const info = { ad: "Hasta başı monitörü", modul: 6, klinikte: "Yoğun bakımda EKG, SpO₂ ve solunumu sürekli, manşetle kan basıncını aralıklı izler. Değer sınır dışına çıkınca alarm verir.", parts: {
  kol: ["Taşıyıcı ayak", "Monitörü yatağın yanında tutar. Ağır taban monitörün devrilmesini önler."], kasa: ["Kasa", "Elektroniği taşır. Ön yüzü ekranla kapanır."], ekran: ["Ekran", "Eğrileri ve sayıları gösterir."],
  alarm_isigi: ["Alarm ışığı", "Alarm önceliğini renkle gösterir: kırmızı yüksek, sarı orta."], hoparlor: ["Hoparlör", "Alarm sesini verir."],
  olcum_modulleri: ["Ölçüm modülü", "EKG, SpO2 ve basınç ölçüm devreleri. Takılıp çıkarılabilir."], guc_ve_pil: ["Güç kaynağı ve pil", "Elektrik kesilince izlemeyi sürdürür."],
  hasta_kablolari: ["Hasta kabloları", "Sensörleri monitöre bağlar."] } };

// Kasa: x -0.20..0.20, y 1.20..1.50, z -0.05..0.05. Duvar kalınlığı T. Ön yüz (z = 0.05) açıktır.
const KW = 0.4, KH = 0.3, KD = 0.1, T = 0.006, Y0 = 1.2, Y1 = Y0 + KH, ZB = -KD / 2, ZF = KD / 2;
// Ayak: taban levhası y 0.115..0.155, merkezi z = ZP. Direk x = 0, z = ZP.
const ZP = -0.1, PR = 0.025, BY = 0.155;

function kasaShell(mat) {
  const g = new THREE.Group(), yc = (Y0 + Y1) / 2, zc = (ZB + ZF) / 2;
  g.add(box(KW, KH, T, mat, 0, yc, ZB + T / 2)); // arka duvar
  g.add(box(KW, T, KD - T, mat, 0, Y0 + T / 2, zc + T / 2)); // alt duvar
  g.add(box(KW, T, KD - T, mat, 0, Y1 - T / 2, zc + T / 2)); // üst duvar
  g.add(box(T, KH - 2 * T, KD - T, mat, -KW / 2 + T / 2, yc, zc + T / 2)); // sol duvar
  g.add(box(T, KH - 2 * T, KD - T, mat, KW / 2 - T / 2, yc, zc + T / 2)); // sağ duvar
  for (const y of [1.26,1.44]) {
    g.add(box(.012,.012,.07,M.zinc,.206,y,0,.002));
    g.add(box(.002,.005,.066,M.dark,.213,y,0));
  }
  for (const x of [-.09,.09]) g.add(box(.018,.036,.022,M.white,x,1.518,-.025,.004));
  g.add(box(.198,.02,.022,M.white,0,1.546,-.025,.006));
  return g;
}

export function build() {
  const g = new THREE.Group();
  // Ayak: 4 tekerlek, ağır taban levhası, direk ve VESA bağlantı levhası (kasanın arkasına değer).
  const wh = wheels(0.5, 0.5); wh.position.z = ZP;
  const plateZ0 = ZB - 0.025; // bağlantı levhası z: plateZ0..ZB; direğin ön yüzü plateZ0'a değer.
  part(g, "kol", grp(wh, box(0.56, 0.04, 0.56, M.grey, 0, BY - 0.02, ZP, 0.01),
    cyl(PR, PR, 1.3 - BY, M.zinc, 0, (BY + 1.3) / 2, plateZ0 - PR - 0.0003, 18),
    box(0.12, 0.14, ZB - plateZ0, M.zinc, 0, 1.3, (plateZ0 + ZB) / 2)), [0, 0, 0]);
  part(g, "kasa", kasaShell(M.white), [0, 0, 0]);
  // Ekran: ön çerçeve kasanın ön kenarına oturur.
  part(g, "ekran", grp(box(KW, KH, 0.012, M.white, 0, 1.35, ZF + 0.006),
    box(0.382, 0.282, 0.01, M.dark, 0, 1.35, ZF + 0.017, 0.005), screen(0.36, 0.26, "monitor", 0, (Y0 + Y1) / 2, ZF + 0.0225)), [0, 0, 0.25]);
  part(g, "alarm_isigi", box(0.14, 0.01, 0.04, M.ledRed, 0, Y1 + 0.005, 0), [0, 0.1, 0.12]);
  part(g, "hoparlor", box(0.06, 0.03, 0.04, M.black, 0.12, Y0 + T + 0.015, 0.01), [0, 0, 0.12]);
  part(g, "guc_ve_pil", box(0.14, 0.06, 0.06, M.dark, -KW / 2 + T + 0.07, Y0 + T + 0.03, -0.01), [0, 0, 0.15]);
  // Ölçüm modülleri kasanın sağ duvarına dışarıdan takılır (modül rafı).
  const mx = KW / 2 + 0.03;
  const module = grp(box(.046,.22,.08,M.teal,mx+.007,1.35,-.005,.006),
    box(.043,.21,.009,M.dark,mx+.007,1.35,.0395,.004));
  for (const [y, color] of [[1.41,M.blue],[1.35,M.red],[1.29,M.yellow]]) {
    const socket = cyl(.015,.015,.006,color,mx+.009,y,.047);
    const core = cyl(.011,.011,.005,M.black,mx+.009,y,.0525);
    socket.rotation.x = core.rotation.x = Math.PI/2;
    module.add(socket,core);
    for (const dx of [-.004,.004]) for (const dy of [-.004,.004])
      module.add(box(.002,.002,.0005,M.zinc,mx+.009+dx,y+dy,.055));
  }
  for (let i=0; i<8; i++) module.add(box(.001,.002,.042,M.dark,mx+.0305,1.32+i*.009,-.005));
  part(g, "olcum_modulleri", module, [0.18, 0, 0]);
  // Hasta kabloları: soketten öne çıkar, aşağı sarkar, ucu taban levhasının üstünde yatar.
  const cy = BY + 0.0064, sx = mx + 0.009, sz = 0.055;
  part(g, "hasta_kablolari", grp(
    tube([[sx, 1.41, sz], [sx, 1.41, sz + 0.03], [sx + 0.03, 1.1, 0.12], [sx, 0.6, 0.14], [0.2, 0.3, 0.12], [0.16, 0.18, 0.105], [0.12, cy, 0.1], [0.08, cy, 0.1], [0.04, cy, 0.1]], 0.005, M.blue, 96),
    tube([[sx, 1.35, sz], [sx, 1.35, sz + 0.03], [sx + 0.05, 1.0, 0.1], [sx + 0.02, 0.55, 0.1], [0.22, 0.3, 0.08], [0.17, 0.18, 0.065], [0.13, cy, 0.06], [0.09, cy, 0.06], [0.05, cy, 0.06]], 0.005, M.red, 96)), [0.12, 0, 0.12]);
  return g;
}

const SAFE_ELEC = "Kasayı açmadan önce şebeke fişini çek. Gerçek monitörün içini sadece yetkili servis açar.";
export const q = {
  kol: { order: 1, group: "Taşıyıcı", color: "#adb5bd", mass: 9, like: "Ofis sandalyesinin tekerlekli ayağı.", without: "Monitör yatağın yanında duramaz; masaya veya yere konur.",
    detail: "Taban ağırdır ve geniştir. Monitörün ağırlık merkezi tabanın ortasına yakın durur. Bu yüzden ayak devrilmez.",
    make: { mode: "buy", difficulty: 1, time: "30 dk montaj", qty: 1,
      why: "Hastane ayağı yük ve devrilme testinden geçer. Evde yapılan ayak devrilebilir ve monitör düşebilir.",
      joins: "Monitör kasası arkadaki bağlantı levhasına 4 vidayla bağlanır. Levha direğin üst ucundadır.", connects: ["kasa"],
      source: { names: ["Tekerlekli monitör ayağı", "Patient monitor roll stand", "VESA bağlantılı ayak"], spec: "VESA delik aralığı monitörle aynı olmalı. Tekerlekte fren olmalı.",
        search: ["hasta monitörü tekerlekli ayak", "patient monitor roll stand VESA"], where: ["Medikal cihaz yetkili servisi", "Medikal mobilya satıcısı"],
        alt: "MODÜL 6 eğitim modeli masada durur; ayak gerekmez." },
      safety: "Tekerlek frenlerini kilitle. Ayağı eğimli zeminde bırakma." } },
  kasa: { order: 2, group: "Gövde", color: "#cfd8e3", mass: 2.2, like: "Önü açık bir ayakkabı kutusu.", without: "Kartlar açıkta kalır; toz ve sıvı devreye ulaşır.",
    make: { mode: "diy", difficulty: 2, time: "4 saat (baskı dahil)", qty: 1,
      why: "Eğitim modelinde kasa sadece taşıyıcıdır. 3B yazıcıyla veya lazer kesim levhayla yapılır.",
      materials: ["3 mm akrilik veya kontrplak levha", "M3 vida ve somun (12 adet)", "PLA filament köşe parçaları (isteğe bağlı)"],
      tools: ["Lazer kesim hizmeti veya 3B yazıcı", "Kumpas", "Tornavida"],
      steps: ["Arka, alt, üst ve iki yan duvarı ölç ve çiz.", "Parçaları kes veya bas.", "Sağ duvarda modül soketleri için delik aç.", "Duvarları köşe parçalarıyla vidala.", "Arka duvara ayak bağlantısı için 4 delik aç."],
      check: "Ekran çerçevesi ön kenara boşluksuz oturur. Kasa masada sallanmaz.",
      joins: "Arka duvar ayağın bağlantı levhasına 4 vidayla bağlanır.", connects: ["kol", "ekran", "hoparlor", "guc_ve_pil", "olcum_modulleri", "alarm_isigi"],
      source: { names: ["Akrilik levha 3 mm"], search: ["akrilik levha 3 mm"], where: ["Lazer kesim atölyesi", "Yapı market"], alt: "MODÜL 6 eğitim kiti 3B baskı kutu kullanır." },
      safety: "Lazerde PVC kesme; zehirli gaz çıkar. Kesimden sonra çapakları zımparala." } },
  ekran: { order: 5, group: "Arayüz", color: "#4895ef", mass: 1.2, stage: 0, like: "Bilgisayar ekranı, ama eğriler kayar.", without: "Değerler ve eğriler görülmez; sadece alarm sesi kalır.",
    make: { mode: "buy", difficulty: 1, time: "15 dk takma", qty: 1,
      why: "Renkli ekran paneli fabrikada üretilir. Evde yapılamaz.",
      joins: "Çerçeve kasanın ön kenarına oturur ve 4 vidayla bağlanır. Düz kabloyla ana karta takılır.", connects: ["kasa"],
      source: { names: ["TFT LCD ekran", "Renkli grafik ekran"], spec: "Gerilim ve arayüz (SPI) kartla uyumlu olmalı.", search: ["TFT ekran SPI", "TFT LCD display module"],
        where: ["Elektronik komponent satıcısı"], alt: "MODÜL 6 eğitim kiti küçük bir TFT ekran kullanır." },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  alarm_isigi: { order: 6, group: "Arayüz", color: "#ef476f", mass: 0.05, stage: 0, like: "Ambulansın tepe lambası.", without: "Alarm uzaktan görülmez. Gürültülü odada alarm kaçabilir.",
    make: { mode: "mod", difficulty: 2, time: "1 saat", qty: 1,
      why: "LED hazır alınır. Işık bandının kapağını kendin yaparsın.",
      materials: ["Kırmızı ve sarı LED (veya RGB LED)", "220 Ω direnç (her LED için 1)", "Buzlu akrilik şerit 160 × 20 mm"],
      tools: ["Havya", "Lehim teli", "Multimetre"],
      steps: ["LED'leri kasanın üst duvarına diz.", "Her LED'e seri bir direnç lehimle.", "LED kablolarını kartın çıkış pinlerine bağla.", "Buzlu akrilik şeridi LED'lerin üstüne yapıştır."],
      check: "Test kodunda kırmızı ve sarı ışık ayrı ayrı yanar.",
      joins: "Kasanın üst duvarına yapışır. İki kabloyla karta bağlanır.", connects: ["kasa"],
      source: { names: ["5 mm LED", "RGB LED"], search: ["5mm LED kırmızı", "RGB LED"], where: ["Elektronik komponent satıcısı"] },
      safety: "LED'i dirençsiz bağlama; LED yanar." } },
  hoparlor: { order: 3, group: "Arayüz", color: "#f4a261", mass: 0.05, stage: 1, like: "Kapı zili.", without: "Alarm sesi olmaz. Hemşire başka odadayken alarmı duymaz.",
    make: { mode: "buy", difficulty: 1, time: "15 dk", qty: 1,
      why: "Hoparlör mıknatıs ve zar içerir. Hazır almak kolaydır.",
      joins: "Kasanın alt duvarına iki vidayla bağlanır. İki kabloyla ses yükselticisine gider.", connects: ["kasa", "guc_ve_pil"],
      source: { names: ["Küçük hoparlör (8 Ω)", "Buzzer"], spec: "Empedans ve güç, yükseltici kartla uyumlu olmalı.", search: ["8 ohm mini hoparlör", "aktif buzzer 5V"], where: ["Elektronik komponent satıcısı"], alt: "Eğitim modelinde aktif buzzer yeterlidir." },
      safety: "Hoparlörü kulağa yakın test etme." } },
  guc_ve_pil: { order: 4, group: "Güç", color: "#e76f51", mass: 0.8, stage: 1, like: "Kesintisiz güç kaynağı.", without: "Elektrik kesilince monitör kapanır; izleme durur.",
    make: { mode: "buy", difficulty: 2, time: "30 dk", qty: 1,
      why: "Şebeke güç kaynağı 230 V taşır ve sertifikalı olmalıdır. Pil paketi koruma devresi ister.",
      joins: "Kasanın alt duvarına oturur. Fişli kabloyla ana karta bağlanır.", connects: ["kasa", "hoparlor"],
      source: { names: ["Medikal sınıf güç kaynağı", "Li-ion pil paketi (koruma devreli)", "18650 pil"], spec: "Medikal güç kaynağı IEC 60601-1 onaylı olmalı.",
        search: ["medikal güç kaynağı", "18650 BMS pil paketi"], where: ["Medikal cihaz yetkili servisi", "Elektronik komponent satıcısı"],
        alt: "MODÜL 6 eğitim kiti sadece pille çalışır (B1 kural 1)." },
      safety: "230 V güç kaynağını açma. Lityum pili kısa devre yapma ve şişen pili kullanma." } },
  olcum_modulleri: { action: "Ölçüm modülünü tak", order: 7, group: "Ölçüm", color: "#2a9d8f", mass: 0.6, stage: 1, like: "Bilgisayarın takılır kartları.", without: "Sensör sinyali ölçülmez; ekran boş kalır.",
    detail: "Her modül bir ölçümü yapar: EKG, SpO2 veya kan basıncı. Modül hastadan yalıtılmıştır.",
    make: { mode: "mod", difficulty: 3, time: "3 saat", qty: 1,
      why: "Gerçek modül yalıtımlı ve sertifikalıdır. Eğitim modelinde hazır sensör kartları uyarlanır.",
      materials: ["AD8232 EKG kartı", "MAX30102 SpO2 kartı", "ESP32 DevKit V1", "3B baskı modül kutusu"],
      tools: ["Havya", "Kumpas", "3B yazıcı"],
      steps: ["Sensör kartlarını modül kutusuna yerleştir.", "AD8232 çıkışını ESP32'nin analog girişine bağla.", "MAX30102 kartını I2C hattına bağla.", "Soketleri kutunun ön yüzüne vidala.", "MODÜL 6 firmware'ini yükle."],
      check: "Seri ekranda nabız ve SpO2 değeri her saniye görünür.",
      joins: "Modülü sağdaki kızaklarla hizala. Kasaya doğru kaydır.", check: "Soketler öne bakmalı ve modül kasaya tam oturmalı.", connects: ["kasa", "hasta_kablolari"],
      source: { names: ["AD8232", "MAX30102"], search: ["AD8232 EKG modül", "MAX30102 modül"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: "MODÜL 3 AD8232, MODÜL 2 MAX30102 kullanır." },
      safety: "Eğitim modelini hastaya bağlama." } },
  hasta_kablolari: { order: 8, group: "Ölçüm", color: "#90e0ef", mass: 0.15, stage: 0, like: "Kulaklık kablosu.", without: "Sensörler monitöre bağlanmaz.",
    make: { mode: "buy", difficulty: 1, time: "5 dk takma", qty: 2,
      why: "Hasta kablosu ekranlıdır ve bükülme testinden geçer. Hazır alınır.",
      joins: "Fiş modül soketine itilir. Kablonun ucu ayağın tabanında durur.", connects: ["olcum_modulleri"],
      source: { names: ["EKG elektrot kablosu (3 uçlu)", "SpO2 parmak probu"], search: ["3 lead ECG cable snap", "SpO2 finger sensor"], where: ["Medikal sarf malzemesi satıcısı", "Elektronik komponent satıcısı"],
        alt: "MODÜL 3 eğitim kiti AD8232 ile 3 uçlu kablo kullanır." },
      safety: "Kabloyu yere sarkıtma; ayağa takılabilir." } },
};

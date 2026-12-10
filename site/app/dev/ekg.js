// MODÜL 3 · Taşınabilir EKG cihazı (elektrokardiyograf).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde iki parçadır: alt kasa (üstü açık tepsi) ve üst kapak. Ekran, tuş takımı ve yazıcı kapağın üstüne oturur.
// İzolasyon kartı 4 dikmeyle, pil doğrudan alt kasanın tabanına oturur. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, rotZ, screen, part, grp, post, tray, cover } from "./lib.js";

export const info = { ad: "EKG cihazı (elektrokardiyograf)", modul: 3, klinikte: "Kalbin elektriksel etkinliğini deriye yapıştırılan elektrotlarla kaydeder. Acil serviste ilk tetkiklerdendir.", parts: {
  govde: ["Alt kasa", "Kartı ve pili taşır. Elektrot kabloları yan duvardan çıkar."], kapak: ["Üst kapak", "Alt kasayı kapatır. Ekranı, tuş takımını ve yazıcıyı taşır."],
  ekran: ["Ekran", "Derivasyon eğrilerini canlı gösterir."], tus_takimi: ["Tuş takımı", "Hasta bilgisi ve ayar girişi."],
  yazici: ["Termal yazıcı", "EKG'yi milimetrik kâğıda basar."], izolasyon_karti: ["İzolasyon kartı", "Hastayı şebekeden elektriksel olarak ayırır. Kaçak akımı sınırlar."],
  pil: ["Pil", "Cihazı taşınabilir yapar."], elektrot_kablolari: ["Elektrot kabloları", "Deriden alınan milivolt düzeyindeki sinyali taşır. Renkler elektrot yerini gösterir."] } };

const T = 0.003;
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
  part(g, "govde", tray(0.34, 0.06, 0.26, T, M.white, 0, 0.03, 0), [0, 0, 0]);
  part(g, "kapak", cover(0.34, 0.02, 0.26, T, M.white, 0, 0.07, 0), [0, 0.05, -0.3]);
  part(g, "ekran", grp(box(0.2, 0.13, 0.012, M.dark, -0.04, 0.145, -0.1, 0.006), screen(0.185, 0.115, "ecg", -0.04, 0.145, -0.093)), [0, 0.15, 0]);
  const keys = new THREE.Group();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) keys.add(box(0.022, 0.008, 0.018, M.grey, 0.09 + j * 0.026, 0.084, -0.02 + i * 0.024, 0.003));
  part(g, "tus_takimi", keys, [0, 0.04, 0.12]);
  part(g, "yazici", grp(box(0.12, 0.012, 0.06, M.grey, -0.07, 0.086, 0.08, 0.004), rotZ(cyl(0.02, 0.02, 0.1, M.sheet, -0.07, 0.112, 0.08, 24))), [0, 0.08, 0.1]);
  // İzolasyon kartı: y 0.028..0.032, 4 dikme tabandan karta.
  const kart = grp(box(0.12, 0.004, 0.09, M.pcb, 0.06, 0.03, 0.03));
  for (const [x, z] of [[0.01, -0.005], [0.11, -0.005], [0.01, 0.065], [0.11, 0.065]]) kart.add(post(x, T, 0.028, z, M.zinc, 0.002));
  part(g, "izolasyon_karti", kart, [0.1, 0.12, 0]);
  part(g, "pil", box(0.1, 0.025, 0.05, M.dark, -0.09, T + 0.0125, -0.06, 0.004), [-0.05, 0.12, 0]);
  const leads = new THREE.Group();
  const ends = [[0.35, 0.01, 0.2], [0.4, 0.01, 0.1], [0.42, 0.01, -0.02], [0.38, 0.01, -0.12], [0.3, 0.01, 0.28]];
  const cols = [M.red, M.yellow, M.green, M.black, M.white];
  ends.forEach((e, i) => { leads.add(tube([[0.17, 0.04, 0.05], [0.24, 0.03, 0.06], [e[0] - 0.05, 0.02, e[2]], e], 0.0025, M.cableGrey)); leads.add(cyl(0.014, 0.014, 0.006, cols[i], e[0], 0.003, e[2], 20)); });
  part(g, "elektrot_kablolari", leads, [0.12, 0, 0]);
  return dense(g);
}

const ESD = "Kartı tutmadan önce topraklı bir metale dokun. Statik elektrik çipi bozabilir.";
const KIT = "MODÜL 3 eğitim kiti AD8232 EKG ön uç modülü ve ESP32 DevKit V1 kullanır.";
const shellMake = (alt) => ({ mode: "diy", difficulty: 2, time: "5 saat (baskı dahil)", qty: 1,
  why: "Kasa sadece taşıyıcıdır. Elektriksel görevi yoktur.",
  materials: ["PLA filament (yaklaşık 250 g) veya 3 mm kontrplak", "M3 vida (6 adet)"], tools: ["3B yazıcı veya lazer kesim hizmeti", "Kumpas", "Matkap (3 mm uç)"],
  steps: alt ? ["340 × 260 × 60 mm ölçülü, üstü açık bir kutu çiz.", "Duvar kalınlığını 3 mm yap.", "Sağ duvara elektrot kablosu için 10 mm bir delik aç.", "Tabana kart dikmeleri için 4 delik aç.", "Parçaları kes veya bas. Köşeleri yapıştır."]
    : ["340 × 260 × 20 mm ölçülü, altı açık bir kapak çiz.", "Ekran, tuş takımı ve yazıcı kabloları için delik aç.", "Köşelere 6 vida yuvası ekle.", "Parçaları kes veya bas. Köşeleri yapıştır."],
  check: "Kapak alt kasaya boşluksuz oturur. Vidalar kolayca girer.",
  joins: alt ? "Masaya oturur. İç parçalar tabana vidalanır." : "Alt kasanın duvarlarına oturur. 6 vidayla bağlanır.",
  connects: alt ? ["kapak", "izolasyon_karti", "pil", "elektrot_kablolari"] : ["govde", "ekran", "tus_takimi", "yazici"],
  safety: "Lazer kesimde PVC kullanma; zehirli gaz çıkar. Sıcak baskı tablasına dokunma." });

export const q = {
  govde: { group: "Kasa", color: "#cfd8e3", mass: 0.9, stage: 0, like: "Bir çekmecenin gövdesi.", without: "Kart ve pil açıkta kalır. Kablolar çekilince kopar.", make: shellMake(true) },
  kapak: { group: "Kasa", color: "#a9bccf", mass: 0.5, stage: 1, like: "Kutunun kapağı.", without: "Ekran, tuşlar ve yazıcının oturacak yeri kalmaz.", make: shellMake(false) },
  ekran: { group: "Arayüz", color: "#9b5de5", mass: 0.35, stage: 0, like: "Küçük bir tablet ekranı.", without: "Eğriler kayıttan önce görülmez. Elektrot hatası fark edilmez.",
    make: { mode: "buy", qty: 1, why: "Renkli sıvı kristal panel üretimi fabrika işidir.",
      joins: "Kapağın arka kenarına dik oturur. Ayağı 2 vidayla kapağa bağlanır. Şerit kabloyla karta gider.", connects: ["kapak", "izolasyon_karti"],
      source: { names: ["TFT LCD ekran modülü (SPI)", "Örnek: 2,8 inç TFT SPI"], spec: "3,3 V ile çalışan, SPI arayüzlü ekran seç.", search: ["TFT LCD SPI 2.8", "ILI9341 TFT"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: "MODÜL 3 eğitim kitinde eğriler bilgisayarda veya 0,96 inç OLED ekranda (SSD1306) gösterilir." },
      safety: "Ekran camını bükme. Kırılan cam keser. Ekranda \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazısı olur (B1 kural 7)." } },
  tus_takimi: { group: "Arayüz", color: "#4895ef", mass: 0.05, stage: 0, like: "Telefonun tuşları.", without: "Hasta bilgisi ve kâğıt hızı girilemez.",
    make: { mode: "buy", qty: 1, why: "Membran tuş takımı hazır ve ucuzdur.",
      joins: "Kapağın üstüne yapışkanlı yüzüyle yapışır. Şerit kablosu kapaktaki yarıktan karta gider.", connects: ["kapak"],
      source: { names: ["4 × 3 membran tuş takımı", "4x3 membrane keypad"], spec: "7 pinli matris çıkışı olan tuş takımı.", search: ["4x3 membrane keypad"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Kabloyu keskin kenardan geçirme. Yalıtım kesilebilir." } },
  yazici: { group: "Arayüz", color: "#f4a261", mass: 0.3, stage: 0, like: "Market fişi yazıcısı.", without: "Kayıt kâğıda basılmaz. Dosyaya eklenecek çıktı olmaz.",
    detail: "Termal yazıcı mürekkep kullanmaz. Isıtılan noktalar ısıya duyarlı kâğıdı karartır.",
    make: { mode: "buy", qty: 1, why: "Termal baskı kafası hassas bir ısıtıcı dizisidir. Evde yapılmaz.",
      joins: "Kapağın ön sol köşesine 4 vidayla oturur. Kâğıt rulosu yazıcının üstündeki yuvaya girer.", connects: ["kapak"],
      source: { names: ["Termal fiş yazıcı modülü (58 mm)", "Thermal receipt printer module"], spec: "TTL seri arayüzlü, 5–9 V ile çalışan model seç.", search: ["58mm thermal printer module TTL"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: "MODÜL 3 eğitim kitinde kayıt dosyaya yazılır. Yazıcı isteğe bağlıdır." },
      safety: "Baskı kafası çalışırken ısınır. Kafaya dokunma." } },
  izolasyon_karti: { group: "Elektronik", color: "#2a9d8f", mass: 0.08, stage: 2, like: "Akıntı geçirmeyen bir set; sinyal geçer, tehlikeli akım geçmez.", without: "Şebekedeki bir hata hastaya akım geçirebilir.",
    detail: "Gerçek cihazda izolasyon, IEC 60601-1 standardına uyar. Eğitim modelinde tam izolasyon yoktur. Bu yüzden model sadece pille çalışır ve bilgisayara USB ile bağlanmaz.",
    make: { mode: "buy", qty: 1, why: "Tıbbi izolasyon kartı sertifikalı tasarım ve test ister. Bu parçanın evde yapımı güvenli değildir.",
      joins: "4 dikmeyle alt kasanın tabanına vidalanır. Elektrot kabloları ve pil buraya bağlanır.", connects: ["govde", "elektrot_kablolari", "pil", "ekran"],
      source: { names: ["AD8232 EKG ön uç modülü", "AD8232 heart rate monitor module"], spec: "3,3 V ile çalışan, 3 elektrotlu (RA, LA, RL) modül.", search: ["AD8232 modül", "AD8232 ECG module"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: `${KIT} Eğitim modelinde izolasyonu pil çalışması ve kablosuz veri sağlar (B1 kural 1 ve 2).` },
      safety: `${ESD} Elektrotlar vücuttayken USB kablosunu bilgisayara takma (B1 kural 2).` } },
  pil: { group: "Güç", color: "#ef476f", mass: 0.35, stage: 2, like: "Cihazın deposu.", without: "Cihaz sadece prizle çalışır. Eğitim modelinde bu yasaktır.",
    make: { mode: "buy", qty: 1, why: "Pil hücresi kimyasal üretimdir. Evde yapılmaz.",
      joins: "Alt kasanın tabanına yatar. Cırt bantla tutturulur. Fişli kabloyla karta bağlanır.", connects: ["govde", "izolasyon_karti"],
      source: { names: ["18650 Li-ion hücre (2 adet) ve koruma kartlı yuva"], spec: "Koruma devreli (BMS) yuva seç. En çok 2 hücre (B1 kural 1).", search: ["18650 pil yuvası 2li", "18650 BMS"], where: ["Elektronik komponent satıcısı", "Pil satıcısı"],
        alt: "MODÜL 3 eğitim kiti 4 adet AA pil ile de çalışır." },
      safety: "Li-ion hücreyi kısa devre yapma. Şişen veya ısınan hücreyi kullanma. Sadece uygun şarj cihazıyla şarj et." } },
  elektrot_kablolari: { group: "Hasta bağlantısı", color: "#e76f51", mass: 0.15, stage: 1, like: "Renkli kulaklık kabloları; her renk bir yere gider.", without: "Deriden sinyal alınamaz.",
    detail: "Renk kodu elektrot yerini gösterir. Örnek (IEC): kırmızı sağ kol, sarı sol kol, yeşil sol bacak, siyah sağ bacak.",
    make: { mode: "buy", qty: 1, why: "Ekranlı EKG kablosu ve çıtçıt uçları hazır alınır.",
      joins: "Alt kasanın sağ duvarındaki delikten girer. Fişi izolasyon kartına takılır. Uçları tek kullanımlık elektrotlara çıtçıtla takılır.", connects: ["govde", "izolasyon_karti"],
      source: { names: ["EKG elektrot kablosu (3 uçlu, çıtçıtlı)", "Tek kullanımlık EKG elektrodu"], spec: "AD8232 modülünün fişine (3,5 mm jak) uyan kablo seç.", search: ["AD8232 elektrot kablosu", "ECG lead cable 3.5mm snap"], where: ["Elektronik komponent satıcısı", "Medikal malzeme satıcısı"],
        alt: "MODÜL 3 eğitim kiti 3 elektrot kullanır. Gerçek 12 derivasyonlu cihazda 10 elektrot vardır." },
      safety: "Elektrotları sadece sağlam deriye yapıştır. Cihaz vücuda akım vermez (B1 kural 3)." } },
};

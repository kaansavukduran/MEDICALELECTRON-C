// MODÜL 15 · Elektrokoter (sadece kesit; enerji veren cihaz modeli yapılmaz).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Jeneratör içi boş kurulur: üstü açık şasi (tepsi) ve üst kapak. Güç kartı dikmelerle şasinin tabanına oturur.
// Ekran ön panele, iki soket ön panelin altına bağlıdır. Kalem ve dönüş elektrodu masada yatar; kabloları soketlere girer.
// Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, rotZ, screen, part, grp, tray, post } from "./lib.js";

export const info = { ad: "Elektrokoter", modul: 15, klinikte: "Yüksek frekanslı akımla dokuyu keser ve kanamayı durdurur. Enerji veren cihaz olduğu için bu depoda sadece kesit figürü vardır (B1 kural 3).", parts: {
  jenerator: ["Jeneratör şasisi", "Cihazın gövdesidir. Ön panelde ekran ve iki soket vardır."], kapak: ["Üst kapak", "Şasinin üstünü kapatır. İçteki yüksek gerilimli kartı örter."],
  ekran: ["Ekran", "Kesme ve pıhtılaştırma gücünü gösterir."], aktif_kalem: ["Aktif kalem", "Akımı küçük bir noktada dokuya verir."],
  kalem_kablosu: ["Kalem kablosu", "Kalemi jeneratöre bağlar."], donus_elektrodu: ["Dönüş elektrodu", "Hastaya yapıştırılan geniş plaka. Akımı geniş alandan geri toplar, yanığı önler."],
  guc_karti: ["Güç kartı", "Akımı üretir ve sınırlar."] } };

export function build() {
  const g = new THREE.Group();
  // Şasi: x -0.18..0.18, y 0..0.12, z -0.2..0.2. Ön panelin altında iki soket (z 0.2..0.212).
  part(g, "jenerator", grp(tray(0.36, 0.12, 0.4, 0.004, M.white, 0, 0.06, 0), box(0.024, 0.016, 0.012, M.dark, 0.12, 0.02, 0.206), box(0.024, 0.016, 0.012, M.blue, -0.12, 0.02, 0.206)), [0, 0, 0]);
  // Kapak düz kutudur: alt yüzü şasinin 4 mm duvarlarının üst kenarına tam oturur.
  part(g, "kapak", box(0.36, 0.02, 0.4, M.white, 0, 0.13, 0), [0, 0.15, 0]);
  // Güç kartı: 4 dikme üstünde (y 0.004..0.038), kart y 0.038..0.042.
  const kart = grp(box(0.3, 0.004, 0.3, M.pcb, 0, 0.04, -0.02));
  for (const [x, z] of [[-0.13, -0.15], [0.13, -0.15], [-0.13, 0.11], [0.13, 0.11]]) kart.add(post(x, 0.004, 0.038, z, M.zinc, 0.003));
  part(g, "guc_karti", kart, [0, 0.2, 0]);
  part(g, "ekran", grp(box(0.18, 0.07, 0.006, M.dark, -0.05, 0.08, 0.203), screen(0.17, 0.06, "default", -0.05, 0.08, 0.2065)), [0, 0, 0.12]);
  // Kalem masada yatar: kalın ucu x = 0.22, ucu x = 0.43.
  part(g, "aktif_kalem", grp(rotZ(cyl(0.008, 0.006, 0.18, M.blue, 0.31, 0.008, 0.3, 14)), rotZ(cyl(0.001, 0.001, 0.03, M.steel, 0.415, 0.008, 0.3, 6))), [0.15, 0, 0.1]);
  part(g, "kalem_kablosu", tube([[0.12, 0.02, 0.2125], [0.12, 0.014, 0.25], [0.15, 0.008, 0.29], [0.19, 0.008, 0.3], [0.2195, 0.008, 0.3]], 0.003, M.cableGrey), [0.05, 0, 0.12]);
  // Dönüş elektrodu: yere serili plaka, üstünde kablo kıskacı. Kablo sol sokete girer.
  part(g, "donus_elektrodu", grp(box(0.12, 0.004, 0.18, M.grey, -0.3, 0.002, 0.3, 0.001), box(0.02, 0.01, 0.02, M.dark, -0.25, 0.009, 0.3),
    tube([[-0.12, 0.02, 0.2125], [-0.12, 0.014, 0.25], [-0.16, 0.009, 0.29], [-0.2, 0.009, 0.3], [-0.2395, 0.009, 0.3]], 0.003, M.cableGrey)), [-0.15, 0, 0.12]);
  return g;
}

const BUY_OUT = "Bu parçanın yapımı bu rehberin kapsamı dışında.";
const B1_3 = "Bu depo vücuda akım veya enerji veren model yapmaz (B1 kural 3). MODÜL 15 elektrokoteri sadece kesit figürüyle anlatır.";
const WHERE_MED = ["Medikal cihaz yetkili servisi", "Ameliyathane ekipmanı satıcısı"];
const SAFE_HF = "Cihaz yüksek frekanslı yüksek gerilim üretir. Cihazı açma. Cihazı onarma. Sadece eğitimli ameliyathane ekibi kullanır.";

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {
  jenerator: { group: "Gövde", color: "#adb5bd", mass: 7, like: "Bir müzik setinin metal kasası.", without: "Kart, ekran ve soketler bir arada durmaz. Kullanıcı yüksek gerilime dokunabilir.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Şasi elektrik güvenliği testleriyle onaylanır. Kaçak akım sınırları cihazın bütününe aittir.`,
      joins: "Şasi ameliyathane arabasına oturur. Güç kartı dikmelerle şasinin tabanına vidalanır.", connects: ["kapak", "guc_karti", "ekran", "kalem_kablosu", "donus_elektrodu"],
      source: { names: ["Elektrocerrahi jeneratörü", "Electrosurgical generator", "ESU"], spec: "IEC 60601-2-2 uyumluluğu aranır.", search: ["electrosurgical generator"], where: WHERE_MED, alt: B1_3 },
      safety: SAFE_HF } },
  kapak: { group: "Gövde", color: "#90e0ef", mass: 1.2, stage: 0, like: "Bir bilgisayar kasasının üst kapağı.", without: "Yüksek gerilimli kart açıkta kalır. Dokunan kişi çarpılır.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Kapak cihazın elektrik güvenliği onayının parçasıdır.`,
      joins: "Kapak şasinin üst kenarına vidalanır. Önce kapak çıkar.", connects: ["jenerator"],
      source: { names: ["Elektrocerrahi jeneratörü üst kapağı", "ESU top cover"], spec: "Cihaz modeline özeldir.", search: ["electrosurgical unit cover"], where: ["Medikal cihaz yetkili servisi"], alt: B1_3 },
      safety: "Kapağı sadece yetkili servis açar. Fiş prizdeyken kapağı açma." } },
  guc_karti: { group: "Güç", color: "#ef476f", mass: 0.6, stage: 1, like: "Bir radyo vericisinin güç katı.", without: "Kesme ve pıhtılaştırma akımı üretilmez.",
    detail: "Kart şebeke gerilimini yüzlerce kilohertz frekansta akıma çevirir. Bu frekansta akım siniri ve kası uyarmaz, dokuyu ısıtır.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Kart vücuda yüksek frekanslı enerji verir. Şebeke gerilimi ve yüksek gerilim içerir (B1 kural 3).`,
      joins: "Kart dört dikmeyle şasinin tabanına vidalanır. Kablolar ön paneldeki soketlere gider.", connects: ["jenerator", "ekran"],
      source: { names: ["Elektrocerrahi güç kartı", "ESU power board"], spec: "Sadece aynı cihaz modelinin orijinal parçası takılır.", search: ["electrosurgical unit power board"], where: ["Medikal cihaz yetkili servisi"], alt: B1_3 },
      safety: `${SAFE_HF} Kartta kapasitörler cihaz kapalıyken de yük tutabilir.` } },
  ekran: { group: "Kontrol", color: "#9b5de5", mass: 0.3, stage: 1, like: "Bir fırının sıcaklık göstergesi.", without: "Kullanıcı seçilen gücü göremez. Yanlış güçle kesim yapılabilir.",
    make: { mode: "buy", qty: 1, why: "Ekran cihazın onaylı kullanıcı arayüzünün parçasıdır. Cihaz modeline özeldir.",
      joins: "Ekran ön panelin penceresine dört vidayla tutturulur. Şerit kabloyla güç kartına bağlanır.", connects: ["jenerator", "guc_karti"],
      source: { names: ["Elektrocerrahi jeneratörü ön panel ekranı", "ESU display"], spec: "Cihaz modeline özeldir.", search: ["electrosurgical unit display"], where: ["Medikal cihaz yetkili servisi"], alt: B1_3 },
      safety: "Ekran camı kırılırsa cihazı kullanma." } },
  aktif_kalem: { group: "Hasta tarafı", color: "#4895ef", mass: 0.05, stage: 0, like: "Ucu metal bir tükenmez kalem.", without: "Akım dokuya küçük bir noktada verilemez. Kesim yapılamaz.",
    detail: "Kalemin ucu küçüktür. Akım yoğunluğu (birim alandan geçen akım) uçta çok yüksektir. Doku sadece bu noktada ısınır.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Kalem vücuda enerji verir (B1 kural 3). Steril ve tek kullanımlık üretilir.`,
      joins: "Kalemin arka ucuna kalem kablosu kalıplanmıştır. Kablo fişi jeneratörün sağ soketine takılır.", connects: ["kalem_kablosu"],
      source: { names: ["Elektrocerrahi kalemi", "Electrosurgical pencil", "Koter kalemi"], spec: "Jeneratörün soket tipiyle uyumlu olmalıdır.", search: ["electrosurgical pencil"], where: WHERE_MED, alt: B1_3 },
      safety: "Kalemi kullanılmadığında yalıtımlı kılıfta tut. Ucu yanıcı maddelere değdirme." } },
  kalem_kablosu: { group: "Hasta tarafı", color: "#f4a261", mass: 0.08, stage: 1, like: "Bir lambanın kordonu.", without: "Akım kaleme ulaşmaz.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Kablo yüksek frekanslı yüksek gerilim taşır. Kalemle birlikte onaylanır.`,
      joins: "Kablonun bir ucu kaleme kalıplıdır. Öbür ucundaki fiş jeneratörün sağ soketine takılır.", connects: ["aktif_kalem", "jenerator"],
      source: { names: ["Elektrocerrahi kalem kablosu", "Electrosurgical pencil cable"], spec: "Kalem ile birlikte satılır.", search: ["electrosurgical pencil cable"], where: WHERE_MED, alt: B1_3 },
      safety: "Kabloyu metal aletlerin üstüne sarma. Yalıtımı hasarlıysa kullanma." } },
  donus_elektrodu: { group: "Hasta tarafı", color: "#52b788", mass: 0.1, stage: 0, like: "Büyük bir yara bandı, ama iletken.", without: "Akım küçük bir alandan döner. O noktada ciddi yanık olur.",
    detail: "Plaka geniştir. Akım yoğunluğu düşük kalır ve deri ısınmaz. Cihaz plakanın deriye tam yapışıp yapışmadığını sürekli ölçer.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Plaka hasta güvenliği için onaylanır. Tek kullanımlık ve iletken jellidir.`,
      joins: "Plaka hastanın kalçasına veya uyluğuna yapışır. Kablosu kıskaçla plakaya, fişi jeneratörün sol soketine takılır.", connects: ["jenerator"],
      source: { names: ["Hasta dönüş elektrodu", "Patient return electrode", "Nötr elektrot"], spec: "Bölünmüş (iki parçalı) plaka, cihazın yapışma denetimiyle uyumlu olmalıdır.", search: ["patient return electrode split"], where: WHERE_MED, alt: B1_3 },
      safety: "Plakayı kıllı, yara izli veya metal implant üstündeki deriye yapıştırma." } },
};

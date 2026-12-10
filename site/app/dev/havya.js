// MODÜL 0 · Havya istasyonu.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Havya kalemi standın eğik spiral yuvasında durur: mili yuvanın alt iç yüzüne yaslanır. Kablo kalemin arka ucundan
// çıkar, masada yatar ve istasyonun yan yüzüne girer. İstasyon yerinde kalır. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, rotX, part, grp } from "./lib.js";

export const info = { ad: "Havya istasyonu", modul: 0, klinikte: "Elektronik bileşenleri lehimler. Bakım ve onarımın temel aletidir.", parts: {
  istasyon: ["İstasyon", "Sıcaklığı ölçer ve ısıtıcıyı ayarlar."], sicaklik_ayari: ["Sıcaklık ayarı", "Uç sıcaklığını seçer (ders 0.3: 350 °C)."], stand: ["Stand", "Sıcak havyayı güvenle tutar."],
  uc_temizleyici: ["Uç temizleyici", "Islak sünger veya pirinç tel. Ucu temiz tutar."], havya_kalemi: ["Havya kalemi", "Isıtıcı ve bakır uç. Uç 300–380 °C olur."], kablo: ["Kablo", "Kalemi istasyona bağlar."] } };

// Stand yuvası: eksen u, dikeyden A açısıyla +x yönüne eğik. Yuvanın dar ucu B noktasında. n: eksene dik, aşağı bakan yön.
const A = 0.75, B = [0.19, 0.035, 0], U = [Math.sin(A), Math.cos(A), 0], N = [Math.cos(A), -Math.sin(A), 0];
const D = 0.0071; // kalem ekseninin yuva ekseninden aşağı kayması (mil yuvanın alt yüzüne yaslanır)
const at = (s, d = 0) => [B[0] + s * U[0] + d * N[0], B[1] + s * U[1] + d * N[1], B[2]];
// Yuva ekseninde yerel çerçeve: yerel +y = u, yerel +x = n.
const axisFrame = (...items) => { const g = grp(...items); g.position.set(...B); g.rotation.z = -A; return g; };

export function build() {
  const g = new THREE.Group();
  part(g, "istasyon", box(0.12, 0.09, 0.15, M.dark, 0, 0.045, 0, 0.01), [0, 0, 0]);
  part(g, "sicaklik_ayari", grp(rotX(cyl(0.015, 0.015, 0.012, M.red, 0, 0.05, 0.081, 24)), box(0.05, 0.02, 0.003, M.black, 0, 0.075, 0.0765)), [0, 0, 0.05]);
  // Stand: ağır taban + dikme + spiral yuva (tel sarmal). Yuvanın iç yarıçapı dar uçta 12 mm, ağızda 24 mm.
  const rIn = (s) => (s < 0.025 ? 0.012 : 0.012 + (0.012 * (s - 0.025)) / 0.065), WR = 0.0015;
  const helix = []; for (let i = 0; i <= 480; i++) { const s = (0.09 * i) / 480, th = 2 * Math.PI * 6 * (i / 480), rc = rIn(s) + WR; helix.push([rc * Math.cos(th), s, rc * Math.sin(th)]); }
  const P = at(0.03, rIn(0.03) + WR);
  part(g, "stand", grp(cyl(0.04, 0.045, 0.012, M.zinc, B[0], 0.006, B[2], 28), cyl(0.004, 0.004, P[1] - 0.012, M.steel, P[0], (P[1] + 0.012) / 2, B[2], 10),
    axisFrame(tube(helix, WR, M.steel, 480))), [0.1, 0, 0]);
  // Uç temizleyici: metal kap ve ıslak sünger. Masada durur.
  part(g, "uc_temizleyici", grp(cyl(0.022, 0.022, 0.004, M.zinc, 0.12, 0.002, 0.11, 24), cyl(0.019, 0.019, 0.01, M.yellow, 0.12, 0.009, 0.11, 20)), [0, 0.03, 0.06]);
  // Havya kalemi: bakır uç (s -0,015..0,005), metal mil (0,005..0,06), sap (0,06..0,16).
  part(g, "havya_kalemi", axisFrame(cyl(0.0045, 0.0015, 0.02, M.copper, D, -0.005, 0, 12), cyl(0.0045, 0.0045, 0.055, M.steel, D, 0.0325, 0, 12),
    cyl(0.009, 0.01, 0.1, M.black, D, 0.11, 0, 16)), [U[0] * 0.12, U[1] * 0.12, 0]);
  // Kablo: sapın arka ucundan çıkar, masaya iner, istasyonun sağ yüzüne girer.
  // Kablo ucu sap ucundan 0,6 mm geride başlar; istasyon yüzünden 0,3 mm önde biter. Son parça yüze dik gelir.
  const E = at(0.1606, D), E2 = at(0.185, D);
  part(g, "kablo", tube([E, E2, [0.345, 0.12, 0.02], [0.33, 0.05, 0.045], [0.31, 0.015, 0.056], [0.285, 0.006, 0.061], [0.26, 0.0045, 0.064], [0.2, 0.0045, 0.07], [0.12, 0.0045, 0.05], [0.095, 0.009, 0.043], [0.08, 0.026, 0.04], [0.07, 0.03, 0.04], [0.0603, 0.03, 0.04]], 0.003, M.cable, 96), [0, 0.2, 0.08]);
  return g;
}

const ELEK = "Elektronik komponent satıcısı", MAKER = "Maker mağazası";
const SICAK = "Havya ucu yaklaşık 350 °C'tur. Ucu sadece standa koy. Uca ve mile dokunma. İşin bitince istasyonu kapat.";
const IST = { names: ["Ayarlı havya istasyonu (soldering station)", "Sıcaklık ayarlı havya"], spec: "Sıcaklık ayarı olmalı (yaklaşık 200–450 °C). Topraklı fiş ve stand ile gelmeli. Yedek ucu kolay bulunmalı.", search: ["ayarlı havya istasyonu", "soldering station"], where: [ELEK, MAKER, "Hırdavat"], alt: "MODÜL 0 eğitim kiti sıcaklık ayarlı bir havya istasyonu kullanır." };
const SEBEKE = "İstasyon şebeke gerilimiyle (230 V) çalışır. Kasayı açma. Kablosu hasarlıysa kullanma.";

export const q = {
  istasyon: { group: "Kontrol", color: "#adb5bd", mass: 1.2, order: 0,
    like: "Ocağın düğmesi ve termostatı tek kutuda.", without: "Isıtıcı hep tam güçte çalışır. Uç aşırı ısınır, çabuk bozulur ve bileşen yanar.",
    detail: "İstasyon uçtaki sıcaklık sensörünü okur. Sıcaklık hedefin altına inince ısıtıcıya güç verir. Bu bir kapalı döngü denetimdir; MODÜL 15'teki inkübatörle aynı fikirdir.",
    make: { mode: "buy", qty: 1, why: "İstasyon şebeke gerilimiyle çalışır ve güvenlik testinden geçmiş olmalıdır. Evde yapılmaz.",
      joins: "Kablo sağ yandaki sokete takılır. Stand ve sünger yanına konur.", connects: ["sicaklik_ayari", "kablo"],
      source: { ...IST },
      safety: SEBEKE } },
  sicaklik_ayari: { group: "Kontrol", color: "#ef476f", mass: 0.02, stage: 0,
    like: "Fırının sıcaklık düğmesi.", without: "Uç sıcaklığı seçilemez. Küçük bileşenler aşırı ısıdan bozulur.",
    detail: "Kurşunsuz lehim için yaklaşık 350 °C yeterlidir. Daha yüksek sıcaklık ucu çabuk eskitir ve kartın bakır yolunu kaldırır.",
    make: { mode: "buy", qty: 1, why: "Düğme ve gösterge istasyonun kartına bağlıdır. İstasyonla birlikte gelir.",
      joins: "İstasyonun ön paneline takılıdır.", connects: ["istasyon"],
      source: { ...IST },
      safety: "Ayarı ders için 350 °C'ta tut. Gereksiz yere en yüksek değere çıkarma." } },
  stand: { group: "Güvenlik", color: "#2a9d8f", mass: 0.35, stage: 2,
    like: "Bir şemsiyelik: sıcak kalemi dik ve güvenli tutar.", without: "Sıcak kalem masada yuvarlanır. Masa, kablo veya el yanar.",
    detail: "Spiral yuva kalemin sıcak ucunu çevreden uzak tutar. Ağır taban standın devrilmesini önler.",
    make: { mode: "buy", qty: 1, why: "Stand istasyonla birlikte gelir. Sıcağa dayanıklı metaldir.",
      joins: "Masaya konur. Kalem spiral yuvaya uç önde sokulur.", connects: ["havya_kalemi", "uc_temizleyici"],
      source: { ...IST, names: ["Havya standı (spiral)", "Soldering iron stand"], search: ["havya standı süngerli"] },
      safety: "Standı masanın kenarından uzağa koy. Kalemi elden bırakınca her zaman standa koy." } },
  uc_temizleyici: { group: "Güvenlik", color: "#e9c46a", mass: 0.03, stage: 0,
    like: "Bir mutfak süngeri.", without: "Uçta oksit birikir. Lehim uca tutmaz; bağlantı zayıf olur.",
    detail: "Selüloz süngeri hafif ıslat; sırılsıklam yapma. Pirinç tel yünü suyla soğutmadan temizler; uç daha uzun ömürlü olur.",
    make: { mode: "buy", qty: 1, why: "Sünger ve pirinç tel ucuzdur ve istasyonla birlikte gelir.",
      joins: "Standın yanına, masaya konur.", connects: ["stand"],
      source: { names: ["Havya temizleme süngeri", "Pirinç tel uç temizleyici (brass tip cleaner)"], spec: "Sünger selüloz olmalı; plastik sünger erir.", search: ["havya temizleme süngeri", "pirinç tel havya temizleyici"], where: [ELEK, MAKER] },
      safety: "Süngeri sadece suyla ıslat. Sıcak uca parmakla dokunma." } },
  havya_kalemi: { group: "Isı", color: "#e76f51", mass: 0.05, stage: 1,
    like: "Sıcak bir kalem: ucu lehimi eritir.", without: "Lehim erimez. Bileşen karta bağlanamaz.",
    detail: "Sapın içinde ısıtıcı ve sıcaklık sensörü vardır. Bakır uç ısıyı iyi iletir; yüzeyi demir kaplıdır. Lehim teli 0,8 mm çaplı olabilir.",
    make: { mode: "buy", qty: 1, why: "Isıtıcı ve sensör kalemin içindedir. İstasyonla birlikte, aynı markanın yedek parçası olarak alınır.",
      joins: "Arka ucundan kabloyla istasyona bağlıdır. Kullanılmadığı zaman standın yuvasında durur.", connects: ["kablo", "stand"],
      source: { ...IST, names: ["Havya kalemi (yedek)", "Havya ucu (yedek, konik veya keski uç)"], search: ["havya ucu yedek", "keski uç havya"] },
      safety: SICAK } },
  kablo: { group: "Isı", color: "#9b5de5", mass: 0.08, stage: 0,
    like: "Ütü kablosu.", without: "Kalem ısıtılamaz.",
    detail: "Kablo ısıtıcıya güç, sensörden sıcaklık bilgisi taşır. Kablo silikon kaplı olursa sıcak uca değince erimez.",
    make: { mode: "buy", qty: 1, why: "Kablo kaleme fabrikada bağlıdır. Kalemle birlikte değiştirilir.",
      joins: "Kalemin arka ucundan çıkar. Fişi istasyonun soketine takılır ve vidalanır.", connects: ["havya_kalemi", "istasyon"],
      source: { ...IST },
      safety: "Kabloyu sıcak uçtan uzak tut. Eriyen kabloyla çalışma." } },
};

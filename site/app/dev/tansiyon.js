// MODÜL 5 · Otomatik (osilometrik) tansiyon aleti. Gövde ve manşon masada yan yana durur; hortum ikisini bağlar.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde iki parçadır: alt kasa (üstü açık tepsi) ve üst kapak. Pompa, valfler ve sensör alt kasanın tabanına oturur.
// Manşon sarılmış hâlde yan yatar (kalın bir boru). Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, shadow, rotX, rotZ, screen, part, grp, std, tray, cover } from "./lib.js";

export const info = { ad: "Otomatik tansiyon aleti", modul: 5, klinikte: "Kol manşonuyla kan basıncını ölçer. Poliklinikte ve evde en sık kullanılan cihazlardandır.", parts: {
  govde: ["Alt kasa", "Pompayı, valfleri ve sensörü taşır."], kapak: ["Üst kapak", "Alt kasayı kapatır. Ekranı ve düğmeyi taşır."],
  ekran: ["Ekran", "Sistolik ve diastolik basıncı gösterir."], dugme: ["Başlat düğmesi", "Ölçümü başlatır."],
  pompa: ["Mini pompa", "Manşonu şişirir."], valf: ["Boşaltma valfi", "Basıncı yavaş ve kontrollü düşürür."],
  basinc_sensoru: ["Basınç sensörü", "Manşon basıncını ve atardamar salınımlarını ölçer (osilometrik yöntem)."],
  emniyet_valfi: ["Mekanik emniyet valfi", "Basınç sınırı aşılırsa havayı kendiliğinden boşaltır. MODÜL 5'te 250 mmHg (B1 kural 6)."],
  hortum: ["Hortum", "Gövdeyi manşona bağlar."], manset: ["Manşon", "Kolu sararak atardamarı sıkıştırır."] } };

const T = 0.002, F = T; // duvar kalınlığı; iç taban yüksekliği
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
  part(g, "govde", tray(0.14, 0.03, 0.11, T, M.white, 0, 0.015, 0), [0, 0, 0]);
  part(g, "kapak", cover(0.14, 0.02, 0.11, T, M.white, 0, 0.04, 0), [0, 0.07, 0]);
  part(g, "ekran", grp(box(0.07, 0.004, 0.05, M.dark, -0.015, 0.052, -0.01, 0.001), rotX(screen(0.064, 0.044, "bp", -0.015, 0.0541, -0.01), -Math.PI / 2)), [0, 0.13, 0]);
  part(g, "dugme", cyl(0.009, 0.009, 0.004, M.blue, 0.045, 0.052, 0.02, 20), [0, 0.1, 0.03]);
  part(g, "pompa", rotZ(cyl(0.012, 0.012, 0.03, M.grey, 0.03, F + 0.012, -0.02, 18)), [0.03, 0.06, -0.03]);
  part(g, "valf", box(0.012, 0.012, 0.012, M.zinc, 0.045, F + 0.006, 0.025, 0.002), [0.02, 0.06, 0.03]);
  part(g, "basinc_sensoru", box(0.01, 0.004, 0.01, M.chip, -0.03, F + 0.002, 0.02), [-0.02, 0.06, 0.03]);
  part(g, "emniyet_valfi", cyl(0.005, 0.005, 0.012, M.red, -0.045, F + 0.006, -0.025, 12), [-0.02, 0.06, -0.03]);
  // Manşon: dış yarıçap 55 mm, iç 50 mm, boy 140 mm. Ekseni x yönünde, masada yan yatar.
  const MX = -0.17, MZ = 0.12, MR = 0.055;
  const prof = [[0.05, -0.07], [MR, -0.07], [MR, 0.07], [0.05, 0.07], [0.05, -0.07]].map(([r, y]) => new THREE.Vector2(r, y));
  const cuff = shadow(new THREE.Mesh(new THREE.LatheGeometry(prof, 48), std(0x2d4f7a, 0.85)));
  cuff.rotation.set(0, 0, Math.PI / 2); cuff.position.set(MX, MR, MZ);
  part(g, "manset", cuff, [-0.06, 0, 0.06]);
  // Hortum: gövdenin sol duvarından manşonun yüzüne. İlk 6 mm duvara dik çıkar; ucu duvara 0,1 mm girer (rakor).
  const hz = MZ - MR - 0.003;
  part(g, "hortum", tube([[-0.0699, 0.02, 0], [-0.076, 0.02, 0], [-0.09, 0.021, 0.02], [-0.11, 0.035, hz - 0.01], [-0.12, MR, hz]], 0.003, M.cableGrey, 40), [-0.03, 0, -0.03]);
  return dense(g);
}

const ESD = "Kartı tutmadan önce topraklı bir metale dokun. Statik elektrik çipi bozabilir.";
const P200 = "Manşon basıncı yazılımla 200 mmHg, mekanik emniyet valfiyle 250 mmHg üstüne çıkamaz. Ölçüm 60 saniyeden uzun sürmez (B1 kural 6).";
const shellMake = (alt) => ({ mode: "diy", difficulty: 2, time: "3 saat (baskı dahil)", qty: 1,
  why: "Kasa sadece taşıyıcıdır. Elektriksel görevi yoktur.",
  materials: ["PLA filament (yaklaşık 60 g)", "M3 vida (4 adet)"], tools: ["3B yazıcı", "Kumpas", "Matkap (3 mm uç)"],
  steps: alt ? ["140 × 110 × 30 mm ölçülü, üstü açık bir kutu çiz.", "Duvar kalınlığını 2 mm yap.", "Sol duvara hortum için 6 mm bir delik aç.", "Parçayı bas ve çapaklarını temizle."]
    : ["140 × 110 × 20 mm ölçülü, altı açık bir kapak çiz.", "Üst yüze ekran ve düğme kablosu için delik aç.", "Köşelere 4 vida yuvası ekle.", "Parçayı bas ve çapaklarını temizle."],
  check: "Kapak alt kasaya boşluksuz oturur. 4 vida kolayca girer.",
  joins: alt ? "Masaya oturur. İç parçalar tabanına yapışkanlı köpük bantla tutturulur." : "Alt kasanın duvarlarına oturur. 4 vidayla bağlanır.",
  connects: alt ? ["kapak", "pompa", "valf", "basinc_sensoru", "emniyet_valfi", "hortum"] : ["govde", "ekran", "dugme"],
  safety: "Sıcak baskı tablasına dokunma. Matkapla delerken parçayı mengeneye sıkıştır." });

export const q = {
  govde: { group: "Kasa", color: "#cfd8e3", mass: 0.12, stage: 0, like: "Ayakkabı kutusunun alt yarısı.", without: "Pompa ve valfler açıkta kalır. Hortumlar kopabilir.", make: shellMake(true) },
  kapak: { group: "Kasa", color: "#a9bccf", mass: 0.08, stage: 1, like: "Kutunun kapağı.", without: "İç parçalar tozlanır. Ekranın oturacak yeri kalmaz.", make: shellMake(false) },
  ekran: { group: "Arayüz", color: "#9b5de5", mass: 0.02, stage: 0, like: "Hesap makinesi ekranı.", without: "Sonuç görülmez.",
    make: { mode: "buy", qty: 1, why: "Sıvı kristal veya OLED panel üretimi fabrika işidir.",
      joins: "Kapağın üstüne oturur. 4 kabloyla karta bağlanır.", connects: ["kapak", "basinc_sensoru"],
      source: { names: ["0,96 inç OLED ekran (SSD1306, I2C)"], spec: "I2C arayüzlü, 3,3 V ile çalışan model seç.", search: ["SSD1306 0.96 OLED I2C"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Ekran camını bükme. Kırılan cam keser. Ekranda \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazısı olur (B1 kural 7)." } },
  dugme: { group: "Arayüz", color: "#4895ef", mass: 0.002, stage: 0, like: "Kapı zili düğmesi.", without: "Ölçüm başlatılamaz.",
    make: { mode: "buy", qty: 1, why: "Basmalı düğme ucuzdur ve hazır alınır.",
      joins: "Kapaktaki deliğe oturur. 2 kabloyla karta bağlanır.", connects: ["kapak"],
      source: { names: ["Basmalı düğme (tact switch, 12 × 12 mm)"], spec: "Kapağa uyan, kısa yollu düğme.", search: ["tact switch 12x12", "push button 12mm"], where: ["Elektronik komponent satıcısı"] },
      safety: "Düğme ölçümü durdurmak için de kullanılır. Yazılımda ikinci basış valfi açmalıdır." } },
  pompa: { group: "Pnömatik", color: "#e76f51", mass: 0.04, stage: 2, like: "Bisiklet pompası, ama küçük ve elektrikli.", without: "Manşon şişmez. Ölçüm yapılamaz.",
    detail: "Pompa çalışırken manşon basıncı yükselir. Yazılım 200 mmHg'ye gelmeden pompayı durdurur.",
    make: { mode: "buy", qty: 1, why: "Küçük diyafram pompası motor ve valf içerir. Hazır alınır.",
      joins: "Alt kasanın tabanına köpük bantla oturur. Çıkışı ince hortumla manşon hattına gider. Kartta bir transistörle sürülür.", connects: ["govde", "valf", "emniyet_valfi", "hortum"],
      source: { names: ["Mini hava pompası (3–6 V)", "Mini diaphragm air pump"], spec: "3–6 V DC, tansiyon aleti tipi küçük pompa.", search: ["mini air pump 3V", "tansiyon aleti pompası"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: "MODÜL 5 eğitim kitinde manşon önce bir test balonuyla denenir." },
      safety: P200 } },
  valf: { group: "Pnömatik", color: "#f4a261", mass: 0.01, stage: 2, like: "Bisiklet lastiğinin sibobu, ama elektrikle açılır.", without: "Manşon boşalmaz. Kol sıkılı kalır.",
    make: { mode: "buy", qty: 1, why: "Selenoid valf bobin ve hassas conta içerir. Hazır alınır.",
      joins: "Alt kasanın tabanına oturur. Pompa hattına bir T bağlantı ile bağlanır.", connects: ["govde", "pompa"],
      source: { names: ["Mini selenoid hava valfi (3–6 V)", "Mini solenoid air valve"], spec: "Normalde açık (NO) valf seç: güç kesilince hava boşalır.", search: ["mini solenoid valve 3V", "normally open air valve"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Normalde açık valf seç. Güç kesilince manşon kendiliğinden boşalmalıdır." } },
  basinc_sensoru: { group: "Elektronik", color: "#e9c46a", mass: 0.003, stage: 2, like: "Çok hassas bir lastik basınç ölçer.", without: "Basınç ve atardamar salınımları ölçülmez.",
    detail: "Osilometrik yöntemde manşon yavaşça boşalır. Salınımın en büyük olduğu basınç ortalama atardamar basıncına yakındır.",
    make: { mode: "buy", qty: 1, why: "Basınç sensörü yarı iletken üretimdir. Evde yapılmaz.",
      joins: "Alt kasanın tabanına oturur. İnce hortumla pompa hattına, 4 kabloyla ESP32'ye bağlanır.", connects: ["govde", "pompa", "ekran"],
      source: { names: ["HX710B basınç sensörü modülü (0–40 kPa)"], spec: "0–40 kPa aralığı yaklaşık 0–300 mmHg eder.", search: ["HX710B pressure sensor module"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: "MODÜL 5 eğitim kiti HX710B modülü ve ESP32 DevKit V1 kullanır." },
      safety: ESD } },
  emniyet_valfi: { group: "Pnömatik", color: "#ef476f", mass: 0.005, stage: 2, like: "Düdüklü tencerenin emniyet supabı.", without: "Yazılım hatasında basınç tehlikeli düzeye çıkabilir.",
    detail: "Bu valf yazılımdan bağımsız çalışır. Basınç sınırı aşılınca yay açılır ve hava boşalır.",
    make: { mode: "buy", qty: 1, why: "Emniyet parçası sertifikalı ve ayarlı olmalıdır. Evde yapılan valfin açma basıncı güvenilmez.",
      joins: "Alt kasanın tabanına oturur. Pompa hattına T bağlantı ile bağlanır.", connects: ["govde", "pompa"],
      source: { names: ["Basınç tahliye valfi", "Pressure relief valve (ayarlı)"], spec: "Açma basıncı 250 mmHg (yaklaşık 33 kPa) veya daha düşük olmalı. DOĞRULANMADI: satıcının veri sayfasından kontrol et.", search: ["pressure relief valve 33 kPa", "basınç tahliye valfi"], where: ["Pnömatik malzeme satıcısı", "Elektronik komponent satıcısı"] },
      safety: P200 } },
  hortum: { group: "Pnömatik", color: "#adb5bd", mass: 0.02, stage: 1, like: "Akvaryum hava hortumu.", without: "Hava manşona ulaşmaz.",
    make: { mode: "buy", qty: 1, why: "Esnek hortum hazır alınır. Evde çekilmez.",
      joins: "Bir ucu gövdenin sol duvarındaki çıkışa, öbür ucu manşonun girişine sıkı geçer.", connects: ["govde", "manset", "pompa"],
      source: { names: ["Silikon hava hortumu (iç çap yaklaşık 3–4 mm)"], spec: "Bükülünce kapanmayan, yumuşak hortum.", search: ["silikon hortum 4 mm", "akvaryum hava hortumu"], where: ["Akvaryum malzemesi satıcısı", "Medikal malzeme satıcısı"] },
      safety: "Hortumu boyna dolama." } },
  manset: { group: "Pnömatik", color: "#2a9d8f", mass: 0.13, stage: 0, like: "Şişirilebilir bir kol bandı.", without: "Kol atardamarı sıkıştırılamaz. Ölçüm yapılamaz.",
    make: { mode: "buy", qty: 1, why: "Manşon dikişli kumaş ve sızdırmaz iç kese ister. Hazır yedek manşon kullanılır.",
      joins: "Hortumun ucuna sıkı geçer. Kola cırt bantla sarılır.", connects: ["hortum"],
      source: { names: ["Tansiyon aleti yedek manşonu (yetişkin, üst kol)"], spec: "Kol çevresine uygun boy seç. Hortum çapı pompa hattına uymalı.", search: ["tansiyon aleti yedek manşon", "blood pressure cuff adult"], where: ["Medikal malzeme satıcısı", "Eczane"],
        alt: "MODÜL 5 eğitim kitinde ilk denemeler kol yerine test balonuyla yapılır." },
      safety: `${P200} Kolda uyuşma veya ağrı olursa ölçümü durdur.` } },
};

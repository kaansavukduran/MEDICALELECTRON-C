// MODÜL 4 · Elektronik steteskop. Masada yatar: diyafram altta, hortum ve kulaklık masanın üstünde.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Göğüs başlığı altı açık bir çanaktır. Mikrofon çanağın içinde diyaframın üstüne oturur.
// Yükselteç kutusu hortumun ortasındadır; hortum iki uçtan kutuya girer. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, rotX, shadow, part, grp } from "./lib.js";

export const info = { ad: "Elektronik steteskop", modul: 4, klinikte: "Hekim kalp, akciğer ve bağırsak seslerini dinler. Elektronik model sesi yükseltir ve kaydeder.", parts: {
  gogus_basligi: ["Göğüs başlığı", "Deriye değen metal başlık. Sesi toplar."], diyafram: ["Diyafram", "Deri titreşimini havaya aktaran ince zar."],
  mikrofon: ["Mikrofon", "Sesi elektrik sinyaline çevirir. MODÜL 4'te INMP441 MEMS mikrofon kullanılır."],
  "yukselteç": ["Yükselteç ve filtre", "Sinyali büyütür, gürültüyü azaltır."], hortum: ["Hortum", "Sesi ve kabloyu kulaklığa taşır."], kulaklik: ["Kulaklık", "Sesi hekimin kulağına iletir."] } };

const ZC = 0.15, YH = 0.0042; // göğüs başlığının merkezi (z) ve hortum ekseninin yüksekliği
export function build() {
  const g = new THREE.Group();
  part(g, "diyafram", cyl(0.023, 0.023, 0.002, M.dark, 0, 0.001, ZC, 40), [0, 0, 0.07]);
  // Çanak: dış yarıçap 26 → 24 mm, iç boşluk 20 mm yarıçap, 10 mm derin. Altı açıktır.
  const prof = [[0.02, 0.002], [0.026, 0.002], [0.024, 0.016], [0, 0.016], [0, 0.012], [0.02, 0.012], [0.02, 0.002]].map(([r, y]) => new THREE.Vector2(r, y));
  const cup = shadow(new THREE.Mesh(new THREE.LatheGeometry(prof, 48), M.steel)); cup.position.set(0, 0, ZC);
  const stem = rotX(cyl(0.0035, 0.0035, 0.0215, M.steel, 0, YH, ZC - 0.03525, 16));
  part(g, "gogus_basligi", grp(cup, stem), [0, 0.045, 0]);
  part(g, "mikrofon", cyl(0.004, 0.004, 0.003, M.chip, 0, 0.0035, ZC, 16), [0, 0.025, 0]);
  // Yükselteç kutusu: z -0.015..0.015, y 0..0.012.
  part(g, "yukselteç", box(0.03, 0.012, 0.03, M.dark, 0, 0.006, 0, 0.003), [0.06, 0, 0]);
  const z0 = ZC - 0.046; // sapın ucu
  part(g, "hortum", grp(tube([[0, YH, z0], [0, YH, 0.06], [0, YH, 0.015]], 0.004, M.black, 24), tube([[0, YH, -0.015], [0, YH, -0.07], [0, YH, -0.12]], 0.004, M.black, 24)), [0, 0, 0]);
  // Kulaklık: çatallanan iki metal boru ve iki kulak ucu. Masaya yatar.
  const ear = (s) => grp(tube([[0, 0.0025, -0.1205], [s * 0.012, 0.0025, -0.15], [s * 0.05, 0.0025, -0.22], [s * 0.065, 0.0025, -0.27]], 0.0025, M.steel, 40),
    rotX(cyl(0.006, 0.004, 0.012, M.rubber, s * 0.065, 0.006, -0.276, 14)));
  part(g, "kulaklik", grp(ear(-1), ear(1)), [0, 0, -0.06]);
  return g;
}

const ESD = "Kartı tutmadan önce topraklı bir metale dokun. Statik elektrik çipi bozabilir.";
export const q = {
  gogus_basligi: { group: "Akustik", color: "#4895ef", mass: 0.08, stage: 0, like: "Ters çevrilmiş küçük bir kase.", without: "Ses toplanmaz. Mikrofon ortam gürültüsünü de duyar.",
    detail: "Çanağın içi kapalı bir hava odasıdır. Diyafram titreşince oda içindeki hava basıncı değişir. Mikrofon bu değişimi ölçer.",
    make: { mode: "mod", difficulty: 2, time: "1 saat", qty: 1, why: "Metal başlık tornada yapılır. Eğitim modelinde hazır klasik steteskop başlığı uyarlanır.",
      materials: ["Klasik steteskop göğüs başlığı veya 3B baskı başlık (PLA, yaklaşık 20 g)", "Silikon yapıştırıcı"], tools: ["Matkap (3 mm uç)", "Kumpas", "Küçük tornavida"],
      steps: ["Başlığın sapını çıkar ve iç çapını ölç.", "Mikrofon kablosu için sapa 3 mm bir delik aç.", "Mikrofonu çanağın içine, diyaframın üstüne yerleştir.", "Kabloyu sap deliğinden hortuma geçir."],
      check: "Diyaframa hafifçe vurunca kulaklıkta net bir tık sesi duyulur.",
      joins: "Diyafram çanağın alt kenarına geçer. Sap hortumun ucuna sıkı geçme ile girer.", connects: ["diyafram", "mikrofon", "hortum"],
      source: { names: ["Steteskop göğüs başlığı", "Stethoscope chest piece"], spec: "Tek yüzlü (diyaframlı) başlık yeterlidir.", search: ["steteskop göğüs başlığı", "stethoscope chest piece"], where: ["Medikal malzeme satıcısı", "Büyük çevrim içi pazar yerleri"] },
      safety: "Başlığı deriye bastırmadan önce temizle. Kendine tanı koyma (B1 kural 7)." } },
  diyafram: { group: "Akustik", color: "#2a9d8f", mass: 0.003, stage: 2, like: "Davul derisi.", without: "Deri titreşimi havaya aktarılmaz. Ses çok zayıf duyulur.",
    make: { mode: "buy", qty: 1, why: "Diyafram ince ve esnek bir epoksi plastik levhadır. Hazır yedek parça ucuzdur.",
      joins: "Çanağın alt kenarına bir halka ile geçer. Masada bu yüz alta gelir.", connects: ["gogus_basligi", "mikrofon"],
      source: { names: ["Steteskop yedek diyafram", "Stethoscope diaphragm"], spec: "Çapı başlığın iç çapına uymalı. Bu modelde yaklaşık 46 mm.", search: ["steteskop yedek diyafram", "stethoscope replacement diaphragm"], where: ["Medikal malzeme satıcısı"],
        alt: "İnce (0,2–0,3 mm) bir plastik levha daire biçiminde kesilerek denenebilir. Ses daha zayıf olur." },
      safety: "Diyaframı kırılmış veya çatlamışsa kullanma. Keskin kenar deriyi çizebilir." } },
  mikrofon: { group: "Elektronik", color: "#e9c46a", mass: 0.001, stage: 1, like: "Telefonun içindeki küçük mikrofon.", without: "Ses elektrik sinyaline çevrilmez. Kayıt yapılamaz.",
    detail: "MEMS (mikro elektromekanik sistem) mikrofon silikondan yapılmış çok küçük bir zardır. INMP441 sesi dijital I2S (ses için seri veri yolu) sinyali olarak verir.",
    make: { mode: "buy", qty: 1, why: "MEMS mikrofon yarı iletken üretimdir. Evde yapılmaz.",
      joins: "Çanağın içinde diyaframın üstüne oturur. İnce kablosu sap deliğinden yükseltece gider.", connects: ["gogus_basligi", "diyafram", "yukselteç"],
      source: { names: ["INMP441 I2S MEMS mikrofon modülü"], spec: "I2S dijital çıkışlı, 3,3 V ile çalışan modül.", search: ["INMP441 modül", "INMP441 I2S microphone"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: "MODÜL 4 eğitim kiti INMP441 I2S dijital MEMS mikrofon kullanır. Ayrı analog yükselteç gerekmez." },
      safety: ESD } },
  "yukselteç": { group: "Elektronik", color: "#e76f51", mass: 0.03, stage: 0, like: "Radyonun ses düğmesi ve tını ayarı.", without: "Kalp sesi çok zayıf kalır. Gürültü sesi bastırır.",
    detail: "Kalp sesleri yaklaşık 20–200 Hz aralığındadır. Filtre bu aralığın dışındaki gürültüyü azaltır.",
    make: { mode: "mod", difficulty: 3, time: "2 saat", qty: 1, why: "Gerçek cihazın kartı özel tasarımdır. Eğitim modelinde ESP32 sesi sayısal olarak yükseltir ve filtreler.",
      materials: ["ESP32 DevKit V1", "Küçük plastik proje kutusu (yaklaşık 30 × 30 × 12 mm veya daha büyük)", "Jumper kablolar", "4 adet AA pil ve yuvası"], tools: ["Havya", "Matkap", "Bilgisayar (PlatformIO)"],
      steps: ["INMP441 modülünü ESP32'nin I2S pinlerine bağla.", "MODÜL 4 firmware'ini yükle.", "Kutunun iki yanına hortum için delik aç.", "Kartı ve pili kutuya yerleştir."],
      check: "Mikrofona yakın konuşunca seri çizicide dalga yükselir. Sessizlikte dalga düz kalır.",
      joins: "Hortumun iki parçası kutunun iki yanına girer. Mikrofon kablosu hortumun içinden gelir.", connects: ["hortum", "mikrofon"],
      source: { names: ["ESP32 DevKit V1"], spec: "I2S destekleyen bir mikrodenetleyici kartı.", search: ["ESP32 DevKit V1"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: "MODÜL 4 eğitim kiti sesi ESP32 üstünde sayısal filtreyle işler." },
      safety: `${ESD} Vücuda dokunan devre sadece pille çalışır (B1 kural 1).` } },
  hortum: { group: "Akustik", color: "#adb5bd", mass: 0.04, stage: 0, like: "Bahçe hortumu, ama içinden ses ve kablo geçer.", without: "Başlık ile kulaklık arasında bağlantı kalmaz.",
    make: { mode: "buy", qty: 1, why: "Esnek PVC hortum hazır alınır. Evde çekilmez.",
      joins: "Bir ucu başlığın sapına, ortası yükselteç kutusuna, öbür ucu kulaklığın çatalına sıkı geçer.", connects: ["gogus_basligi", "yukselteç", "kulaklik"],
      source: { names: ["Steteskop hortumu", "Silikon veya PVC hortum (iç çap yaklaşık 4 mm)"], spec: "İç çap sap ve çatal çapına uymalı.", search: ["steteskop hortumu", "silikon hortum 4 mm"], where: ["Medikal malzeme satıcısı", "Akvaryum malzemesi satıcısı"] },
      safety: "Hortumu boynuna sarma." } },
  kulaklik: { group: "Akustik", color: "#9b5de5", mass: 0.03, stage: 0, like: "İki kollu bir kulaklık.", without: "Ses kulağa ulaşmaz.",
    make: { mode: "buy", qty: 1, why: "Metal kulaklık boruları bükme ve kaynak ister. Hazır yedek parça vardır.",
      joins: "Çatalı hortumun ucuna geçer. Kulak uçları borulara sıkı geçer.", connects: ["hortum"],
      source: { names: ["Steteskop kulaklık seti", "Stethoscope binaural"], spec: "Kulak uçları yumuşak silikon olmalı.", search: ["steteskop kulaklık yedek", "stethoscope binaural"], where: ["Medikal malzeme satıcısı"],
        alt: "Elektronik modelde ses, ESP32'ye bağlı kablolu bir kulaklıkla da dinlenir." },
      safety: "Ses düzeyini düşük başlat. Yüksek ses kulağa zarar verir." } },
};

// MODÜL 10 · Defibrilatör (sadece eğitim; yüksek gerilim parçaları sadece gösterilir, yapılmaz).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde üstü açık bir tepsidir; üst kapak onu kapatır. Kaşıklar kapağın üstündeki yuvalarda durur.
// Pil tabanda, yüksek gerilim kartı 4 dikme üstünde pilin üstünde, kondansatör tabanda sağda durur. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotX, screen, part, grp, tray, post } from "./lib.js";

export const info = { ad: "Defibrilatör", modul: 10, klinikte: "Kalp ritmi ölümcül biçimde bozulunca (VF, nabızsız VT) kalbe kontrollü elektrik şoku verir. Bu depoda sadece yazılımla öğrenilir.", parts: {
  govde: ["Gövde", "Tüm bileşenleri taşır."], kapak: ["Üst kapak", "Gövdenin üstünü kapatır. Kaşık yuvalarını taşır."],
  ekran: ["Ekran", "Ritmi ve seçilen enerjiyi (joule) gösterir."], enerji_dugmesi: ["Enerji ve şok düğmeleri", "Enerjiyi seçer, kondansatörü doldurur, şoku verir."],
  "kaşıklar": ["Kaşıklar", "Göğse konulan metal plakalar. Ritmi okur ve şoku iletir."], kondansator: ["Kondansatör", "Enerjiyi depolar ve çok kısa sürede boşaltır. Gerçek cihazda binlerce volt taşır."],
  yuksek_gerilim_karti: ["Yüksek gerilim kartı", "Pil voltajını yükseltir ve bifazik dalga şeklini üretir."], pil: ["Pil", "Cihazı şebekeden bağımsız çalıştırır."] } };

// Gövde: x -0.16..0.16, y 0..0.20, z -0.11..0.11. Duvar kalınlığı T. Kapak y 0.20..0.22.
const W = 0.32, H = 0.2, D = 0.22, T = 0.006, YT = H + 0.02;
export function build() {
  const g = new THREE.Group();
  part(g, "govde", tray(W, H, D, T, M.orange, 0, H / 2, 0), [0, 0, 0]);
  part(g, "kapak", box(W, 0.02, D, M.orange, 0, H + 0.01, 0), [0, 0.08, -0.3]);
  // Kaşıklar: çelik plaka kapağa değer, sap plakanın üstündedir.
  const pad = (x) => [box(0.065, 0.004, 0.09, M.steel, x, YT + 0.002, -0.02), box(0.07, 0.03, 0.1, M.dark, x, YT + 0.004 + 0.015, -0.02)];
  part(g, "kaşıklar", grp(...pad(-0.08), ...pad(0.08)), [0, 0.12, 0.25]);
  // Ekran ve düğmeler ön duvarın dış yüzüne (z = D/2) oturur.
  part(g, "ekran", grp(box(0.17, 0.11, 0.008, M.dark, -0.05, 0.15, D / 2 + 0.004), screen(0.16, 0.1, "defib", -0.05, 0.15, D / 2 + 0.0085)), [0, 0, 0.12]);
  // Düğmeler düz bir düğme panelinin üstündedir; panel ön duvara değer.
  part(g, "enerji_dugmesi", grp(box(0.07, 0.14, 0.004, M.dark, 0.1, 0.12, D / 2 + 0.002), rotX(cyl(0.025, 0.025, 0.012, M.dark, 0.1, 0.16, D / 2 + 0.01, 28)), rotX(cyl(0.012, 0.012, 0.01, M.red, 0.1, 0.08, D / 2 + 0.009, 20))), [0.06, 0, 0.12]);
  // İç parçalar.
  part(g, "pil", box(0.12, 0.05, 0.08, M.dark, -0.08, T + 0.025, -0.04), [0, 0.12, 0]);
  const ky = 0.07, kart = grp(box(0.14, 0.004, 0.14, M.pcb, -0.08, ky + 0.002, 0));
  for (const [x, z] of [[-0.145, -0.065], [-0.015, -0.065], [-0.145, 0.065], [-0.015, 0.065]]) kart.add(post(x, T, ky, z));
  part(g, "yuksek_gerilim_karti", kart, [0, 0.2, 0]);
  // Kondansatör bir kelepçe levhasına bağlıdır; levha tabana oturur.
  part(g, "kondansator", grp(box(0.09, 0.006, 0.09, M.zinc, 0.08, T + 0.003, -0.03), cyl(0.04, 0.04, 0.12, M.dark, 0.08, T + 0.006 + 0.06, -0.03, 28)), [0, 0.25, 0]);
  return g;
}

const OUT = "Bu parçanın yapımı bu rehberin kapsamı dışında.";
const HV = "Ölümcül yüksek gerilim. Kondansatör cihaz kapalıyken bile öldürücü yük saklar. Defibrilatörü sadece yetkili servis açar.";
const KIT10 = "MODÜL 10 eğitim kiti sadece yazılım ve düşük gerilimdir. LED'ler şarjı taklit eder; vücuda hiçbir enerji verilmez (B1 kural 3).";
export const q = {
  govde: { group: "Gövde", color: "#f4a261", mass: 1.6, like: "Üstü açık bir alet çantası.", without: "Parçalar açıkta kalır. Cihaz taşınamaz.",
    make: { mode: "diy", difficulty: 2, time: "3 saat", qty: 1,
      why: "Eğitim modelinde gövde sadece taşıyıcıdır. İçinde yüksek gerilim yoktur.",
      materials: ["3 mm kontrplak veya akrilik levha", "M3 vida ve somun (12 adet)", "Köşe bağlantı parçası (8 adet)"],
      tools: ["Lazer kesim hizmeti veya dekupaj testere", "Matkap", "Tornavida"],
      steps: ["Taban ve dört duvarı ölç ve çiz.", "Ön duvarda ekran penceresi ve düğme delikleri aç.", "Parçaları kes.", "Duvarları köşe parçalarıyla tabana vidala."],
      check: "Kapak üstte boşluksuz oturur. Ekran penceresi düz durur.",
      joins: "Taban masaya konur. Kapak üst kenara 4 vidayla bağlanır.", connects: ["kapak", "ekran", "enerji_dugmesi", "pil", "yuksek_gerilim_karti", "kondansator"],
      source: { names: ["Kontrplak 3 mm"], search: ["kontrplak 3 mm lazer kesim"], where: ["Lazer kesim atölyesi", "Yapı market"], alt: KIT10 },
      safety: "Lazerde PVC kesme; zehirli gaz çıkar." } },
  kapak: { group: "Gövde", color: "#e9c46a", mass: 0.4, stage: 1, like: "Çantanın kapağı.", without: "İç parçalar açıkta kalır. Kaşıkların yuvası olmaz.",
    make: { mode: "diy", difficulty: 1, time: "1 saat", qty: 1,
      why: "Düz bir levhadır. Gövdeyle aynı malzemeden kesilir.",
      materials: ["3 mm kontrplak levha 320 × 220 mm", "M3 vida (4 adet)"], tools: ["Lazer kesim hizmeti", "Matkap", "Tornavida"],
      steps: ["Levhayı 320 × 220 mm kes.", "Köşelere 4 vida deliği aç.", "Kaşık yuvaları için iki dikdörtgen çiz ve kazı."],
      check: "Kapak duvarların üstüne boşluksuz oturur.",
      joins: "Duvarların üst kenarına 4 vidayla bağlanır.", connects: ["govde", "kaşıklar"],
      safety: "Kesik kenarları zımparala." } },
  "kaşıklar": { group: "Hasta bağlantısı", color: "#ef476f", mass: 0.6, stage: 0, like: "İki ütü sapı.", without: "Ritim okunmaz; şok verilemez.",
    detail: "Bugün çoğu cihaz kaşık yerine yapışkan pedler kullanır. Pedler göğse yapışır; kullanıcı ellerini hastadan uzak tutar.",
    make: { mode: "buy", difficulty: 1, time: "5 dk", qty: 2,
      why: "Kaşıklar şok akımını taşır ve yalıtım testinden geçer. Bu parçanın yapımı bu rehberin kapsamı dışında.",
      joins: "Kapağın üstündeki yuvalara oturur. Spiral kabloyla gövdeye bağlanır.", connects: ["kapak"],
      source: { names: ["Defibrilatör kaşığı", "Defibrillator paddles", "Defibrilatör pedi"], spec: "Sadece aynı marka ve modelin kaşığı kullanılır.", search: ["defibrillator paddles", "defibrilatör pedi"],
        where: ["Medikal cihaz yetkili servisi"], alt: KIT10 },
      safety: "Kaşıkları vücuda veya birbirine değdirme. Eğitim modelinde kaşık yoktur. OLAY düğmesi sadece ekrana ve seri ekrana bir eğitim olayı yazar." } },
  ekran: { group: "Arayüz", color: "#4895ef", mass: 0.3, stage: 0, like: "Küçük bir televizyon ekranı.", without: "Ritim ve enerji görülmez. Kullanıcı şokun gerekip gerekmediğini anlayamaz.",
    make: { mode: "buy", difficulty: 1, time: "15 dk", qty: 1,
      why: "Renkli ekran paneli fabrikada üretilir. Evde yapılamaz.",
      joins: "Ön duvarın penceresine oturur ve 4 vidayla bağlanır. Düz kabloyla karta takılır.", connects: ["govde"],
      source: { names: ["TFT LCD ekran", "TFT display module"], spec: "Arayüz (SPI) ve gerilim kartla uyumlu olmalı.", search: ["TFT ekran SPI", "TFT display module"],
        where: ["Elektronik komponent satıcısı"], alt: "MODÜL 10 eğitim kiti TFT ekran kullanır. Ritim kayıtlı veriden okunur." },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  enerji_dugmesi: { group: "Arayüz", color: "#9b5de5", mass: 0.05, stage: 0, like: "Fırının ayar düğmesi ve zil düğmesi.", without: "Enerji seçilemez; şok başlatılamaz.",
    make: { mode: "mod", difficulty: 1, time: "30 dk", qty: 2,
      why: "Düğmeler hazır alınır. Eğitim modelinde iki basma düğme vardır: ŞARJ (CHARGE_KEY) ve OLAY (EVENT_KEY). Enerji seçilmez.",
      materials: ["Basma düğme (2 adet: ŞARJ ve OLAY)", "Jumper kablo"],
      tools: ["Havya", "Matkap", "Tornavida"],
      steps: ["Ön duvara iki delik aç.", "ŞARJ düğmesini üst deliğe somunla sık.", "OLAY düğmesini alt deliğe somunla sık.", "ŞARJ düğmesini GPIO 27 ile GND arasına bağla.", "OLAY düğmesini GPIO 14 ile GND arasına bağla."],
      check: "ŞARJ düğmesine bas. 2 saniye sonra ekranda 'Sanal gosterge hazir' yazısı çıkar. Sonra OLAY düğmesine bas. Ekranda ve seri ekranda 'Egitim olayi kaydedildi' yazısı çıkar.",
      joins: "Düğmeler bir düğme paneline somunla sıkılır. Panel ön duvara 4 vidayla bağlanır. Kablolarla karta bağlanır.", connects: ["govde"],
      source: { names: ["Basma düğme (push button)"], search: ["push button", "basma düğme"], where: ["Elektronik komponent satıcısı"], alt: KIT10 },
      safety: "Eğitim modelinde düğmeler sadece yazılım olayı üretir. Hiçbir çıkış vücuda bağlanmaz (B1 kural 3)." } },
  kondansator: { group: "Yüksek gerilim", color: "#d62828", mass: 0.5, stage: 2, like: "Bir saniyede boşalan su deposu.", without: "Enerji depolanmaz; şok verilemez.",
    detail: "Kondansatör saniyeler içinde dolar ve birkaç milisaniyede boşalır. Bu yüzden çok tehlikelidir.",
    make: { mode: "buy", difficulty: 5, time: "Sadece yetkili servis", qty: 1,
      why: OUT + " Yüksek gerilim kondansatörü ölümcül yük saklar.",
      joins: "Gövdenin tabanına kelepçeyle bağlanır. Kalın kabloyla yüksek gerilim kartına bağlanır.", connects: ["govde", "yuksek_gerilim_karti"],
      source: { names: ["Defibrilatör kondansatörü", "Defibrillator capacitor"], spec: "Sadece üreticinin onayladığı yedek parça kullanılır.", search: ["defibrillator capacitor service"],
        where: ["Medikal cihaz yetkili servisi"], alt: KIT10 },
      safety: HV } },
  yuksek_gerilim_karti: { group: "Yüksek gerilim", color: "#ffb703", mass: 0.3, stage: 2, like: "Trafo ve şalter bir arada.", without: "Pil gerilimi yükselmez. Kondansatör dolmaz.",
    detail: "Bifazik dalga: akım önce bir yönde, sonra ters yönde akar. Daha az enerjiyle etkili şok verir.",
    make: { mode: "buy", difficulty: 5, time: "Sadece yetkili servis", qty: 1,
      why: OUT + " Kart binlerce volt üretir ve medikal onay ister.",
      joins: "4 dikmeyle gövdenin tabanına vidalanır. Fişlerle pile ve kondansatöre bağlanır.", connects: ["govde", "kondansator", "pil"],
      source: { names: ["Defibrilatör yüksek gerilim kartı", "HV board"], spec: "Sadece üreticinin onayladığı yedek parça kullanılır.", search: ["defibrillator HV board service"],
        where: ["Medikal cihaz yetkili servisi"], alt: KIT10 },
      safety: HV } },
  pil: { group: "Güç", color: "#2a9d8f", mass: 0.6, stage: 3, like: "Telefonun pili, ama daha büyük.", without: "Cihaz şebeke olmadan çalışmaz. Ambulansta kullanılamaz.",
    make: { mode: "buy", difficulty: 1, time: "5 dk takma", qty: 1,
      why: "Pil paketi kimyasal üretimdir ve koruma devresi ister. Evde yapılmaz.",
      joins: "Gövdenin tabanına oturur. Fişle karta bağlanır.", connects: ["govde", "yuksek_gerilim_karti"],
      source: { names: ["Defibrilatör pil paketi", "18650 pil"], spec: "Gerçek cihazda sadece üreticinin pili kullanılır.", search: ["defibrilatör pili", "18650 pil"],
        where: ["Medikal cihaz yetkili servisi", "Elektronik komponent satıcısı"], alt: "MODÜL 10 eğitim kiti 2 adet 18650 veya 4 adet AA pil kullanır (B1 kural 1)." },
      safety: "Lityum pili kısa devre yapma. Şişen pili kullanma." } },
};

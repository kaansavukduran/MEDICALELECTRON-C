// MODÜL 11 · Ultrason cihazı (araba tipi).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Araba: tekerlekler, taban levhası ve arkada bir kolon. İşleme ünitesi taban levhasında kolonun önünde durur.
// Kontrol paneli kolonun üstüne oturur; ekran ve prob panelin üstündedir. Prob kablosu probun ucundan işleme ünitesinin sağ yandaki soketine gider.
// Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, wheels, screen, part, grp } from "./lib.js";

export const info = { ad: "Ultrason cihazı", modul: 11, klinikte: "Yüksek frekanslı ses dalgasıyla organların görüntüsünü oluşturur. Radyasyon kullanmaz.", parts: {
  araba: ["Araba", "Cihazı taşır."], isleme_unitesi: ["İşleme ünitesi", "Yankıları görüntüye çevirir (hüzme oluşturma)."], kontrol_paneli: ["Kontrol paneli", "Derinlik, kazanç ve mod ayarı."],
  ekran: ["Ekran", "B-mod görüntüyü gösterir."], prob: ["Prob (dönüştürücü)", "Ses dalgası gönderir ve yankıyı alır. İçinde yüzlerce piezoelektrik eleman vardır."],
  prob_kablosu: ["Prob kablosu", "Her elemanın sinyalini ayrı taşır."] } };

const PL = 0.15, CT = 0.7, PT = 0.76; // taban levhası üstü, kolon üstü, panel üstü
export function build() {
  const g = new THREE.Group();
  part(g, "araba", grp(wheels(0.44, 0.5), box(0.5, 0.06, 0.56, M.grey, 0, PL - 0.03, 0), box(0.14, CT - PL, 0.14, M.white, 0, (PL + CT) / 2, -0.12)), [0, 0, 0]);
  part(g, "isleme_unitesi", box(0.42, 0.2, 0.3, M.white, 0, PL + 0.1, 0.11), [0, 0, 0.4]);
  part(g, "kontrol_paneli", grp(box(0.55, PT - CT, 0.38, M.white, 0, (CT + PT) / 2, 0.05), box(0.3, 0.012, 0.12, M.grey, 0, PT + 0.006, 0.14), cyl(0.03, 0.03, 0.02, M.dark, 0.18, PT + 0.01, 0.05, 24)), [0, 0.15, 0.15]);
  part(g, "ekran", grp(box(0.02, 0.22, 0.02, M.zinc, 0, PT + 0.11, -0.1), box(0.46, 0.3, 0.03, M.dark, 0, PT + 0.21 + 0.15, -0.1, 0.01), screen(0.42, 0.26, "us", 0, PT + 0.36, -0.0845)), [0, 0.3, 0]);
  // Prob panelin sağ önünde dik durur; ucu panele değer.
  const px = 0.23, pz = 0.16, ptop = PT + 0.012 + 0.09;
  part(g, "prob", grp(box(0.032, 0.012, 0.052, M.dark, px, PT + 0.006, pz), box(0.03, 0.09, 0.05, M.white, px, PT + 0.012 + 0.045, pz)), [0, 0.25, 0]);
  // Kablo ucu işleme ünitesinin sağ yüzündeki sokete (x = 0.21) yandan girer.
  const sx = 0.21;
  // Kablonun iki ucunda sert parça vardır: probun üstünde kablo koruyucu (gerilim giderici), ünitenin yanında fiş.
  part(g, "prob_kablosu", grp(box(0.016, 0.012, 0.016, M.dark, px, ptop + 0.006, pz), box(0.02, 0.03, 0.03, M.dark, sx + 0.01, 0.25, 0.2),
    tube([[px, ptop + 0.006, pz], [px, ptop + 0.04, pz], [0.3, ptop + 0.06, 0.18], [0.33, 0.7, 0.2], [0.31, 0.45, 0.22], [0.29, 0.28, 0.2], [0.26, 0.25, 0.2], [0.24, 0.25, 0.2], [sx + 0.01, 0.25, 0.2]], 0.005, M.cableGrey, 96)), [0.2, 0, 0.15]);
  return g;
}

export const q = {
  araba: { group: "Taşıyıcı", color: "#adb5bd", mass: 18, like: "Tekerlekli servis arabası.", without: "Cihaz hasta yatağına götürülemez.",
    make: { mode: "buy", difficulty: 1, time: "1 saat montaj", qty: 1,
      why: "Ultrason arabası cihazla birlikte üretilir. Yük ve devrilme testinden geçer.",
      joins: "Kontrol paneli kolonun üstüne 4 vidayla bağlanır. İşleme ünitesi taban levhasına oturur.", connects: ["isleme_unitesi", "kontrol_paneli"],
      source: { names: ["Ultrason arabası", "Ultrasound cart"], spec: "Taşıma yükü cihaz kütlesinden büyük olmalı. Tekerlekte fren olmalı.", search: ["ultrasound cart", "ultrason arabası"],
        where: ["Medikal cihaz yetkili servisi", "Medikal mobilya satıcısı"], alt: "MODÜL 11 eğitim modeli masada durur." },
      safety: "Tekerlek frenlerini kilitle. Arabayı eğimli zeminde bırakma." } },
  isleme_unitesi: { group: "Elektronik", color: "#2a9d8f", mass: 9, stage: 3, like: "Bilgisayar kasası.", without: "Yankılar görüntüye çevrilmez. Ekran boş kalır.",
    detail: "Hüzme oluşturma: her elemanın yankısı farklı gecikmeyle gelir. Ünite gecikmeleri düzeltir ve sinyalleri toplar.",
    make: { mode: "buy", difficulty: 4, time: "Sadece yetkili servis", qty: 1,
      why: "Yüzlerce kanalı aynı anda işleyen özel elektronik içerir. Evde yapılamaz.",
      joins: "Taban levhasına oturur ve 4 vidayla bağlanır. Prob kablosu sağ yandaki sokete takılır.", connects: ["araba", "prob_kablosu"],
      source: { names: ["Ultrason işleme ünitesi", "Ultrasound beamformer"], spec: "Sadece üreticinin onayladığı yedek parça kullanılır.", search: ["ultrasound system service"],
        where: ["Medikal cihaz yetkili servisi"], alt: "MODÜL 11 eğitim kiti ESP32 DevKit V1 ile yankı süresini ölçer." },
      safety: "Kasayı açmadan önce şebeke fişini çek. İçini sadece yetkili servis açar." } },
  kontrol_paneli: { group: "Arayüz", color: "#4895ef", mass: 3, stage: 2, like: "Bilgisayar klavyesi ve ses düğmesi.", without: "Derinlik ve kazanç ayarlanamaz. Görüntü bulanık kalır.",
    make: { mode: "mod", difficulty: 2, time: "2 saat", qty: 1,
      why: "Düğmeler hazır alınır. Panel levhasını kendin kesersin.",
      materials: ["Potansiyometre 10 kΩ (2 adet)", "Basma düğme (4 adet)", "3 mm akrilik levha 550 × 380 mm", "Jumper kablo"],
      tools: ["Lazer kesim hizmeti", "Havya", "Tornavida"],
      steps: ["Levhayı kes ve düğme delikleri aç.", "Potansiyometreleri deliklere somunla sık.", "Düğmeleri yerleştir.", "Kabloları ESP32'nin giriş pinlerine bağla."],
      check: "Kazanç düğmesini çevirince ekrandaki görüntü parlaklığı değişir.",
      joins: "Kolonun üstüne 4 vidayla bağlanır. Ekran ayağı ve prob tutucusu panelin üstündedir.", connects: ["araba", "ekran", "prob"],
      source: { names: ["Potansiyometre 10 kΩ", "Push button"], search: ["potansiyometre 10k", "push button 12mm"], where: ["Elektronik komponent satıcısı"], alt: "MODÜL 11 eğitim kitinde ayarlar yazılımla yapılır." },
      safety: "Lazerde PVC kesme. Havya ucuna dokunma." } },
  ekran: { group: "Arayüz", color: "#9b5de5", mass: 4, stage: 0, like: "Bilgisayar ekranı.", without: "Görüntü görülmez.",
    make: { mode: "buy", difficulty: 1, time: "20 dk takma", qty: 1,
      why: "Ekran paneli fabrikada üretilir. Evde yapılamaz.",
      joins: "Ayak panelin arkasına 2 vidayla bağlanır. Görüntü kablosu işleme ünitesine gider.", connects: ["kontrol_paneli"],
      source: { names: ["LCD monitör", "Medikal monitör"], spec: "Çözünürlük ve görüntü girişi işleme ünitesiyle uyumlu olmalı.", search: ["LCD monitör VESA", "medical display"],
        where: ["Medikal cihaz yetkili servisi", "Bilgisayar mağazası"], alt: "MODÜL 11 eğitim kiti küçük bir ekranda 2B harita (B-mod) çizer." },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  prob: { group: "Görüntüleme", color: "#ef476f", mass: 0.2, stage: 1, like: "Yarasanın sesle yön bulması.", without: "Ses dalgası gönderilmez; görüntü oluşmaz.",
    detail: "Piezoelektrik eleman: elektrik gelince titreşir ve ses üretir. Yankı gelince elektrik üretir. Dokuda ses hızı yaklaşık 1540 m/s'dir.",
    make: { mode: "buy", difficulty: 5, time: "5 dk takma", qty: 1,
      why: "Yüzlerce piezoelektrik eleman mikron hassasiyetle dizilir. Evde yapılamaz.",
      joins: "Panelin üstündeki tutucuda durur. Kablosu işleme ünitesinin yan soketine takılır.", connects: ["kontrol_paneli", "prob_kablosu"],
      source: { names: ["Ultrason probu", "Ultrasound transducer", "Örnek eğitim karşılığı: HC-SR04"], spec: "Gerçek prob sadece aynı marka sisteme uyar.", search: ["ultrasound transducer", "HC-SR04"],
        where: ["Medikal cihaz yetkili servisi", "Elektronik komponent satıcısı"], alt: "MODÜL 11 eğitim kiti HC-SR04 sonar modülü kullanır. Havada 40 kHz ses yollar ve yankıyı dinler." },
      safety: "Probu düşürme; elemanlar kırılır. Eğitim modelinde sonar sadece havada çalışır." } },
  prob_kablosu: { group: "Görüntüleme", color: "#90e0ef", mass: 0.3, stage: 0, like: "Çok damarlı bir telefon kablosu.", without: "Prob sinyali işleme ünitesine ulaşmaz.",
    make: { mode: "buy", difficulty: 1, time: "Probla birlikte gelir", qty: 1,
      why: "Kablo proba fabrikada bağlıdır. İçinde yüzlerce ince ekranlı tel vardır.",
      joins: "Bir ucu proba sabittir. Diğer uçtaki fiş işleme ünitesinin yan soketine kilitlenir.", connects: ["prob", "isleme_unitesi"],
      source: { names: ["Prob kablosu (proba sabit)", "Transducer cable"], search: ["ultrasound transducer cable"], where: ["Medikal cihaz yetkili servisi"],
        alt: "MODÜL 11 eğitim kitinde sonar 4 jumper kabloyla (VCC, Trig, Echo, GND) ESP32'ye bağlanır." },
      safety: "Kabloyu tekerleğin altında ezme. Kabloyu keskin açıyla bükme." } },
};

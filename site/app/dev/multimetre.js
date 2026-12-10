// MODÜL 0 · Dijital multimetre.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Arka kasa üstü açık bir tepsidir; pil ve sigorta içinde durur. Ön panel tepsinin üstünü kapatır. Koruyucu kılıf
// kasanın dört yanını saran lastik bir kılıftır; yukarı sıyrılarak çıkar. Problar soketlerden çekilir. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, rotX, screen, part, grp, tray } from "./lib.js";

export const info = { ad: "Dijital multimetre", modul: 0, klinikte: "Klinik mühendisliğin ilk ölçüm aleti: voltaj, direnç ve süreklilik ölçer.", parts: {
  kilif: ["Koruyucu kılıf", "Düşmeye karşı korur."], arka_kasa: ["Arka kasa", "Devre kartını, pili ve sigortayı taşır."], on_panel: ["Ön panel", "Döner anahtarı ve soketleri taşır."], ekran: ["Ekran", "Ölçülen değeri gösterir."],
  doner_anahtar: ["Döner anahtar", "Ölçüm türünü ve aralığını seçer."], soketler: ["Soketler", "COM (siyah), VΩ ve A soketleri."],
  problar: ["Problar", "Ölçülen noktaya değen uçlar."], pil_ve_sigorta: ["Pil ve sigorta", "Pil cihazı besler. Sigorta yanlış bağlantıda cihazı korur."] } };

// Kasa 82 × 30 × 172 mm. Kılıf 90 × 34 × 180 mm, duvar 4 mm. Ön panel y 0,030..0,034. Soketler z = 0,068.
const PY = 0.034, SZ = 0.068;

function probe(x, hx, hz0, mat) {
  return grp(cyl(0.0035, 0.0035, 0.014, mat, x, PY + 0.002 + 0.007, SZ, 14),
    tube([[x, PY + 0.016, SZ], [x, 0.06, 0.088], [(x + hx) / 2, 0.035, (SZ + hz0) / 2 + 0.01], [hx, 0.0045, hz0]], 0.0018, mat),
    rotX(cyl(0.0045, 0.0045, 0.08, mat, hx, 0.0045, hz0 + 0.04, 14)), rotX(cyl(0.0012, 0.0012, 0.02, M.steel, hx, 0.0045, hz0 + 0.09, 8)));
}

export function build() {
  const g = new THREE.Group();
  part(g, "arka_kasa", tray(0.082, 0.03, 0.172, 0.003, M.dark, 0, 0.015, 0), [0, 0, 0]);
  // Kılıf: dört duvar, altı ve üstü açık. İç yüzü kasanın dış yüzüne değer.
  const kt = 0.004, kh = PY;
  part(g, "kilif", grp(box(kt, kh, 0.18, M.yellow, -0.043, kh / 2, 0, 0.0015), box(kt, kh, 0.18, M.yellow, 0.043, kh / 2, 0, 0.0015),
    box(0.082, kh, kt, M.yellow, 0, kh / 2, -0.088, 0.0015), box(0.082, kh, kt, M.yellow, 0, kh / 2, 0.088, 0.0015)), [0, 0.16, 0]);
  part(g, "on_panel", box(0.082, 0.004, 0.172, M.dark, 0, 0.032, 0, 0.0015), [0, 0.04, 0]);
  part(g, "ekran", grp(box(0.06, 0.002, 0.035, M.grey, 0, PY + 0.001, -0.055), rotX(screen(0.056, 0.031, "dmm", 0, PY + 0.0022, -0.055), -Math.PI / 2)), [0, 0.06, -0.02]);
  part(g, "doner_anahtar", grp(cyl(0.022, 0.022, 0.008, M.dark, 0, PY + 0.004, 0.01, 32), box(0.006, 0.004, 0.036, M.grey, 0, PY + 0.01, 0.01, 0.0015)), [0, 0.08, 0]);
  part(g, "soketler", grp(cyl(0.004, 0.004, 0.002, M.red, -0.022, PY + 0.001, SZ, 14), cyl(0.004, 0.004, 0.002, M.black, 0, PY + 0.001, SZ, 14), cyl(0.004, 0.004, 0.002, M.red, 0.022, PY + 0.001, SZ, 14)), [0, 0.06, 0.02]);
  // Problar: fişler soketlere takılı; kablolar kılıfın üstünden geçer; saplar masada yatar.
  part(g, "problar", grp(probe(0, -0.012, 0.13, M.black), probe(0.022, 0.05, 0.12, M.red)), [0, 0.03, 0.08]);
  // 9 V pil ve cam sigorta: arka kasanın tabanında.
  part(g, "pil_ve_sigorta", grp(box(0.026, 0.017, 0.048, M.blue, 0, 0.0115, 0.03, 0.002), rotX(cyl(0.003, 0.003, 0.02, M.glass, 0.025, 0.006, 0.03, 10))), [0, 0.035, 0]);
  return g;
}

const ELEK = "Elektronik komponent satıcısı", HIRD = "Hırdavat";
const DMM = { names: ["Dijital multimetre (DMM)", "Digital multimeter"], spec: "Ölçüm kategorisi (CAT II veya CAT III) ve sigortalı akım girişi olmalı. Süreklilik sesi (buzzer) olsun.", search: ["dijital multimetre CAT III", "multimetre süreklilik"], where: [ELEK, HIRD], alt: "MODÜL 0 eğitim kiti sıradan bir dijital multimetre kullanır." };
const DUSUK = "Bu rehberde multimetre sadece pil ve 5 V devrelerde kullanılır. Şebeke prizini ölçme.";

export const q = {
  arka_kasa: { group: "Gövde", color: "#adb5bd", mass: 0.12, order: 0,
    like: "Bir kutunun tabanı: içine kart ve pil yerleşir.", without: "Kart ve pil açıkta kalır. Elle tutunca kısa devre olabilir.",
    make: { mode: "buy", qty: 1, why: "Kasa enjeksiyon kalıbıyla basılır ve cihazla birlikte gelir. Multimetre bütün olarak alınır.",
      joins: "Ön panel üstten 4 vidayla bağlanır. Pil kapağı arkadan açılır.", connects: ["on_panel", "pil_ve_sigorta", "kilif"],
      source: { ...DMM },
      safety: "Kasayı açmadan önce probları soketlerden çıkar." } },
  kilif: { group: "Gövde", color: "#e9c46a", mass: 0.08, stage: 1,
    like: "Telefon kılıfı.", without: "Cihaz düşünce kasa çatlar. Islak masada kayar.",
    make: { mode: "buy", qty: 1, why: "Lastik kılıf cihazla birlikte gelir. Kalıpla basılır.",
      joins: "Kasanın dört yanını sarar. Elle yukarı sıyrılarak çıkar.", connects: ["arka_kasa"],
      source: { ...DMM, names: ["Multimetre koruyucu kılıfı (holster)", "Dijital multimetre (DMM)"] },
      safety: "Kılıf yırtılırsa değiştir. Yırtık kılıf düşmede korumaz." } },
  on_panel: { group: "Gövde", color: "#4895ef", mass: 0.05, stage: 3,
    like: "Bir arabanın gösterge paneli.", without: "Anahtar ve soketler yerinde durmaz. Kart açıkta kalır.",
    make: { mode: "buy", qty: 1, why: "Panel kasa ile birlikte gelir. Üzerindeki yazılar ölçüm türlerini gösterir.",
      joins: "Arka kasanın üstüne 4 vidayla bağlanır.", connects: ["arka_kasa", "ekran", "doner_anahtar", "soketler"],
      source: { ...DMM },
      safety: DUSUK } },
  ekran: { group: "Ölçüm", color: "#90e0ef", mass: 0.01, stage: 2,
    like: "Hesap makinesi ekranı.", without: "Ölçülen değer görülmez.",
    detail: "Ekran sıvı kristaldir (LCD). Değerin yanında birim (V, Ω, A) ve eksi işareti görünür.",
    make: { mode: "buy", qty: 1, why: "LCD panel fabrikada üretilir. Cihazla birlikte gelir.",
      joins: "Ön panelin penceresine oturur. Kartın ekran sürücüsüne bağlıdır.", connects: ["on_panel"],
      source: { ...DMM },
      safety: "Ekrana sivri uçla bastırma. LCD camı çatlar." } },
  doner_anahtar: { group: "Ölçüm", color: "#9b5de5", mass: 0.01, stage: 2,
    like: "Fırının program düğmesi.", without: "Ölçüm türü seçilemez. Yanlış kipte ölçüm cihazı bozar.",
    detail: "V voltaj, Ω direnç, A akım, ses simgesi süreklilik kipidir. Ölçümden önce anahtarı doğru kipe getir.",
    make: { mode: "buy", qty: 1, why: "Döner anahtar kartın üstündeki kontaklarla birlikte çalışır. Cihazla gelir.",
      joins: "Ön panelin ortasına oturur. Altındaki kontaklar kartın yollarına değer.", connects: ["on_panel"],
      source: { ...DMM },
      safety: "Prob devreye değerken anahtarı çevirme. Önce probu kaldır." } },
  soketler: { group: "Ölçüm", color: "#ef476f", mass: 0.006, stage: 2,
    like: "Duvar prizi, ama prob için.", without: "Problar cihaza bağlanamaz.",
    detail: "Siyah prob her zaman COM soketine gider. Kırmızı prob voltaj ve direnç için VΩ soketine gider. A soketi sadece akım ölçümü içindir.",
    make: { mode: "buy", qty: 3, why: "Soketler sigortalı ve yalıtımlıdır. Cihazla birlikte gelir.",
      joins: "Ön panelin alt kenarına vidalıdır. Arkadan karta bağlıdır.", connects: ["on_panel", "problar"],
      source: { ...DMM },
      safety: "Kırmızı prob A soketindeyken voltaj ölçme. Sigorta atar veya cihaz bozulur." } },
  problar: { group: "Bağlantı", color: "#e76f51", mass: 0.06, stage: 0,
    like: "Doktorun steteskobunun uçları: ölçülen yere değer.", without: "Ölçülecek noktaya ulaşılamaz.",
    detail: "Prob ucu metaldir. Tutma yeri yalıtımlıdır ve parmak koruma çıkıntısı vardır.",
    make: { mode: "buy", qty: "1 çift", why: "Prob kablosu yalıtım ve gerilim testinden geçer. Hazır alınır.",
      joins: "Muz fişler (banana plug) panel soketlerine bastırılarak takılır.", connects: ["soketler"],
      source: { names: ["Multimetre prob kablosu (test leads)", "Krokodil uçlu test kablosu"], spec: "Ölçüm kategorisi multimetreninkiyle aynı veya üstü olmalı. Fiş çapı sokete uymalı (çoğunlukla 4 mm).", search: ["multimetre prob kablosu", "krokodil uçlu test kablosu"], where: [ELEK, HIRD], alt: "Breadboard'da ölçüm için krokodil uçlu kablo işi kolaylaştırır." },
      safety: "Probu parmak koruma çıkıntısının arkasından tut. Metal uca dokunma." } },
  pil_ve_sigorta: { group: "Güç", color: "#2a9d8f", mass: 0.05, stage: 4,
    like: "Pil deposu ve elektrik sigortası.", without: "Pil yoksa cihaz açılmaz. Sigorta yoksa yanlış bağlantıda kart yanar.",
    detail: "Ekranda pil simgesi çıkarsa pili değiştir. Zayıf pil yanlış değer gösterebilir.",
    make: { mode: "buy", qty: "1 pil + 1 sigorta", why: "Pil kimyasal üretimdir. Sigorta değeri cihazın etiketinde yazar; aynısı takılır.",
      joins: "Pil klipsle karta bağlanır. Sigorta yaylı yuvaya oturur.", connects: ["arka_kasa"],
      source: { names: ["9 V pil (6LR61)", "Cam sigorta (değeri cihaz etiketinde)"], spec: "Sigortayı sadece aynı akım ve gerilim değerinde olanla değiştir.", search: ["9V pil 6LR61", "multimetre sigortası"], where: ["Market", ELEK] },
      safety: "Sigortayı tel veya folyo ile köprüleme. Kart yanar ve elini yakabilir." } },
};

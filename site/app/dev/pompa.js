// MODÜL 8 · Şırınga pompası.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde üstü açık bir kasadır; üstüne yarıklı üst kapak oturur. Step motor bir braketle tabana, vidalı mil motora ve sol duvara dayanır.
// İtici blok kapağın üstündedir (0,2 mm pay), önü kuvvet sensörüne dayanır. Kolu kapaktaki yarıktan geçer ve milin üstündeki yarım somuna oturur.
// Şırınga kapağın üstünde yatar; kelepçe onu yukarıdan tutar. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotZ, shadow, screen, part, grp } from "./lib.js";

export const info = { ad: "Şırınga (infüzyon) pompası", modul: 8, klinikte: "İlacı damar yoluna saatte birkaç mililitre gibi küçük ve sabit hızla verir.", parts: {
  govde: ["Gövde", "Motoru ve kartı taşır."], kapak: ["Üst kapak", "Gövdeyi kapatır. Şırınga bunun üstünde yatar. İtici kol yarıktan geçer."],
  ekran: ["Ekran", "Akış hızını ve verilen hacmi gösterir."], siringa: ["Şırınga", "İlacı taşır. Modelde sadece su kullanılır (B1 kural 5)."],
  piston: ["Piston", "İtildikçe sıvıyı şırıngadan çıkarır."], itici_blok: ["İtici blok", "Pistonu mil hareketiyle iter."],
  mil: ["Vidalı mil", "Motorun dönüşünü doğrusal harekete çevirir."], step_motor: ["Step motor", "Küçük ve sayılabilir adımlarla döner. Hızı hassas ayarlar."],
  kuvvet_sensoru: ["Kuvvet sensörü", "İtme kuvveti artarsa tıkanma (oklüzyon) alarmı verir."], kelepce: ["Kelepçe", "Şırıngayı yerinde tutar."] } };

// Lathe boru: ekseni x yönünde.
function pipe(rIn, rOut, x0, x1, y, z, mat) {
  const L = x1 - x0, prof = [[rIn, -L / 2], [rOut, -L / 2], [rOut, L / 2], [rIn, L / 2], [rIn, -L / 2]].map(([r, h]) => new THREE.Vector2(r, h));
  const m = shadow(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), mat));
  m.rotation.set(0, 0, -Math.PI / 2); m.position.set((x0 + x1) / 2, y, z);
  return m;
}
const bx = (x0, x1, y0, y1, z0, z1, mat) => box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
// Bölünmüş yüzlü kutu (köşe koordinatlarıyla). Yüzler 4×4 bölünür (192 üçgen).
// Neden: 12 üçgenli kutuda denetimin BVH ağacı tek yapraktır ve temas ölçümü bazen boş döner.
const sbox = (x0, x1, y0, y1, z0, z1, mat) => { const m = bx(x0, x1, y0, y1, z0, z1, mat); m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, 4, 4, 4); return m; };
const xcyl = (r, x0, x1, y, z, mat, seg = 20) => rotZ(cyl(r, r, x1 - x0, mat, (x0 + x1) / 2, y, z, seg));

const YK = 0.117, YT = 0.12, YS = 0.134, ZS = 0.03; // kapak altı ve üstü; şırınga ekseni (y, z)
export function build() {
  const g = new THREE.Group();
  // Gövde: üstü açık kutu (taban + 4 duvar, 3 mm), tray() ile aynı ölçü; yüzler bölünmüş kutudur.
  const T = 0.003, W = M.white;
  part(g, "govde", grp(sbox(-0.16, 0.16, 0, T, -0.07, 0.07, W), sbox(-0.16, -0.16 + T, T, YK, -0.07, 0.07, W), sbox(0.16 - T, 0.16, T, YK, -0.07, 0.07, W),
    sbox(-0.16 + T, 0.16 - T, T, YK, -0.07, -0.07 + T, W), sbox(-0.16 + T, 0.16 - T, T, YK, 0.07 - T, 0.07, W)), [0, 0, 0]);
  // Üst kapak: z -0.04..-0.02 arasında, x -0.155..0 boyunca itici kol yarığı.
  part(g, "kapak", grp(sbox(-0.16, 0.16, YK, YT, -0.07, -0.04, M.white), sbox(-0.16, 0.16, YK, YT, -0.02, 0.07, M.white), sbox(-0.16, -0.155, YK, YT, -0.04, -0.02, M.white), sbox(0, 0.16, YK, YT, -0.04, -0.02, M.white)), [0, 0.03, -0.2]);
  part(g, "ekran", grp(box(0.09, 0.05, 0.006, M.dark, -0.09, 0.08, 0.073), screen(0.084, 0.044, "pump", -0.09, 0.08, 0.0765)), [0, 0, 0.06]);
  // Şırınga: gövde borusu x -0.05..0.11, uç kapağı, iğne ucu, su ve arka kanat (ortası açık çerçeve).
  part(g, "siringa", grp(pipe(0.0125, 0.014, -0.05, 0.11, YS, ZS, M.clear), xcyl(0.014, 0.11, 0.113, YS, ZS, M.clear, 28), xcyl(0.003, 0.113, 0.14, YS, ZS, M.clear, 10),
    xcyl(0.012, -0.045, 0.105, YS, ZS, M.water, 24),
    bx(-0.054, -0.05, 0.148, 0.162, 0.001, 0.059, M.clear), bx(-0.054, -0.05, YT, 0.148, 0.001, 0.016, M.clear), bx(-0.054, -0.05, YT, 0.148, 0.044, 0.059, M.clear)), [0, 0.07, 0.04]);
  part(g, "piston", grp(xcyl(0.0124, -0.049, -0.045, YS, ZS, M.rubber), xcyl(0.004, -0.115, -0.049, YS, ZS, M.white, 10), xcyl(0.011, -0.119, -0.115, YS, ZS, M.white)), [-0.13, 0, 0]);
  part(g, "kuvvet_sensoru", sbox(-0.125, -0.119, 0.128, 0.14, 0.024, 0.036, M.yellow), [0, 0.04, -0.06]);
  part(g, "itici_blok", grp(sbox(-0.155, -0.1252, 0.1202, 0.165, -0.04, 0.055, M.grey), sbox(-0.148, -0.132, 0.0942, 0.1202, -0.036, -0.024, M.grey)), [0, 0.1, 0]);
  part(g, "mil", xcyl(0.004, -0.157, 0.079, 0.09, -0.03, M.steel, 12), [0, 0.06, 0]);
  part(g, "step_motor", grp(box(0.042, 0.042, 0.042, M.dark, 0.1, 0.09, -0.03, 0.004), bx(0.08, 0.12, 0.003, 0.069, -0.045, -0.015, M.zinc)), [0, 0.12, 0]);
  part(g, "kelepce", grp(bx(0.02, 0.05, 0.148, 0.156, 0.01, 0.05, M.blue), bx(0.03, 0.04, YT, 0.156, 0.05, 0.056, M.blue)), [0, 0.05, 0.08]);
  return g;
}

const ESD = "Kartı tutmadan önce topraklı bir metale dokun. Statik elektrik çipi bozabilir.";
const WATER = "Model insana bağlanmaz. Şırıngada sadece su kullanılır (B1 kural 5).";
const KIT = "MODÜL 8 eğitim kiti NEMA 17 step motor, A4988 sürücü ve ESP32 DevKit V1 kullanır.";
const printMake = (what, size, extra, joins, connects) => ({ mode: "diy", difficulty: 2, time: "4 saat (baskı dahil)", qty: 1,
  why: `${what} sadece taşıyıcıdır. 3B yazıcıyla veya lazer kesimle yapılır.`,
  materials: ["PLA filament (yaklaşık 150 g) veya 3 mm kontrplak", "M3 vida (6 adet)"], tools: ["3B yazıcı veya lazer kesim hizmeti", "Kumpas", "Matkap (3 mm uç)"],
  steps: [`${size} ölçülerinde parçayı çiz.`, extra, "Vida yuvalarını köşelere ekle.", "Parçayı bas veya kes. Çapakları temizle."],
  check: "Kapak gövdeye boşluksuz oturur. İtici kol yarıkta takılmadan kayar.",
  joins, connects, safety: "Lazer kesimde PVC kullanma; zehirli gaz çıkar. Sıcak baskı tablasına dokunma." });

export const q = {
  govde: { group: "Kasa", color: "#cfd8e3", mass: 0.9, stage: 0, like: "Bir takım çantasının alt yarısı.", without: "Motor ve mil açıkta kalır. Döner parçaya parmak değebilir.",
    make: printMake("Gövde", "320 × 117 × 140 mm, üstü açık kutu", "Sol duvara mil yatağı için 8 mm bir delik aç.", "Masaya oturur. Motor braketi tabana vidalanır.", ["kapak", "step_motor", "mil", "ekran"]) },
  kapak: { group: "Kasa", color: "#a9bccf", mass: 0.15, stage: 5, like: "Kutunun kapağı, ama ortasında uzun bir yarık var.", without: "Şırınganın oturacak yeri kalmaz. Döner mil açıkta kalır.",
    make: printMake("Üst kapak", "320 × 3 × 140 mm levha", "İtici kol için 155 × 20 mm yarık aç.", "Gövdenin duvarlarına oturur. 6 vidayla bağlanır.", ["govde", "siringa", "kelepce", "itici_blok"]) },
  ekran: { group: "Arayüz", color: "#9b5de5", mass: 0.06, stage: 0, like: "Hesap makinesi ekranı.", without: "Akış hızı ve verilen hacim görülmez.",
    make: { mode: "buy", qty: 1, why: "Sıvı kristal veya OLED panel üretimi fabrika işidir.",
      joins: "Gövdenin ön duvarına 4 vidayla oturur. 4 kabloyla I2C hattına bağlanır.", connects: ["govde"],
      source: { names: ["0,96 inç OLED ekran (SSD1306, I2C)"], spec: "I2C arayüzlü, 3,3 V ile çalışan model seç.", search: ["SSD1306 0.96 OLED I2C"], where: ["Elektronik komponent satıcısı", "Maker mağazası"] },
      safety: "Ekran camını bükme. Kırılan cam keser. Ekranda \"EĞİTİM MODELİ – TANI İÇİN DEĞİL\" yazısı olur (B1 kural 7)." } },
  siringa: { group: "Sıvı yolu", color: "#4895ef", mass: 0.06, stage: 4, like: "Mutfaktaki sos şırıngası.", without: "Sıvının taşınacağı kap kalmaz.",
    make: { mode: "buy", qty: 1, why: "Tıbbi şırınga steril üretilir. Hazır alınır.",
      joins: "Kapağın üstüne yatar. Arka kanadı kapaktaki yuvaya girer. Kelepçe gövdesini yukarıdan tutar.", connects: ["kapak", "piston", "kelepce"],
      source: { names: ["Tek kullanımlık şırınga (50 mL veya 20 mL)"], spec: "Gövde çapı kelepçeye uymalı. Firmware'de şırınga iç çapı doğru girilmeli.", search: ["50 ml şırınga", "20 ml şırınga"], where: ["Eczane", "Medikal malzeme satıcısı"],
        alt: "MODÜL 8 eğitim kitinde şırınganın çıkışı bir bardağa damlatılır. Verilen hacim mutfak terazisiyle doğrulanır." },
      safety: `${WATER} İğne takma.` } },
  piston: { group: "Sıvı yolu", color: "#2a9d8f", mass: 0.008, stage: 3, like: "Şırınganın itme çubuğu.", without: "Sıvı şırıngadan çıkmaz.",
    make: { mode: "buy", qty: 1, why: "Piston şırınganın parçasıdır. Şırıngayla birlikte gelir.",
      joins: "Şırınganın içinde kayar. Baş kısmı kuvvet sensörüne dayanır.", connects: ["siringa", "kuvvet_sensoru"],
      source: { names: ["Şırınga pistonu (şırıngayla birlikte)"], spec: "Lastik ucu sızdırmamalı.", search: ["50 ml şırınga"], where: ["Eczane", "Medikal malzeme satıcısı"] },
      safety: WATER } },
  kuvvet_sensoru: { group: "Ölçüm", color: "#e9c46a", mass: 0.005, stage: 1, like: "Mutfak terazisinin algılayıcısı.", without: "Hat tıkanınca pompa itmeye devam eder. Alarm çalmaz.",
    detail: "Tıkanma olunca sıvı çıkamaz. Piston kuvveti hızla artar. Kart eşik aşılınca motoru durdurur ve alarm verir.",
    make: { mode: "buy", qty: 1, why: "Kuvvet algılayıcı ince film ve hassas üretim ister. Hazır alınır.",
      joins: "İtici bloğun önüne yapışır. İki kabloyla karta bağlanır.", connects: ["itici_blok", "piston"],
      source: { names: ["FSR kuvvet sensörü (kuvvete duyarlı direnç)", "Force sensitive resistor"], spec: "Küçük yuvarlak FSR yeterlidir. Bir sabit dirençle gerilim bölücü kurulur.", search: ["FSR 402", "force sensitive resistor"], where: ["Elektronik komponent satıcısı", "Maker mağazası"],
        alt: "Daha doğru ölçüm için yük hücresi ve HX711 modülü kullanılabilir." },
      safety: ESD } },
  itici_blok: { group: "Mekanik", color: "#f4a261", mass: 0.12, stage: 2, like: "Bir mengenenin hareketli çenesi.", without: "Mil döner ama piston itilmez.",
    make: { mode: "diy", difficulty: 3, time: "2 saat (baskı dahil)", qty: 1, why: "Blok basit bir taşıyıcıdır. 3B yazıcıyla basılır. Somun hazır alınır.",
      materials: ["PLA filament (yaklaşık 40 g)", "Mile uyan somun (örnek: M8 somun)", "Epoksi yapıştırıcı"], tools: ["3B yazıcı", "Kumpas", "Eğe"],
      steps: ["30 × 44 × 95 mm blok ve altına 16 × 27 × 12 mm kol çiz.", "Kolun alt ucuna somun yuvası ekle.", "Parçayı bas.", "Somunu yuvaya epoksiyle yapıştır."],
      check: "Mil elle çevrilince blok kayar ve sallanmaz.",
      joins: "Kolu kapaktaki yarıktan geçer. Somunu vidalı mile geçer. Ön yüzünde kuvvet sensörü durur.", connects: ["mil", "kuvvet_sensoru", "kapak"],
      safety: "Motor çalışırken bloğun önüne parmak koyma. Blok güçlü iter." } },
  mil: { group: "Mekanik", color: "#adb5bd", mass: 0.05, stage: 6, like: "Bir mengene vidası.", without: "Motorun dönüşü doğrusal itmeye çevrilmez.",
    detail: "Bir turda blok bir hatve kadar ilerler. Örnek: 1,25 mm hatve ve 200 adımlık motor → adım başına 0,00625 mm.",
    make: { mode: "mod", difficulty: 2, time: "1 saat", qty: 1, why: "Dişli çubuk hazır alınır. Boyu kesilir.",
      materials: ["M8 dişli çubuk (yaklaşık 240 mm)", "5 × 8 mm esnek kaplin", "M8 somun"], tools: ["Demir testeresi", "Eğe", "Alyan anahtar"],
      steps: ["Dişli çubuğu 236 mm boyda kes.", "Kesik ucu eğeyle düzelt.", "Bir ucunu kaplinle motor miline bağla.", "Öbür ucunu sol duvardaki deliğe geçir."],
      check: "Mil elle rahat döner. Blok tüm boy boyunca takılmadan kayar.",
      joins: "Bir ucu kaplinle step motora, öbür ucu gövdenin sol duvarına dayanır.", connects: ["step_motor", "itici_blok", "govde"],
      source: { names: ["M8 dişli çubuk", "Trapez vidalı mil (T8)"], spec: "Trapez mil daha düzgün kayar. Dişli çubuk eğitim için yeterlidir.", search: ["M8 dişli çubuk", "T8 lead screw"], where: ["Hırdavat", "Yapı market", "Maker mağazası"] },
      safety: "Testereyle keserken çubuğu mengeneye sıkıştır. Çapak eli keser." } },
  step_motor: { group: "Mekanik", color: "#e76f51", mass: 0.28, stage: 7, like: "Saatin tik tak ilerleyen çarkı.", without: "Mil dönmez. Pompa çalışmaz.",
    make: { mode: "mod", difficulty: 3, time: "2 saat", qty: 1, why: "Motor hazır alınır. Braketi ve sürücü bağlantısı kendin yapılır.",
      materials: ["NEMA 17 step motor", "A4988 step motor sürücü", "L biçimli motor braketi", "4 adet M3 vida"], tools: ["Tornavida", "Havya", "Multimetre"],
      steps: ["Motoru braketle gövdenin tabanına vidala.", "Motor kablolarını A4988 sürücüye bağla.", "A4988 akım sınırını veri sayfasına göre ayarla.", "STEP ve DIR pinlerini ESP32'ye bağla."],
      check: "Firmware 200 adım gönderince mil tam bir tur döner.",
      joins: "Braketle gövdenin tabanına 4 vidayla bağlanır. Mili kaplinle vidalı mile bağlanır.", connects: ["govde", "mil"],
      source: { names: ["NEMA 17 step motor", "A4988 step motor sürücü"], spec: "1,8° adım açısı (200 adım/tur) yaygındır. Sürücü motor akımına uymalı.", search: ["NEMA 17 step motor", "A4988 driver"], where: ["Elektronik komponent satıcısı", "Maker mağazası"], alt: KIT },
      safety: "Motor ve sürücü çalışırken ısınır. Sürücüyü motor bağlı değilken çalıştırma." } },
  kelepce: { group: "Mekanik", color: "#52b788", mass: 0.02, stage: 0, like: "Bir dosya kıskacı.", without: "Şırınga kayar. Piston itilince şırınga yerinden çıkar.",
    make: { mode: "diy", difficulty: 1, time: "1 saat (baskı dahil)", qty: 1, why: "Basit bir kıskaçtır. 3B yazıcıyla basılır.",
      materials: ["PLA filament (yaklaşık 10 g)", "M3 vida (1 adet)"], tools: ["3B yazıcı", "Kumpas"],
      steps: ["Şırınga gövdesinin çapını kumpasla ölç.", "30 × 8 × 40 mm bir kol ve 36 mm boyunda bir ayak çiz.", "Parçayı bas.", "Ayağı kapağa vidala."],
      check: "Şırınga kelepçenin altına sıkı oturur. Elle itince kaymaz.",
      joins: "Ayağı kapağa vidalanır. Kolu şırınganın üstüne bastırır.", connects: ["kapak", "siringa"],
      safety: "Kıskacı kapatırken parmağını araya koyma." } },
};

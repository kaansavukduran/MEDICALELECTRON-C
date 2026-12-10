// MODÜL 15 · Anestezi makinesi.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Araba: tekerlekler, gövde, üst raf, öndeki solunum sistemi rafı ve arkadaki tüp rafı. Akış ölçerler, buharlaştırıcı ve ekran ayağı üst rafa,
// körükler ve CO2 emici ön rafa, gaz tüpleri arka rafa oturur. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, wheels, screen, part, grp, std } from "./lib.js";

export const info = { ad: "Anestezi makinesi", modul: 15, klinikte: "Ameliyatta hastaya oksijen, hava ve anestezik gaz karışımı verir. Solunumu destekler.", parts: {
  araba: ["Araba", "Tüm sistemi taşır."], ekran: ["Ekran", "Solunum ve gaz değerlerini izler."], akis_olcerler: ["Akış ölçerler", "Oksijen, hava ve diazot monoksit akışını gösterir."],
  buharlastirici: ["Buharlaştırıcı", "Sıvı anestezik ilacı ölçülü oranda gaza karıştırır."], korukler: ["Körükler", "Hastanın akciğerine hava iter."],
  co2_emici: ["CO2 emici", "Geri dönen gazdaki karbondioksiti tutar."], gaz_tupleri: ["Gaz tüpleri", "Merkezi gaz kesilince yedek kaynak."] } };

const YB0 = 0.125, YB1 = 0.875, YS = YB1 + 0.04; // gövde altı, gövde üstü, üst raf üstü
const YL = 0.53, ZL = 0.4;                         // ön raf üstü ve ortası
const YR = 0.25, ZR = -0.3503;                     // arka raf üstü, tüp ekseni
// Düz levha, yüzü 4x4 bölmeli. Şekil box() ile aynıdır. Neden: denetimdeki BVH yakınlık sorgusu tek düğümlü (12 üçgenli)
// bir kutuyu, üstüne oturan silindir veya boruyla değmiyor sayabiliyor. Bölmeli yüz bu yanlış "havada" sonucunu önler.
function slab(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 4, 1, 4), mat);
  m.castShadow = true; m.receiveShadow = true; m.position.set(x, y, z);
  return m;
}

export function build() {
  const g = new THREE.Group();
  part(g, "araba", grp(wheels(0.6, 0.55), box(0.7, YB1 - YB0, 0.6, M.white, 0, (YB0 + YB1) / 2, 0),
    box(0.75, 0.04, 0.65, M.grey, 0, YB1 + 0.02, 0),
    slab(0.7, 0.03, 0.2, M.grey, 0, YL - 0.015, 0.3 + 0.1),
    slab(0.7, 0.03, 0.12, M.grey, 0, YR - 0.015, -0.3 - 0.06)), [0, 0, 0]);
  // Ekran: ayak üst rafa oturur.
  const ym0 = 1.31;
  part(g, "ekran", grp(box(0.04, ym0 + 0.01 - YS, 0.04, M.zinc, 0, (YS + ym0 + 0.01) / 2, -0.2), box(0.4, 0.28, 0.03, M.dark, 0, ym0 + 0.14, -0.18, 0.01), screen(0.37, 0.24, "monitor", 0, ym0 + 0.14, -0.1645)), [0, 0.3, 0]);
  // Akış ölçerler: taban bloğu üst rafa oturur; şeffaf tüplerde birer şamandıra vardır.
  const fm = new THREE.Group(), yb = YS + 0.02;
  fm.add(box(0.16, 0.02, 0.04, M.grey, -0.17, YS + 0.01, 0.2));
  [M.green, M.blue, M.yellow].forEach((m, i) => { const x = -0.22 + i * 0.05; fm.add(cyl(0.012, 0.012, 0.22, M.clear, x, yb + 0.11, 0.2, 12)); fm.add(new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), m).translateX(x).translateY(yb + 0.05 + i * 0.03).translateZ(0.2)); });
  part(g, "akis_olcerler", fm, [-0.2, 0.15, 0.2]);
  part(g, "buharlastirici", grp(box(0.1, 0.2, 0.12, M.yellow, 0.25, YS + 0.1, 0.05), cyl(0.03, 0.03, 0.02, M.dark, 0.25, YS + 0.21, 0.05, 18)), [0.3, 0.1, 0.1]);
  // Körükler: şeffaf çan ön rafa oturur; içinde mavi körük halkaları vardır.
  const bellows = new THREE.Group();
  bellows.add(cyl(0.08, 0.08, 0.25, M.clear, 0.25, YL + 0.125, ZL, 24, true));
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), M.blue); t.rotation.x = Math.PI / 2; t.position.set(0.25, YL + 0.03 + i * 0.035, ZL); bellows.add(t); }
  part(g, "korukler", bellows, [0.3, 0, 0.3]);
  part(g, "co2_emici", grp(cyl(0.07, 0.07, 0.18, M.clear, -0.2, YL + 0.09, ZL, 24), cyl(0.06, 0.06, 0.16, std(0xeaeaf5, 0.9), -0.2, YL + 0.09, ZL, 20)), [-0.3, 0, 0.3]);
  // Gaz tüpleri: arka rafta durur, gövdenin arka yüzüne yaslanır.
  part(g, "gaz_tupleri", grp(cyl(0.05, 0.05, 0.6, M.green, -0.2, YR + 0.3, ZR, 20), cyl(0.05, 0.05, 0.6, M.blue, 0.0, YR + 0.3, ZR, 20), cyl(0.05, 0.05, 0.6, M.white, 0.2, YR + 0.3, ZR, 20)), [0, 0, -0.35]);
  return g;
}

const SVC = "Medikal cihaz yetkili servisi";
export const q = {
  araba: { group: "Taşıyıcı", color: "#adb5bd", mass: 90, like: "Çekmeceli büyük bir servis arabası.", without: "Parçalar bir arada durmaz. Makine ameliyat masasının yanına götürülemez.",
    detail: "Gövdenin içinde gaz boruları, basınç düşürücüler ve elektronik kart vardır. Ağır gövde makinenin devrilmesini önler.",
    make: { mode: "buy", difficulty: 1, time: "Üretici kurar", qty: 1,
      why: "Araba makinenin gaz borularını taşır. Gaz sızdırmazlık testinden geçer. Evde yapılamaz.",
      joins: "Diğer bütün parçalar arabanın raflarına vidayla bağlanır.", connects: ["ekran", "akis_olcerler", "buharlastirici", "korukler", "co2_emici", "gaz_tupleri"],
      source: { names: ["Anestezi makinesi", "Anesthesia workstation"], spec: "Sadece üreticinin onayladığı yedek parça kullanılır.", search: ["anesthesia workstation service"],
        where: [SVC], alt: "Bu depoda anestezi makinesi için eğitim kiti yoktur. Gaz akışı ilkesi MODÜL 9 ventilatör modeliyle öğrenilir." },
      safety: "Tekerlek frenlerini kilitle. Makineyi sadece yetkili servis açar." } },
  ekran: { group: "Arayüz", color: "#4895ef", mass: 3, stage: 0, like: "Hasta başı monitörü.", without: "Solunum ve gaz değerleri izlenmez. Alarm görülmez.",
    make: { mode: "buy", difficulty: 1, time: "20 dk takma", qty: 1,
      why: "Ekran paneli fabrikada üretilir. Evde yapılamaz.",
      joins: "Ayağı üst rafa 4 vidayla bağlanır. Kabloyla makinenin kartına gider.", connects: ["araba"],
      source: { names: ["Medikal monitör", "LCD monitör"], spec: "Görüntü girişi makineyle uyumlu olmalı.", search: ["medical display VESA", "LCD monitör"], where: [SVC],
        alt: "MODÜL 6 hasta başı monitörü modeli aynı eğrileri gösterir." },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  akis_olcerler: { group: "Gaz yolu", color: "#2a9d8f", mass: 1.2, stage: 0, like: "Şeffaf bir hortumda yükselen top.", without: "Hangi gazdan ne kadar verildiği görülmez.",
    detail: "Gaz tüpün altından girer ve şamandırayı kaldırır. Akış arttıkça şamandıra yükselir. Renk gazı gösterir.",
    make: { mode: "buy", difficulty: 2, time: "Sadece yetkili servis", qty: 1,
      why: "Tüpler her gaz için ayrı kalibre edilir. Yanlış ölçüm hastaya zarar verir.",
      joins: "Taban bloğu üst rafa vidalanır. Gaz boruları bloğun altından bağlanır.", connects: ["araba", "buharlastirici"],
      source: { names: ["Rotametre", "Flowmeter (Thorpe tube)"], spec: "Her tüp sadece kendi gazı için kullanılır.", search: ["medical rotameter oxygen", "rotametre oksijen"],
        where: [SVC, "Medikal gaz ekipmanı satıcısı"], alt: "MODÜL 9 eğitim kiti akışı elektronik sensörle ölçer." },
      safety: "Oksijen yağ ve gresle tutuşur. Akış ölçere yağlı elle dokunma." } },
  buharlastirici: { group: "Gaz yolu", color: "#e9c46a", mass: 6, stage: 0, like: "Parfüm şişesi, ama damla sayısını ölçer.", without: "Anestezik ilaç gaza karışmaz. Hasta uyumaz.",
    make: { mode: "buy", difficulty: 5, time: "Sadece yetkili servis", qty: 1,
      why: "Bu parçanın yapımı bu rehberin kapsamı dışında. Buharlaştırıcı ilaç oranını sıcaklığa göre düzeltir ve kalibre edilir.",
      joins: "Üst raftaki bağlantı rayına kilitlenir. Gaz akış ölçerlerden gelir.", connects: ["araba", "akis_olcerler"],
      source: { names: ["Anestezi buharlaştırıcısı", "Anesthetic vaporizer"], spec: "Her buharlaştırıcı sadece kendi ilacı için kullanılır.", search: ["anesthetic vaporizer service"],
        where: [SVC], alt: "Bu depoda buharlaştırıcı modeli yapılmaz." },
      safety: "Anestezik ilaç solunursa bilinç kaybı yapar. Buharlaştırıcıyı sadece yetkili kişi doldurur." } },
  korukler: { group: "Solunum sistemi", color: "#9b5de5", mass: 1.5, stage: 0, like: "Akordeon.", without: "Hastanın akciğerine hava itilmez. Solunum elle yapılır.",
    make: { mode: "buy", difficulty: 2, time: "15 dk takma", qty: 1,
      why: "Körük ve çan sızdırmazlık testinden geçer. Hazır yedek parça alınır.",
      joins: "Ön rafa oturur ve vidayla bağlanır. Hortumla CO2 emiciye bağlanır.", connects: ["araba", "co2_emici"],
      source: { names: ["Ventilatör körüğü", "Bellows assembly"], spec: "Makinenin modeline uygun olmalı.", search: ["anesthesia ventilator bellows"], where: [SVC],
        alt: "MODÜL 9 ventilatör modeli aynı ilkeyi test balonuyla gösterir (B1 kural 5)." },
      safety: "Eğitimde körüğü sadece test balonuna bağla (B1 kural 5)." } },
  co2_emici: { group: "Solunum sistemi", color: "#90e0ef", mass: 1.2, stage: 0, like: "Su arıtma filtresi.", without: "Hasta kendi verdiği karbondioksiti geri solur.",
    detail: "Kabın içindeki granül karbondioksiti tutar. Granül dolunca rengi değişir; o zaman kap değişir.",
    make: { mode: "buy", difficulty: 1, time: "10 dk değiştirme", qty: 1,
      why: "Granül kimyasal bir maddedir ve tek kullanımlıktır. Hazır kartuş alınır.",
      joins: "Ön raftaki yuvaya oturur ve kilitlenir. Hortumla körüklere bağlanır.", connects: ["araba", "korukler"],
      source: { names: ["CO2 emici kartuşu", "CO2 absorbent canister"], spec: "Makinenin modeline uygun olmalı.", search: ["CO2 absorbent canister anesthesia"],
        where: [SVC, "Medikal sarf malzemesi satıcısı"] },
      safety: "Granülü göze ve deriye değdirme; tahriş eder. Eldiven kullan." } },
  gaz_tupleri: { group: "Gaz yolu", color: "#52b788", mass: 18, stage: 0, like: "Mutfaktaki tüp, ama çok daha yüksek basınçlı.", without: "Merkezi gaz kesilince hastaya gaz verilemez.",
    detail: "Tüpün rengi gazı gösterir. Renk kodu ülkeye göre değişebilir; tüpün etiketini her zaman oku.",
    make: { mode: "buy", difficulty: 3, time: "15 dk takma", qty: 3,
      why: "Bu parçanın yapımı bu rehberin kapsamı dışında. Tüp yüksek basınçlı bir kaptır ve periyodik test ister.",
      joins: "Arka rafa oturur. Boyunduruk bağlantısıyla arabanın gaz girişine sıkılır.", connects: ["araba"],
      source: { names: ["Medikal gaz tüpü", "Medical gas cylinder"], spec: "Tüp dolumu sadece yetkili medikal gaz firmasında yapılır.", search: ["medikal oksijen tüpü"],
        where: ["Medikal gaz dolum firması"] },
      safety: "Basınçlı tüpü düşürme ve yağla temas ettirme. Tüpü zincirle sabitle." } },
};

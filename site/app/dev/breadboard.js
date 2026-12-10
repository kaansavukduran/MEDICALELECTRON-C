// MODÜL 0 · Breadboard (lehimsiz deneme tahtası, 830 delik).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde içi boş bir plastik kabuktur: üst yüzde delikler, altı açık. Metal klipsler ve güç rayları kabuğun içinde,
// yapışkanlı alt bandın üstünde durur. Alt bant yerinde kalan taşıyıcıdır. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, part, grp } from "./lib.js";

export const info = { ad: "Breadboard", modul: 0, klinikte: "Lehimsiz deneme tahtası. Devre önce burada denenir.", parts: {
  govde: ["Plastik gövde", "Delikleri taşır."], guc_raylari: ["Güç rayları", "Kırmızı artı, mavi eksi. Uzun yönde bağlıdır."],
  orta_kanal: ["Orta kanal", "Çipleri iki yana ayırır."], metal_klipsler: ["Metal klipsler", "Her 5 delik bir klipsle birbirine bağlıdır."],
  alt_bant: ["Yapışkanlı alt bant", "Klipslerin altını kapatır. Tahtayı masaya veya kutuya yapıştırır."] } };

// Ölçüler: 165 × 55 × 9 mm. Alt bant 1 mm. Kabuk duvarı 1,5 mm. Üst levha y 0,0075..0,009.
const W = 0.165, D = 0.055, H = 0.009, BT = 0.001, WT = 0.0015, PT = 0.0015, P0 = H - PT;
// Delik görüntüsü: üst yüze yapışık ince doku (çarpışma denetimine girmez; 1 mm'den ince).
function holeTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 342;
  const x = c.getContext("2d"); x.fillStyle = "#eef0f2"; x.fillRect(0, 0, c.width, c.height);
  const sx = c.width / W, sz = c.height / D, hole = (px, pz) => { x.fillStyle = "#3a3f45"; x.fillRect((px + W / 2) * sx - 4, (pz + D / 2) * sz - 4, 8, 8); };
  for (let i = 0; i < 63; i++) { const px = -0.0787 + i * 0.00254; for (let r = 0; r < 5; r++) { hole(px, 0.0035 + r * 0.00254); hole(px, -0.0035 - r * 0.00254); } }
  for (let i = 0; i < 50; i++) { const px = -0.0736 + i * 0.003; for (const pz of [-0.0245, -0.0215, 0.0215, 0.0245]) hole(px, pz); }
  x.fillStyle = "#d23b32"; x.fillRect(0, (D / 2 - 0.0262) * sz, c.width, 3); x.fillRect(0, (D / 2 + 0.0198) * sz, c.width, 3);
  x.fillStyle = "#2f6fd6"; x.fillRect(0, (D / 2 - 0.0198) * sz, c.width, 3); x.fillRect(0, (D / 2 + 0.0262) * sz, c.width, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function build() {
  const g = new THREE.Group();
  part(g, "alt_bant", box(W, BT, D, M.grey, 0, BT / 2, 0), [0, 0, 0]);
  // Kabuk: iki üst levha (ortada kanal boşluğu, z -0,0015..0,0015) + dört yan duvar. Altı açık.
  const wh = P0 - BT, wy = BT + wh / 2;
  const half = (s) => box(W, PT, D / 2 - 0.0015, M.white, 0, P0 + PT / 2, s * (0.0015 + (D / 2 - 0.0015) / 2));
  const shell = grp(half(-1), half(1),
    box(WT, wh, D, M.white, -W / 2 + WT / 2, wy, 0), box(WT, wh, D, M.white, W / 2 - WT / 2, wy, 0),
    box(W - 2 * WT, wh, WT, M.white, 0, wy, -D / 2 + WT / 2), box(W - 2 * WT, wh, WT, M.white, 0, wy, D / 2 - WT / 2));
  const deco = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.002, D - 0.002), new THREE.MeshStandardMaterial({ map: holeTexture(), roughness: 0.6 }));
  deco.rotation.x = -Math.PI / 2; deco.position.set(0, H + 0.00005, 0); shell.add(deco);
  part(g, "govde", shell, [0, 0.03, 0]);
  // Orta kanalın tabanı: kanalın altındaki plastik kaburga. Alt bandın üstünde durur.
  part(g, "orta_kanal", box(W - 2 * WT - 0.001, 0.005, 0.0029, M.grey, 0, BT + 0.0025, 0), [0, 0.008, 0]);
  // Klipsler: her 5 delik sırası için bir yaylı klips. Kanalın iki yanında 63'er klips (burada 30'ar gösterilir).
  const clips = new THREE.Group();
  for (let i = 0; i < 30; i++) for (const s of [-1, 1]) clips.add(box(0.0012, 0.004, 0.012, M.steel, -0.075 + i * 0.0052, BT + 0.002, s * 0.009));
  part(g, "metal_klipsler", clips, [0, 0.014, 0]);
  // Güç rayları: uzun yönde dört metal şerit (iki kenarda artı ve eksi).
  const rails = new THREE.Group();
  for (const z of [-0.0245, -0.0215, 0.0215, 0.0245]) rails.add(box(0.15, 0.004, 0.0012, M.copper, 0, BT + 0.002, z));
  part(g, "guc_raylari", rails, [0, 0.02, 0]);
  return g;
}

const ELEK = "Elektronik komponent satıcısı", MAKER = "Maker mağazası";
const BB = { names: ["Breadboard 830 delik", "Lehimsiz deneme tahtası (solderless breadboard)"], spec: "830 delikli tam boy tahta ESP32 DevKit V1 için yeterlidir. Delik aralığı 2,54 mm olmalı.", search: ["breadboard 830", "830 delik breadboard"], where: [ELEK, MAKER], alt: "MODÜL 0 eğitim kiti bir adet 830 delikli breadboard kullanır." };
const DUSUK = "Breadboard'a sadece düşük gerilim bağla (pil veya 5 V USB). Şebeke gerilimi (230 V) asla bağlama.";

export const q = {
  alt_bant: { group: "Gövde", color: "#adb5bd", mass: 0.006, order: 0,
    like: "Çift taraflı bant.", without: "Klipsler alttan düşer. Tahta masada kayar.",
    make: { mode: "buy", qty: 1, why: "Bant tahtayla birlikte fabrikada yapıştırılmış gelir. Ayrı alınmaz.",
      joins: "Gövdenin altına yapışıktır. Koruyucu kâğıdı soyunca tahta masaya veya kutuya yapışır.", connects: ["govde", "metal_klipsler", "guc_raylari", "orta_kanal"],
      source: { ...BB },
      safety: "Koruyucu kâğıdı soymadan önce yeri seç. Bant bir kez yapışınca zor sökülür." } },
  govde: { group: "Gövde", color: "#4895ef", mass: 0.03, stage: 0,
    like: "Bir yumurta kolisi: her deliğe bir bacak oturur.", without: "Klipsler açıkta kalır. Bacaklar doğru deliğe oturmaz; kısa devre olur.",
    detail: "Delik aralığı 2,54 mm'dir. Bu aralık pin header ve çip bacaklarıyla aynıdır. Satırlar harf, sütunlar sayı ile işaretlidir.",
    make: { mode: "buy", qty: 1, why: "Gövde enjeksiyon kalıbıyla basılır. Evde aynı hassasiyette delik açılmaz.",
      joins: "Klipslerin üstüne oturur. Alt bant gövdeyi ve klipsleri bir arada tutar.", connects: ["alt_bant", "metal_klipsler", "guc_raylari", "orta_kanal"],
      source: { ...BB },
      safety: DUSUK } },
  orta_kanal: { group: "Gövde", color: "#90e0ef", mass: 0.002, stage: 1,
    like: "Yolun ortasındaki refüj: iki yanı birbirinden ayırır.", without: "Bir çipin karşılıklı bacakları aynı klipse girer. Bacaklar birbirine kısa devre olur.",
    detail: "DIP (iki sıra bacaklı) çip kanalın üstüne takılır. Böylece her bacak ayrı bir klipse girer. ESP32 DevKit de kanalın üstüne oturur.",
    make: { mode: "buy", qty: 1, why: "Kanal gövdenin kalıbının bir parçasıdır. Ayrı yapılmaz.",
      joins: "Gövdenin iki yarısı arasında kalır. Alt bandın üstüne oturur.", connects: ["govde", "alt_bant"],
      source: { ...BB },
      safety: DUSUK } },
  metal_klipsler: { group: "Bağlantı", color: "#e76f51", mass: 0.01, stage: 2,
    like: "Bir mandal: telin ucunu yay gibi sıkıştırır.", without: "Delikler birbirine bağlanmaz. Devre kurulmaz.",
    detail: "Her klips 5 deliği bağlar. Klips nikel kaplı fosfor bronzdur. Kalın bacak klipsi gevşetir; temas kopar.",
    make: { mode: "buy", qty: "126 klips (63 × 2)", why: "Yaylı klipsler kalıpla kesilir ve kaplanır. Tahtayla birlikte gelir.",
      joins: "Gövdenin içinde, her 5 deliğin altında durur. Alt bant klipsleri alttan tutar.", connects: ["govde", "alt_bant"],
      source: { ...BB, spec: "Yeni tahtada klipsler sıkıdır. Gevşek klips temas sorunu yapar; tahtayı değiştir." },
      safety: "Deliğe 0,8 mm'den kalın bacak zorlama. Klips gevşer ve temas bozulur." } },
  guc_raylari: { group: "Bağlantı", color: "#ef476f", mass: 0.006, stage: 2,
    like: "Bir binanın su borusu: bütün katlara aynı hat gider.", without: "Her bileşene ayrı güç kablosu çekmen gerekir.",
    detail: "Kırmızı çizgi artı (+), mavi çizgi eksi (−, toprak) içindir. Bazı uzun tahtalarda ray ortada ikiye bölünür. Multimetreyle kontrol et.",
    make: { mode: "buy", qty: "4 şerit", why: "Ray şeritleri klipslerle aynı yöntemle üretilir. Tahtayla birlikte gelir.",
      joins: "Gövdenin uzun kenarları boyunca, kırmızı ve mavi çizgilerin altında durur.", connects: ["govde", "alt_bant"],
      source: { ...BB, spec: "Rayın ortada bölünüp bölünmediğini multimetrenin süreklilik kipiyle kontrol et." },
      safety: "Artı rayı eksi raya kablo ile bağlama. Pil kısa devre olur ve ısınır." } },
};

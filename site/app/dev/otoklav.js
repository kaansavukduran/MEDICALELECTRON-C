// MODÜL 15 · Otoklav (buharlı sterilizatör).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde içi boş kurulur: çerçeve (taban levhası, arka panel, iki semer) yerinde kalır. Dış kasa (üst, iki yan, delikli ön levha) öne kayar.
// Basınç haznesi semerlere oturur ve arka panele dayanır. Kapak haznenin ön flanşına, gösterge ön levhaya, emniyet valfi haznenin tepesine bağlıdır.
// Su tankı dış kasanın üstünde durur. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, rotX, shell, shadow, part, grp } from "./lib.js";

export const info = { ad: "Otoklav (buharlı sterilizatör)", modul: 15, klinikte: "Cerrahi aletleri basınçlı buharla (çoğunlukla 121–134 °C) mikroplardan arındırır.", parts: {
  cerceve: ["Çerçeve", "Hazneyi ve tesisatı taşır."], dis_kasa: ["Dış kasa", "Hazneyi ve tesisatı örter. Ön levhasında hazne ağzı için delik vardır."],
  basinc_haznesi: ["Basınç haznesi", "Aletlerin konduğu, basınca dayanıklı çelik hazne."], kapak: ["Kapak", "Hazneyi sızdırmaz kapatır."],
  basinc_gostergesi: ["Basınç göstergesi", "Hazne basıncını gösterir."], emniyet_valfi: ["Emniyet valfi", "Basınç sınırı aşılırsa buharı boşaltır."], su_tanki: ["Su tankı", "Buhar için suyu tutar."] } };

// Dikdörtgen levha, ortasında dairesel delik (dış kasanın ön levhası).
function holedPlate(w, yb, yt, holeR, cy, z0, z1, mat) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, yb); s.lineTo(w / 2, yb); s.lineTo(w / 2, yt); s.lineTo(-w / 2, yt); s.lineTo(-w / 2, yb);
  const h = new THREE.Path(); h.absarc(0, cy, holeR, 0, Math.PI * 2, true); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, z0);
  return shadow(new THREE.Mesh(geo, mat));
}
// Bölünmüş yüzlü kutu: dış ölçü box() ile aynıdır. Yüzler 4×4 bölünür (192 üçgen).
// Neden: 12 üçgenli kutuda denetimin BVH ağacı tek yapraktır ve temas ölçümü bazen boş döner.
function sbox(w, h, d, mat, x = 0, y = 0, z = 0) { const m = box(w, h, d, mat, x, y, z); m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(w, h, d, 4, 4, 4); return m; }
function tubeZ(rO, rI, z0, z1, y, mat) { const m = shell(rO, rI, z1 - z0, mat, 64); m.position.set(0, y, (z0 + z1) / 2); return m; }

export function build() {
  const g = new THREE.Group();
  const cy = 0.3; // hazne ekseninin yüksekliği
  // Çerçeve: taban levhası (y 0..0.02), arka panel (z -0.3..-0.28), iki semer (y 0.02..0.08).
  part(g, "cerceve", grp(sbox(0.7, 0.02, 0.6, M.grey, 0, 0.01, 0), sbox(0.66, 0.58, 0.02, M.grey, 0, 0.31, -0.29), sbox(0.2, 0.0598, 0.08, M.zinc, 0, 0.0499, -0.15), sbox(0.2, 0.0598, 0.08, M.zinc, 0, 0.0499, 0.15)), [0, 0, 0]);
  // Dış kasa: üst levha, iki yan duvar ve delikli ön levha. Arkası açıktır; öne doğru kayarak çıkar.
  // Denetim sırası: kasa hazneden önce eklenir (denetim sonraki parçayı kendi merkezine doğru küçültür).
  part(g, "dis_kasa", grp(sbox(0.7, 0.02, 0.6, M.white, 0, 0.61, 0), sbox(0.02, 0.58, 0.58, M.white, -0.34, 0.31, -0.01), sbox(0.02, 0.58, 0.58, M.white, 0.34, 0.31, -0.01),
    holedPlate(0.7, 0.02, 0.6, 0.255, cy, 0.28, 0.3, M.white)), [0, 0, 0.5]);
  // Dayanan yüzler arasında 0,2 mm pay vardır: tam çakışan düz yüzler temas denetiminde yanlış sonuç verir.
  // Hazne: çelik boru (r 0.21..0.22, z -0.27..0.27), arka kapalı uç ve ön flanş (r 0.21..0.25, z 0.27..0.29).
  part(g, "basinc_haznesi", grp(tubeZ(0.22, 0.21, -0.27, 0.27, cy, M.steel), rotX(cyl(0.22, 0.22, 0.0098, M.steel, 0, cy, -0.2749, 64)), tubeZ(0.25, 0.21, 0.27, 0.29, cy, M.steel)), [0, 0, 0.4]);
  part(g, "kapak", grp(rotX(cyl(0.25, 0.25, 0.04, M.steel, 0, cy, 0.3102, 48)), rotX(cyl(0.03, 0.03, 0.06, M.dark, 0, cy, 0.3602, 16))), [0, 0, 0.7]);
  part(g, "basinc_gostergesi", grp(rotX(cyl(0.04, 0.04, 0.02, M.steel, 0.29, 0.5, 0.31, 24)), rotX(cyl(0.035, 0.035, 0.002, M.white, 0.29, 0.5, 0.321, 24))), [0, 0, 0.55]);
  part(g, "emniyet_valfi", cyl(0.015, 0.015, 0.06, M.red, 0, 0.5502, 0.1, 16), [0, 0.35, 0]);
  part(g, "su_tanki", box(0.5, 0.1, 0.4, M.clear, 0, 0.6702, -0.05, 0.02), [0, 0.4, 0]);
  return g;
}

const BUY_OUT = "Bu parçanın yapımı bu rehberin kapsamı dışında.";
const WHERE_MED = ["Medikal cihaz yetkili servisi", "Sterilizasyon ekipmanı satıcısı"];
const SAFE_STEAM = "Hazne basınç altında 121–134 °C buhar içerir. Basınç sıfır olmadan kapağı açma. Buhar ve sıcak metal ciddi yanık yapar.";

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {
  cerceve: { group: "Gövde", color: "#adb5bd", mass: 30, like: "Bir fırının iç iskeleti.", without: "Hazne ve tesisat yerinde durmaz. Borular titreşimle çatlar.",
    make: { mode: "buy", qty: 1, why: "Çerçeve basınçlı kabın ağırlığını ve ısıl genleşmesini taşır. Cihaz modeline özeldir.",
      joins: "Hazne semerlere oturur ve kelepçeyle bağlanır. Dış kasa çerçeveye vidalanır.", connects: ["basinc_haznesi", "dis_kasa"],
      source: { names: ["Otoklav şasisi", "Autoclave frame"], spec: "Cihaz modeline özel parça numarası ile istenir.", search: ["autoclave frame"], where: WHERE_MED },
      safety: "Çalışan cihazın içine el sokma. Metal yüzeyler sıcaktır." } },
  dis_kasa: { group: "Gövde", color: "#90e0ef", mass: 25, stage: 1, like: "Bir çamaşır makinesinin dış saç kasası.", without: "Sıcak hazne açıkta kalır. Dokunan kişi yanar.",
    make: { mode: "buy", qty: 1, why: "Kasa ısı yalıtımı ve elektrik güvenliği için onaylanır. Cihaz modeline özeldir.",
      joins: "Kasa yan kenarlarından çerçeveye vidalanır. Kapak ve gösterge söküldükten sonra öne kayarak çıkar.", connects: ["cerceve", "basinc_gostergesi", "su_tanki"],
      source: { names: ["Otoklav dış kasası", "Autoclave outer casing"], spec: "Cihaz modeline özeldir.", search: ["autoclave casing panel"], where: WHERE_MED },
      safety: "Kasayı sadece yetkili servis açar. Fişi prizden çekmeden kasayı açma." } },
  basinc_haznesi: { group: "Basınç", color: "#ef476f", mass: 45, stage: 4, like: "Çok büyük ve sağlam bir düdüklü tencere.", without: "Buhar basınç altında tutulamaz. Sıcaklık 100 °C üstüne çıkmaz ve sterilizasyon olmaz.",
    detail: "Su basınç altında 100 °C üstünde kaynar. Yaklaşık 1 bar ek basınçta buhar 121 °C olur (yaklaşık değer). Bu sıcaklık bakteri sporlarını öldürür.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Basınçlı kap patlarsa ölümcül olur. Kaynak ve basınç testi sertifika ister.`,
      joins: "Hazne semerlere oturur ve arka panele cıvatalanır. Ön flanşına kapak contası oturur.", connects: ["cerceve", "kapak", "emniyet_valfi", "basinc_gostergesi"],
      source: { names: ["Otoklav basınç haznesi", "Autoclave pressure chamber"], spec: "Basınçlı kap mevzuatına uygun ve sertifikalı olmalıdır.", search: ["autoclave pressure chamber"], where: WHERE_MED, alt: "MODÜL 15 sıcaklık kontrolünü basınçsız inkübatör modeliyle öğretir." },
      safety: `${SAFE_STEAM} Basınçlı kabı kendin yapma, kaynak etme, delme.` } },
  kapak: { group: "Basınç", color: "#e76f51", mass: 12, stage: 0, like: "Düdüklü tencerenin kilitli kapağı.", without: "Hazne kapanmaz. Buhar kaçar ve basınç oluşmaz.",
    detail: "Kapak bir kilit ile kapanır. Hazne basınçlıyken kilit açılmaz. Bu kilide kapı emniyet kilidi denir.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Kapak basınçlı kabın parçasıdır. Conta ve kilit birlikte sertifikalanır.`,
      joins: "Kapak menteşeyle kasaya bağlanır. Conta haznenin ön flanşına bastırır. Önce kapak çıkar.", connects: ["basinc_haznesi"],
      source: { names: ["Otoklav kapağı ve contası", "Autoclave door gasket"], spec: "Cihaz modeline özeldir. Conta silikon olmalıdır.", search: ["autoclave door gasket"], where: WHERE_MED },
      safety: SAFE_STEAM } },
  basinc_gostergesi: { group: "Ölçüm", color: "#9b5de5", mass: 0.4, stage: 0, like: "Lastik basınç saati.", without: "Kullanıcı hazne basıncını göremez. Kapak basınç altında açılabilir.",
    make: { mode: "buy", qty: 1, why: "Gösterge basınçlı hatta bağlıdır. Kalibrasyonlu ve sıcaklığa dayanıklı olmalıdır.",
      joins: "Gösterge ön levhaya vidalanır. Arkasından ince bir boruyla hazneye bağlanır.", connects: ["dis_kasa", "basinc_haznesi"],
      source: { names: ["Manometre", "Pressure gauge", "Basınç saati"], spec: "Ölçüm aralığı ve bağlantı dişi cihaza uygun olmalıdır.", search: ["autoclave pressure gauge"], where: ["Medikal cihaz yetkili servisi", "Endüstriyel ölçüm aleti satıcısı"] },
      safety: "Basınç sıfır olmadan göstergeyi sökme." } },
  emniyet_valfi: { group: "Ölçüm", color: "#ffb703", mass: 0.3, stage: 3, like: "Düdüklü tencerenin düdüğü.", without: "Basınç sınırı aşılırsa hazne patlayabilir.",
    make: { mode: "buy", qty: 1, why: `${BUY_OUT} Emniyet valfi hayati güvenlik parçasıdır. Açılma basıncı fabrikada ayarlanır ve mühürlenir.`,
      joins: "Valf haznenin tepesindeki dişli yuvaya vidalanır.", connects: ["basinc_haznesi"],
      source: { names: ["Emniyet valfi", "Safety relief valve"], spec: "Açılma basıncı hazne sertifikasıyla aynı olmalıdır. Sadece orijinal parça takılır.", search: ["autoclave safety valve"], where: WHERE_MED },
      safety: "Valfin ayarını değiştirme. Valf çıkışına yüzünü veya elini tutma." } },
  su_tanki: { group: "Su", color: "#4895ef", mass: 3, stage: 0, like: "Kahve makinesinin su haznesi.", without: "Buhar için su olmaz. Cihaz çalışmaz.",
    make: { mode: "buy", qty: 1, why: "Tank cihazın onaylı parçasıdır. Ölçü ve bağlantısı cihaz modeline özeldir.",
      joins: "Tank dış kasanın üstüne oturur. Bir hortumla hazneye su verir.", connects: ["dis_kasa"],
      source: { names: ["Otoklav su tankı", "Autoclave water reservoir"], spec: "Cihaz modeline özeldir. Saf su kullanılır.", search: ["autoclave water reservoir"], where: WHERE_MED },
      safety: "Tanka sadece üreticinin belirttiği saf suyu koy. Musluk suyu kireç yapar." } },
};

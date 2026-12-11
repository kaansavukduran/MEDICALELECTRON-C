// Eğitim kabı. Birim metre. Kapak kapalı konumda kabın üst kenarına oturur.
import * as THREE from "three";
import { M, box, grp, part } from "./lib.js";

export const info = { ad: "Numune taşıma kabı", modul: 15, klinikte: "Laboratuvara giden kapalı örnek tüplerini taşımaya yarar. Bu şemada gövdeyi, kapağı ve etiketi boş bir kutuda tanırsın.", parts: {
  govde: ["Gövde", "Taban yükü taşır. Dört duvar taşıma alanını çevreler."],
  kapak: ["Kapak", "Açık ağzı örter. İç bölmeye ulaşmak için yukarı kaldırılır."],
  etiket: ["Tanıtım etiketi", "Kutuyu içeriğiyle eşleştirmeye yardım eder. Eğitimde kurgusal bir kod kullanılır."],
} };

// Etikette yalnızca kurgusal bir eğitim kodu bulunur.
function labelMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff5d7";
  ctx.fillRect(0, 0, 384, 128);
  ctx.fillStyle = "#244842";
  ctx.font = "24px system-ui";
  ctx.fillText("EĞİTİM NUMUNESİ", 20, 38);
  ctx.font = "bold 50px monospace";
  ctx.fillText("LAB-01", 20, 100);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.88 });
}

export function build() {
  const g = new THREE.Group();
  const walls = grp(box(.12,.003,.08,M.white,0,.0015,0),
    box(.12,.057,.003,M.white,0,.0315,-.0385), box(.12,.057,.003,M.white,0,.0315,.0385),
    box(.003,.057,.074,M.white,-.0585,.0315,0), box(.003,.057,.074,M.white,.0585,.0315,0));
  part(g, "govde", walls, [0,0,0]);
  part(g, "kapak", box(.12,.006,.08,M.teal,0,.063,0), [0,.065,0]);
  part(g, "etiket", box(.074,.024,.001,labelMaterial(),0,.03,.0405), [0,0,.04]);
  return g;
}

export const q = {
  govde: { order: 1, stage: 2, mass: .08, group: "Taşıyıcı", color: "#49a89a",
    make: { mode: "buy", qty: 1, why: "Eğitimde içi görülebilen hazır bir kutu yeterlidir.", joins: "Gövdeyi ağzı yukarı gelecek şekilde masaya koy.",
      safety: "Bu alıştırmada boş ve temiz bir kutu kullan. Gerçek numune taşımak için kurumun onayladığı taşıma sistemini kullan.",
      source: { names: ["Kapaklı eğitim kutusu"], spec: "Gövde çatlak olmamalı ve kapak gövdeye uymalı.", search: ["kapaklı plastik kutu"], where: ["Kırtasiye"] } } },
  kapak: { order: 2, stage: 0, mass: .02, group: "Kapama", color: "#699ad8",
    make: { mode: "buy", qty: 1, why: "Gövdeyle birlikte gelen kapak aynı açıklığa uyar.", connects: ["govde"], joins: "Kapağın uzun kenarını kutunun uzun kenarıyla hizala. Dört kenarın da oturduğunu kontrol et.",
      source: { names: ["Kutu kapağı"], spec: "Seçilen gövdeyle uyumlu olmalı.", search: ["uyumlu kutu kapağı"], where: ["Kutunun tedarikçisi"] } } },
  etiket: { order: 3, stage: 0, mass: .001, group: "Tanımlama", color: "#edbd68",
    make: { mode: "diy", qty: 1, why: "Eğitim etiketi yapışkan kâğıttan kesilebilir.", materials: ["Yapışkan kâğıt"], tools: ["Kalem", "Makas"],
      steps: ["Kâğıdı düz yan yüze sığacak boyda kes.", "Üzerine kurgusal bir örnek kodu yaz.", "Etiketi kutunun dış duvarına yapıştır."],
      check: "Kapak kaldırıldığında kod gövde üzerinde okunur.", connects: ["govde"], joins: "Etiketi ön duvara yapıştır. Kapağın açılma çizgisini boş bırak." } },
};

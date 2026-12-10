// MODÜL 7 · El tipi spirometre.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, rotZ, screen, part, grp } from "./lib.js";

export const info = { ad: "Spirometre", modul: 7, klinikte: "Hastanın üflediği havanın hacmini ve hızını ölçer. Astım ve KOAH değerlendirmesinde kullanılır.", parts: {
  govde: ["Gövde", "Kartı ve pili taşır."], ekran: ["Ekran", "FEV1 ve FVC değerlerini gösterir."], akis_borusu: ["Akış borusu", "Hava bu borudan geçer."],
  elek: ["Elek (direnç)", "Akışa küçük bir direnç koyar. Elek önü ve arkası arasında basınç farkı oluşur."],
  basinc_sensoru: ["Diferansiyel basınç sensörü", "Basınç farkını ölçer. Fark, akış hızıyla orantılıdır."], agizlik_filtresi: ["Ağızlık ve filtre", "Tek kullanımlıktır. Mikropların cihaza geçmesini önler."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", box(0.07, 0.15, 0.04, M.white, 0, 0.075, 0, 0.012), [0, -0.06, 0]);
  part(g, "ekran", grp(box(0.05, 0.04, 0.004, M.dark, 0, 0.1, 0.021), screen(0.046, 0.034, "spiro", 0, 0.1, 0.0235)), [0, 0, 0.05]);
  part(g, "akis_borusu", rotZ(cyl(0.02, 0.02, 0.16, M.clear, 0, 0.17, 0, 28, true)), [0, 0.05, 0]);
  part(g, "elek", rotZ(cyl(0.019, 0.019, 0.002, M.steel, 0, 0.17, 0, 28)), [0, 0.12, 0]);
  part(g, "basinc_sensoru", grp(box(0.018, 0.008, 0.016, M.chip, 0, 0.14, 0), cyl(0.002, 0.002, 0.02, M.clear, -0.008, 0.15, 0, 8), cyl(0.002, 0.002, 0.02, M.clear, 0.008, 0.15, 0, 8)), [0, 0, 0.07]);
  part(g, "agizlik_filtresi", grp(rotZ(cyl(0.022, 0.022, 0.04, M.white, 0.1, 0.17, 0, 28)), rotZ(cyl(0.014, 0.02, 0.03, M.blue, 0.135, 0.17, 0, 24))), [0.08, 0, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

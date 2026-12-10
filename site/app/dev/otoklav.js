// MODÜL 15 · Otoklav (buharlı sterilizatör).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, rotX, part, grp } from "./lib.js";

export const info = { ad: "Otoklav (buharlı sterilizatör)", modul: 15, klinikte: "Cerrahi aletleri basınçlı buharla (çoğunlukla 121–134 °C) mikroplardan arındırır.", parts: {
  cerceve: ["Çerçeve", "Hazneyi ve tesisatı taşır."], basinc_haznesi: ["Basınç haznesi", "Aletlerin konduğu, basınca dayanıklı çelik hazne."], kapak: ["Kapak", "Hazneyi sızdırmaz kapatır."],
  basinc_gostergesi: ["Basınç göstergesi", "Hazne basıncını gösterir."], emniyet_valfi: ["Emniyet valfi", "Basınç sınırı aşılırsa buharı boşaltır."], su_tanki: ["Su tankı", "Buhar için suyu tutar."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "cerceve", box(0.7, 0.55, 0.6, M.white, 0, 0.275, 0, 0.03), [0, 0, -0.35]);
  const ch = rotX(cyl(0.22, 0.22, 0.55, M.steel, 0, 0.3, 0, 40, true));
  part(g, "basinc_haznesi", ch, [0, 0.4, 0]);
  part(g, "kapak", grp(rotX(cyl(0.25, 0.25, 0.04, M.steel, 0, 0.3, 0.3, 40)), rotX(cyl(0.03, 0.03, 0.06, M.dark, 0, 0.3, 0.34, 16))), [0, 0, 0.45]);
  part(g, "basinc_gostergesi", grp(rotX(cyl(0.04, 0.04, 0.02, M.steel, 0.25, 0.48, 0.3, 24)), rotX(cyl(0.035, 0.035, 0.002, M.white, 0.25, 0.48, 0.311, 24))), [0.25, 0.15, 0.2]);
  part(g, "emniyet_valfi", cyl(0.015, 0.015, 0.06, M.red, -0.25, 0.58, 0.1, 12), [-0.15, 0.25, 0]);
  part(g, "su_tanki", box(0.5, 0.1, 0.4, M.clear, 0, 0.6, -0.05, 0.02), [0, 0.5, -0.1]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

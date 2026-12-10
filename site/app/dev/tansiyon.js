// MODÜL 5 · Otomatik (osilometrik) tansiyon aleti.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, shadow, rotX, rotZ, screen, part, grp, std } from "./lib.js";

export const info = { ad: "Otomatik tansiyon aleti", modul: 5, klinikte: "Kol manşonuyla kan basıncını ölçer. Poliklinikte ve evde en sık kullanılan cihazlardandır.", parts: {
  govde: ["Gövde", "Pompayı, valfleri ve kartı taşır."], ekran: ["Ekran", "Sistolik ve diastolik basıncı gösterir."], dugme: ["Başlat düğmesi", "Ölçümü başlatır."],
  pompa: ["Mini pompa", "Manşonu şişirir."], valf: ["Boşaltma valfi", "Basıncı yavaş ve kontrollü düşürür."],
  basinc_sensoru: ["Basınç sensörü", "Manşon basıncını ve atardamar salınımlarını ölçer (osilometrik yöntem)."],
  emniyet_valfi: ["Mekanik emniyet valfi", "Basınç sınırı aşılırsa havayı kendiliğinden boşaltır. MODÜL 5'te 250 mmHg (B1 kural 6)."],
  hortum: ["Hortum", "Gövdeyi manşona bağlar."], manset: ["Manşon", "Kolu sararak atardamarı sıkıştırır."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", box(0.14, 0.05, 0.11, M.white, 0, 0.025, 0, 0.015), [0, 0.06, 0]);
  part(g, "ekran", grp(box(0.07, 0.004, 0.05, M.dark, -0.015, 0.051, -0.01), rotX(screen(0.064, 0.044, "bp", -0.015, 0.0535, -0.01), -Math.PI / 2)), [0, 0.12, 0]);
  part(g, "dugme", cyl(0.009, 0.009, 0.004, M.blue, 0.045, 0.052, 0.02, 20), [0, 0.1, 0.03]);
  part(g, "pompa", rotZ(cyl(0.012, 0.012, 0.03, M.grey, 0.03, 0.02, -0.02, 18)), [0.05, 0.03, -0.04]);
  part(g, "valf", box(0.012, 0.012, 0.012, M.zinc, 0.045, 0.02, 0.025, 0.002), [0.06, 0.03, 0.03]);
  part(g, "basinc_sensoru", box(0.01, 0.004, 0.01, M.chip, -0.03, 0.02, 0.02), [-0.05, 0.03, 0.03]);
  part(g, "emniyet_valfi", cyl(0.005, 0.005, 0.012, M.red, -0.045, 0.02, -0.025, 12), [-0.06, 0.03, -0.04]);
  part(g, "hortum", tube([[-0.07, 0.025, 0], [-0.12, 0.02, 0.02], [-0.16, 0.012, 0.08], [-0.17, 0.02, 0.15]], 0.003, M.cableGrey), [-0.03, 0, 0]);
  const cuff = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 40, 1, true, 0, Math.PI * 1.7), std(0x2d4f7a, 0.85, 0, { side: THREE.DoubleSide })));
  cuff.position.set(-0.17, 0.08, 0.22); cuff.rotation.z = Math.PI / 2;
  part(g, "manset", cuff, [-0.06, 0, 0.08]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

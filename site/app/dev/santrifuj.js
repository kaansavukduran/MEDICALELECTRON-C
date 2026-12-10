// MODÜL 15 · Masa üstü santrifüj.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, part, grp } from "./lib.js";

export const info = { ad: "Laboratuvar santrifüjü", modul: 15, klinikte: "Kan örneğini hızla döndürür. Ağır hücreler dibe, plazma üste ayrılır.", parts: {
  govde: ["Gövde", "Motoru ve kartı taşır."], kapak: ["Kapak", "Dönme sırasında kapalı ve kilitli kalır."], rotor_ve_tupler: ["Rotor ve tüpler", "Tüpleri açılı tutar ve döndürür."],
  motor: ["Motor", "Rotoru dakikada binlerce tur döndürür."], kilit: ["Kapak kilidi", "Rotor dururken kapağın açılmasını önler."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", cyl(0.16, 0.17, 0.2, M.white, 0, 0.1, 0, 40), [0, 0, 0]);
  part(g, "kapak", grp(cyl(0.16, 0.16, 0.03, M.clear, 0, 0.215, 0, 40), cyl(0.04, 0.04, 0.035, M.grey, 0, 0.22, 0, 20)), [0, 0.3, -0.1]);
  const rotor = new THREE.Group();
  rotor.add(cyl(0.11, 0.07, 0.05, M.steel, 0, 0.17, 0, 32));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const t = cyl(0.008, 0.006, 0.08, M.clear, Math.cos(a) * 0.085, 0.18, Math.sin(a) * 0.085, 10); t.rotation.z = Math.cos(a) * 0.6; t.rotation.x = -Math.sin(a) * 0.6; rotor.add(t); }
  part(g, "rotor_ve_tupler", rotor, [0, 0.18, 0]);
  part(g, "motor", cyl(0.05, 0.05, 0.08, M.dark, 0, 0.06, 0, 24), [0, -0.12, 0]);
  part(g, "kilit", box(0.04, 0.02, 0.02, M.red, 0, 0.21, 0.165, 0.004), [0, 0.1, 0.12]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

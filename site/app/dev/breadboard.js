// MODÜL 0 · Breadboard.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, part, grp } from "./lib.js";

export const info = { ad: "Breadboard", modul: 0, klinikte: "Lehimsiz deneme tahtası. Devre önce burada denenir.", parts: {
  govde: ["Plastik gövde", "Delikleri taşır."], guc_raylari: ["Güç rayları", "Kırmızı artı, mavi eksi. Uzun yönde bağlıdır."],
  orta_kanal: ["Orta kanal", "Çipleri iki yana ayırır."], metal_klipsler: ["Metal klipsler", "Her 5 delik bir klipsle birbirine bağlıdır."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", box(0.165, 0.009, 0.055, M.white, 0, 0.0045, 0, 0.002), [0, 0, 0]);
  part(g, "guc_raylari", grp(box(0.16, 0.0004, 0.002, M.red, 0, 0.0092, -0.024), box(0.16, 0.0004, 0.002, M.blue, 0, 0.0092, -0.021), box(0.16, 0.0004, 0.002, M.red, 0, 0.0092, 0.021), box(0.16, 0.0004, 0.002, M.blue, 0, 0.0092, 0.024)), [0, 0.02, 0]);
  part(g, "orta_kanal", box(0.16, 0.0005, 0.003, M.grey, 0, 0.0091, 0), [0, 0.01, 0]);
  part(g, "metal_klipsler", (() => { const c = new THREE.Group(); for (let i = 0; i < 30; i++) { c.add(box(0.0012, 0.004, 0.012, M.steel, -0.075 + i * 0.0052, 0.004, -0.009)); c.add(box(0.0012, 0.004, 0.012, M.steel, -0.075 + i * 0.0052, 0.004, 0.009)); } return c; })(), [0, -0.03, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

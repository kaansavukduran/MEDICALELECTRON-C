// MODÜL 15 · Anestezi makinesi.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, wheels, screen, part, grp, std } from "./lib.js";

export const info = { ad: "Anestezi makinesi", modul: 15, klinikte: "Ameliyatta hastaya oksijen, hava ve anestezik gaz karışımı verir. Solunumu destekler.", parts: {
  araba: ["Araba", "Tüm sistemi taşır."], ekran: ["Ekran", "Solunum ve gaz değerlerini izler."], akis_olcerler: ["Akış ölçerler", "Oksijen, hava ve diazot monoksit akışını gösterir."],
  buharlastirici: ["Buharlaştırıcı", "Sıvı anestezik ilacı ölçülü oranda gaza karıştırır."], korukler: ["Körükler", "Hastanın akciğerine hava iter."],
  co2_emici: ["CO2 emici", "Geri dönen gazdaki karbondioksiti tutar."], gaz_tupleri: ["Gaz tüpleri", "Merkezi gaz kesilince yedek kaynak."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "araba", grp(wheels(0.6, 0.55), box(0.7, 0.75, 0.6, M.white, 0, 0.5, 0, 0.03), box(0.75, 0.04, 0.65, M.grey, 0, 0.9, 0, 0.01)), [0, -0.2, 0]);
  part(g, "ekran", grp(box(0.04, 0.3, 0.04, M.zinc, 0, 1.25, -0.2), box(0.4, 0.28, 0.03, M.dark, 0, 1.45, -0.18, 0.01), screen(0.37, 0.24, "monitor", 0, 1.45, -0.164)), [0, 0.3, 0]);
  const fm = new THREE.Group();
  [M.green, M.blue, M.yellow].forEach((m, i) => { fm.add(cyl(0.012, 0.012, 0.22, M.clear, -0.22 + i * 0.05, 1.05, 0.2, 12)); fm.add(new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), m).translateX(-0.22 + i * 0.05).translateY(1.0 + i * 0.03).translateZ(0.2)); });
  part(g, "akis_olcerler", fm, [-0.2, 0.15, 0.2]);
  part(g, "buharlastirici", grp(box(0.1, 0.2, 0.12, M.yellow, 0.25, 1.02, 0.05, 0.02), cyl(0.03, 0.03, 0.02, M.dark, 0.25, 1.13, 0.05, 18)), [0.3, 0.1, 0.1]);
  const bellows = new THREE.Group();
  bellows.add(cyl(0.08, 0.08, 0.25, M.clear, 0.25, 0.65, 0.32, 24, true));
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), M.blue); t.rotation.x = Math.PI / 2; t.position.set(0.25, 0.56 + i * 0.035, 0.32); bellows.add(t); }
  part(g, "korukler", bellows, [0.3, 0, 0.3]);
  part(g, "co2_emici", grp(cyl(0.07, 0.07, 0.18, M.clear, -0.2, 0.62, 0.32, 24), cyl(0.06, 0.06, 0.16, std(0xeaeaf5, 0.9), -0.2, 0.62, 0.32, 20)), [-0.3, 0, 0.3]);
  part(g, "gaz_tupleri", grp(cyl(0.05, 0.05, 0.6, M.green, -0.2, 0.55, -0.36, 20), cyl(0.05, 0.05, 0.6, M.blue, 0.0, 0.55, -0.36, 20), cyl(0.05, 0.05, 0.6, M.white, 0.2, 0.55, -0.36, 20)), [0, 0, -0.35]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

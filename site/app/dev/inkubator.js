// MODÜL 15 · İnkübatör.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, rotX, screen, part, grp } from "./lib.js";

export const info = { ad: "Laboratuvar inkübatörü", modul: 15, klinikte: "Hücre ve mikroorganizma kültürünü sabit sıcaklıkta (çoğunlukla 37 °C) tutar.", parts: {
  kabin: ["Kabin", "Yalıtımlı iç hacim."], cam_kapi: ["Cam kapı", "İçeriyi açmadan izlemeyi sağlar."], raflar: ["Raflar", "Kültür kaplarını taşır."],
  isitici: ["Isıtıcı", "Kabin havasını ısıtır."], fan: ["Fan", "Isıyı eşit dağıtır."], sicaklik_sensoru: ["Sıcaklık sensörü", "İç sıcaklığı ölçer."],
  kontrolcu: ["Kontrolcü (PID)", "Sensör ile hedefi karşılaştırır, ısıtıcıyı ayarlar. MODÜL 15'te bu kontrolü sen yaparsın."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "kabin", box(0.5, 0.55, 0.45, M.white, 0, 0.275, 0, 0.02), [0, 0, -0.2]);
  part(g, "cam_kapi", box(0.44, 0.48, 0.01, M.glass, 0, 0.28, 0.23), [0, 0, 0.35]);
  part(g, "raflar", grp(box(0.44, 0.008, 0.38, M.steel, 0, 0.2, 0), box(0.44, 0.008, 0.38, M.steel, 0, 0.36, 0)), [0.35, 0, 0]);
  part(g, "isitici", grp(box(0.44, 0.01, 0.02, M.copper, 0, 0.05, -0.18), box(0.44, 0.01, 0.02, M.copper, 0, 0.07, -0.18)), [0, -0.15, -0.3]);
  part(g, "fan", rotX(cyl(0.05, 0.05, 0.02, M.dark, 0, 0.45, -0.2, 24)), [0, 0.15, -0.35]);
  part(g, "sicaklik_sensoru", cyl(0.005, 0.005, 0.06, M.steel, 0.18, 0.45, -0.15, 10), [0.2, 0.1, -0.2]);
  part(g, "kontrolcu", grp(box(0.12, 0.06, 0.01, M.dark, 0.15, 0.5, 0.226), screen(0.1, 0.045, "lab", 0.15, 0.5, 0.232)), [0.1, 0.15, 0.2]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

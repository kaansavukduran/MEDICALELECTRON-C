// MODÜL 3 · Taşınabilir EKG cihazı (elektrokardiyograf).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, rotZ, screen, part, grp } from "./lib.js";

export const info = { ad: "EKG cihazı (elektrokardiyograf)", modul: 3, klinikte: "Kalbin elektriksel etkinliğini deriye yapıştırılan elektrotlarla kaydeder. Acil serviste ilk tetkiklerdendir.", parts: {
  govde: ["Gövde", "Tüm bileşenleri taşır."], ekran: ["Ekran", "Derivasyon eğrilerini canlı gösterir."], tus_takimi: ["Tuş takımı", "Hasta bilgisi ve ayar girişi."],
  yazici: ["Termal yazıcı", "EKG'yi milimetrik kâğıda basar."], izolasyon_karti: ["İzolasyon kartı", "Hastayı şebekeden elektriksel olarak ayırır. Kaçak akımı sınırlar."],
  pil: ["Pil", "Cihazı taşınabilir yapar."], elektrot_kablolari: ["Elektrot kabloları", "Deriden alınan milivolt düzeyindeki sinyali taşır. Renkler elektrot yerini gösterir."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", box(0.34, 0.08, 0.26, M.white, 0, 0.04, 0, 0.02), [0, 0, 0]);
  part(g, "ekran", grp(box(0.2, 0.13, 0.012, M.dark, -0.04, 0.15, -0.1, 0.006), screen(0.185, 0.115, "ecg", -0.04, 0.15, -0.093)), [0, 0.12, -0.06]);
  const keys = new THREE.Group();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) keys.add(box(0.022, 0.008, 0.018, M.grey, 0.09 + j * 0.026, 0.084, -0.02 + i * 0.024, 0.003));
  part(g, "tus_takimi", keys, [0, 0.06, 0]);
  part(g, "yazici", grp(box(0.12, 0.012, 0.06, M.grey, -0.07, 0.086, 0.08, 0.004), rotZ(cyl(0.02, 0.02, 0.1, M.sheet, -0.07, 0.1, 0.08, 24))), [0, 0.09, 0.08]);
  part(g, "izolasyon_karti", box(0.12, 0.004, 0.09, M.pcb, 0.06, 0.03, 0.03), [0.18, 0, 0]);
  part(g, "pil", box(0.1, 0.025, 0.05, M.dark, -0.09, 0.02, -0.06, 0.004), [-0.18, 0, 0]);
  const leads = new THREE.Group();
  const ends = [[0.35, 0.01, 0.2], [0.4, 0.01, 0.1], [0.42, 0.01, -0.02], [0.38, 0.01, -0.12], [0.3, 0.01, 0.28]];
  const cols = [M.red, M.yellow, M.green, M.black, M.white];
  ends.forEach((e, i) => { leads.add(tube([[0.17, 0.04, 0.05], [0.24, 0.03, 0.06], [e[0] - 0.05, 0.02, e[2]], e], 0.0025, M.cableGrey)); leads.add(cyl(0.014, 0.014, 0.006, cols[i], e[0], 0.006, e[2], 20)); });
  part(g, "elektrot_kablolari", leads, [0.12, 0, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

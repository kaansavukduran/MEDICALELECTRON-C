// MODÜL 14 · Gama kamera (çift başlı).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, shell, part, grp } from "./lib.js";

export const info = { ad: "Gama kamera (SPECT)", modul: 14, klinikte: "İzleyici maddenin vücuttaki dağılımını görüntüler. Bu depoda sadece simülasyon.", parts: {
  ayak: ["Ayak", "Dedektör başını taşır."], kol: ["Kol", "Başı hastaya yaklaştırır."], ust_bas_kasasi: ["Dedektör başı kasası", "Kristali ve tüpleri ışıktan korur."],
  kristal: ["Sintilasyon kristali", "Gama ışınını ışığa çevirir."], kolimator: ["Kolimatör", "Sadece dik gelen ışınları geçiren kurşun petek."],
  fotocogaltici_tupler: ["Fotoçoğaltıcı tüpler", "Işığı sinyale çevirir. Sinyal oranlarından olayın yeri bulunur."], masa: ["Hasta masası", "Hastayı başın altına yerleştirir."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "ayak", grp(box(0.5, 0.1, 1.2, M.grey, -0.6, 0.05, 0, 0.03), box(0.2, 1.6, 0.9, M.white, -0.6, 0.9, 0, 0.04)), [-0.4, 0, 0]);
  part(g, "kol", box(0.5, 0.15, 0.3, M.zinc, -0.3, 1.55, 0, 0.03), [-0.2, 0.3, 0]);
  part(g, "ust_bas_kasasi", box(0.7, 0.25, 0.6, M.white, 0.05, 1.32, 0, 0.04), [0, 0.6, 0]);
  part(g, "kristal", box(0.6, 0.02, 0.5, M.teal, 0.05, 1.18, 0), [0, 0.3, 0.5]);
  const col = new THREE.Group();
  col.add(box(0.62, 0.04, 0.52, M.zinc, 0.05, 1.15, 0));
  for (let i = -5; i <= 5; i++) col.add(box(0.005, 0.042, 0.52, M.dark, 0.05 + i * 0.055, 1.15, 0));
  part(g, "kolimator", col, [0, 0.05, 0.9]);
  const pm = new THREE.Group();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) pm.add(cyl(0.035, 0.035, 0.1, M.steel, -0.2 + i * 0.13, 1.25, -0.15 + j * 0.15, 14));
  part(g, "fotocogaltici_tupler", pm, [0, 0.9, 0.3]);
  part(g, "masa", grp(box(0.3, 0.5, 0.4, M.white, 0.05, 0.25, 0.9, 0.03), box(0.45, 0.05, 2.0, M.shell, 0.05, 0.6, 0.3, 0.02)), [0.6, 0, 0.3]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

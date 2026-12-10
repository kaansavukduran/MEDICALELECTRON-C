// MODÜL 12 · BT (bilgisayarlı tomografi). Hasta ekseni z yönünde.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, ringBody, shell, part, grp } from "./lib.js";

export const info = { ad: "BT (bilgisayarlı tomografi)", modul: 12, klinikte: "Hastanın etrafında dönen X-ışını ile vücudun kesit görüntüsünü oluşturur. Bu depoda görünür ışık modeli ile öğrenilir.", parts: {
  gantri_kapagi: ["Gantri kapağı", "Dönen parçaları örter."], kaide: ["Kaide", "Gantriyi zemine sabitler."], doner_halka: ["Döner halka", "Tüpü ve dedektörü hastanın etrafında saniyede birkaç tur döndürür."],
  xray_tupu: ["X-ışını tüpü", "Işın kaynağıdır. İyonlaştırıcı radyasyon üretir (B1 kural 4: modelde yok)."], dedektor_dizisi: ["Dedektör dizisi", "Hastadan geçen ışını ölçer. Her açıdan bir projeksiyon alır."],
  kolimator: ["Kolimatör", "Işını ince bir yelpazeye daraltır."], masa: ["Hasta masası", "Hastayı halkanın içinden geçirir."] } };

export function build() {
  const g = new THREE.Group();
  const cz = 1.05;
  part(g, "gantri_kapagi", (() => { const m = ringBody(2.0, 2.0, 0.38, 0.7, M.white, 0.35); m.position.set(0, cz, 0); return m; })(), [0, 0, -0.9]);
  part(g, "kaide", box(1.3, 0.12, 0.8, M.grey, 0, 0.06, 0, 0.03), [0, -0.2, 0]);
  const ring = shell(0.82, 0.62, 0.25, M.zinc); ring.position.set(0, cz, 0);
  part(g, "doner_halka", ring, [0, 0, 0.2]);
  part(g, "xray_tupu", grp(box(0.3, 0.22, 0.2, M.dark, 0, cz + 0.72, 0, 0.03), box(0.1, 0.05, 0.12, M.zinc, 0, cz + 0.6, 0)), [0, 0.7, 0.5]);
  const det = new THREE.Group();
  for (let i = -8; i <= 8; i++) { const a = -Math.PI / 2 + i * 0.07; const b = box(0.09, 0.08, 0.18, M.yellow, Math.cos(a) * 0.7, cz + Math.sin(a) * 0.7, 0, 0.005); b.rotation.z = a + Math.PI / 2; det.add(b); }
  part(g, "dedektor_dizisi", det, [0, -0.6, 0.5]);
  part(g, "kolimator", box(0.16, 0.03, 0.14, M.steel, 0, cz + 0.55, 0), [0, 0.45, 0.6]);
  part(g, "masa", grp(box(0.4, 0.55, 0.9, M.white, 0, 0.275, 1.6, 0.04), box(0.45, 0.06, 2.4, M.shell, 0, 0.6, 1.1, 0.03), box(0.38, 0.03, 2.2, M.mattress, 0, 0.645, 1.1, 0.015)), [0, 0, 1.0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

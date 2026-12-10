// MODÜL 13 · MRI.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, shadow, rotX, ringBody, shell, part, grp } from "./lib.js";

export const info = { ad: "MRI (manyetik rezonans görüntüleme)", modul: 13, klinikte: "Güçlü manyetik alan ve radyo dalgasıyla yumuşak dokuları ayrıntılı gösterir. Radyasyon kullanmaz.", parts: {
  dis_kapak: ["Dış kapak", "Mıknatısı ve bobinleri örter."], superiletken_miknatis: ["Süperiletken mıknatıs", "Sıvı helyumla soğutulan bobin. 1,5–3 tesla sabit alan üretir."],
  gradyan_bobini: ["Gradyan bobini", "Alanı konuma göre değiştirir. Sinyalin nereden geldiğini kodlar. Çalışırken yüksek ses çıkarır."],
  rf_bobini: ["RF bobini", "Radyo dalgası gönderir ve dokudan dönen sinyali alır."], soguk_kafa: ["Soğuk kafa", "Helyumu sıvı tutan soğutucu."], masa: ["Hasta masası", "Hastayı tünele taşır."] } };

export function build() {
  const g = new THREE.Group();
  const cz = 1.15;
  part(g, "dis_kapak", (() => { const m = ringBody(2.3, 2.3, 0.4, 1.7, M.white, 0.5); m.position.set(0, cz, 0); return m; })(), [0, 0, -1.3]);
  const mag = shell(1.0, 0.62, 1.5, M.steel); mag.position.set(0, cz, 0);
  part(g, "superiletken_miknatis", mag, [0, 0, -0.4]);
  const grad = shell(0.6, 0.52, 1.45, M.copper); grad.position.set(0, cz, 0);
  part(g, "gradyan_bobini", grad, [0, 0, 0.6]);
  const rf = new THREE.Group();
  for (const zz of [-0.4, 0.4]) { const t = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 8, 48), M.copper)); t.position.set(0, cz, zz); rf.add(t); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; rf.add(rotX(cyl(0.008, 0.008, 0.8, M.copper, Math.cos(a) * 0.47, cz + Math.sin(a) * 0.47, 0, 6))); }
  part(g, "rf_bobini", rf, [0, 0, 1.5]);
  part(g, "soguk_kafa", grp(cyl(0.12, 0.12, 0.35, M.zinc, 0.3, cz + 1.25, -0.3, 24), cyl(0.06, 0.06, 0.2, M.steel, 0.3, cz + 1.5, -0.3, 16)), [0, 0.6, 0]);
  part(g, "masa", grp(box(0.5, 0.65, 1.1, M.white, 0, 0.325, 2.0, 0.05), box(0.5, 0.06, 2.6, M.shell, 0, 0.7, 1.4, 0.03), box(0.42, 0.03, 2.4, M.mattress, 0, 0.745, 1.4, 0.015)), [0, 0, 1.2]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

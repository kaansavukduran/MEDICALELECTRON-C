// MODÜL 14 · PET tarayıcı.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, ringBody, shell, part, grp } from "./lib.js";

export const info = { ad: "PET tarayıcı", modul: 14, klinikte: "Vücuda verilen radyoaktif izleyicinin yaydığı ışınımı ölçer. Metabolizmayı gösterir. Bu depoda sadece simülasyon.", parts: {
  gantri_kapagi: ["Gantri kapağı", "Dedektör halkasını örter."], sintilator_halkasi: ["Sintilatör halkası", "Gama ışınını görünür ışığa çeviren kristaller. Karşılıklı iki çarpma aynı olayı gösterir (çakışma)."],
  fotocogaltici_tupler: ["Fotoçoğaltıcı tüpler", "Kristaldeki zayıf ışığı elektrik sinyaline çevirir."], kaide: ["Kaide", "Gantriyi taşır."], masa: ["Hasta masası", "Hastayı halkadan geçirir."] } };

export function build() {
  const g = new THREE.Group();
  const cz = 1.0;
  part(g, "gantri_kapagi", (() => { const m = ringBody(1.9, 1.9, 0.36, 0.9, M.white, 0.4); m.position.set(0, cz, 0); return m; })(), [0, 0, -1.0]);
  const ring = new THREE.Group();
  const n = 48;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const b = box(0.05, 0.1, 0.4, M.teal, Math.cos(a) * 0.5, cz + Math.sin(a) * 0.5, 0, 0.004); b.rotation.z = a + Math.PI / 2; ring.add(b); }
  part(g, "sintilator_halkasi", ring, [0, 0, 0.4]);
  const pmt = new THREE.Group();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const c = cyl(0.03, 0.03, 0.1, M.steel, Math.cos(a) * 0.62, cz + Math.sin(a) * 0.62, 0, 12); c.rotation.z = a + Math.PI / 2; pmt.add(c); }
  part(g, "fotocogaltici_tupler", pmt, [0, 0, 0.9]);
  part(g, "kaide", box(1.2, 0.1, 0.8, M.grey, 0, 0.05, 0, 0.03), [0, -0.2, 0]);
  part(g, "masa", grp(box(0.4, 0.55, 0.9, M.white, 0, 0.275, 1.5, 0.04), box(0.42, 0.06, 2.2, M.shell, 0, 0.6, 1.0, 0.03)), [0, 0, 0.9]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

// MODÜL 0 · Havya istasyonu.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, rotX, part, grp } from "./lib.js";

export const info = { ad: "Havya istasyonu", modul: 0, klinikte: "Elektronik bileşenleri lehimler. Bakım ve onarımın temel aletidir.", parts: {
  istasyon: ["İstasyon", "Sıcaklığı ölçer ve ısıtıcıyı ayarlar."], sicaklik_ayari: ["Sıcaklık ayarı", "Uç sıcaklığını seçer (ders 0.3: 350 °C)."], stand: ["Stand", "Sıcak havyayı güvenle tutar."],
  uc_temizleyici: ["Uç temizleyici", "Islak sünger veya pirinç tel. Ucu temiz tutar."], havya_kalemi: ["Havya kalemi", "Isıtıcı ve bakır uç. Uç 300–380 °C olur."], kablo: ["Kablo", "Kalemi istasyona bağlar."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "istasyon", box(0.12, 0.09, 0.15, M.dark, 0, 0.045, 0, 0.01), [0, 0, -0.05]);
  part(g, "sicaklik_ayari", grp(rotX(cyl(0.015, 0.015, 0.012, M.red, 0, 0.05, 0.081, 24)), box(0.05, 0.02, 0.003, M.black, 0, 0.075, 0.0765)), [0, 0, 0.05]);
  part(g, "stand", grp(cyl(0.04, 0.045, 0.012, M.zinc, 0.18, 0.006, 0.02, 28), (() => { const c = cyl(0.012, 0.022, 0.09, M.steel, 0.18, 0.06, 0.02, 20, true); c.rotation.z = -0.6; return c; })()), [0.05, 0, 0]);
  part(g, "uc_temizleyici", cyl(0.02, 0.02, 0.015, M.yellow, 0.14, 0.02, 0.08, 20), [0.03, 0.05, 0.05]);
  const iron = grp(cyl(0.009, 0.01, 0.1, M.black, 0, 0, 0, 16), cyl(0.0045, 0.0045, 0.05, M.steel, 0, 0.075, 0, 12), cyl(0.0015, 0.0045, 0.02, M.copper, 0, 0.11, 0, 10));
  iron.position.set(0.17, 0.09, 0.02); iron.rotation.z = -0.95;
  part(g, "havya_kalemi", iron, [0.05, 0.08, 0]);
  part(g, "kablo", tube([[0.04, 0.05, 0.06], [0.08, 0.02, 0.1], [0.12, 0.02, 0.06], [0.135, 0.06, 0.03]], 0.003, M.cable), [0, 0, 0.03]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

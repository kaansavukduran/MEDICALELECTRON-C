// MODÜL 9 · Ventilatör (test akciğeri ile).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, shadow, rotX, rotZ, wheels, screen, part, grp, std } from "./lib.js";

export const info = { ad: "Mekanik ventilatör", modul: 9, klinikte: "Kendi başına yeterli nefes alamayan hastanın akciğerine kontrollü hava verir.", parts: {
  araba: ["Araba", "Cihazı yatak başına taşır."], ana_unite: ["Ana ünite", "Türbini, valfleri ve kontrol kartını taşır."], ekran: ["Ekran", "Basınç-zaman ve akış-zaman eğrilerini gösterir."],
  turbin: ["Türbin", "Havayı basınçlandırır."], inspirasyon_valfi: ["İnspirasyon valfi", "Nefes vermeyi (hastaya hava) açar ve kapatır."],
  ekspirasyon_valfi: ["Ekspirasyon valfi", "Hastanın nefes vermesini kontrol eder. PEEP basıncını korur."], akis_sensoru: ["Akış sensörü", "Verilen hava hacmini ölçer."],
  hasta_devresi: ["Hasta devresi", "İki hortum: biri hastaya gider, biri geri döner."], test_akcigeri: ["Test akciğeri", "Eğitim modelinde hasta yerine kullanılan balon (B1 kural 5)."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "araba", grp(wheels(0.44, 0.44), box(0.5, 0.04, 0.5, M.grey, 0, 0.12, 0, 0.01), cyl(0.03, 0.03, 0.6, M.zinc, 0, 0.44, 0, 16)), [0, -0.2, 0]);
  part(g, "ana_unite", box(0.42, 0.3, 0.32, M.white, 0, 0.88, 0, 0.03), [0, 0, -0.25]);
  part(g, "ekran", grp(box(0.36, 0.26, 0.03, M.dark, 0, 1.2, 0.02, 0.01), screen(0.33, 0.22, "vent", 0, 1.2, 0.037)), [0, 0.22, 0.1]);
  part(g, "turbin", rotX(cyl(0.07, 0.07, 0.05, M.blue, -0.08, 0.86, -0.02, 32)), [-0.3, 0, 0]);
  part(g, "inspirasyon_valfi", box(0.06, 0.06, 0.06, M.zinc, 0.1, 0.86, 0.12, 0.01), [0.15, 0, 0.25]);
  part(g, "ekspirasyon_valfi", box(0.06, 0.06, 0.06, M.zinc, 0.1, 0.78, 0.12, 0.01), [0.25, -0.05, 0.25]);
  part(g, "akis_sensoru", rotZ(cyl(0.015, 0.015, 0.05, M.clear, 0.17, 0.86, 0.12, 16)), [0.3, 0.05, 0.25]);
  part(g, "hasta_devresi", grp(tube([[0.2, 0.86, 0.12], [0.35, 0.8, 0.2], [0.45, 0.7, 0.35], [0.5, 0.62, 0.45]], 0.014, M.clear), tube([[0.2, 0.78, 0.12], [0.3, 0.7, 0.18], [0.42, 0.63, 0.32], [0.5, 0.62, 0.45]], 0.014, M.clear)), [0.15, 0, 0.15]);
  const lung = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.08, 32, 16), std(0x3c3f44, 0.6)));
  lung.scale.set(1, 1.4, 1); lung.position.set(0.52, 0.48, 0.5);
  part(g, "test_akcigeri", grp(lung, cyl(0.015, 0.015, 0.04, M.blue, 0.52, 0.6, 0.48, 12)), [0.2, -0.1, 0.25]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

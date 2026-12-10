// MODÜL 15 · Video endoskop sistemi.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, wheels, screen, part, grp } from "./lib.js";

export const info = { ad: "Video endoskop sistemi", modul: 15, klinikte: "Ucunda kamera olan esnek bir tüple mide ve bağırsak içini görüntüler.", parts: {
  kule: ["Kule", "Sistemi taşır."], isik_kaynagi: ["Işık kaynağı", "Ucu aydınlatan ışığı üretir."], video_islemci: ["Video işlemci", "Kamera görüntüsünü işler."],
  ekran: ["Ekran", "Canlı görüntüyü gösterir."], kontrol_govdesi: ["Kontrol gövdesi", "Hekimin tuttuğu sap. Tekerlekler ucu büker."],
  esnek_tup: ["Esnek tüp", "Vücut içine giren tüp. İçinden ışık lifi, kamera kablosu ve çalışma kanalı geçer."], uc_kamera_isik: ["Uç: kamera ve ışık", "Görüntüyü alır ve alanı aydınlatır."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "kule", grp(wheels(0.4, 0.4), box(0.46, 0.04, 0.46, M.grey, 0, 0.12, 0, 0.01), box(0.05, 1.1, 0.05, M.zinc, -0.2, 0.68, -0.2)), [0, -0.2, 0]);
  part(g, "isik_kaynagi", box(0.4, 0.12, 0.4, M.white, 0, 0.5, 0, 0.02), [0, 0, -0.3]);
  part(g, "video_islemci", box(0.4, 0.12, 0.4, M.white, 0, 0.66, 0, 0.02), [0, 0.05, -0.4]);
  part(g, "ekran", grp(box(0.5, 0.32, 0.04, M.dark, 0, 1.2, -0.05, 0.01), screen(0.46, 0.28, "us", 0, 1.2, -0.028)), [0, 0.25, 0]);
  part(g, "kontrol_govdesi", grp(box(0.05, 0.16, 0.05, M.dark, 0.32, 0.95, 0.15, 0.012), cyl(0.025, 0.025, 0.012, M.grey, 0.32, 1.0, 0.18, 18)), [0.25, 0.1, 0.1]);
  part(g, "esnek_tup", tube([[0.32, 0.87, 0.15], [0.36, 0.7, 0.25], [0.32, 0.5, 0.35], [0.2, 0.4, 0.4], [0.1, 0.35, 0.45]], 0.006, M.black, 64), [0.2, 0, 0.15]);
  part(g, "uc_kamera_isik", grp(cyl(0.0065, 0.0065, 0.02, M.steel, 0.1, 0.34, 0.45, 12), box(0.006, 0.004, 0.004, M.ledBlue, 0.1, 0.33, 0.456)), [0.15, -0.1, 0.25]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

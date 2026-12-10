// MODÜL 0 · Dijital multimetre.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, rotX, rotZ, screen, part, grp } from "./lib.js";

export const info = { ad: "Dijital multimetre", modul: 0, klinikte: "Klinik mühendisliğin ilk ölçüm aleti: voltaj, direnç ve süreklilik ölçer.", parts: {
  kilif: ["Koruyucu kılıf", "Düşmeye karşı korur."], on_panel: ["Ön panel", "Döner anahtarı ve soketleri taşır."], ekran: ["Ekran", "Ölçülen değeri gösterir."],
  doner_anahtar: ["Döner anahtar", "Ölçüm türünü ve aralığını seçer."], soketler: ["Soketler", "COM (siyah), VΩ ve A soketleri."],
  problar: ["Problar", "Ölçülen noktaya değen uçlar."], pil_ve_sigorta: ["Pil ve sigorta", "Pil cihazı besler. Sigorta yanlış bağlantıda cihazı korur."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "kilif", box(0.09, 0.03, 0.18, M.yellow, 0, 0.015, 0, 0.012), [0, -0.04, 0]);
  part(g, "on_panel", box(0.078, 0.004, 0.165, M.dark, 0, 0.031, 0, 0.004), [0, 0.03, 0]);
  part(g, "ekran", grp(box(0.06, 0.002, 0.035, M.grey, 0, 0.0335, -0.055), rotX(screen(0.056, 0.031, "dmm", 0, 0.0347, -0.055), -Math.PI / 2)), [0, 0.06, -0.02]);
  part(g, "doner_anahtar", grp(cyl(0.022, 0.022, 0.008, M.dark, 0, 0.036, 0.01, 32), box(0.006, 0.004, 0.036, M.grey, 0, 0.042, 0.01, 0.002)), [0, 0.07, 0.01]);
  part(g, "soketler", grp(rotX(cyl(0.004, 0.004, 0.002, M.red, -0.022, 0.034, 0.068, 14), 0), cyl(0.004, 0.004, 0.002, M.black, 0, 0.034, 0.068, 14), cyl(0.004, 0.004, 0.002, M.red, 0.022, 0.034, 0.068, 14)), [0, 0.05, 0.03]);
  part(g, "problar", grp(tube([[0, 0.034, 0.068], [0.02, 0.02, 0.12], [0.06, 0.005, 0.16], [0.1, 0.005, 0.2]], 0.0018, M.black), tube([[0.022, 0.034, 0.068], [0.05, 0.02, 0.11], [0.1, 0.005, 0.13], [0.14, 0.005, 0.16]], 0.0018, M.red), rotZ(cyl(0.004, 0.003, 0.08, M.black, 0.13, 0.005, 0.2, 12)), rotZ(cyl(0.004, 0.003, 0.08, M.red, 0.17, 0.005, 0.16, 12))), [0.06, 0, 0.06]);
  part(g, "pil_ve_sigorta", grp(box(0.026, 0.017, 0.048, M.dark, 0, 0.012, 0.045, 0.002), rotZ(cyl(0.003, 0.003, 0.02, M.glass, 0.02, 0.012, 0.03, 10))), [0, -0.08, 0.04]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

// MODÜL 2 · Parmak tipi nabız oksimetre.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, rotX, rotZ, shell, screen, part, grp } from "./lib.js";

export const info = { ad: "Nabız oksimetre (parmak tipi)", modul: 2, klinikte: "Kandaki oksijen doygunluğunu (SpO2) ve nabzı parmaktan, iğnesiz ölçer.", parts: {
  alt_govde: ["Alt gövde", "Fotodiyotu ve pili taşır. Parmak bu yüzeye oturur."], ust_kapak: ["Üst kapak", "LED'leri taşır. Parmağı yayla hafifçe sıkar."],
  yay: ["Yay", "Kapağı parmağa bastırır. Dış ışığı engeller."], led: ["Kırmızı ve kızılötesi LED", "İki farklı dalga boyunda ışığı sırayla parmaktan geçirir."],
  fotodiyot: ["Fotodiyot", "Parmaktan geçen ışığı ölçer. Kalp her attığında ışık biraz azalır (PPG sinyali)."],
  ekran: ["Ekran", "SpO2 yüzdesini ve nabzı gösterir."], kart: ["Devre kartı", "LED'leri sürer, ışığı örnekler, R oranından SpO2 hesaplar."], pil: ["Piller", "Cihazı şebekeden ayrı çalıştırır."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "alt_govde", box(0.06, 0.018, 0.035, M.shell, 0, 0.009, 0, 0.008), [0, -0.03, 0]);
  part(g, "ust_kapak", box(0.06, 0.018, 0.035, M.blue, 0, 0.032, 0, 0.008), [0, 0.04, 0]);
  part(g, "yay", rotZ(cyl(0.003, 0.003, 0.02, M.steel, -0.03, 0.022, 0, 10)), [-0.04, 0, 0]);
  part(g, "led", grp(box(0.004, 0.003, 0.004, M.ledRed, 0.005, 0.0225, -0.004), box(0.004, 0.003, 0.004, M.ledIr, 0.005, 0.0225, 0.004)), [0, 0.02, 0.03]);
  part(g, "fotodiyot", box(0.006, 0.003, 0.006, M.chip, 0.005, 0.0185, 0), [0, -0.015, 0.03]);
  part(g, "ekran", grp(box(0.03, 0.002, 0.02, M.dark, 0, 0.0415, 0), rotX(screen(0.027, 0.017, "spo2", 0, 0.0427, 0), -Math.PI / 2)), [0, 0.06, 0]);
  part(g, "kart", box(0.05, 0.0015, 0.03, M.pcb, 0, 0.004, 0), [0, -0.05, 0]);
  part(g, "pil", grp(rotZ(cyl(0.005, 0.005, 0.044, M.yellow, 0, 0.009, -0.008, 14)), rotZ(cyl(0.005, 0.005, 0.044, M.yellow, 0, 0.009, 0.008, 14))), [0, -0.07, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

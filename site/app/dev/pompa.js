// MODÜL 8 · Şırınga pompası.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, rotZ, screen, part, grp } from "./lib.js";

export const info = { ad: "Şırınga (infüzyon) pompası", modul: 8, klinikte: "İlacı damar yoluna saatte birkaç mililitre gibi küçük ve sabit hızla verir.", parts: {
  govde: ["Gövde", "Motoru ve kartı taşır."], ekran: ["Ekran", "Akış hızını ve verilen hacmi gösterir."], siringa: ["Şırınga", "İlacı taşır. Modelde sadece su kullanılır (B1 kural 5)."],
  piston: ["Piston", "İtildikçe sıvıyı şırıngadan çıkarır."], itici_blok: ["İtici blok", "Pistonu mil hareketiyle iter."],
  mil: ["Vidalı mil", "Motorun dönüşünü doğrusal harekete çevirir."], step_motor: ["Step motor", "Küçük ve sayılabilir adımlarla döner. Hızı hassas ayarlar."],
  kuvvet_sensoru: ["Kuvvet sensörü", "İtme kuvveti artarsa tıkanma (oklüzyon) alarmı verir."], kelepce: ["Kelepçe", "Şırıngayı yerinde tutar."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", box(0.32, 0.12, 0.14, M.white, 0, 0.06, 0, 0.02), [0, 0, -0.1]);
  part(g, "ekran", grp(box(0.09, 0.05, 0.006, M.dark, -0.09, 0.08, 0.071), screen(0.084, 0.044, "pump", -0.09, 0.08, 0.0745)), [0, 0, 0.08]);
  part(g, "siringa", grp(rotZ(cyl(0.014, 0.014, 0.16, M.clear, 0.03, 0.14, 0.03, 28)), rotZ(cyl(0.012, 0.012, 0.1, M.water, 0.0, 0.14, 0.03, 24)), box(0.004, 0.05, 0.04, M.clear, -0.05, 0.14, 0.03), rotZ(cyl(0.003, 0.003, 0.03, M.clear, 0.125, 0.14, 0.03, 10))), [0, 0.12, 0.06]);
  part(g, "piston", grp(rotZ(cyl(0.004, 0.004, 0.08, M.white, -0.09, 0.14, 0.03, 10)), rotZ(cyl(0.013, 0.013, 0.004, M.rubber, -0.05, 0.14, 0.03, 20))), [-0.06, 0.12, 0.06]);
  part(g, "itici_blok", box(0.03, 0.06, 0.05, M.grey, -0.14, 0.135, 0.03, 0.006), [-0.1, 0.12, 0.04]);
  part(g, "mil", rotZ(cyl(0.004, 0.004, 0.2, M.steel, -0.04, 0.09, -0.03, 12)), [0, 0.06, -0.12]);
  part(g, "step_motor", box(0.042, 0.042, 0.042, M.dark, 0.1, 0.06, -0.03, 0.004), [0.12, 0, -0.12]);
  part(g, "kuvvet_sensoru", box(0.012, 0.012, 0.012, M.yellow, -0.13, 0.12, 0.03), [-0.14, 0.06, 0.1]);
  part(g, "kelepce", box(0.03, 0.01, 0.04, M.blue, 0.03, 0.162, 0.03, 0.003), [0, 0.18, 0.06]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

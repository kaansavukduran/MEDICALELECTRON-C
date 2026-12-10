// MODÜL 10 · Defibrilatör (sadece eğitim; yüksek gerilim parçaları kesitte gösterilir).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, rotX, screen, part, grp } from "./lib.js";

export const info = { ad: "Defibrilatör", modul: 10, klinikte: "Kalp ritmi ölümcül biçimde bozulunca (VF, nabızsız VT) kalbe kontrollü elektrik şoku verir. Bu depoda sadece yazılımla öğrenilir.", parts: {
  govde: ["Gövde", "Tüm bileşenleri taşır."], ekran: ["Ekran", "Ritmi ve seçilen enerjiyi (joule) gösterir."], enerji_dugmesi: ["Enerji ve şok düğmeleri", "Enerjiyi seçer, kondansatörü doldurur, şoku verir."],
  "kaşıklar": ["Kaşıklar", "Göğse konulan metal plakalar. Ritmi okur ve şoku iletir."], kondansator: ["Kondansatör", "Enerjiyi depolar ve çok kısa sürede boşaltır. Gerçek cihazda binlerce volt taşır."],
  yuksek_gerilim_karti: ["Yüksek gerilim kartı", "Pil voltajını yükseltir ve bifazik dalga şeklini üretir."], pil: ["Pil", "Cihazı şebekeden bağımsız çalıştırır."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", box(0.32, 0.22, 0.22, M.orange, 0, 0.11, 0, 0.03), [0, 0, -0.1]);
  part(g, "ekran", grp(box(0.17, 0.11, 0.008, M.dark, -0.05, 0.15, 0.111), screen(0.16, 0.1, "defib", -0.05, 0.15, 0.116)), [0, 0.05, 0.12]);
  part(g, "enerji_dugmesi", grp(rotX(cyl(0.025, 0.025, 0.012, M.dark, 0.1, 0.16, 0.112, 28)), rotX(cyl(0.012, 0.012, 0.01, M.red, 0.1, 0.08, 0.112, 20))), [0.06, 0, 0.12]);
  part(g, "kaşıklar", grp(box(0.07, 0.03, 0.1, M.dark, -0.08, 0.235, -0.02, 0.01), box(0.07, 0.03, 0.1, M.dark, 0.08, 0.235, -0.02, 0.01), box(0.065, 0.004, 0.09, M.steel, -0.08, 0.218, -0.02), box(0.065, 0.004, 0.09, M.steel, 0.08, 0.218, -0.02)), [0, 0.16, 0]);
  part(g, "kondansator", cyl(0.04, 0.04, 0.12, M.dark, 0.08, 0.1, -0.03, 28), [0.22, 0, 0]);
  part(g, "yuksek_gerilim_karti", box(0.14, 0.004, 0.14, M.pcb, -0.05, 0.06, -0.02), [-0.22, 0, 0]);
  part(g, "pil", box(0.12, 0.05, 0.08, M.dark, -0.06, 0.03, -0.05, 0.006), [-0.15, -0.08, -0.12]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

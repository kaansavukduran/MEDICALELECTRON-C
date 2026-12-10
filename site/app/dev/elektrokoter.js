// MODÜL 15 · Elektrokoter (sadece kesit; enerji veren cihaz modeli yapılmaz).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, rotZ, screen, part, grp } from "./lib.js";

export const info = { ad: "Elektrokoter", modul: 15, klinikte: "Yüksek frekanslı akımla dokuyu keser ve kanamayı durdurur. Enerji veren cihaz olduğu için bu depoda sadece kesit figürü vardır (B1 kural 3).", parts: {
  jenerator: ["Jeneratör", "Yüksek frekanslı akım üretir."], ekran: ["Ekran", "Kesme ve pıhtılaştırma gücünü gösterir."], aktif_kalem: ["Aktif kalem", "Akımı küçük bir noktada dokuya verir."],
  kalem_kablosu: ["Kalem kablosu", "Kalemi jeneratöre bağlar."], donus_elektrodu: ["Dönüş elektrodu", "Hastaya yapıştırılan geniş plaka. Akımı geniş alandan geri toplar, yanığı önler."],
  guc_karti: ["Güç kartı", "Akımı üretir ve sınırlar."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "jenerator", box(0.36, 0.14, 0.4, M.white, 0, 0.07, 0, 0.02), [0, 0, -0.15]);
  part(g, "ekran", grp(box(0.18, 0.07, 0.006, M.dark, -0.05, 0.08, 0.201), screen(0.17, 0.06, "default", -0.05, 0.08, 0.205)), [0, 0.05, 0.12]);
  part(g, "aktif_kalem", grp(rotZ(cyl(0.008, 0.006, 0.18, M.blue, 0.3, 0.02, 0.25, 14), Math.PI / 2.2), rotZ(cyl(0.001, 0.001, 0.03, M.steel, 0.4, 0.02, 0.25, 6))), [0.15, 0.05, 0.1]);
  part(g, "kalem_kablosu", tube([[0.12, 0.06, 0.2], [0.16, 0.04, 0.26], [0.22, 0.03, 0.26], [0.2, 0.02, 0.25]], 0.003, M.cableGrey), [0.08, 0, 0.05]);
  part(g, "donus_elektrodu", grp(box(0.12, 0.004, 0.18, M.grey, -0.3, 0.002, 0.25, 0.01), tube([[-0.12, 0.05, 0.2], [-0.2, 0.03, 0.22], [-0.28, 0.01, 0.24]], 0.003, M.cableGrey)), [-0.15, 0, 0.1]);
  part(g, "guc_karti", box(0.3, 0.004, 0.3, M.pcb, 0, 0.04, -0.02), [0, 0.18, -0.1]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

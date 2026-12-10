// MODÜL 4 · Elektronik steteskop.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, part, grp } from "./lib.js";

export const info = { ad: "Elektronik steteskop", modul: 4, klinikte: "Hekim kalp, akciğer ve bağırsak seslerini dinler. Elektronik model sesi yükseltir ve kaydeder.", parts: {
  gogus_basligi: ["Göğüs başlığı", "Deriye değen metal başlık. Sesi toplar."], diyafram: ["Diyafram", "Deri titreşimini havaya aktaran ince zar."],
  mikrofon: ["Mikrofon", "Sesi elektrik sinyaline çevirir. MODÜL 4'te INMP441 MEMS mikrofon kullanılır."],
  "yukselteç": ["Yükselteç ve filtre", "Sinyali büyütür, gürültüyü azaltır."], hortum: ["Hortum", "Sesi kulaklığa taşır."], kulaklik: ["Kulaklık", "Sesi hekimin kulağına iletir."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "gogus_basligi", cyl(0.024, 0.026, 0.014, M.steel, 0, 0.007, 0, 36), [0, -0.03, 0]);
  part(g, "diyafram", cyl(0.023, 0.023, 0.002, M.dark, 0, 0.0005, 0, 36), [0, -0.06, 0]);
  part(g, "mikrofon", cyl(0.004, 0.004, 0.003, M.chip, 0, 0.012, 0, 16), [0.04, 0, 0]);
  part(g, "yukselteç", box(0.03, 0.012, 0.018, M.dark, 0, 0.11, 0, 0.004), [0.06, 0, 0]);
  part(g, "hortum", tube([[0, 0.014, 0], [0, 0.06, 0], [0, 0.104, 0], [0, 0.12, 0], [0, 0.2, 0], [0, 0.26, 0]], 0.004, M.black), [0, 0, 0]);
  part(g, "kulaklik", grp(tube([[0, 0.26, 0], [-0.03, 0.3, 0], [-0.06, 0.36, 0], [-0.07, 0.4, 0.01]], 0.0025, M.steel), tube([[0, 0.26, 0], [0.03, 0.3, 0], [0.06, 0.36, 0], [0.07, 0.4, 0.01]], 0.0025, M.steel), cyl(0.006, 0.004, 0.01, M.rubber, -0.07, 0.405, 0.01, 12), cyl(0.006, 0.004, 0.01, M.rubber, 0.07, 0.405, 0.01, 12)), [0, 0.06, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

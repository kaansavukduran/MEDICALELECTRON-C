// MODÜL 11 · Ultrason cihazı (araba tipi).
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, wheels, screen, part, grp } from "./lib.js";

export const info = { ad: "Ultrason cihazı", modul: 11, klinikte: "Yüksek frekanslı ses dalgasıyla organların görüntüsünü oluşturur. Radyasyon kullanmaz.", parts: {
  araba: ["Araba", "Cihazı taşır."], isleme_unitesi: ["İşleme ünitesi", "Yankıları görüntüye çevirir (hüzme oluşturma)."], kontrol_paneli: ["Kontrol paneli", "Derinlik, kazanç ve mod ayarı."],
  ekran: ["Ekran", "B-mod görüntüyü gösterir."], prob: ["Prob (dönüştürücü)", "Ses dalgası gönderir ve yankıyı alır. İçinde yüzlerce piezoelektrik eleman vardır."],
  prob_kablosu: ["Prob kablosu", "Her elemanın sinyalini ayrı taşır."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "araba", grp(wheels(0.44, 0.5), box(0.5, 0.06, 0.56, M.grey, 0, 0.12, 0, 0.02), box(0.14, 0.55, 0.14, M.white, 0, 0.42, -0.08, 0.03)), [0, -0.25, 0]);
  part(g, "isleme_unitesi", box(0.42, 0.2, 0.36, M.white, 0, 0.26, 0, 0.03), [0, 0, -0.35]);
  part(g, "kontrol_paneli", grp(box(0.55, 0.06, 0.38, M.white, 0, 0.73, 0.05, 0.03), box(0.3, 0.012, 0.12, M.grey, 0, 0.766, 0.14, 0.004), cyl(0.03, 0.03, 0.02, M.dark, 0.18, 0.77, 0.05, 24)), [0, 0.15, 0.15]);
  part(g, "ekran", grp(box(0.02, 0.32, 0.02, M.zinc, 0, 0.9, -0.1), box(0.46, 0.3, 0.03, M.dark, 0, 1.12, -0.1, 0.01), screen(0.42, 0.26, "us", 0, 1.12, -0.084)), [0, 0.3, 0]);
  const probe = grp(box(0.03, 0.09, 0.05, M.white, 0.25, 0.8, 0.0, 0.012), box(0.032, 0.012, 0.052, M.dark, 0.25, 0.75, 0.0, 0.004));
  part(g, "prob", probe, [0.25, 0.15, 0.1]);
  part(g, "prob_kablosu", tube([[0.25, 0.85, 0.0], [0.3, 0.9, -0.05], [0.33, 0.7, -0.12], [0.24, 0.4, -0.15], [0.2, 0.3, -0.18]], 0.005, M.cableGrey), [0.15, 0, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

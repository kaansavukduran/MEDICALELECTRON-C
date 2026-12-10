// MODÜL 6 · Hasta başı monitörü, duvar kolunda.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, cyl, tube, screen, part, grp } from "./lib.js";

export const info = { ad: "Hasta başı monitörü", modul: 6, klinikte: "Yoğun bakımda EKG, SpO2, solunum ve kan basıncını sürekli izler. Değer sınır dışına çıkınca alarm verir.", parts: {
  kol: ["Duvar kolu", "Monitörü yatağın yanında tutar."], kasa: ["Kasa", "Elektroniği taşır."], ekran: ["Ekran", "Eğrileri ve sayıları gösterir."],
  alarm_isigi: ["Alarm ışığı", "Alarm önceliğini renkle gösterir: kırmızı yüksek, sarı orta."], hoparlor: ["Hoparlör", "Alarm sesini verir."],
  olcum_modulleri: ["Ölçüm modülleri", "EKG, SpO2 ve basınç ölçüm devreleri. Takılıp çıkarılabilir."], guc_ve_pil: ["Güç kaynağı ve pil", "Elektrik kesilince izlemeyi sürdürür."],
  hasta_kablolari: ["Hasta kabloları", "Sensörleri monitöre bağlar."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "kol", grp(cyl(0.03, 0.03, 1.35, M.zinc, 0, 0.675, 0, 18), box(0.25, 0.04, 0.05, M.zinc, 0.1, 1.35, 0, 0.01)), [0, 0, 0]);
  part(g, "kasa", box(0.4, 0.3, 0.1, M.white, 0.25, 1.5, 0, 0.025), [0, 0, -0.18]);
  part(g, "ekran", grp(box(0.34, 0.22, 0.008, M.dark, 0.23, 1.5, 0.052), screen(0.32, 0.2, "monitor", 0.23, 1.5, 0.057)), [0, 0, 0.18]);
  part(g, "alarm_isigi", box(0.16, 0.02, 0.05, M.ledRed, 0.25, 1.66, 0, 0.008), [0, 0.12, 0]);
  part(g, "hoparlor", box(0.03, 0.1, 0.004, M.black, 0.43, 1.48, 0.051), [0.12, 0, 0.05]);
  part(g, "olcum_modulleri", grp(box(0.06, 0.22, 0.08, M.grey, 0.48, 1.5, -0.005, 0.008), box(0.02, 0.04, 0.02, M.blue, 0.515, 1.55, 0.02), box(0.02, 0.04, 0.02, M.red, 0.515, 1.49, 0.02), box(0.02, 0.04, 0.02, M.yellow, 0.515, 1.43, 0.02)), [0.18, 0, 0]);
  part(g, "guc_ve_pil", box(0.2, 0.12, 0.04, M.dark, 0.25, 1.46, -0.07, 0.008), [0, -0.05, -0.3]);
  part(g, "hasta_kablolari", grp(tube([[0.515, 1.55, 0.03], [0.56, 1.3, 0.1], [0.5, 1.0, 0.3], [0.4, 0.75, 0.5]], 0.005, M.blue), tube([[0.515, 1.49, 0.03], [0.57, 1.25, 0.06], [0.55, 0.95, 0.25], [0.48, 0.74, 0.45]], 0.005, M.red)), [0.1, 0, 0.1]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

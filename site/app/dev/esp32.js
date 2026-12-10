// MODÜL 0 · ESP32 DevKit V1 geliştirme kartı.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
import * as THREE from "three";
import { M, box, part, grp } from "./lib.js";

export const info = { ad: "ESP32 DevKit V1 kartı", modul: 0, klinikte: "Bu depodaki her eğitim modelinin beyni. Ölçer, hesaplar, Wi-Fi ve Bluetooth ile veri gönderir.", parts: {
  kart: ["Devre kartı", "Bileşenleri ve bakır yolları taşır."], modul: ["ESP32 modülü", "İşlemci, bellek ve radyo. Metal kapak gürültüyü azaltır."], anten: ["Anten", "Wi-Fi ve Bluetooth sinyalini yayar."],
  usb_soketi: ["USB soketi", "Program yükleme ve seri port. Vücuda bağlıyken takılı olmaz (B1 kural 2)."], usb_cipi: ["USB-seri çipi", "USB'yi işlemcinin seri portuna çevirir (CP210x veya CH340)."],
  regulator: ["Voltaj regülatörü", "5 V girişi 3,3 V'a indirir."], dugmeler: ["BOOT ve EN düğmeleri", "EN yeniden başlatır. BOOT program yükleme moduna geçirir."],
  led: ["Mavi LED", "GPIO 2'ye bağlıdır. İlk program bu LED'i yakar."], pinler: ["Pin header", "38 bacak: güç, toprak, GPIO, ADC girişleri."] } };

export function build() {
  const g = new THREE.Group();
  part(g, "kart", box(0.028, 0.0016, 0.052, M.black, 0, 0.0108, 0), [0, 0, 0]);
  part(g, "modul", grp(box(0.018, 0.0008, 0.025, M.blue, 0, 0.0119, -0.0105), box(0.016, 0.0028, 0.017, M.steel, 0, 0.0131, -0.007)), [0, 0.03, -0.02]);
  part(g, "anten", box(0.016, 0.0002, 0.006, M.gold, 0, 0.0124, -0.021), [0, 0.04, -0.04]);
  part(g, "usb_soketi", box(0.008, 0.003, 0.006, M.steel, 0, 0.0131, 0.0245), [0, 0.02, 0.03]);
  part(g, "usb_cipi", box(0.005, 0.001, 0.005, M.chip, 0.004, 0.0121, 0.013), [0.02, 0.02, 0.01]);
  part(g, "regulator", box(0.0065, 0.0016, 0.0035, M.chip, -0.006, 0.0124, 0.016), [-0.02, 0.02, 0.01]);
  part(g, "dugmeler", grp(box(0.004, 0.0015, 0.003, M.zinc, -0.009, 0.0123, 0.021), box(0.004, 0.0015, 0.003, M.zinc, 0.009, 0.0123, 0.021)), [0, 0.025, 0.02]);
  part(g, "led", box(0.0016, 0.0008, 0.001, M.ledBlue, 0.007, 0.012, 0.006), [0.015, 0.02, 0]);
  const pins = new THREE.Group();
  for (const x of [-0.0127, 0.0127]) for (let i = 0; i < 19; i++) { pins.add(box(0.0025, 0.0025, 0.0025, M.black, x, 0.0088, -0.0229 + i * 0.00254)); pins.add(box(0.0006, 0.0085, 0.0006, M.gold, x, 0.004, -0.0229 + i * 0.00254)); }
  part(g, "pinler", pins, [0, -0.02, 0]);
  return g;
}

// exploded-3d-q: her parça için group, mass (kg), stage, like, without, detail, make, order.
export const q = {};

// Ateşölçer simülatörü: cisim → görüş konisi → sensör → yayınım düzeltmesi → kalibrasyon → ekran.
// Hesap: ir.js (notebook ve firmware ile aynı). EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as ir from "./ir.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const ids = ["tObj", "tAmb", "epsTrue", "epsSet", "dist", "target", "gain", "offset"];
const FMT = {
  tObj: (v) => `${v.toFixed(1)} °C`, tAmb: (v) => `${v.toFixed(1)} °C`, epsTrue: (v) => v.toFixed(2), epsSet: (v) => v.toFixed(2),
  dist: (v) => `${v.toFixed(1)} cm`, target: (v) => `${v.toFixed(1)} cm`, gain: (v) => v.toFixed(3), offset: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)} °C`,
};
const SURFACES = { deri: 0.98, kap: 0.99, su: 0.96, kagit: 0.93, metal: 0.1 };

function read() {
  const p = {};
  for (const id of ids) { p[id] = Number($("#" + id).value); $("#v-" + id).textContent = FMT[id](p[id]); }
  p.fov = Number($("#fov").value);
  return p;
}

function run() {
  const p = read();
  const r = ir.reading(p);
  const spot = ir.spotDiameter(p.dist, p.fov);
  $("#screen-t").textContent = r.tCal.toFixed(1);
  $("#screen-a").textContent = `Ortam ${p.tAmb.toFixed(1)} °C`;
  const ok = Math.abs(r.error) <= 0.3;
  $("#out").innerHTML = `
    <div><span>Gerçek cisim sıcaklığı</span><b>${p.tObj.toFixed(2)} °C</b></div>
    <div><span>Sensörün ham değeri (ε = 1)</span><b>${r.tSensor.toFixed(2)} °C</b></div>
    <div><span>Yayınım düzeltmesinden sonra</span><b>${r.tEps.toFixed(2)} °C</b></div>
    <div><span>Kalibrasyondan sonra (ekran)</span><b>${r.tCal.toFixed(2)} °C</b></div>
    <div><span>Hata</span><b class="${ok ? "ok" : "bad"}">${r.error >= 0 ? "+" : ""}${r.error.toFixed(2)} °C ${ok ? "(±0,3 içinde)" : "(±0,3 dışında)"}</b></div>
    <div><span>Leke çapı · hedefin doldurduğu oran</span><b>${spot.toFixed(1)} cm · %${Math.round(r.fill * 100)}</b></div>`;

  // Grafik 1: Planck eğrileri ve sensör bandı.
  const lam = Array.from({ length: 240 }, (_, i) => 2 + i * 0.1);
  const peak = 2897.77 / (p.tObj + 273.15);
  plot($("#spec"), [
    { x: lam, y: lam.map((l) => ir.planck(l, p.tAmb) * 1e-6), color: "--anatomy-mid", label: "ortam" },
    { x: lam, y: lam.map((l) => ir.planck(l, p.tObj) * 1e-6), color: "--anatomy-red", width: 2, label: "cisim" },
  ], { xmin: 2, xmax: 26, ymin: 0, ymax: 14, xlabel: "dalga boyu (µm)", ylabel: "ışınım (W·m⁻²·sr⁻¹·µm⁻¹)", bands: [{ from: ir.BAND[0], to: ir.BAND[1], label: "sensör bandı 5,5–14 µm" }], marks: [{ at: peak, label: `tepe ${peak.toFixed(1)} µm` }] });

  // Grafik 2: hata - uzaklık eğrisi (şu anki ayarlarla).
  const ds = Array.from({ length: 120 }, (_, i) => 0.25 + i * 0.25);
  plot($("#dist-plot"), [
    { x: ds, y: ds.map((d) => ir.reading({ ...p, dist: d }).error), color: "--anatomy-blue", width: 2 },
  ], { xmin: 0, xmax: 30, ymin: -6, ymax: 1.5, xlabel: "uzaklık (cm)", ylabel: "hata (°C)", hbands: [{ from: -0.3, to: 0.3 }], marks: [{ at: p.dist, label: "şu an" }] });
}

$("#surface").addEventListener("change", (e) => { const v = SURFACES[e.target.value]; if (v) { $("#epsTrue").value = v; run(); } });
for (const id of [...ids, "fov"]) $("#" + id).addEventListener("input", run);
addEventListener("resize", run);
run();

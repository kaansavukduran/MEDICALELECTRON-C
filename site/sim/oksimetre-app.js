// Nabız oksimetre simülatörü: parmak → ışık → ham sinyal → süzgeç → atım → R oranı → SpO2 (eğitim).
// Hesap: ppg.js (notebook ve firmware ile aynı). EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as ppg from "./ppg.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const FS = 100, WIN = 6 * FS, LEN = 300;
const ids = ["hr", "spo2", "pi", "noise", "motion"];
const FMT = { hr: (v) => `${v} atım/dk`, spo2: (v) => `%${v}`, pi: (v) => `%${v.toFixed(1)}`, noise: (v) => v.toFixed(2), motion: (v) => v.toFixed(2) };

let sig = null, pos = 0, last = 0, paused = false;
const proc = new ppg.Ppg(FS);
const hist = { t: [], ir: [], red: [], p: [], thr: [], beats: [] };

function params() {
  const p = {};
  for (const id of ids) { p[id] = Number($("#" + id).value); $("#v-" + id).textContent = FMT[id](p[id]); }
  return p;
}
function regen() {
  const p = params();
  sig = ppg.synth({ seconds: LEN, fs: FS, hr: p.hr, spo2: p.spo2, pi: p.pi, noise: p.noise, motion: p.motion, seed: 7 });
}

function step() {
  if (pos >= sig.ir.length) { pos = 0; proc.reset(); for (const k in hist) hist[k] = []; }
  const finger = $("#finger").checked;
  // Parmak yoksa fotodiyot sadece ortam ışığını görür: sayı küçüktür.
  const red = finger ? sig.red[pos] : 1500, ir = finger ? sig.ir[pos] : 2000;
  const beat = proc.push(red, ir);
  const t = pos / FS;
  hist.t.push(t); hist.ir.push(ir / 1000); hist.red.push(red / 1000); hist.p.push(proc.p1); hist.thr.push(ppg.THRESHOLD * proc.amp);
  if (beat) hist.beats.push(t - 1 / FS);
  if (hist.t.length > WIN) for (const k of ["t", "ir", "red", "p", "thr"]) hist[k].shift();
  while (hist.beats.length && hist.beats[0] < hist.t[0]) hist.beats.shift();
  pos++;
}

function draw() {
  const t0 = hist.t[0] ?? 0, t1 = t0 + WIN / FS;
  // OLED
  let big, line2;
  if (!proc.finger) { big = "--"; line2 = "PARMAĞINI KOY"; }
  else if (!proc.hr) { big = "--"; line2 = "BEKLE / ZAYIF SİNYAL"; }
  else { big = Math.round(proc.hr); line2 = `SpO2* ${Math.round(proc.spo2)}  PI ${proc.pi.toFixed(1)}`; }
  $("#screen-hr").textContent = big;
  $("#screen-l2").textContent = line2;

  const ints = proc.intervals.map((v) => (v / FS).toFixed(2)).join(" · ") || "-";
  const state = !proc.finger ? "Parmak yok (IR < 30000). Hesap sıfırlandı." : proc.hr ? "Aralıklar düzenli. Değer gösteriliyor." : proc.intervals.length < 3 ? "İlk atımlar toplanıyor." : "Aralıklar düzensiz. Yanlış sayı yerine değer gösterilmiyor.";
  $("#out").innerHTML = `
    <div><span>IR ışığın sabit kısmı (DC)</span><b>${Math.round(proc.dcI)}</b></div>
    <div><span>Kırmızı ışığın sabit kısmı (DC)</span><b>${Math.round(proc.dcR)}</b></div>
    <div><span>Son atım aralıkları (s)</span><b>${ints}</b></div>
    <div><span>R oranı (son 4 atım ortalaması)</span><b>${proc.r ? proc.r.toFixed(3) : "-"}</b></div>
    <div><span>Ayarlanan gerçek nabız · SpO2</span><b>${$("#hr").value} · %${$("#spo2").value}</b></div>
    <div><span>Durum</span><b class="${proc.hr ? "ok" : "bad"}">${state}</b></div>`;

  const lo = (a) => Math.min(...a), hi = (a) => Math.max(...a);
  if (hist.t.length > 2) {
    // Her renk kendi ortalamasına göre yüzde olarak çizilir. Böylece küçük AC kısmı görünür.
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const mi = mean(hist.ir), mr = mean(hist.red);
    const yi = hist.ir.map((v) => (100 * (v - mi)) / mi), yr = hist.red.map((v) => (100 * (v - mr)) / mr);
    const ra = Math.max(0.5, hi([...yi, ...yr].map(Math.abs)) * 1.15);
    plot($("#raw"), [
      { x: hist.t, y: yi, color: "--anatomy-strong", width: 1.6 },
      { x: hist.t, y: yr, color: "--anatomy-red", width: 1.6 },
    ], { xmin: t0, xmax: t1, ymin: -ra, ymax: ra, xlabel: "zaman (s)", ylabel: "ışık değişimi (ortalamaya göre %)", digits: 1 });
    const pa = Math.max(10, hi(hist.p.map(Math.abs)) * 1.2);
    plot($("#pulse"), [
      { x: hist.t, y: hist.thr, color: "--anatomy-mid", dash: [4, 4] },
      { x: hist.t, y: hist.p, color: "--anatomy-blue", width: 2 },
    ], { xmin: t0, xmax: t1, ymin: -pa, ymax: pa, xlabel: "zaman (s)", ylabel: "süzülmüş, ters çevrilmiş IR", digits: 0, marks: hist.beats.map((b) => ({ at: b, color: "--anatomy-green" })) });
  }
  const R = Array.from({ length: 60 }, (_, i) => 0.3 + i * 0.025);
  plot($("#rcurve"), [{ x: R, y: R.map(ppg.spo2FromR), color: "--anatomy-blue", width: 2 }],
    { xmin: 0.3, xmax: 1.8, ymin: 60, ymax: 102, xlabel: "R", ylabel: "SpO2 (%)", digits: 0, marks: proc.r ? [{ at: proc.r, label: `R = ${proc.r.toFixed(2)}` }] : [] });
}

function loop(now) {
  if (!paused) {
    const n = Math.min(30, Math.round(((now - last) / 1000) * FS * Number($("#speed").value)));
    for (let i = 0; i < n; i++) step();
    if (n > 0) draw();
  }
  last = now;
  requestAnimationFrame(loop);
}

for (const id of ids) $("#" + id).addEventListener("input", regen);
$("#finger").addEventListener("change", draw);
$("#pause").addEventListener("click", (e) => { paused = !paused; e.target.textContent = paused ? "Sürdür" : "Durdur"; });
$("#preset").addEventListener("change", (e) => {
  const P = { temiz: [72, 97, 2, 0, 0], kosu: [150, 96, 3, 0.2, 0], hareket: [80, 97, 2, 0.1, 0.8], soguk: [65, 95, 0.3, 0.3, 0], dusuk: [90, 84, 1.5, 0.1, 0] }[e.target.value];
  if (!P) return;
  ids.forEach((id, i) => ($("#" + id).value = P[i]));
  regen();
});
addEventListener("resize", draw);
regen();
for (let i = 0; i < WIN; i++) step();
draw();
requestAnimationFrame((t) => { last = t; loop(t); });

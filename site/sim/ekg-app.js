// EKG simülatörü: kalp → elektrot → gürültü → süzgeç → Pan-Tompkins → kalp hızı.
// Hesap: ecg.js (notebook ve firmware ile aynı). EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as ecg from "./ecg.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const SR = ecg.FS, WIN = 5 * SR, LEN = 600;
const ids = ["hr", "mains", "wander", "emg"];
const FMT = { hr: (v) => `${v} atım/dk`, mains: (v) => `${v.toFixed(2)} mV`, wander: (v) => `${v.toFixed(2)} mV`, emg: (v) => `${v.toFixed(2)} mV` };

let beats = [], pos = 0, last = 0, paused = false, rnd = ecg.lcg(1), P = {};
let proc = new ecg.PanTompkins(SR, true);
const hist = { t: [], raw: [], disp: [], mwi: [], thr: [], r: [] };

function params() {
  for (const id of ids) { P[id] = Number($("#" + id).value); $("#v-" + id).textContent = FMT[id](P[id]); }
  P.rhythm = $("#rhythm").value;
}
function regen() {
  params();
  beats = ecg.beatTimes(LEN, P.hr, P.rhythm === "duzensiz" ? 0.2 : 0, P.rhythm === "ves" ? 5 : 0, 7);
}

function step() {
  if (pos >= LEN * SR) { pos = 0; proc = new ecg.PanTompkins(SR, $("#notch").checked); for (const k in hist) hist[k] = []; }
  const t = pos / SR, off = $("#off").checked;
  let x = ecg.ecgAt(t, beats, P.hr) + P.mains * Math.sin(2 * Math.PI * 50 * t) + P.wander * Math.sin(2 * Math.PI * 0.3 * t) + P.emg * rnd();
  if (off) x = 0; // AD8232 elektrot çıkınca firmware 0 gönderir
  proc.notchOn = $("#notch").checked;
  const beat = proc.push(x);
  hist.t.push(t); hist.raw.push(x); hist.disp.push(proc.disp); hist.mwi.push(proc.mwi); hist.thr.push(proc.thr1);
  if (beat) hist.r.push(proc.rIndex / SR);
  if (hist.t.length > WIN) for (const k of ["t", "raw", "disp", "mwi", "thr"]) hist[k].shift();
  while (hist.r.length && hist.r[0] < hist.t[0]) hist.r.shift();
  pos++;
}

function draw() {
  const off = $("#off").checked, t0 = hist.t[0] ?? 0, t1 = t0 + WIN / SR;
  $("#screen-hr").textContent = off ? "--" : proc.hr ? Math.round(proc.hr) : "--";
  $("#screen-l2").textContent = off ? "ELEKTROT ÇIKTI" : proc.n < proc.learn ? "Öğreniyor (2 s)" : proc.hr ? "kalp hızı /dk" : "Ölçülüyor...";
  const rr = proc.rr.map((v) => (v / SR).toFixed(2)).join(" · ") || "-";
  $("#out").innerHTML = `
    <div><span>Son RR aralıkları (s)</span><b>${rr}</b></div>
    <div><span>SPKI (QRS tepe düzeyi)</span><b>${proc.spki.toExponential(2)}</b></div>
    <div><span>NPKI (gürültü tepe düzeyi)</span><b>${proc.npki.toExponential(2)}</b></div>
    <div><span>EŞİK1</span><b>${proc.thr1.toExponential(2)}</b></div>
    <div><span>Ayarlanan kalp hızı</span><b>${P.hr} atım/dk</b></div>`;
  if (hist.t.length < 3) return;
  const series = [{ x: hist.t, y: hist.disp, color: "--anatomy-green", width: 1.8 }];
  if ($("#showraw").checked) series.unshift({ x: hist.t, y: hist.raw, color: "--anatomy-mid", width: 1 });
  plot($("#mon"), series, { xmin: t0, xmax: t1, ymin: -1, ymax: 1.6, xlabel: "zaman (s)", ylabel: "mV", marks: hist.r.map((r) => ({ at: r, color: "--anatomy-red" })) });
  const top = Math.max(1e-6, ...hist.mwi) * 1.15;
  plot($("#pt"), [
    { x: hist.t, y: hist.thr, color: "--anatomy-red", dash: [4, 4] },
    { x: hist.t, y: hist.mwi, color: "--anatomy-blue", width: 1.8 },
  ], { xmin: t0, xmax: t1, ymin: 0, ymax: top, xlabel: "zaman (s)", ylabel: "kayan pencere (MWI)", digits: 4 });
}

function loop(now) {
  if (!paused) {
    const n = Math.min(60, Math.round(((now - last) / 1000) * SR * Number($("#speed").value)));
    for (let i = 0; i < n; i++) step();
    if (n > 0) draw();
  }
  last = now;
  requestAnimationFrame(loop);
}

for (const id of ids) $("#" + id).addEventListener("input", regen);
$("#rhythm").addEventListener("change", regen);
for (const id of ["notch", "off", "showraw"]) $("#" + id).addEventListener("change", draw);
$("#pause").addEventListener("click", (e) => { paused = !paused; e.target.textContent = paused ? "Sürdür" : "Durdur"; });
addEventListener("resize", draw);
regen();
for (let i = 0; i < WIN; i++) step();
draw();
requestAnimationFrame((t) => { last = t; loop(t); });

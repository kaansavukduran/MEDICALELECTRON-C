// Elektronik steteskop simülatörü: kalp sesi → süzgeç → zarf → S1/S2 → kalp hızı; canlı spektrogram.
// Hesap: pcg.js (notebook ve firmware ile aynı). EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as pcg from "./pcg.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const SR = pcg.FS, WIN = 4 * SR, NFFT = 256, HOP = 32, FMAX = 300;
const ids = ["hr", "murmur", "breath", "noise"];
const FMT = { hr: (v) => `${v} atım/dk`, murmur: (v) => v.toFixed(2), breath: (v) => v.toFixed(2), noise: (v) => v.toFixed(2) };

let pos = 0, last = 0, paused = false, rnd = pcg.lcg(5), P = {};
let proc = new pcg.Pcg(SR);
const hist = { t: [], x: [], et: [], env: [], ev: [] };
const ring = new Float64Array(NFFT);
let ringN = 0;

function params() { for (const id of ids) { P[id] = Number($("#" + id).value); $("#v-" + id).textContent = FMT[id](P[id]); } }

// Basit FFT (radix-2, yerinde). Spektrogram için.
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(a * k), s = Math.sin(a * k), ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, vi = re[i + k + len / 2] * s + im[i + k + len / 2] * c;
        re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
      }
  }
}
const hann = Float64Array.from({ length: NFFT }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (NFFT - 1)));
const BINS = Math.ceil((FMAX * NFFT) / SR);

// Spektrogram: her HOP örnekte bir sütun. Canvas sola kayar.
const sp = $("#spec"), sg = sp.getContext("2d");
function specColumn() {
  const re = new Float64Array(NFFT), im = new Float64Array(NFFT);
  for (let i = 0; i < NFFT; i++) re[i] = ring[(ringN + i) % NFFT] * hann[i];
  fft(re, im);
  const w = sp.width, h = sp.height, cw = Math.max(1, Math.round(w / (WIN / HOP)));
  sg.drawImage(sp, -cw, 0);
  for (let b = 0; b < BINS; b++) {
    const db = 10 * Math.log10(re[b] * re[b] + im[b] * im[b] + 1e-9);
    const v = Math.max(0, Math.min(1, (db + 6) / 42));
    sg.fillStyle = `hsl(${30 + 30 * v},90%,${4 + 60 * v}%)`;
    const y0 = h - ((b + 1) * h) / BINS;
    sg.fillRect(w - cw, y0, cw, h / BINS + 1);
  }
}
function sizeSpec() {
  if (sp.width === sp.clientWidth && sp.height === sp.clientHeight) return; // boyut aynıysa çizim korunur
  sp.width = sp.clientWidth; sp.height = sp.clientHeight; sg.fillStyle = "#000"; sg.fillRect(0, 0, sp.width, sp.height);
}

function sample(t, r) {
  const [r1, r2, r3] = r;
  return pcg.heartAt(t, P.hr, P.murmur, r3) + P.breath * r2 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * t)) + P.noise * r1;
}
function step() {
  const t = pos / SR, r = [rnd(), rnd(), rnd()];
  const x = sample(t, r);
  const ev = proc.push(x);
  hist.t.push(t); hist.x.push(x);
  if (proc.n % pcg.DECIM === 0) { hist.et.push(t); hist.env.push(proc.env); }
  if (ev) hist.ev.push([(proc.labelIdx + proc.delay) / SR, proc.label]); // ekranda zarfın tepesine konur
  if (hist.t.length > WIN) { hist.t.shift(); hist.x.shift(); }
  while (hist.et.length && hist.et[0] < hist.t[0]) { hist.et.shift(); hist.env.shift(); }
  while (hist.ev.length && hist.ev[0][0] < hist.t[0]) hist.ev.shift();
  ring[ringN] = x; ringN = (ringN + 1) % NFFT;
  if (pos % HOP === 0) specColumn();
  pos++;
}

function draw() {
  const t0 = hist.t[0] ?? 0, t1 = t0 + WIN / SR;
  const lastEv = hist.ev[hist.ev.length - 1];
  $("#screen-hr").textContent = proc.hr ? Math.round(proc.hr) : "--";
  $("#screen-l2").textContent = proc.j < proc.learn ? "Öğreniyor (1 s)" : lastEv && pos / SR - lastEv[0] < 0.4 ? (lastEv[1] === 1 ? "S1" : "S2") : "";
  const sys = pcg.systole(P.hr);
  $("#out").innerHTML = `
    <div><span>Sistol (S1 → S2)</span><b>${sys.toFixed(2)} s</b></div>
    <div><span>Diyastol (S2 → S1)</span><b>${(60 / P.hr - sys).toFixed(2)} s</b></div>
    <div><span>Diyastol / sistol</span><b>${((60 / P.hr - sys) / sys).toFixed(2)}</b></div>
    <div><span>Ayarlanan kalp hızı</span><b>${P.hr} atım/dk</b></div>`;
  if (hist.t.length < 3) return;
  plot($("#wave"), [{ x: hist.t, y: hist.x, color: "--anatomy-mid", width: 0.8 }], { xmin: t0, xmax: t1, ymin: -1.6, ymax: 1.6, xlabel: "zaman (s)", ylabel: "ses (ham)" });
  const top = Math.max(1e-6, ...hist.env) * 1.2;
  plot($("#env"), [{ x: hist.et, y: hist.env, color: "--anatomy-blue", width: 2 }], { xmin: t0, xmax: t1, ymin: 0, ymax: top, xlabel: "zaman (s)", ylabel: "zarf (25–150 Hz)", digits: 2,
    marks: hist.ev.map(([at, l]) => ({ at, label: l === 1 ? "S1" : "S2", color: l === 1 ? "--anatomy-red" : "--anatomy-green" })) });
}

function loop(now) {
  if (!paused) {
    const n = Math.min(600, Math.round(((now - last) / 1000) * SR * Number($("#speed").value)));
    for (let i = 0; i < n; i++) step();
    if (n > 0) draw();
  }
  last = now;
  requestAnimationFrame(loop);
}

// Sesi dinle: şu anki ayarlarla 4 saniye. Kalp sesi kalındır (50–80 Hz): kulaklık kullan.
$("#play").addEventListener("click", () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ac = new AC(), rate = 8000, n = 4 * rate, buf = ac.createBuffer(1, n, rate), d = buf.getChannelData(0), r = pcg.lcg(11);
  for (let i = 0; i < n; i++) d[i] = 0.5 * sample(i / rate, [r(), r(), r()]);
  const src = ac.createBufferSource();
  src.buffer = buf; src.connect(ac.destination); src.start();
  src.onended = () => ac.close();
});
for (const id of ids) $("#" + id).addEventListener("input", params);
$("#pause").addEventListener("click", (e) => { paused = !paused; e.target.textContent = paused ? "Sürdür" : "Durdur"; });
addEventListener("resize", () => { sizeSpec(); draw(); });
params();
sizeSpec();
for (let i = 0; i < WIN; i++) step();
draw();
requestAnimationFrame((t) => { last = t; loop(t); });

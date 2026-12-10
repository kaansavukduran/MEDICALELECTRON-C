// Sinyal laboratuvarı: kaydırıcılar -> sinyal üret -> filtre zinciri -> zaman ve spektrum grafiği.
// Hesap: dsp.js (notebook ile aynı). EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as d from "./dsp.js";

const $ = (s) => document.querySelector(s);
const ctlIds = ["mains", "drift", "white", "f0", "hp", "lp", "fs"];
const checks = ["hpOn", "notchOn", "lpOn", "showRaw"];
const css = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();

function fmt(id, v) {
  if (id === "fs") return `${v} Hz`;
  if (id === "f0") return `${v.toFixed(2)} Hz (${Math.round(v * 60)} atım/dk)`;
  if (id === "hp" || id === "lp") return `${v} Hz`;
  return v.toFixed(2);
}

function read() {
  const o = {};
  for (const id of ctlIds) { const el = $("#" + id); o[id] = Number(el.value); $("#v-" + id).textContent = fmt(id, o[id]); }
  for (const id of checks) o[id] = $("#" + id).checked;
  return o;
}

function plot(canvas, series, { xmax, xlabel, ymin, ymax, log = false, marks = [] }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  const pad = { l: 40, r: 20, t: 10, b: 26 };
  const X = (v) => pad.l + (v / xmax) * (w - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - (v - ymin) / (ymax - ymin)) * (h - pad.t - pad.b);
  g.clearRect(0, 0, w, h);
  g.font = "11px ui-monospace, Menlo, monospace";
  g.strokeStyle = css("--anatomy-faint"); g.fillStyle = css("--anatomy-muted"); g.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const xv = (xmax * i) / 5, yv = ymin + ((ymax - ymin) * i) / 5;
    g.beginPath(); g.moveTo(X(xv), pad.t); g.lineTo(X(xv), h - pad.b); g.stroke();
    g.beginPath(); g.moveTo(pad.l, Y(yv)); g.lineTo(w - pad.r, Y(yv)); g.stroke();
    g.fillText(xv.toFixed(xmax < 10 ? 1 : 0), X(xv) - 8, h - 8);
    g.fillText(log ? yv.toFixed(0) : yv.toFixed(1), 4, Y(yv) + 4);
  }
  g.fillText(xlabel, w - pad.r - g.measureText(xlabel).width, h - pad.b - 4);
  for (const m of marks) {
    g.strokeStyle = css("--anatomy-red"); g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(X(m.at), pad.t); g.lineTo(X(m.at), h - pad.b); g.stroke(); g.setLineDash([]);
    g.fillStyle = css("--anatomy-red"); g.fillText(m.label, X(m.at) + 3, pad.t + 12);
  }
  for (const s of series) {
    g.strokeStyle = css(s.color); g.lineWidth = s.width || 1.2; g.beginPath();
    let started = false;
    for (let i = 0; i < s.x.length; i++) {
      if (s.x[i] > xmax) break;
      const yv = Math.max(ymin, Math.min(ymax, s.y[i]));
      if (!started) { g.moveTo(X(s.x[i]), Y(yv)); started = true; } else g.lineTo(X(s.x[i]), Y(yv));
    }
    g.stroke();
  }
}

function run() {
  const o = read();
  const sig = d.makeSignal({ fs: o.fs, f0: o.f0, mains: o.mains, drift: o.drift, white: o.white });
  const nyq = o.fs / 2;
  const lp = Math.min(o.lp, nyq * 0.9), hp = Math.min(o.hp, nyq * 0.5);
  const stages = d.chain({ fs: o.fs, hp, lp, hpOn: o.hpOn, notchOn: o.notchOn && 50 < nyq, lpOn: o.lpOn });
  const y = stages.length ? d.filtfilt(sig.x, stages) : Float64Array.from(sig.x);
  const edge = Math.min(sig.fs, Math.floor(sig.x.length / 4));
  const before = d.rmsBetween(sig.x, sig.clean, edge, sig.x.length - edge);
  const after = d.rmsBetween(y, sig.clean, edge, sig.x.length - edge);
  const time = [];
  if (o.showRaw) time.push({ x: sig.t, y: sig.x, color: "--anatomy-lo", width: 0.8 });
  time.push({ x: sig.t, y: sig.clean, color: "--anatomy-mid", width: 1 });
  time.push({ x: sig.t, y, color: "--anatomy-lit", width: 1.6 });
  plot($("#time"), time, { xmax: 6, xlabel: "zaman (s)", ymin: -2.5, ymax: 2.5 });
  const raw = d.spectrum(sig.x, sig.fs), out = d.spectrum(y, sig.fs);
  const db = (A) => Array.from(A, (v) => 20 * Math.log10(Math.max(v, 1e-4)));
  const marks = [];
  if (50 >= nyq) marks.push({ at: Math.min(nyq, 70) - 0.01, label: `Nyquist ${nyq} Hz: 50 Hz örtüşür` });
  plot($("#spec"), [
    { x: raw.f, y: db(raw.A), color: "--anatomy-lo", width: 0.8 },
    { x: out.f, y: db(out.A), color: "--anatomy-lit", width: 1.4 },
  ], { xmax: Math.min(70, nyq), xlabel: "frekans (Hz)", ymin: -80, ymax: 10, log: true, marks });
  const ok = after < 0.25 * before;
  $("#rms").textContent = `RMS hata: filtre öncesi ${before.toFixed(3)} · sonrası ${after.toFixed(3)} · ${ok ? "temiz" : "hâlâ gürültülü"}`;
}

for (const id of [...ctlIds, ...checks]) $("#" + id).addEventListener("input", run);
addEventListener("resize", run);
run();

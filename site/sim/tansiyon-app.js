// Tansiyon simülatörü: şişirme → kontrollü boşaltma → salınım → zarf → SYS, MAP, DIA. Güvenlik bekçisi her örnekte çalışır.
// Hesap: bp.js (notebook ve firmware ile aynı). EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as bp from "./bp.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const FS = bp.FS, INFLATE_RATE = 12, END = 40;
const ids = ["sys", "dia", "hr", "target", "rate", "noise"];
const FMT = { sys: (v) => `${v} mmHg`, dia: (v) => `${v} mmHg`, hr: (v) => `${v} atım/dk`, target: (v) => `${v} mmHg`, rate: (v) => `${v.toFixed(1)} mmHg/s`, noise: (v) => `${v.toFixed(2)} mmHg` };
let P = {}, S = null, timer = 0, speed = 1;

function params() {
  for (const id of ids) { P[id] = Number($("#" + id).value); $("#v-" + id).textContent = FMT[id](P[id]); }
  if (P.dia >= P.sys - 10) { P.dia = P.sys - 10; $("#dia").value = P.dia; $("#v-dia").textContent = FMT.dia(P.dia); }
}
function reset() {
  params();
  const map = P.dia + (P.sys - P.dia) / 3, [wh, wl] = bp.envelopeWidths(P.sys, P.dia, map);
  S = { state: "ŞİŞİRME", n: 0, p: 0, osc: new bp.Osc(FS), guard: new bp.Guard(), map, wh, wl, artifactAt: -1,
    t: [], press: [], o: [], beatP: 0, nextBeat: 0.4, beatStart: -1, result: null, maxP: 0, cap: $("#test").checked ? 999 : 180 };
  draw();
}
// Bir örnek (1/40 s) ilerler. Gerçek cihazda pompa, valf ve kol bunu fiziksel olarak yapar.
function step() {
  const t = S.n / FS;
  if (S.state === "ŞİŞİRME" || S.state === "ÖLÇÜM") {
    if (S.guard.step(S.p, t)) { S.state = S.guard.reason === 1 ? "GÜVENLİK: BASINÇ" : "GÜVENLİK: SÜRE"; }
  }
  let pulse = 0;
  if (S.state === "ŞİŞİRME") {
    const target = Math.min(P.target, S.cap);
    if (S.p < target) S.p += INFLATE_RATE / FS; else { S.state = "ÖLÇÜM"; S.dStart = t; S.pStart = S.p; }
  } else if (S.state === "ÖLÇÜM") {
    S.p -= P.rate / FS;
    if (t >= S.nextBeat) { S.beatStart = t; S.beatP = S.p; S.nextBeat += 60 / P.hr; }
    const d = t - S.beatStart;
    if (S.beatStart >= 0 && d < 0.3) {
      const w = S.beatP > S.map ? S.wh : S.wl;
      pulse = 2 * Math.exp(-(((S.beatP - S.map) / w) ** 2)) * Math.sin((Math.PI * d) / 0.3);
    }
    if (S.artifactAt >= 0 && Math.abs(t - S.artifactAt - 0.4) < 0.4) pulse += 8 * Math.sin((Math.PI * (t - S.artifactAt)) / 0.8);
    const meas = S.p + pulse + P.noise * (Math.random() - 0.5);
    S.osc.push(meas);
    if (S.p < END) { S.state = "BİTTİ"; S.result = S.osc.finish(); }
  } else if (S.state.startsWith("GÜVENLİK") || S.state === "BİTTİ") {
    S.p = Math.max(0, S.p - 40 / FS); // valf tamamen açık: manşon hızla boşalır
  }
  S.maxP = Math.max(S.maxP, S.p);
  S.t.push(t); S.press.push(S.p + pulse); S.o.push(S.state === "ÖLÇÜM" ? S.osc.osc : 0);
  S.n++;
}
function line(k, v) { return `<div><span>${k}</span><b>${v}</b></div>`; }
function draw() {
  const t1 = Math.max(10, S.t.length ? S.t[S.t.length - 1] : 0);
  plot($("#press"), [{ x: S.t, y: S.press, color: "--anatomy-blue" }], { xmin: 0, xmax: t1, ymin: 0, ymax: 260, xlabel: "zaman (s)", ylabel: "manşon basıncı (mmHg)", digits: 0,
    hbands: [{ from: 200, to: 260, color: "rgba(210,59,50,.15)" }] });
  plot($("#osc"), [{ x: S.t, y: S.o, color: "--anatomy-orange" }], { xmin: 0, xmax: t1, ymin: -2.5, ymax: 2.5, xlabel: "zaman (s)", ylabel: "salınım (mmHg)" });
  const pr = S.osc.beats.map((b) => b[0]), am = S.osc.beats.map((b) => b[1]);
  const marks = [];
  const r = S.result;
  if (r && r.ok) marks.push({ at: r.sys, label: `SYS ${r.sys.toFixed(0)}`, color: "--anatomy-red" }, { at: r.map, label: `MAP ${r.map.toFixed(0)}`, color: "--anatomy-green" }, { at: r.dia, label: `DIA ${r.dia.toFixed(0)}`, color: "--anatomy-blue" });
  plot($("#env"), [{ x: pr, y: am, color: "--anatomy-green", width: 2 }], { xmin: 30, xmax: 200, ymin: 0, ymax: 4.5, xlabel: "manşon basıncı (mmHg)", ylabel: "atım genliği (mmHg)", marks });
  let scr = "--/--", l2 = S.state;
  if (r) { scr = r.ok ? `${r.sys.toFixed(0)}/${r.dia.toFixed(0)}` : "---"; l2 = r.ok ? `OAB ${r.map.toFixed(0)} mmHg` : r.artifact ? "HAREKET – TEKRARLA" : "GEÇERSİZ – TEKRARLA"; }
  $("#screen-v").textContent = scr; $("#screen-l2").textContent = l2;
  const tt = S.t.length ? S.t[S.t.length - 1] : 0;
  $("#out").innerHTML = line("Durum", S.state) + line("Manşon basıncı", `${S.p.toFixed(1)} mmHg`) + line("En yüksek basınç", `${S.maxP.toFixed(1)} mmHg`)
    + line("Süre", `${tt.toFixed(1)} s`) + line("Bulunan atım", S.osc.beats.length) + line("Sentetik değer (gizli olmayan)", `${P.sys}/${P.dia}, MAP ${S.map.toFixed(0)}`);
}
function tick() {
  const steps = Math.round((FS / 10) * speed);
  for (let i = 0; i < steps && S.state !== "DUR"; i++) {
    step();
    if ((S.state === "BİTTİ" || S.state.startsWith("GÜVENLİK")) && S.p <= 0) { draw(); stop(); return; }
  }
  draw();
}
function start() { stop(); reset(); timer = setInterval(tick, 100); }
function stop() { clearInterval(timer); timer = 0; }

for (const id of ids) $("#" + id).addEventListener("input", () => { params(); if (!timer) reset(); });
$("#speed").addEventListener("change", (e) => { speed = Number(e.target.value); });
$("#go").addEventListener("click", start);
$("#halt").addEventListener("click", () => { if (S && (S.state === "ŞİŞİRME" || S.state === "ÖLÇÜM")) S.state = "BİTTİ"; });
$("#move").addEventListener("click", () => { if (S && S.state === "ÖLÇÜM") S.artifactAt = S.n / FS; });
$("#test").addEventListener("change", () => { if (!timer) reset(); });
speed = Number($("#speed").value);
reset();
window.addEventListener("resize", draw);

// Spirometre simülatörü: sentetik üfleme veya 3 L şırınga → sensör (dp) → sıfır, akış, hacim → FEV1, FVC, PEF ve kalite.
// Hesap: spiro.js (notebook ve firmware ile aynı). Akış-hacim ve hacim-zaman eğrisi canlı çizilir.
// Üst düzey adlar SPA ön ekiyle başlar: build-site bu dosyayı spiro.js ve plot.js ile tek betikte birleştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as sp from "./spiro.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const SPA_IDS = ["fvc", "ratio", "pef", "rise", "noise", "dur", "tube", "tamb", "pamb", "rh"];
const SPA_FMT = {
  fvc: (v) => `${v.toFixed(1)} L`, ratio: (v) => v.toFixed(2), pef: (v) => `${v.toFixed(1)} L/s`, rise: (v) => `${v.toFixed(2)} s`,
  noise: (v) => `${v.toFixed(2)} Pa`, dur: (v) => `${v.toFixed(1)} s`, tube: (v) => `%${((v - 1) * 100).toFixed(0)}`,
  tamb: (v) => `${v.toFixed(0)} °C`, pamb: (v) => `${v.toFixed(0)} hPa`, rh: (v) => `%${v.toFixed(0)}`,
};
let SPA_P = {}, SPA = null, spaTimer = 0, spaSpeed = 1, spaSeed = 1, spaGain = 1.0, spaLastCal = null;
const spaCalRows = [];

function spaParams() {
  for (const id of SPA_IDS) { SPA_P[id] = Number($("#" + id).value); $("#v-" + id).textContent = SPA_FMT[id](SPA_P[id]); }
  SPA_P.btps = sp.spBtps(SPA_P.tamb, SPA_P.pamb, SPA_P.rh);
  SPA_P.cal = $("#mode").value === "cal";
  SPA_P.r2 = $("#quad").checked ? sp.SP_R2 : 0.0;
  $("#btps-v").textContent = SPA_P.btps.toFixed(4);
  $("#gain-v").textContent = spaGain.toFixed(4);
  document.querySelectorAll(".pat").forEach((e) => { e.hidden = SPA_P.cal; });
  document.querySelectorAll(".syr").forEach((e) => { e.hidden = !SPA_P.cal; });
}
// Yeni ölçüm: sensör örnekleri baştan üretilir, model onları 100 Hz hızında tek tek alır.
function spaReset() {
  spaParams();
  spaSeed++;
  const common = { noise: SPA_P.noise, tubeK: SPA_P.tube, seed: spaSeed };
  const dp = SPA_P.cal ? sp.spSynthSyringe({ dur: SPA_P.dur, ...common }).dp
    : sp.spSynth({ fvc: SPA_P.fvc, ratio: SPA_P.ratio, pef: SPA_P.pef, rise: SPA_P.rise, cough: $("#cough").checked ? 2.5 : 0, btps: SPA_P.btps, ...common }).dp;
  // Kalibrasyonda şırıngadaki hava oda havasıdır: BTPS = 1.
  SPA = { dp, i: 0, cal: SPA_P.cal, s: new sp.SpSpiro(sp.SP_FS, sp.SP_R1, SPA_P.r2, spaGain, SPA_P.cal ? 1.0 : SPA_P.btps), res: null };
  spaDraw();
}
function spaStep() {
  if (SPA.i >= SPA.dp.length) { SPA.res = SPA.s.finish(); return; }
  if (SPA.s.push(SPA.dp[SPA.i++]) === sp.SP_DONE) SPA.res = SPA.s.res;
  if (SPA.res && SPA.cal) {
    const c = sp.spCalCheck(SPA.res.fvc);
    spaLastCal = SPA.res.small ? null : SPA.res.fvc;
    if (!SPA.res.small) spaCalRows.unshift({ dur: SPA_P.dur, peak: (sp.SP_SYRINGE_L * Math.PI) / (2 * SPA_P.dur), v: SPA.res.fvc, err: c.err, pass: c.pass, gain: spaGain, model: SPA_P.r2 > 0 ? "karesel" : "doğrusal" });
    spaCalRows.length = Math.min(spaCalRows.length, 8);
  }
}
// Eğriler: test bitince t0 ve taban noktasına göre; ölçüm sürerken başlangıç örneğine göre.
function spaCurves() {
  const s = SPA.s, r = SPA.res, fs = sp.SP_FS;
  if (r && !r.small) {
    const t = [], v = [], q = [];
    for (let k = r.kb; k <= r.ke; k++) { t.push(k / fs - r.t0); v.push(s.v[k] - r.vbase); q.push(s.q[k]); }
    return { t, v, q };
  }
  const k0 = s.kStart >= 0 ? Math.max(0, s.kStart - 5) : Math.max(0, s.q.length - 200), base = s.v[k0] || 0, t0 = s.kStart >= 0 ? s.kStart / fs : k0 / fs;
  const t = [], v = [], q = [];
  for (let k = k0; k < s.q.length; k++) { t.push(k / fs - t0); v.push(s.v[k] - base); q.push(s.q[k]); }
  return { t, v, q };
}
const spaRow = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
function spaDraw() {
  const s = SPA.s, r = SPA.res, c = spaCurves();
  // Eksen sınırları yuvarlak sayılardır: ızgara çizgileri okunaklı olur.
  const vmax = 5 * Math.ceil(Math.max(SPA.cal ? 3.5 : 5, ...c.v.map((x) => x + 0.3)) / 5), qmax = 2.5 * Math.ceil(Math.max(SPA.cal ? 10 : 12.5, ...c.q.map((x) => x + 0.5)) / 2.5);
  const tmax = 5 * Math.ceil(Math.max(SPA.cal ? SPA_P.dur + 2 : 5, c.t.length ? c.t[c.t.length - 1] : 0) / 5);
  const vt = [{ x: c.t, y: c.v, color: "--color-accent", width: 2 }], marks = [];
  if (r && !r.small && !SPA.cal) {
    const tp = r.ip / sp.SP_FS - r.t0, vp = s.v[r.ip] - r.vbase;
    vt.push({ x: [-0.2, tp + 0.4], y: [vp + r.pef * (-0.2 - tp), vp + r.pef * (0.4 - tp)], color: "--color-danger", dash: [4, 3] });
    marks.push({ at: 0, label: "t0", color: "--color-muted" }, { at: 1, label: `FEV1 ${r.fev1.toFixed(2)} L`, color: "--color-ok" });
  }
  const hb = SPA.cal ? [{ from: sp.SP_SYRINGE_L * 0.95, to: sp.SP_SYRINGE_L * 1.05, color: "rgba(111,220,157,.22)" }] : [];
  plot($("#vt"), vt, { xmin: 0, xmax: tmax, ymin: 0, ymax: vmax, xlabel: "t0'dan zaman (s)", ylabel: "hacim (L)", marks, hbands: hb });
  plot($("#fv"), [{ x: c.v, y: c.q, color: "--color-accent", width: 2 }], { xmin: 0, xmax: vmax, ymin: 0, ymax: qmax, xlabel: "hacim (L)", ylabel: "akış (L/s)",
    marks: SPA.cal ? [{ at: sp.SP_SYRINGE_L, label: "3 L", color: "--color-ok" }] : [] });
  // Ekran (OLED benzeri) ve sonuç tablosu
  const st = r ? "BİTTİ" : sp.SP_STATE_NAME[s.state];
  let big = "--", l2 = { SIFIR: "Sıfır ayarı: üfleme", BEKLE: SPA.cal ? "Şırıngayı it" : "Derin nefes al, üfle", ÜFLE: SPA.cal ? "İtiliyor" : "Sonuna kadar üfle", BİTTİ: "" }[st];
  let rows = spaRow("Durum", st) + spaRow("Sıfır kayması", `${s.offset.toFixed(2)} Pa`) + spaRow("Akış (şimdi)", `${(s.q.length ? s.q[s.q.length - 1] : 0).toFixed(2)} L/s`)
    + spaRow("Kazanç", spaGain === 1 ? "1.0000 (kalibrasyon yok)" : spaGain.toFixed(4));
  if (r && r.small) { big = "---"; l2 = "ÜFLEME YOK – TEKRARLA"; }
  else if (r && SPA.cal) {
    const k = sp.spCalCheck(r.fvc);
    big = `${r.fvc.toFixed(3)} L`; l2 = `Hata ${k.err >= 0 ? "+" : ""}${k.err.toFixed(1)}% ${k.pass ? "GEÇTİ" : "KALDI"}`;
    rows += spaRow("Ölçülen hacim", `${r.fvc.toFixed(3)} L`) + spaRow("Hata (±%5 kabul)", `${k.err.toFixed(2)} %`) + spaRow("Sonuç", k.pass ? "GEÇTİ" : "KALDI") + spaRow("Şırınga tepe akışı", `${((sp.SP_SYRINGE_L * Math.PI) / (2 * SPA_P.dur)).toFixed(1)} L/s`);
  } else if (r) {
    big = `${r.fev1.toFixed(2)}/${r.fvc.toFixed(2)}`;
    l2 = r.ok ? "Test kabul edildi" : r.slow_start ? "YAVAŞ BAŞLANGIÇ – TEKRARLA" : "ÖKSÜRÜK – TEKRARLA";
    rows += spaRow("FVC", `${r.fvc.toFixed(2)} L`) + spaRow("FEV1", `${r.fev1.toFixed(2)} L`) + spaRow("FEV1/FVC", r.ratio.toFixed(3)) + spaRow("PEF", `${r.pef.toFixed(2)} L/s`)
      + spaRow("BEV (sınır)", `${(1000 * r.bev).toFixed(0)} mL (${(1000 * Math.max(sp.SP_BEV_FRAC * r.fvc, sp.SP_BEV_MIN)).toFixed(0)} mL)`) + spaRow("Üfleme süresi", `${r.fet.toFixed(1)} s`)
      + spaRow("Bitiş", r.end_reason === 1 ? "düzlük (1 s'de < 25 mL)" : "süre veya kayıt sonu");
  } else if (s.state === sp.SP_BLOW && c.v.length) rows += spaRow("Hacim (şimdi)", `${c.v[c.v.length - 1].toFixed(2)} L`);
  $("#screen-lbl").textContent = SPA.cal ? "KALİBRASYON 3 L" : "FEV1/FVC (L)";
  $("#screen-v").textContent = big; $("#screen-l2").textContent = l2;
  $("#out").innerHTML = rows;
  $("#setgain").disabled = !(spaLastCal && SPA.cal && r);
  $("#calrows").innerHTML = spaCalRows.map((x) => `<tr><td>${x.dur.toFixed(1)} s</td><td>${x.peak.toFixed(1)}</td><td>${x.model}</td><td>${x.gain.toFixed(4)}</td><td>${x.v.toFixed(3)}</td><td>${x.err >= 0 ? "+" : ""}${x.err.toFixed(2)}</td><td class="${x.pass ? "ok" : "bad"}">${x.pass ? "GEÇTİ" : "KALDI"}</td></tr>`).join("")
    || `<tr><td colspan="7">Henüz şırınga itişi yok.</td></tr>`;
}
function spaTick() {
  const n = Math.round((sp.SP_FS / 20) * spaSpeed);
  for (let i = 0; i < n && !SPA.res; i++) spaStep();
  spaDraw();
  if (SPA.res) spaStop();
}
function spaStart() { spaStop(); spaReset(); spaTimer = setInterval(spaTick, 50); }
function spaStop() { clearInterval(spaTimer); spaTimer = 0; }

for (const id of SPA_IDS) $("#" + id).addEventListener("input", () => { spaParams(); if (!spaTimer && !SPA.res) spaReset(); });
for (const id of ["mode", "quad", "cough"]) $("#" + id).addEventListener("change", () => { spaStop(); spaLastCal = null; spaReset(); });
$("#speed").addEventListener("change", (e) => { spaSpeed = Number(e.target.value); });
$("#go").addEventListener("click", spaStart);
$("#setgain").addEventListener("click", () => {
  if (!spaLastCal) return;
  spaGain = sp.spCalGain(spaLastCal, spaGain); spaLastCal = null; // yeni kazanç = eski · 3 L / ölçülen
  spaParams(); spaDraw();
});
$("#resetgain").addEventListener("click", () => { spaGain = 1.0; spaLastCal = null; spaParams(); spaDraw(); });
spaSpeed = Number($("#speed").value);
spaReset();
window.addEventListener("resize", spaDraw);

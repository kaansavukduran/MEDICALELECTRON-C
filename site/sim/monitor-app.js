// Hasta başı monitörü simülatörü: sentetik senaryo → alarm motoru (akıllı ve ham kip birlikte) → alarm çubuğu, sayılar, eğriler.
// Hesap: alarm.js (notebook ve firmware ile aynı). Dalga biçimleri sadece görünüm içindir; alarm hesabına girmez.
// Üst düzey adlar MON ön ekiyle başlar: build-site bu dosyayı alarm.js ve plot.js ile tek betikte birleştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL.
import * as al from "./alarm.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const MON_WAVE_HZ = 100, MON_WAVE_S = 5;
const MON_PCLASS = ["", "p1", "p2", "p3"];
const MON_PCOLOR = ["", "rgba(63,209,189,.28)", "rgba(246,201,69,.32)", "rgba(255,110,100,.32)"];
const MON_TILE_RULES = { hr: [0, 1, 2, 3, 11], spo2: [4, 5, 12], temp: [6, 7, 8, 13], nibp: [9, 10] };
const MON_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let MS = null, monSpeed = 10, monRunning = false, monLast = 0, monAudio = null;

function monReset() {
  const name = $("#scen").value;
  const stream = al.alScenario(name);
  MS = { name, stream, n: stream.hr.length, t: 0, acc: 0, smart: new al.AlarmMonitor(true), raw: new al.AlarmMonitor(false),
    out: null, outRaw: null, ackPending: false, log: [], tops: [], topsRaw: [], v: null,
    wave: { x: [], ecg: [], pl: [], ph: 0, clock: 0 }, burstAt: -1e9, burstLeft: 0, lastTop: 0 };
  const f = al.alFatigue(stream);
  $("#fat-all").textContent = `Senaryonun tamamı (${MS.n} s): ham kip ${f.ham} alarm, akıllı kip ${f.akilli} alarm.`;
  monDrawAll();
}
function monVitals(t) { const v = {}; for (const k of al.AL_PARAMS) v[k] = MS.stream[k][t]; return v; }
// Bir saniye (bir tık) ilerler. İki motor aynı veriyi ve aynı onayı alır.
function monTick() {
  const t = MS.t, v = monVitals(t), ack = MS.ackPending;
  MS.ackPending = false;
  MS.out = MS.smart.step(v, t, ack);
  MS.outRaw = MS.raw.step(v, t, ack);
  MS.v = v;
  MS.tops.push(MS.out.top); MS.topsRaw.push(MS.outRaw.top);
  const o = monShown();
  for (const i of o.new) MS.log.unshift([t, i, al.AL_RULES[i][6]]);
  if (ack) MS.log.unshift([t, -1, 0]);
  MS.log.length = Math.min(MS.log.length, 8);
  MS.t++;
}
const monShown = () => ($("#smart").checked ? MS.out : MS.outRaw);
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

// ---------- Görünüm ----------
function monBands(tops) {
  const b = [];
  for (let i = 0; i < tops.length; i++) {
    if (!tops[i]) continue;
    const last = b[b.length - 1];
    if (last && last.p === tops[i] && last.to === i) last.to = i + 1; else b.push({ from: i, to: i + 1, p: tops[i] });
  }
  return b.map((x) => ({ from: x.from, to: x.to, color: MON_PCOLOR[x.p] }));
}
function monTrends() {
  const n = MS.t, x = Array.from({ length: n }, (_, i) => i), s = MS.stream, bands = monBands($("#smart").checked ? MS.tops : MS.topsRaw);
  const nz = (a) => a.slice(0, n).map((y) => (y > 0 ? y : NaN));
  plot($("#tr1"), [{ x, y: nz(s.hr), color: "--color-ok", label: "nabız" }, { x, y: nz(s.sys), color: "--color-accent", width: 2, label: "SYS" }],
    { xmin: 0, xmax: MS.n, ymin: 30, ymax: 210, xlabel: "zaman (s)", ylabel: "nabız (/dk) ve SYS (mmHg)", digits: 0, bands });
  plot($("#tr2"), [{ x, y: nz(s.spo2), color: "--color-accent" }], { xmin: 0, xmax: MS.n, ymin: 70, ymax: 100, xlabel: "zaman (s)", ylabel: "SpO2 (%)", digits: 0, bands,
    hbands: [{ from: 70, to: 85, color: "rgba(255,110,100,.10)" }, { from: 85, to: 90, color: "rgba(246,201,69,.12)" }] });
}
function monTile(id, val, unit, rules, o) {
  let p = 0;
  if (o) o.shown.forEach((i, k) => { if (rules.includes(i)) p = Math.max(p, o.prio[k]); });
  const el = $("#" + id);
  el.className = "tile " + MON_PCLASS[p];
  el.querySelector("b").textContent = val;
  el.querySelector("small").textContent = unit;
}
function monNumbers() {
  const v = MS.v, o = MS.t ? monShown() : null;
  if (!v) { for (const id of ["t-hr", "t-spo2", "t-temp", "t-nibp"]) { $("#" + id).className = "tile"; $("#" + id).querySelector("b").textContent = "--"; } return; }
  monTile("t-hr", v.lead_off ? "--" : v.hr, v.lead_off ? "ELEKTROT ÇIKTI" : "atım/dk", MON_TILE_RULES.hr, o);
  monTile("t-spo2", v.probe_off ? "--" : v.spo2, v.probe_off ? "PROB ÇIKTI" : "%", MON_TILE_RULES.spo2, o);
  monTile("t-temp", v.temp_off ? "--" : v.temp.toFixed(1), v.temp_off ? "SENSÖR OKUNMUYOR" : "°C", MON_TILE_RULES.temp, o);
  monTile("t-nibp", v.sys > 0 ? `${v.sys}/${v.dia}` : "--/--", "mmHg (son ölçüm)", MON_TILE_RULES.nibp, o);
}
function monBar(now) {
  const bar = $("#abar"), o = MS.t ? monShown() : null;
  if (!o || !o.top) {
    bar.className = "abar p0";
    $("#a-txt").textContent = MS.t ? "Alarm yok" : "Başlat düğmesine bas";
    $("#a-pri").textContent = ""; $("#a-snd").textContent = "";
    return;
  }
  const pat = al.AL_PATTERN[o.top], dark = pat.flashHz > 0 && !MON_REDUCED && ((now / 1000) * pat.flashHz) % 1 >= 0.5;
  bar.className = `abar ${MON_PCLASS[o.top]}${dark ? " off" : ""}`;
  const more = o.shown.length > 1 ? `  (+${o.shown.length - 1})` : "";
  const txt = al.AL_RULES[o.shown[0]][1] + (o.latched.includes(o.shown[0]) ? " · KİLİTLİ" : "") + more;
  if ($("#a-txt").textContent !== txt) $("#a-txt").textContent = txt;
  $("#a-pri").textContent = `${al.AL_PRIO_NAME[o.top]} ÖNCELİK`;
  const left = MS.smart.pauseUntil - MS.t + 1;
  const vis = pat.flashHz > 0 ? `${pat.color}, ${pat.flashHz.toFixed(1).replace(".", ",")} Hz yanıp söner` : `${pat.color}, sürekli`;
  $("#a-snd").textContent = o.paused ? `${vis} · SES DURDU (${Math.max(0, left)} s)` : `${vis} · ses: ${pat.pulses} darbe, ${pat.repeatS} s'de bir`;
}
function monList() {
  const o = MS.t ? monShown() : null;
  $("#alist").innerHTML = o && o.shown.length
    ? o.shown.map((i, k) => `<li class="${MON_PCLASS[o.prio[k]]}"><span>${al.AL_PRIO_NAME[o.prio[k]]}</span>${al.AL_RULES[i][1]}${o.latched.includes(i) ? " · kilitli" : ""}${o.prio[k] > al.AL_RULES[i][6] ? " · yükseltildi" : ""}</li>`).join("")
    : "<li>Etkin alarm yok.</li>";
  $("#alog").innerHTML = MS.log.map(([t, i, p]) => (i < 0 ? `<li>${mmss(t)} onay: ses ${al.AL_ACK_PAUSE_S} s durdu</li>` : `<li class="${MON_PCLASS[p]}">${mmss(t)} ${al.AL_RULES[i][1]}</li>`)).join("") || "<li>Henüz olay yok.</li>";
  $("#fat-now").textContent = `Şu ana kadar (${MS.t} s): ham kip ${MS.raw.episodes} alarm, akıllı kip ${MS.smart.episodes} alarm.`;
  $("#clock").textContent = `${mmss(MS.t)} / ${mmss(MS.n)}`;
}
function monDrawAll() { monNumbers(); monBar(performance.now()); monList(); monTrends(); monWaves(); }

// ---------- Dalga biçimleri (sadece görünüm) ----------
const monG = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
const monEcg = (ph) => 0.12 * monG(ph, 0.15, 0.025) - 0.1 * monG(ph, 0.23, 0.008) + 1.0 * monG(ph, 0.25, 0.01) - 0.22 * monG(ph, 0.275, 0.01) + 0.3 * monG(ph, 0.45, 0.05);
const monPleth = (ph) => { const q = (ph + 0.75) % 1; return monG(q, 0.3, 0.08) + 0.4 * monG(q, 0.55, 0.1); };
function monWaveStep(dt) {
  const w = MS.wave, v = MS.v, hr = v && !v.lead_off && v.hr > 0 ? v.hr : 75;
  const steps = Math.min(MON_WAVE_HZ, Math.round(dt * MON_WAVE_HZ));
  for (let k = 0; k < steps; k++) {
    w.clock += 1 / MON_WAVE_HZ; w.ph = (w.ph + hr / 60 / MON_WAVE_HZ) % 1;
    w.x.push(w.clock);
    w.ecg.push(v && v.lead_off ? 0 : monEcg(w.ph) + 0.02 * (Math.random() - 0.5));
    w.pl.push(v && v.probe_off ? 0 : monPleth(w.ph));
  }
  const keep = MON_WAVE_S * MON_WAVE_HZ;
  if (w.x.length > keep) { const d = w.x.length - keep; w.x.splice(0, d); w.ecg.splice(0, d); w.pl.splice(0, d); }
}
function monWaves() {
  const w = MS.wave, x0 = w.clock - MON_WAVE_S, x = w.x.map((t) => t - x0);
  plot($("#ecg"), [{ x, y: w.ecg, color: "--color-ok" }], { xmin: 0, xmax: MON_WAVE_S, ymin: -0.4, ymax: 1.2, xlabel: "s", ylabel: "EKG (mV, sentetik)" });
  plot($("#pleth"), [{ x, y: w.pl, color: "--color-accent" }], { xmin: 0, xmax: MON_WAVE_S, ymin: -0.1, ymax: 1.2, xlabel: "s", ylabel: "pletismogram (SpO2 dalgası)" });
  $("#ecg-off").hidden = !(MS.v && MS.v.lead_off); $("#pl-off").hidden = !(MS.v && MS.v.probe_off);
}

// ---------- Ses (isteğe bağlı, Web Audio) ----------
function monBeep(at) {
  const g = monAudio.createGain(), osc = monAudio.createOscillator();
  osc.frequency.value = 880; g.gain.value = 0.08;
  osc.connect(g).connect(monAudio.destination);
  osc.start(at); osc.stop(at + al.AL_PULSE_MS / 1000);
}
function monSound(now) {
  if (!monAudio || !$("#snd").checked || !MS.t) return;
  const o = monShown();
  if (!o.top || o.paused) { MS.lastTop = 0; return; }
  const pat = al.AL_PATTERN[o.top];
  if (o.top > MS.lastTop || now - MS.burstAt >= pat.repeatS * 1000) {
    MS.burstAt = now;
    const t0 = monAudio.currentTime + 0.02, per = (al.AL_PULSE_MS + al.AL_GAP_MS) / 1000;
    for (let k = 0; k < pat.pulses; k++) monBeep(t0 + k * per);
  }
  MS.lastTop = o.top;
}

// ---------- Döngü ----------
let monTrendAt = 0;
function monFrame(now) {
  const dt = Math.min(0.25, (now - monLast) / 1000);
  monLast = now;
  if (monRunning) {
    MS.acc += dt * monSpeed;
    let ticked = false;
    while (MS.acc >= 1 && MS.t < MS.n) { MS.acc -= 1; monTick(); ticked = true; }
    if (MS.t >= MS.n) { monRunning = false; $("#go").textContent = "Baştan başlat"; }
    if (ticked) { monNumbers(); monList(); if (now - monTrendAt > 250) { monTrendAt = now; monTrends(); } }
  }
  monWaveStep(dt);
  monWaves();
  monBar(now);
  monSound(now);
  requestAnimationFrame(monFrame);
}

$("#go").addEventListener("click", () => {
  if (MS.t >= MS.n) monReset();
  monRunning = !monRunning;
  $("#go").textContent = monRunning ? "Duraklat" : "Sürdür";
});
$("#ack").addEventListener("click", () => { if (MS) MS.ackPending = true; });
$("#scen").addEventListener("change", () => { monRunning = false; $("#go").textContent = "Başlat"; monReset(); });
$("#speed").addEventListener("change", (e) => { monSpeed = Number(e.target.value); });
$("#smart").addEventListener("change", () => monDrawAll());
$("#snd").addEventListener("change", (e) => { if (e.target.checked && !monAudio) monAudio = new AudioContext(); if (monAudio && monAudio.state === "suspended") monAudio.resume(); });
monSpeed = Number($("#speed").value);
monReset();
window.addEventListener("resize", monDrawAll);
monLast = performance.now();
requestAnimationFrame(monFrame);
// Otomatik sınama için: window.monitorTest(adım) simülasyonu hızlıca ilerletir.
window.monitorTest = (steps, ackAt = []) => { for (let k = 0; k < steps && MS.t < MS.n; k++) { if (ackAt.includes(MS.t)) MS.ackPending = true; monTick(); } monDrawAll(); return { t: MS.t, tops: [...MS.tops], topsRaw: [...MS.topsRaw], episodes: [MS.raw.episodes, MS.smart.episodes] }; };

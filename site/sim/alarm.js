// MODÜL 6 · Hasta başı monitörü: çok parametreli alarm motoru. Saf JavaScript.
// Aynı hesap: notebooks/lib/alarm_model.py (Python) ve firmware/m06-monitor/include/alarm_math.h (C++).
// Denetim: site/sim/alarm-ref.json, node tools/check-models.mjs. Kuralların açıklaması Python dosyasındadır.
// Eşikler ÖNERİ'dir (klinik değil). PATTERN değerleri DOĞRULANMADI (IEC 60601-1-8 metni okunmadı).
// Not: build-site bu dosyayı plot.js ile tek betikte birleştirir. Üst düzey adlar AL_ ön ekiyle başlar; çakışma olmaz.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

export const AL_TICK_S = 1, AL_ACK_PAUSE_S = 120, AL_ESCALATE_S = 180;
export const AL_NONE = 0, AL_LOW = 1, AL_MED = 2, AL_HIGH = 3;
export const AL_PRIO_NAME = ["YOK", "DÜŞÜK", "ORTA", "YÜKSEK"];
export const AL_PATTERN = [
  { color: "yok", flashHz: 0, pulses: 0, repeatS: 0 },
  { color: "camgöbeği", flashHz: 0, pulses: 1, repeatS: 30 },
  { color: "sarı", flashHz: 0.6, pulses: 3, repeatS: 15 },
  { color: "kırmızı", flashHz: 2.0, pulses: 10, repeatS: 8 },
];
export const AL_PULSE_MS = 150, AL_GAP_MS = 100;
export const AL_PARAMS = ["hr", "spo2", "temp", "sys", "dia", "lead_off", "probe_off", "temp_off"];
const AL_GUARD_FLAG = { hr: "lead_off", spo2: "probe_off", temp: "temp_off", sys: null };
// [kimlik, ekran yazısı, parametre, işlem, eşik, temizleme eşiği, öncelik, gecikme s, grup]
export const AL_RULES = [
  ["HR_COK_YUKSEK", "KALP HIZI ÇOK YÜKSEK", "hr", "gt", 150, 145, 3, 5, 0],
  ["HR_COK_DUSUK", "KALP HIZI ÇOK DÜŞÜK", "hr", "lt", 40, 45, 3, 5, 0],
  ["HR_YUKSEK", "KALP HIZI YÜKSEK", "hr", "gt", 120, 115, 2, 10, 0],
  ["HR_DUSUK", "KALP HIZI DÜŞÜK", "hr", "lt", 50, 55, 2, 10, 0],
  ["SPO2_COK_DUSUK", "SpO2 ÇOK DÜŞÜK", "spo2", "lt", 85, 88, 3, 10, 1],
  ["SPO2_DUSUK", "SpO2 DÜŞÜK", "spo2", "lt", 90, 92, 2, 15, 1],
  ["ISI_COK_YUKSEK", "ISI ÇOK YÜKSEK", "temp", "gt", 39.0, 38.8, 2, 30, 2],
  ["ISI_YUKSEK", "ISI YÜKSEK", "temp", "gt", 38.0, 37.8, 1, 30, 2],
  ["ISI_DUSUK", "ISI DÜŞÜK", "temp", "lt", 35.5, 35.8, 2, 30, 2],
  ["SYS_YUKSEK", "SİSTOLİK YÜKSEK", "sys", "gt", 180, 175, 2, 0, 3],
  ["SYS_DUSUK", "SİSTOLİK DÜŞÜK", "sys", "lt", 80, 85, 2, 0, 3],
  ["EKG_ELEKTROT", "EKG ELEKTRODU ÇIKTI", "lead_off", "flag", 0, 0, 1, 5, 4],
  ["SPO2_PROB", "SpO2 PROBU ÇIKTI", "probe_off", "flag", 0, 0, 1, 5, 5],
  ["ISI_SENSOR", "ISI SENSÖRÜ OKUNMUYOR", "temp_off", "flag", 0, 0, 1, 5, 6],
];
const AL_N = AL_RULES.length, AL_GROUPS = 7, AL_TECH_FIRST = 11;
export const alRound = (x) => Math.floor(x + 0.5);

export class AlarmMonitor {
  constructor(smart = true) {
    this.smart = smart;
    this.cnt = new Array(AL_N).fill(0); this.cond = new Array(AL_N).fill(false); this.latched = new Array(AL_N).fill(false);
    this.acked = new Array(AL_N).fill(false); this.onset = new Array(AL_N).fill(0);
    this.gprev = new Array(AL_GROUPS).fill(false);
    this.pauseUntil = -1; this.episodes = 0; this.byPrio = [0, 0, 0, 0];
  }
  active(i) { return this.cond[i] || this.latched[i]; }
  ack(t) {
    for (let i = 0; i < AL_N; i++) { if (this.active(i)) this.acked[i] = true; this.latched[i] = false; }
    this.pauseUntil = t + AL_ACK_PAUSE_S;
  }
  eff(i, t) {
    const p = AL_RULES[i][6];
    if (p === AL_MED && i < AL_TECH_FIRST && this.active(i) && !this.acked[i] && t - this.onset[i] >= AL_ESCALATE_S) return AL_HIGH;
    return p;
  }
  step(v, t, ack = false) {
    if (ack) this.ack(t);
    const gnow = new Array(AL_GROUPS).fill(false), gprio = new Array(AL_GROUPS).fill(0);
    for (let i = 0; i < AL_N; i++) {
      let [, , par, op, thr, clr, prio, dly, grp] = AL_RULES[i];
      if (!this.smart) { clr = thr; dly = 0; }
      let raw;
      if (op === "flag") raw = v[par] >= 0.5;
      else {
        const x = v[par], g = AL_GUARD_FLAG[par];
        const valid = x > 0 && (g === null || v[g] < 0.5);
        const lim = this.cond[i] ? clr : thr;
        raw = valid && (op === "gt" ? x > lim : x < lim);
      }
      const was = this.active(i);
      if (this.cond[i]) { if (!raw) { this.cond[i] = false; this.cnt[i] = 0; } }
      else if (raw) { this.cnt[i]++; if (this.cnt[i] > dly) this.cond[i] = true; }
      else this.cnt[i] = 0;
      if (this.cond[i] && !was) { this.onset[i] = t; this.acked[i] = false; if (prio === AL_HIGH) this.latched[i] = true; }
      if (this.cond[i]) { gnow[grp] = true; gprio[grp] = Math.max(gprio[grp], prio); }
    }
    for (let g = 0; g < AL_GROUPS; g++) if (gnow[g] && !this.gprev[g]) { this.episodes++; this.byPrio[gprio[g]]++; }
    this.gprev = gnow;
    const best = new Array(AL_GROUPS).fill(-1);
    for (let i = 0; i < AL_N; i++) {
      if (!this.active(i)) continue;
      const g = AL_RULES[i][8];
      if (best[g] < 0 || this.eff(i, t) > this.eff(best[g], t)) best[g] = i;
    }
    const shown = [];
    for (let i = 0; i < AL_N; i++) if (best.includes(i)) shown.push(i);
    shown.sort((a, b) => this.eff(b, t) - this.eff(a, t) || a - b);
    const fresh = shown.filter((i) => this.onset[i] === t && this.cond[i]);
    if (fresh.length) this.pauseUntil = -1; // yeni alarm sesi yeniden açar (ÖNERİ)
    const top = shown.length ? this.eff(shown[0], t) : AL_NONE, pat = AL_PATTERN[top];
    return { t, shown, prio: shown.map((i) => this.eff(i, t)), top, new: fresh, paused: top > AL_NONE && t < this.pauseUntil,
      latched: shown.filter((i) => this.latched[i]), color: pat.color, flashHz: pat.flashHz, pulses: pat.pulses, repeatS: pat.repeatS };
  }
}

export function alarmRun(stream, smart = true, acks = []) {
  const m = new AlarmMonitor(smart), n = stream.hr.length, ackSet = new Set(acks);
  const top = [], fresh = [], paused = [];
  for (let t = 0; t < n; t++) {
    const v = {};
    for (const k of AL_PARAMS) v[k] = stream[k][t];
    const o = m.step(v, t, ackSet.has(t));
    top.push(o.top); paused.push(o.paused ? 1 : 0);
    for (const i of o.new) fresh.push([t, i]);
  }
  return { top, new: fresh, paused, episodes: m.episodes, byPrio: [...m.byPrio] };
}

// ---------- Sentetik senaryo (alarm_model.synth_stream ile aynı) ----------
function alLcg(seed) {
  let st = seed & 0x7fffffff;
  return () => { st = Number((1103515245n * BigInt(st) + 12345n) & 0x7fffffffn); return st / 0x7fffffff - 0.5; };
}
export function alShape(i, t0, dur, ramp) {
  if (i < t0 || i >= t0 + dur) return 0;
  if (ramp <= 0) return 1;
  const x = i - t0;
  return Math.min(1, Math.min(x, dur - 1 - x) / ramp);
}
export function alSynth({ seconds = 600, seed = 1, hr = 78, spo2 = 97, temp = 36.8, sys = 122, dia = 78, noise = 1, nibpFirst = 20, nibpS = 300, events = [] } = {}) {
  const rnd = alLcg(seed);
  let nh = 0, ns = 0, nt = 0, lastSys = 0, lastDia = 0;
  const out = {};
  for (const k of AL_PARAMS) out[k] = [];
  for (let i = 0; i < seconds; i++) {
    nh = 0.8 * nh + 4.0 * noise * rnd();
    ns = 0.7 * ns + 1.2 * noise * rnd();
    nt = 0.95 * nt + 0.04 * noise * rnd();
    let h = hr + nh, s = spo2 + ns, tc = temp + nt, sy = sys, di = dia, lead = 0, probe = 0, toff = 0;
    for (const e of events) {
      const f = alShape(i, e.t0, e.dur, e.ramp || 0);
      if (f <= 0) continue;
      if (e.k === "hr") h += (e.lvl - hr) * f;
      else if (e.k === "spo2") s += (e.lvl - spo2) * f;
      else if (e.k === "temp") tc += (e.lvl - temp) * f;
      else if (e.k === "spike") h += e.lvl * f;
      else if (e.k === "nibp") { sy = e.lvl; di = e.lvl2 ?? dia; }
      else if (e.k === "lead") lead = 1;
      else if (e.k === "probe") probe = 1;
      else if (e.k === "toff") toff = 1;
    }
    if (s > 100) s = 100;
    if (i >= nibpFirst && (i - nibpFirst) % nibpS === 0) { lastSys = alRound(sy); lastDia = alRound(di); }
    out.hr.push(lead ? 0 : alRound(h)); out.spo2.push(probe ? 0 : alRound(s)); out.temp.push(toff ? 0 : alRound(tc * 10) / 10);
    out.sys.push(lastSys); out.dia.push(lastDia);
    out.lead_off.push(lead); out.probe_off.push(probe); out.temp_off.push(toff);
  }
  return out;
}
// Senaryolar alarm_model.SCENARIOS ile aynıdır. Anahtarlar JS biçimindedir (nibpS).
export const AL_SCENARIOS = {
  normal: { seed: 1 },
  desaturasyon: { seed: 2, events: [{ k: "spo2", t0: 90, dur: 300, lvl: 80, ramp: 90 }] },
  tasikardi: { seed: 3, events: [{ k: "spike", t0: 40, dur: 3, lvl: 95 }, { k: "spike", t0: 75, dur: 2, lvl: 100 }, { k: "hr", t0: 120, dur: 360, lvl: 165, ramp: 120 }] },
  teknik: { seed: 4, events: [{ k: "probe", t0: 60, dur: 3 }, { k: "probe", t0: 120, dur: 40 }, { k: "lead", t0: 220, dur: 2 }, { k: "lead", t0: 300, dur: 60 }, { k: "toff", t0: 450, dur: 40 }] },
  karisik: { seed: 5, nibpS: 240, events: [{ k: "temp", t0: 30, dur: 560, lvl: 38.6, ramp: 150 }, { k: "nibp", t0: 250, dur: 30, lvl: 188, lvl2: 104 }, { k: "spo2", t0: 300, dur: 150, lvl: 81, ramp: 50 }] },
  sinirda: { seed: 6, spo2: 91, noise: 1.5 },
};
export const AL_SCENARIO_ACKS = { desaturasyon: [200, 420], karisik: [470] };
export function alScenario(name, seconds = 600) { return alSynth({ seconds, ...AL_SCENARIOS[name] }); }
export function alFatigue(stream) {
  const n = stream.hr.length, a = alarmRun(stream, false), b = alarmRun(stream, true);
  return { ham: a.episodes, akilli: b.episodes, hamSaat: (a.episodes * 3600) / n, akilliSaat: (b.episodes * 3600) / n, hamOncelik: a.byPrio, akilliOncelik: b.byPrio };
}

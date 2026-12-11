// MODÜL 7 · Spirometre hesabı: akış borusu (pnömotakograf), sıfır, hacim, başlangıç ve bitiş, FEV1, FVC, PEF, BTPS, kalibrasyon.
// Aynı hesap: notebooks/lib/spiro_model.py (Python) ve firmware/m07-spirometre/include/spiro_math.h (C++).
// Denetim: site/sim/spiro-ref.json, node tools/check-models.mjs. Adımların açıklaması Python dosyasındadır.
// Not: build-site bu dosyayı plot.js ve spiro-app.js ile tek betikte birleştirir. Üst düzey adlar SP_ veya sp ön ekiyle başlar.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

export const SP_FS = 100, SP_R1 = 25.0, SP_R2 = 0.5, SP_DP_MAX = 500.0, SP_DP_SCALE = 60.0, SP_ZERO_S = 0.5;
export const SP_START_FLOW = 0.2, SP_BASE_FLOW = 0.05, SP_BACK_S = 0.5, SP_HALF_W = 4, SP_PLATEAU_L = 0.025, SP_MAX_S = 15.0, SP_WAIT_S = 10.0;
export const SP_BEV_FRAC = 0.05, SP_BEV_MIN = 0.1, SP_COUGH_RISE = 0.5, SP_MIN_FVC = 0.5, SP_SYRINGE_L = 3.0, SP_CAL_TOL = 5.0;
export const SP_HOLD = 0.05, SP_TAU1 = 0.15, SP_Q_STOP = 0.002;
export const SP_ZERO = 0, SP_WAIT = 1, SP_BLOW = 2, SP_DONE = 3;
export const SP_STATE_NAME = ["SIFIR", "BEKLE", "ÜFLE", "BİTTİ"];

// Basınç farkından akış (L/s): dp = r1·Q + r2·Q·|Q| denkleminin çözümü.
export function spFlowOf(dp, r1 = SP_R1, r2 = SP_R2) {
  if (r2 <= 0) return dp / r1;
  const a = Math.abs(dp), q = (2.0 * a) / (r1 + Math.sqrt(r1 * r1 + 4.0 * r2 * a));
  return dp >= 0 ? q : -q;
}
export function spDpOf(q, r1 = SP_R1, r2 = SP_R2) { return r1 * q + r2 * q * Math.abs(q); }
export function spPsatHpa(t) { return 1.333224 * 10.0 ** (8.07131 - 1730.63 / (233.426 + t)); }
// ATPS → BTPS hacim çarpanı. t ortam ısısı (°C), p ortam basıncı (hPa), rh bağıl nem (%).
export function spBtps(t = 22.0, p = 1013.25, rh = 50.0) {
  const ph2o = (rh / 100.0) * spPsatHpa(t);
  return ((p - ph2o) / (p - spPsatHpa(37.0))) * (310.15 / (273.15 + t));
}
function spInterp(arr, x) {
  if (x <= 0) return arr[0];
  const i = Math.floor(x);
  if (i >= arr.length - 1) return arr[arr.length - 1];
  return arr[i] + (x - i) * (arr[i + 1] - arr[i]);
}

export class SpSpiro {
  constructor(fs = SP_FS, r1 = SP_R1, r2 = SP_R2, gain = 1.0, btps = 1.0) {
    this.fs = fs; this.r1 = r1; this.r2 = r2; this.gain = gain; this.btps = btps;
    this.dt = 1.0 / fs; this.zeroN = Math.round(SP_ZERO_S * fs);
    this.zsum = 0; this.zcount = 0; this.offset = 0; this.state = SP_ZERO;
    this.q = []; this.v = []; this.kStart = -1; this.endReason = 0; this.res = null;
  }
  push(dp) {
    if (this.state === SP_DONE) return SP_DONE;
    if (this.state === SP_ZERO) {
      this.zsum += dp; this.zcount++;
      if (this.zcount >= this.zeroN) { this.offset = this.zsum / this.zcount; this.state = SP_WAIT; }
      return this.state;
    }
    const q = this.gain * spFlowOf(dp - this.offset, this.r1, this.r2) * this.btps;
    const n = this.q.length;
    const vol = n === 0 ? 0.0 : this.v[n - 1] + (q + this.q[n - 1]) * 0.5 * this.dt;
    this.q.push(q); this.v.push(vol);
    const i = n;
    if (this.state === SP_WAIT) {
      if (q >= SP_START_FLOW) { this.state = SP_BLOW; this.kStart = i; }
      else if (i >= Math.round(SP_WAIT_S * this.fs)) { this.endReason = 3; this.finish(); }
    } else if (this.state === SP_BLOW) {
      if (i - this.kStart >= this.fs && this.v[i] - this.v[i - this.fs] < SP_PLATEAU_L) { this.endReason = 1; this.finish(); }
      else if (i - this.kStart >= Math.round(SP_MAX_S * this.fs)) { this.endReason = 2; this.finish(); }
    }
    return this.state;
  }
  finish() {
    if (this.res) return this.res;
    this.state = SP_DONE;
    if (this.endReason === 0) this.endReason = 2;
    this.res = spEvaluate(this.q, this.v, this.kStart, this.fs, this.endReason);
    return this.res;
  }
}

export function spEvaluate(q, v, ks, fs, endReason) {
  const out = { ok: false, fvc: 0, fev1: 0, ratio: 0, pef: 0, bev: 0, t0: 0, fet: 0, slow_start: false, cough: false, small: false, end_reason: endReason, kb: 0, ke: 0, ip: 0, vbase: 0 };
  const n = q.length, w = SP_HALF_W;
  if (ks < 0 || n - ks < 2 * w + 2) { out.small = true; return out; }
  let kb = ks;
  const back = Math.round(SP_BACK_S * fs);
  while (kb > 0 && q[kb] > SP_BASE_FLOW && ks - kb < back) kb--;
  const ke = n - 1, vb = v[kb];
  let vmax = vb;
  for (let k = kb; k <= ke; k++) if (v[k] > vmax) vmax = v[k];
  const fvc = vmax - vb;
  let pef = -1e9, ip = -1;
  for (let k = kb + w; k <= ke - w; k++) { const qk = (v[k + w] - v[k - w]) / ((2 * w) / fs); if (qk > pef) { pef = qk; ip = k; } }
  if (ip < 0 || pef <= 0) { out.small = true; return out; }
  const vp = v[ip] - vb, t0 = ip / fs - vp / pef, x0 = t0 * fs;
  const bev = x0 <= kb ? 0.0 : spInterp(v, x0) - vb;
  let fev1 = spInterp(v, x0 + fs) - vb;
  if (fev1 > fvc) fev1 = fvc;
  let cough = false, lo = pef;
  const kend = Math.min(ke - w, Math.floor(x0 + fs));
  for (let k = ip + 1; k <= kend; k++) {
    const qk = (v[k + w] - v[k - w]) / ((2 * w) / fs);
    if (qk < lo) lo = qk;
    if (qk - lo > SP_COUGH_RISE) { cough = true; break; }
  }
  const slow = bev > Math.max(SP_BEV_FRAC * fvc, SP_BEV_MIN), small = fvc < SP_MIN_FVC;
  Object.assign(out, { fvc, fev1, ratio: fvc > 0 ? fev1 / fvc : 0, pef, bev, t0, fet: ke / fs - t0, slow_start: slow, cough, small, kb, ke, ip, vbase: vb });
  out.ok = !(slow || cough || small);
  return out;
}

// Bütün kaydı işler. Sonuç ve eğriler (t: t0'dan saniye, vol: L, flow: L/s).
export function spRun(dp, { fs = SP_FS, r1 = SP_R1, r2 = SP_R2, gain = 1.0, btps = 1.0 } = {}) {
  const s = new SpSpiro(fs, r1, r2, gain, btps);
  for (const x of dp) if (s.push(x) === SP_DONE) break;
  const r = { ...s.finish(), offset: s.offset, t: [], vol: [], flow: [] };
  if (!r.small || r.ke > r.kb) for (let k = r.kb; k <= r.ke; k++) { r.t.push(k / fs - r.t0); r.vol.push(s.v[k] - r.vbase); r.flow.push(s.q[k]); }
  return r;
}
export function spCalCheck(vMeas, vSyr = SP_SYRINGE_L) { const err = (100.0 * (vMeas - vSyr)) / vSyr; return { err, pass: Math.abs(err) <= SP_CAL_TOL }; }
export function spCalGain(vMeas, gain = 1.0, vSyr = SP_SYRINGE_L) { return (gain * vSyr) / vMeas; }

// ---------- sentetik veri (açıklama: spiro_model.synth) ----------
function spLcg(seed) {
  let st = seed & 0x7fffffff;
  return () => { st = Number((1103515245n * BigInt(st) + 12345n) & 0x7fffffffn); return st / 0x7fffffff - 0.5; };
}
function spU(tau, a, k) {
  if (a > 1.0 - 1e-9) return Math.exp(-k * tau);
  const b = 1.0 - (1.0 - a) * k * tau;
  return b > 0 ? b ** (1.0 / (1.0 - a)) : 0.0;
}
function spAfter(s, pef, a, w, t2, k) {
  if (w > 0) return pef * (w * Math.exp(-s / SP_TAU1) + (1.0 - w) * Math.exp(-s / t2));
  return pef * spU(s, a, k) ** a;
}
export function spShape(fvc, ratio, pef, rise) {
  const rv = (pef * rise) / 2.0 + pef * SP_HOLD;
  let rr = fvc - rv;
  if (rr < 0.1 * fvc) rr = 0.1 * fvc;
  const k = pef / rr, tt = 1.0 - rise - SP_HOLD;
  const rExp = (rv + rr * (1.0 - Math.exp(-k * tt))) / fvc;
  let a = 1.0, w = 0.0, t2 = 1.0 / k;
  if (ratio >= rExp) {
    let lo = 0.2, hi = 1.0;
    for (let i = 0; i < 60; i++) { a = 0.5 * (lo + hi); if ((rv + rr * (1.0 - spU(tt, a, k))) / fvc > ratio) lo = a; else hi = a; }
    a = 0.5 * (lo + hi);
  } else {
    let lo = 0.0, hi = 0.97;
    for (let i = 0; i < 60; i++) {
      w = 0.5 * (lo + hi); t2 = (rr / pef - w * SP_TAU1) / (1.0 - w);
      const f1 = rv + pef * (w * SP_TAU1 * (1.0 - Math.exp(-tt / SP_TAU1)) + (1.0 - w) * t2 * (1.0 - Math.exp(-tt / t2)));
      if (f1 / fvc > ratio) lo = w; else hi = w;
    }
    w = 0.5 * (lo + hi); t2 = (rr / pef - w * SP_TAU1) / (1.0 - w);
  }
  return [a, w, t2, k, rr];
}
export function spBlowTime(pef, rise, sh) {
  const [a, w, t2, k] = sh;
  const d = w <= 0 && a < 1.0 - 1e-9 ? rise + SP_HOLD + 1.0 / ((1.0 - a) * k) : rise + SP_HOLD + t2 * Math.log(pef > SP_Q_STOP ? pef / SP_Q_STOP : 1.0);
  return d < 14.0 ? d : 14.0;
}
export function spTrueFlow(t, pef, rise, cough, sh) {
  if (t < 0) return 0.0;
  let q;
  if (t < rise) q = (pef * (1.0 - Math.cos((Math.PI * t) / rise))) / 2.0;
  else if (t < rise + SP_HOLD) q = pef;
  else q = spAfter(t - rise - SP_HOLD, pef, sh[0], sh[1], sh[2], sh[3]);
  if (cough > 0) { const d = t - (rise + 0.25); if (d >= 0 && d < 0.24) q += -cough * Math.sin((2.0 * Math.PI * d) / 0.24); }
  return q;
}
function spSensor(qs, noise, offset, tubeK, r1, r2, rnd) {
  const out = [];
  for (const q of qs) {
    let d = tubeK * spDpOf(q, r1, r2) + offset + noise * rnd();
    if (d > SP_DP_MAX) d = SP_DP_MAX;
    if (d < -SP_DP_MAX) d = -SP_DP_MAX;
    out.push(Math.floor(d * SP_DP_SCALE + 0.5) / SP_DP_SCALE);
  }
  return out;
}
// Zorlu soluk verme (sentetik). Döner: sensör okuması dp (Pa). Ayrıca gerçek akış (qs, L/s ATPS) ve süre.
export function spSynth({ fvc = 4.0, ratio = 0.8, pef = 8.0, rise = 0.1, cough = 0.0, noise = 0.3, offset = 0.8, btps = 1.0, tubeK = 1.0, r1 = SP_R1, r2 = SP_R2, pre = 1.0, post = 1.5, fs = SP_FS, seed = 1 } = {}) {
  const sh = spShape(fvc, ratio, pef, rise), dur = spBlowTime(pef, rise, sh);
  const n = Math.trunc((pre + dur + post) * fs), qs = [];
  for (let i = 0; i < n; i++) { const t = i / fs - pre; qs.push((t < dur ? spTrueFlow(t, pef, rise, cough, sh) : 0.0) / btps); }
  return { dp: spSensor(qs, noise, offset, tubeK, r1, r2, spLcg(seed)), qs, dur };
}
export function spSynthSyringe({ volume = SP_SYRINGE_L, dur = 1.0, noise = 0.3, offset = 0.8, tubeK = 1.0, r1 = SP_R1, r2 = SP_R2, pre = 1.0, fs = SP_FS, seed = 1 } = {}) {
  const n = Math.trunc((pre + dur + 1.5) * fs), qs = [];
  for (let i = 0; i < n; i++) { const t = i / fs - pre; qs.push(t >= 0 && t < dur ? ((volume * Math.PI) / (2.0 * dur)) * Math.sin((Math.PI * t) / dur) : 0.0); }
  return { dp: spSensor(qs, noise, offset, tubeK, r1, r2, spLcg(seed)), qs };
}
export function spSyringeVolume(dur, gain = 1.0, r2Model = SP_R2, tubeK = 1.0, noise = 0.3, seed = 1) {
  return spRun(spSynthSyringe({ dur, tubeK, noise, seed }).dp, { r2: r2Model, gain }).fvc;
}

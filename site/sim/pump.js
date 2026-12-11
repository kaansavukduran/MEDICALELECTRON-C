// MODÜL 8 · Şırınga pompası hesabı: hız → adım/s, DDA sabit adım hızı, boşluk, mil yalpalaması, kompliyans,
// tıkanma bulucu (yük hücresi), geri çekme, bolus, "şırınga bitiyor" ve trompet eğrisi.
// Aynı hesap: notebooks/lib/pump_model.py (Python) ve firmware/m08-siringa-pompasi/include/pump_math.h (C++).
// Denetim: site/sim/pump-ref.json, node tools/check-models.mjs. Adımların açıklaması Python dosyasındadır.
// Not: build-site bu dosyayı plot.js ve pump-app.js ile tek betikte birleştirir. Üst düzey adlar PU_ veya pu ön ekiyle başlar.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sadece su. İnsana bağlanmaz (B1 kural 5).

export const PU_STEPS_REV = 200, PU_MICROSTEP = 16, PU_LEAD_MM = 1.0, PU_TICK_HZ = 20000, PU_MAX_SPS = 10000;
export const PU_APPROACH_MM_S = 0.2, PU_BACKOFF_MM_S = 0.1, PU_BACKOFF_MAX_MM = 1.0, PU_SLACK_MM = 0.15, PU_WOBBLE_MM = 0.01;
export const PU_RATE_MIN = 0.1, PU_RATE_MAX = 100.0;
export const PU_SYRINGES = [[5, 12.0], [10, 14.5], [20, 19.1], [50, 26.7]];
export const PU_D_REF = 19.1, PU_C_TUBE = 0.3, PU_C_STOP = 1.4, PU_R_OUT = 0.45, PU_F_FRIC = 4.0, PU_FRIC_VAR = 0.05, PU_FRIC_PERIOD = 7.0;
export const PU_MMHG_PA = 133.322, PU_NOISE_N = 0.02, PU_FORCE_SCALE = 1000.0;
export const PU_FORCE_HZ = 10, PU_DT = 0.1, PU_N_AVG = 5, PU_F_CONTACT = 0.5, PU_SETTLE_N = 50, PU_BASE_N = 50, PU_CONFIRM_N = 3, PU_F_MAX_N = 35.0;
export const PU_P_ALARM = 300.0, PU_NEAR_MIN = 5.0, PU_NEAR_ML = 0.5;
export const PU_RHO = 0.998, PU_SCALE_RES = 0.01, PU_SCALE_S = 30.0, PU_TR_T0_MIN = 10.0, PU_TR_LEN_MIN = 60.0, PU_ACCEPT_PCT = 5.0;
export const PU_TR_WINDOWS = [2, 5, 11, 30];
export const PU_IDLE = 0, PU_APPROACH = 1, PU_RUN = 2, PU_ALARM = 3, PU_BACKOFF = 4, PU_EMPTY = 5;
export const PU_STATE_NAME = ["HAZIR", "YAKLAŞ", "ÇALIŞIYOR", "ALARM", "GERİ ÇEKME", "BOŞ"];
export const PU_A_NONE = 0, PU_A_OCC = 1, PU_A_FMAX = 2, PU_A_NEAR = 3, PU_A_EMPTY = 4;
export const PU_ALARM_NAME = ["", "TIKANMA", "KUVVET SINIRI", "ŞIRINGA BİTİYOR", "ŞIRINGA BOŞ"];
export const PU_D_WAIT = 0, PU_D_SETTLE = 1, PU_D_BASE = 2, PU_D_WATCH = 3, PU_D_ALARM = 4;
export const PU_TWO32 = 4294967296;

export function puRound(x) { return Math.floor(x + 0.5); }
export function puDiameter(syr) { return PU_SYRINGES.find((s) => s[0] === syr)[1]; }
export function puArea(d) { return (Math.PI * d * d) / 4.0; }
export function puStepsPerMm(lead = PU_LEAD_MM, spr = PU_STEPS_REV, ms = PU_MICROSTEP) { return (spr * ms) / lead; }
export function puUlPerStep(d, lead = PU_LEAD_MM, spr = PU_STEPS_REV, ms = PU_MICROSTEP) { return puArea(d) / puStepsPerMm(lead, spr, ms); }
export function puSpsOfRate(rate, d, lead = PU_LEAD_MM, spr = PU_STEPS_REV, ms = PU_MICROSTEP) { return (rate * 1000.0) / 3600.0 / puUlPerStep(d, lead, spr, ms); }
export function puDdaInc(sps, tickHz = PU_TICK_HZ) {
  if (sps <= 0) return 0;
  if (sps > PU_MAX_SPS) sps = PU_MAX_SPS;
  return puRound((sps * PU_TWO32) / tickHz);
}
export function puRateOfInc(inc, d, tickHz = PU_TICK_HZ) { return (((inc * tickHz) / PU_TWO32) * puUlPerStep(d) * 3600.0) / 1000.0; }
// n kesmede atılan adım ve yeni toplayıcı. Sayılar 2^53'ten küçüktür: double ile tam hesap.
export function puDdaSteps(acc, inc, n) { const tot = acc + n * inc, s = Math.floor(tot / PU_TWO32); return [s, tot - s * PU_TWO32]; }
export function puCompliance(d) { return PU_C_TUBE + PU_C_STOP * (d / PU_D_REF) ** 2; }
export function puFriction(d, p = 0.0) { return PU_F_FRIC * (d / PU_D_REF) * (1.0 + PU_FRIC_VAR * Math.sin((2.0 * Math.PI * p) / PU_FRIC_PERIOD)); }
export function puDforceAlarm(d, pAlarm = PU_P_ALARM) { return pAlarm * PU_MMHG_PA * puArea(d) * 1e-6; }
export function puPressureOfForce(df, d) { return df / (puArea(d) * 1e-6) / PU_MMHG_PA; }
export function puAlarmTime(rate, d, pAlarm = PU_P_ALARM) { return (puCompliance(d) * pAlarm) / ((rate * 1000.0) / 3600.0); }
export function puNearLimit(rate) { const a = (rate * PU_NEAR_MIN) / 60.0; return a > PU_NEAR_ML ? a : PU_NEAR_ML; }

export class PuDetector {
  constructor(d, pAlarm = PU_P_ALARM) { this.d = d; this.dfAlarm = puDforceAlarm(d, pAlarm); this.reset(); }
  reset() {
    this.buf = new Array(PU_N_AVG).fill(0.0); this.nb = 0; this.ib = 0; this.filt = 0.0;
    this.state = PU_D_WAIT; this.k = 0; this.sum = 0.0; this.base = 0.0; this.over = 0; this.reason = PU_A_NONE;
  }
  push(f) {
    this.buf[this.ib] = f; this.ib = (this.ib + 1) % PU_N_AVG;
    if (this.nb < PU_N_AVG) this.nb++;
    let s = 0.0;
    for (let i = 0; i < this.nb; i++) s += this.buf[i];
    this.filt = s / this.nb;
    if (this.state === PU_D_ALARM) return this.state;
    if (this.filt > PU_F_MAX_N) { this.state = PU_D_ALARM; this.reason = PU_A_FMAX; return this.state; }
    if (this.state === PU_D_WAIT) { if (this.filt > PU_F_CONTACT) { this.state = PU_D_SETTLE; this.k = 0; } }
    else if (this.state === PU_D_SETTLE) { this.k++; if (this.k >= PU_SETTLE_N) { this.state = PU_D_BASE; this.k = 0; this.sum = 0.0; } }
    else if (this.state === PU_D_BASE) { this.sum += this.filt; this.k++; if (this.k >= PU_BASE_N) { this.base = this.sum / this.k; this.state = PU_D_WATCH; } }
    else if (this.state === PU_D_WATCH) {
      if (this.filt - this.base > this.dfAlarm) this.over++; else this.over = 0;
      if (this.over >= PU_CONFIRM_N) { this.state = PU_D_ALARM; this.reason = PU_A_OCC; }
    }
    return this.state;
  }
  pEst() { return this.state < PU_D_WATCH ? 0.0 : puPressureOfForce(this.filt - this.base, this.d); }
}

function puLcg(seed) {
  let st = seed & 0x7fffffff;
  return () => { st = Number((1103515245n * BigInt(st) + 12345n) & 0x7fffffffn); return st / 0x7fffffff - 0.5; };
}

// Pompa + şırınga + hortum + kuvvet sensörü + yazılım. step() 0,1 s ilerletir. Açıklama: pump_model.Pump.
export class PuPump {
  constructor({ rate = 10.0, syr = 20, dErr = 0.0, fill = null, approach = true, backoff = true, pAlarm = PU_P_ALARM, slack = PU_SLACK_MM, wobble = PU_WOBBLE_MM, noise = PU_NOISE_N, occ = null, seed = 1 } = {}) {
    this.d = puDiameter(syr); this.dTrue = this.d * (1.0 + dErr); this.aTrue = puArea(this.dTrue);
    this.ulStep = puUlPerStep(this.d); this.spmm = puStepsPerMm(); this.rate = rate;
    this.fill = fill === null ? syr : fill; this.approach = approach; this.backoff = backoff;
    this.slack = slack; this.wobble = wobble; this.noise = noise; this.occ = occ;
    this.c = puCompliance(this.dTrue); this.rnd = puLcg(seed); this.det = new PuDetector(this.d, pAlarm);
    this.endSteps = Math.floor((slack + (this.fill * 1000.0) / this.aTrue) * this.spmm);
    this.t = 0.0; this.k = 0; this.acc = 0; this.steps = 0; this.runSteps = 0; this.backSteps = 0;
    this.p = slack; this.contact = false; this.pres = 0.0; this.vout = 0.0; this.force = 0.0;
    this.state = PU_IDLE; this.alarm = PU_A_NONE; this.near = false; this.tAlarm = -1.0; this.tNear = -1.0; this.tEmpty = -1.0; this.pAlarmTrue = 0.0; this.occluded = false;
  }
  start() { this.det.reset(); this.alarm = PU_A_NONE; this.state = this.approach ? PU_APPROACH : PU_RUN; }
  stop() { this.state = PU_IDLE; }
  remainingMl() { const r = ((this.endSteps - this.steps) * this.ulStep) / 1000.0; return r > 0 ? r : 0.0; }
  deliveredMl() { return (this.runSteps * this.ulStep) / 1000.0; }
  step() {
    const dt = PU_DT, n = puRound(PU_TICK_HZ * dt), st = this.state;
    let inc = 0, sgn = 0;
    if (st === PU_APPROACH) { inc = puDdaInc(PU_APPROACH_MM_S * this.spmm); sgn = 1; }
    else if (st === PU_RUN) { inc = puDdaInc(puSpsOfRate(this.rate, this.d)); sgn = 1; }
    else if (st === PU_BACKOFF) { inc = puDdaInc(PU_BACKOFF_MM_S * this.spmm); sgn = -1; }
    let ds = 0, endHit = false;
    if (inc > 0) {
      [ds, this.acc] = puDdaSteps(this.acc, inc, n);
      if (sgn > 0 && this.steps + ds >= this.endSteps) { ds = this.endSteps > this.steps ? this.endSteps - this.steps : 0; endHit = true; }
      if (sgn < 0) { const lim = puRound(PU_BACKOFF_MAX_MM * this.spmm) - this.backSteps; if (ds > lim) ds = lim; this.backSteps += ds; }
      this.steps += sgn * ds;
      if (st === PU_RUN) this.runSteps += ds;
    }
    const sMm = this.steps / this.spmm, x = sMm + this.wobble * Math.sin((2.0 * Math.PI * sMm) / PU_LEAD_MM), pOld = this.p;
    let back = false;
    if (x >= this.p) { this.p = x; this.contact = true; }
    else if (this.contact && this.pres * PU_MMHG_PA * this.aTrue * 1e-6 > puFriction(this.dTrue, this.p)) { this.p = x; back = true; }
    else this.contact = false;
    const qin = ((this.p - pOld) * this.aTrue) / dt, c = this.c;
    this.occluded = this.occ !== null && this.occ[0] <= this.t && this.t < this.occ[1];
    let pNew;
    if (this.occluded) pNew = this.pres + (qin * dt) / c;
    else {
      const e = Math.exp(-dt / (PU_R_OUT * c));
      pNew = this.pres * e + qin * PU_R_OUT * (1.0 - e);
      this.vout += qin * dt - c * (pNew - this.pres);
    }
    this.pres = pNew;
    const pa = this.pres * PU_MMHG_PA * this.aTrue * 1e-6, fr = puFriction(this.dTrue, this.p);
    let f = !this.contact ? 0.0 : back ? (pa > fr ? pa - fr : 0.0) : pa + fr;
    f += this.noise * this.rnd();
    this.force = Math.floor(f * PU_FORCE_SCALE + 0.5) / PU_FORCE_SCALE;
    this.k++; this.t = this.k * dt;
    if (st === PU_APPROACH || st === PU_RUN || st === PU_BACKOFF) this.det.push(this.force);
    if (st === PU_APPROACH && this.force > PU_F_CONTACT) this.state = PU_RUN;
    else if (st === PU_RUN) {
      if (this.det.state === PU_D_ALARM) { this.alarm = this.det.reason; this.tAlarm = this.t; this.pAlarmTrue = this.pres; this.backSteps = 0; this.state = this.backoff ? PU_BACKOFF : PU_ALARM; }
      else if (endHit) { this.state = PU_EMPTY; this.alarm = PU_A_EMPTY; this.tEmpty = this.t; }
      else if (!this.near && this.remainingMl() <= puNearLimit(this.rate)) { this.near = true; this.tNear = this.t; this.alarm = PU_A_NEAR; }
    } else if (st === PU_BACKOFF) {
      if (this.force < PU_F_CONTACT || this.backSteps >= puRound(PU_BACKOFF_MAX_MM * this.spmm)) this.state = PU_ALARM;
    }
    return this.state;
  }
}

export function puScaleRead(voutUl) { return Math.floor(((voutUl / 1000.0) * PU_RHO) / PU_SCALE_RES + 0.5) * PU_SCALE_RES; }

// Pompayı başlatır ve süre boyunca çalıştırır. trace: her 0,1 s değerleri (isteğe bağlı).
export function puRun(rate = 10.0, minutes = 30.0, opts = {}, keepTrace = true) {
  const pm = new PuPump({ rate, ...opts });
  pm.start();
  const n = puRound((minutes * 60.0) / PU_DT), every = puRound(PU_SCALE_S / PU_DT), scale = [puScaleRead(0.0)];
  const trace = { t: [0.0], vout: [0.0], pres: [0.0], force: [0.0], state: [pm.state] };
  for (let i = 0; i < n; i++) {
    pm.step();
    if ((i + 1) % every === 0) scale.push(puScaleRead(pm.vout));
    if (keepTrace) { trace.t.push(pm.t); trace.vout.push(pm.vout); trace.pres.push(pm.pres); trace.force.push(pm.force); trace.state.push(pm.state); }
  }
  return { pump: pm, scale, trace };
}
export function puVolumeError(scale, rate, minutes) { const v = scale[scale.length - 1] / PU_RHO, target = (rate * minutes) / 60.0; return (100.0 * (v - target)) / target; }
export function puTrumpet(scale, rate, t0 = PU_TR_T0_MIN, length = PU_TR_LEN_MIN, windows = PU_TR_WINDOWS) {
  const stepMin = PU_SCALE_S / 60.0, v = scale.map((m) => m / PU_RHO), j0 = puRound(t0 / stepMin), j1 = puRound((t0 + length) / stepMin);
  const emax = [], emin = [];
  for (const p of windows) {
    const w = puRound(p / stepMin), target = (rate * p) / 60.0;
    let hi = -1e9, lo = 1e9;
    for (let j = j0; j <= j1 - w; j++) { const e = (100.0 * (v[j + w] - v[j] - target)) / target; if (e > hi) hi = e; if (e < lo) lo = e; }
    emax.push(hi); emin.push(lo);
  }
  const tgt = (rate * length) / 60.0;
  return { windows: [...windows], emax, emin, overall: (100.0 * (v[j1] - v[j0] - tgt)) / tgt };
}
export function puFlowCurve(scale) { const h = PU_SCALE_S / 3600.0, out = []; for (let j = 1; j < scale.length; j++) out.push((scale[j] - scale[j - 1]) / PU_RHO / h); return out; }

// Tıkanma deneyi: tOcc saniyede klemp kapanır; tRel verilmezse alarmdan 30 s sonra açılır.
export function puOcclusionRun({ rate = 10.0, syr = 20, tOcc = 120.0, tRel = null, minutes = null, backoff = false, pAlarm = PU_P_ALARM, seed = 2, afterS = 20.0 } = {}) {
  const pm = new PuPump({ rate, syr, backoff, pAlarm, occ: [tOcc, 1e12], seed });
  pm.start();
  const tMax = minutes ? minutes * 60.0 : tOcc + 6.0 * puAlarmTime(rate, pm.d, pAlarm) + 120.0;
  while (pm.t < tMax && pm.tAlarm < 0) pm.step();
  if (pm.tAlarm < 0) return { alarm: false, t_alarm: -1.0, p_alarm: 0.0, p_release: 0.0, bolus: 0.0, reason: 0 };
  const rel = tRel === null ? pm.tAlarm + 30.0 : tRel;
  while (pm.t < rel - 1e-9) pm.step();
  pm.occ = [tOcc, pm.t];
  const pRel = pm.pres, v0 = pm.vout;
  for (let i = 0; i < puRound(afterS / PU_DT); i++) pm.step();
  return { alarm: true, t_alarm: pm.tAlarm - tOcc, p_alarm: pm.pAlarmTrue, p_release: pRel, bolus: pm.vout - v0, reason: pm.alarm, p_est: pm.det.pEst(), base: pm.det.base };
}

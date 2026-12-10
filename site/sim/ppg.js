// MODÜL 2 · Nabız oksimetre hesabı. Saf JavaScript.
// Aynı hesap: notebooks/lib/ppg_model.py (Python) ve firmware/m02-nabiz-oksimetre/include/ppg_math.h (C++).
// Denetim: site/sim/ppg-ref.json, node tools/check-models.mjs. Açıklama Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

export const FC_DC = 0.5, LP_N = 5, REFRACTORY_S = 0.3, FINGER_MIN = 30000, SPO2_A = 110, SPO2_B = 25;
export const ENV_DECAY = 0.997, THRESHOLD = 0.5, GAP_FRAC = 0.5, REGULAR = 0.25;
export const spo2FromR = (r) => Math.max(0, Math.min(100, SPO2_A - SPO2_B * r));
export const rFromSpo2 = (s) => (SPO2_A - s) / SPO2_B;
export function median(v) {
  const s = [...v].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : 0.5 * (s[n / 2 - 1] + s[n / 2]);
}

export class Ppg {
  constructor(fs = 100) {
    this.fs = fs;
    this.a = 1 - Math.exp((-2 * Math.PI * FC_DC) / fs);
    this.refractory = Math.round(REFRACTORY_S * fs);
    this.reset();
  }
  reset() {
    this.n = 0; this.dcR = 0; this.dcI = 0;
    this.bufR = new Array(LP_N).fill(0); this.bufI = new Array(LP_N).fill(0);
    this.p2 = 0; this.p1 = 0; this.amp = 0; this.armed = true; this.valid = false; this.lastPeak = -1e9;
    this.intervals = []; this.rs = []; this.cyc = null;
    this.hr = 0; this.r = 0; this.spo2 = 0; this.pi = 0; this.finger = false;
  }
  push(red, ir) {
    if (ir < FINGER_MIN) { this.reset(); return false; }
    if (this.n === 0) { this.dcR = red; this.dcI = ir; }
    this.finger = true;
    this.dcR += this.a * (red - this.dcR);
    this.dcI += this.a * (ir - this.dcI);
    const k = this.n % LP_N;
    this.bufR[k] = red - this.dcR; this.bufI[k] = ir - this.dcI;
    const m = Math.min(this.n + 1, LP_N);
    let sr = 0, si = 0;
    for (let j = 0; j < m; j++) { sr += this.bufR[j]; si += this.bufI[j]; }
    const acR = sr / m, acI = si / m, p0 = -acI;
    if (!this.cyc) this.cyc = [acR, acR, acI, acI];
    else { const c = this.cyc; c[0] = Math.min(c[0], acR); c[1] = Math.max(c[1], acR); c[2] = Math.min(c[2], acI); c[3] = Math.max(c[3], acI); }
    let beat = false;
    const idx = this.n - 1;
    this.amp = Math.max(this.amp * ENV_DECAY, p0);
    if (p0 < 0) this.armed = true;
    let gap = this.refractory;
    if (this.intervals.length) gap = Math.max(gap, Math.trunc(GAP_FRAC * median(this.intervals)));
    if (this.armed && this.n >= 2 && this.p1 > this.p2 && this.p1 >= p0 && this.p1 > THRESHOLD * this.amp && idx - this.lastPeak >= gap) {
      if (this.lastPeak > 0 && this.n > 2 * this.fs) {
        this.intervals = [...this.intervals, idx - this.lastPeak].slice(-5);
        const med = median(this.intervals);
        this.valid = this.intervals.length >= 3 && Math.max(...this.intervals) - Math.min(...this.intervals) <= REGULAR * med;
        const acr = this.cyc[1] - this.cyc[0], aci = this.cyc[3] - this.cyc[2];
        if (aci > 0 && this.dcR > 0) {
          this.rs = [...this.rs, (acr / this.dcR) / (aci / this.dcI)].slice(-4);
          this.r = this.rs.reduce((a, b) => a + b, 0) / this.rs.length;
          this.pi = (100 * aci) / this.dcI;
        }
        this.hr = this.valid ? (60 * this.fs) / med : 0;
        this.spo2 = this.valid ? spo2FromR(this.r) : 0;
        beat = true;
      }
      this.lastPeak = idx;
      this.armed = false;
      this.cyc = null;
    }
    this.p2 = this.p1; this.p1 = p0;
    this.n++;
    return beat;
  }
}

// Sentetik PPG (Python synth ile aynı). Gürültü: doğrusal eşlik üreteci (LCG), 31 bit.
export function synth({ seconds = 12, fs = 100, hr = 72, spo2 = 95, dcIr = 120000, dcRed = 90000, pi = 2, drift = 0.004, noise = 0, motion = 0, seed = 1 } = {}) {
  const r = rFromSpo2(spo2), acIr = (dcIr * pi) / 100, acRed = (r * acIr * dcRed) / dcIr;
  const n = Math.trunc(seconds * fs), T = 60 / hr;
  let state = seed & 0x7fffffff;
  const rnd = () => { state = (Math.imul(1103515245, state) + 12345) & 0x7fffffff; return state / 0x7fffffff - 0.5; };
  const red = new Array(n), ir = new Array(n);
  for (let k = 0; k < n; k++) {
    const t = k / fs, ph = (t % T) / T;
    const pulse = Math.exp(-(((ph - 0.2) / 0.08) ** 2)) + 0.35 * Math.exp(-(((ph - 0.55) / 0.07) ** 2));
    const base = 1 + drift * Math.sin(2 * Math.PI * 0.15 * t);
    const mot = motion * Math.sin(2 * Math.PI * 1.7 * t) * (t % 4 < 1.5 ? 1 : 0);
    const nz = noise * rnd();
    ir[k] = dcIr * base - acIr * pulse + dcIr * (mot + nz) * 0.01;
    red[k] = dcRed * base - acRed * pulse + dcRed * (mot + nz) * 0.01;
  }
  return { red, ir };
}

export function run(red, ir, fs = 100) {
  const p = new Ppg(fs), beats = [];
  for (let k = 0; k < red.length; k++) if (p.push(red[k], ir[k])) beats.push(k);
  return { hr: p.hr, r: p.r, spo2: p.spo2, pi: p.pi, beats };
}

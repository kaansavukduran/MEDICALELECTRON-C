// MODÜL 3 · EKG hesabı (Pan-Tompkins). Saf JavaScript.
// Aynı hesap: notebooks/lib/ecg_model.py (Python) ve firmware/m03-ekg/include/ecg_math.h (C++).
// Denetim: site/sim/ecg-ref.json, node tools/check-models.mjs. Açıklama Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

export const FS = 250, MWI_S = 0.15, LEARN_S = 2.0, REFRACTORY_S = 0.2, TWAVE_S = 0.36, SEARCHBACK = 1.66, RR_N = 8;

export class Biquad {
  constructor(kind, f0, fs, q) {
    const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    const b = kind === "lp" ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : kind === "hp" ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [1, -2 * c, 1];
    const a0 = 1 + al;
    this.b0 = b[0] / a0; this.b1 = b[1] / a0; this.b2 = b[2] / a0;
    this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  step(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

export class PanTompkins {
  constructor(fs = FS, notch = true) {
    this.fs = fs; this.notchOn = notch;
    this.nMwi = Math.round(MWI_S * fs); this.learn = Math.round(LEARN_S * fs);
    this.refr = Math.round(REFRACTORY_S * fs); this.twave = Math.round(TWAVE_S * fs);
    this.notch = new Biquad("notch", 50, fs, 30); this.hp = new Biquad("hp", 5, fs, 0.7071); this.lp = new Biquad("lp", 15, fs, 0.7071);
    this.dn = new Biquad("notch", 50, fs, 30); this.dhp = new Biquad("hp", 0.5, fs, 0.7071); this.dlp = new Biquad("lp", 40, fs, 0.7071);
    this.bpHist = [0, 0, 0, 0, 0];
    this.sq = new Array(this.nMwi).fill(0); this.bpbuf = new Array(this.nMwi).fill(0);
    this.sum = 0; this.n = 0; this.m1 = 0; this.m2 = 0;
    this.learnMax = 0; this.learnSum = 0;
    this.spki = 0; this.npki = 0; this.thr1 = 0;
    this.lastQrs = -1; this.lastSlope = 0;
    this.sbVal = 0; this.sbIdx = -1; this.sbSlope = 0;
    this.rr = []; this.hr = 0;
    this.disp = 0; this.bp = 0; this.der2 = 0; this.mwi = 0; this.rIndex = -1;
  }
  qrs(idx, val, slope, searchback) {
    this.spki = searchback ? 0.25 * val + 0.75 * this.spki : 0.125 * val + 0.875 * this.spki;
    let best = -1, bk = 0;
    for (let j = 0; j < this.nMwi; j++) {
      const v = Math.abs(this.bpbuf[(((this.n - j) % this.nMwi) + this.nMwi) % this.nMwi]);
      if (v > best) { best = v; bk = j; }
    }
    const r = this.n - bk;
    if (this.lastQrs >= 0) {
      this.rr = [...this.rr, r - this.rIndex].slice(-RR_N);
      this.hr = (60 * this.fs) / mean(this.rr);
    }
    this.rIndex = r; this.lastQrs = idx; this.lastSlope = slope;
    this.sbVal = 0; this.sbIdx = -1; this.sbSlope = 0;
  }
  push(x) {
    const i = this.n;
    const d = this.notchOn ? this.dn.step(x) : x;
    this.disp = this.dlp.step(this.dhp.step(d));
    const y = this.notchOn ? this.notch.step(x) : x;
    const bp = this.lp.step(this.hp.step(y));
    this.bp = bp;
    const h = this.bpHist;
    h.shift(); h.push(bp);
    const der = (2 * h[4] + h[3] - h[1] - 2 * h[0]) / 8;
    const s = der * der;
    this.der2 = s;
    const k = i % this.nMwi;
    this.sum += s - this.sq[k];
    this.sq[k] = s; this.bpbuf[k] = bp;
    const mwi = this.sum / this.nMwi;
    this.mwi = mwi;
    let beat = false;
    if (i < this.learn) {
      this.learnMax = Math.max(this.learnMax, mwi); this.learnSum += mwi;
    } else if (i === this.learn) {
      this.spki = 0.25 * this.learnMax; this.npki = (0.5 * this.learnSum) / this.learn;
      this.thr1 = this.npki + 0.25 * (this.spki - this.npki);
    } else {
      if (this.m1 > this.m2 && this.m1 >= mwi) {
        const idx = i - 1, v = this.m1, slope = Math.max(...this.sq);
        if (this.lastQrs < 0 || idx - this.lastQrs >= this.refr) {
          if (v > this.thr1) {
            if (this.lastQrs >= 0 && idx - this.lastQrs < this.twave && slope < 0.5 * this.lastSlope) this.npki = 0.125 * v + 0.875 * this.npki;
            else { this.qrs(idx, v, slope, false); beat = true; }
          } else {
            this.npki = 0.125 * v + 0.875 * this.npki;
            if (v > 0.5 * this.thr1 && v > this.sbVal) { this.sbVal = v; this.sbIdx = idx; this.sbSlope = slope; }
          }
          this.thr1 = this.npki + 0.25 * (this.spki - this.npki);
        }
      }
      if (!beat && this.rr.length && this.sbIdx > this.lastQrs && i - this.lastQrs > SEARCHBACK * mean(this.rr)) {
        this.qrs(this.sbIdx, this.sbVal, this.sbSlope, true);
        this.thr1 = this.npki + 0.25 * (this.spki - this.npki);
        beat = true;
      }
    }
    this.m2 = this.m1; this.m1 = mwi;
    this.n++;
    return beat;
  }
}

export function run(sig, fs = FS, notch = true) {
  const p = new PanTompkins(fs, notch), r = [];
  for (const x of sig) if (p.push(x)) r.push(p.rIndex);
  return { hr: p.hr, r, spki: p.spki, npki: p.npki };
}

// ---------- Sentetik EKG (Python synth ile aynı) ----------
export const WAVES = [[-0.2, 0.15, 0.025], [-0.03, -0.1, 0.01], [0, 1, 0.01], [0.03, -0.25, 0.01], [0.3, 0.3, 0.06]];
export const PVC = [[0, 1.2, 0.04], [0.08, -0.4, 0.04], [0.32, -0.4, 0.08]];
export function lcg(seed) {
  let state = seed & 0x7fffffff;
  return () => { state = (Math.imul(1103515245, state) + 12345) & 0x7fffffff; return state / 0x7fffffff - 0.5; };
}
export function beatTimes(seconds, hr = 72, irregular = 0, pvcEvery = 0, seed = 1) {
  const rnd = lcg(seed + 1000), base = 60 / hr, out = [];
  let t = 0.5, k = 0;
  while (t < seconds - 0.4) {
    k++;
    if (pvcEvery && out.length && k % pvcEvery === 0) {
      const prev = out[out.length - 1][0];
      out.push([prev + 0.65 * base, 1]);
      t = prev + 2 * base;
      continue;
    }
    out.push([t, 0]);
    t += base * (1 + 2 * irregular * rnd());
  }
  return out;
}
// Tek bir anın EKG değeri (mV), gürültüsüz. Simülatör bunu akış hâlinde kullanır.
export function ecgAt(t, beats, hr) {
  const base = 60 / hr;
  let v = 0;
  for (const [tb, kind] of beats) {
    const dt = t - tb;
    if (dt < -0.4 || dt > 0.8) continue;
    if (kind === 0) for (const [c0, a, w] of WAVES) { const c = c0 === 0.3 ? 0.3 * Math.sqrt(base) : c0; v += a * Math.exp(-(((dt - c) / w) ** 2)); }
    else for (const [c, a, w] of PVC) v += a * Math.exp(-(((dt - c) / w) ** 2));
  }
  return v;
}
export function synth({ seconds = 10, fs = FS, hr = 72, irregular = 0, pvcEvery = 0, mains = 0, wander = 0, emg = 0, seed = 1 } = {}) {
  const beats = beatTimes(seconds, hr, irregular, pvcEvery, seed), rnd = lcg(seed), n = Math.trunc(seconds * fs), sig = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / fs;
    let v = ecgAt(t, beats, hr);
    v += mains * Math.sin(2 * Math.PI * 50 * t);
    v += wander * Math.sin(2 * Math.PI * 0.3 * t);
    v += emg * rnd();
    sig[i] = v;
  }
  return { sig, r: beats.map(([tb]) => Math.round(tb * fs)), kinds: beats.map(([, k]) => k) };
}

// MODÜL 4 · Elektronik steteskop hesabı (kalp sesi, PCG). Saf JavaScript.
// Aynı hesap: notebooks/lib/pcg_model.py (Python) ve firmware/m04-steteskop/include/pcg_math.h (C++).
// Denetim: site/sim/pcg-ref.json, node tools/check-models.mjs. Açıklama Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

export const FS = 2000, DECIM = 20, ENV_DECAY = 0.995, THRESHOLD = 0.3, REFRACTORY_S = 0.12, LEARN_S = 1.0, ENV_DELAY_S = 0.055;

export class Biquad {
  constructor(kind, f0, fs, q) {
    const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    const b = kind === "lp" ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2];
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

export class Pcg {
  constructor(fs = FS) {
    this.fs = fs; this.efs = fs / DECIM;
    this.f = [new Biquad("hp", 25, fs, 0.7071), new Biquad("hp", 25, fs, 0.7071), new Biquad("lp", 150, fs, 0.7071), new Biquad("lp", 150, fs, 0.7071)];
    this.e = [new Biquad("lp", 8, fs, 0.7071), new Biquad("lp", 8, fs, 0.7071)];
    this.refr = Math.round(REFRACTORY_S * this.efs); this.learn = Math.round(LEARN_S * this.efs); this.delay = Math.round(ENV_DELAY_S * fs);
    this.n = 0; this.j = 0; this.bp = 0; this.env = 0; this.e1 = 0; this.e2 = 0; this.amp = 0; this.armed = true;
    this.lastEv = -1000000; this.ev = []; this.s1 = []; this.hr = 0; this.label = 0; this.labelIdx = -1;
  }
  push(x) {
    let y = x;
    for (const b of this.f) y = b.step(y);
    this.bp = y;
    let v = Math.abs(y);
    for (const b of this.e) v = b.step(v);
    this.env = v;
    this.n++;
    if (this.n % DECIM) return false;
    const e0 = this.env, j = this.j;
    let out = false;
    this.amp = Math.max(this.amp * ENV_DECAY, e0);
    if (e0 < 0.5 * THRESHOLD * this.amp) this.armed = true;
    if (j > this.learn && this.armed && this.e1 > this.e2 && this.e1 >= e0 && this.e1 > THRESHOLD * this.amp && j - 1 - this.lastEv >= this.refr) {
      const k = j - 1;
      this.lastEv = k; this.armed = false;
      this.ev = [...this.ev, k].slice(-3);
      if (this.ev.length === 3) {
        const [a, b, c] = this.ev;
        this.label = c - b < b - a ? 1 : 2;
        this.labelIdx = b * DECIM - this.delay;
        if (this.label === 1) {
          this.s1 = [...this.s1, b].slice(-5);
          if (this.s1.length >= 2) {
            let sum = 0;
            for (let i = 0; i < this.s1.length - 1; i++) sum += this.s1[i + 1] - this.s1[i];
            this.hr = (60 * this.efs) / (sum / (this.s1.length - 1));
          }
        }
        out = true;
      }
    }
    this.e2 = this.e1; this.e1 = e0;
    this.j++;
    return out;
  }
}

export function run(sig, fs = FS) {
  const p = new Pcg(fs), events = [];
  for (const x of sig) if (p.push(x)) events.push([p.labelIdx, p.label]);
  return { hr: p.hr, events };
}

export function lcg(seed) {
  let state = seed & 0x7fffffff;
  return () => { state = (Math.imul(1103515245, state) + 12345) & 0x7fffffff; return state / 0x7fffffff - 0.5; };
}
export const systole = (hr) => 0.3 * Math.sqrt(60 / hr);

// Tek bir anın kalp sesi değeri (gürültüsüz kısım + üfürüm). r3: üfürüm için rastgele sayı.
export function heartAt(t, hr, murmur, r3) {
  const base = 60 / hr, sys = systole(hr), t0 = 0.3;
  const kk = t >= t0 ? Math.floor((t - t0) / base) : -1;
  let v = 0;
  for (const b of [kk - 1, kk, kk + 1]) {
    if (b < 0) continue;
    const tb = t0 + b * base, d1 = t - tb - 0.05, d2 = t - tb - sys;
    if (Math.abs(d1) < 0.1) v += 1.0 * Math.exp(-((d1 / 0.025) ** 2)) * Math.sin(2 * Math.PI * 50 * d1);
    if (Math.abs(d2) < 0.08) v += 0.7 * Math.exp(-((d2 / 0.018) ** 2)) * Math.sin(2 * Math.PI * 80 * d2);
    if (murmur && t - tb > 0.1 && t - tb < sys - 0.04) v += murmur * r3;
  }
  return v;
}

export function synth({ seconds = 10, fs = FS, hr = 72, murmur = 0, breath = 0, noise = 0, seed = 1 } = {}) {
  const rnd = lcg(seed), base = 60 / hr, sys = systole(hr), n = Math.trunc(seconds * fs), sig = new Array(n), s1 = [], s2 = [];
  for (let k = 0; 0.3 + k * base < seconds; k++) { s1.push(Math.floor((0.3 + k * base + 0.05) * fs + 0.5)); s2.push(Math.floor((0.3 + k * base + sys) * fs + 0.5)); }
  for (let i = 0; i < n; i++) {
    const t = i / fs, r1 = rnd(), r2 = rnd(), r3 = rnd();
    let v = heartAt(t, hr, murmur, r3);
    v += breath * r2 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * t));
    v += noise * r1;
    sig[i] = v;
  }
  return { sig, s1, s2 };
}

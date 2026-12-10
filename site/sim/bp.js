// MODÜL 5 · Osilometrik tansiyon hesabı ve güvenlik bekçisi. Saf JavaScript.
// Aynı hesap: notebooks/lib/bp_model.py (Python) ve firmware/m05-tansiyon/include/bp_math.h (C++).
// Denetim: site/sim/bp-ref.json, node tools/check-models.mjs. Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

export const FS = 40, HP_HZ = 0.5, LP_HZ = 5.0, REFRACTORY_S = 0.33, LEARN_S = 1.0, THRESHOLD = 0.35, TRACK_DECAY = 0.995;
export const SYS_RATIO = 0.55, DIA_RATIO = 0.85, MIN_BEATS = 8, ARTIFACT_RATIO = 2.0, P_LIMIT = 200.0, T_LIMIT = 60.0;
// Python round(): yarıda çifte yuvarlar. Burada kullanılan sayılarda yarım değer çıkmaz; Math.round yeterlidir.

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

export class Osc {
  constructor(fs = FS) {
    this.fs = fs;
    this.hp = new Biquad("hp", HP_HZ, fs, 0.7071);
    this.lp = new Biquad("lp", LP_HZ, fs, 0.7071);
    this.refr = Math.round(REFRACTORY_S * fs); this.learn = Math.round(LEARN_S * fs);
    this.n = 0; this.o1 = 0; this.o2 = 0; this.p1 = 0; this.p0 = 0; this.low = 0; this.last = -1000000;
    this.osc = 0; this.amp = 0; this.beats = [];
  }
  push(p) {
    if (this.n === 0) this.p0 = p;
    const o = this.lp.step(this.hp.step(p - this.p0));
    this.osc = o;
    if (this.n > this.learn) this.amp = Math.max(this.amp * TRACK_DECAY, o);
    const k = this.n - 1;
    let found = false;
    if (this.n >= 2 && k > this.learn && this.o1 > this.o2 && this.o1 >= o && this.o1 > THRESHOLD * this.amp && this.o1 > 0 && k - this.last >= this.refr) {
      if (this.last > -1000000) this.beats.push([this.p1, this.o1 - this.low]);
      this.last = k; this.low = this.o1; found = true;
    }
    if (o < this.low) this.low = o;
    this.o2 = this.o1; this.o1 = o; this.p1 = p;
    this.n++;
    return found;
  }
  finish() { return estimate(this.beats); }
}

export function estimate(beats) {
  const n = beats.length;
  const out = { ok: false, sys: 0, map: 0, dia: 0, beats: n, artifact: false };
  if (n < MIN_BEATS) return out;
  const p = beats.map((b) => b[0]), a = beats.map((b) => b[1]);
  const s = [];
  for (let i = 0; i < n; i++) {
    const w = a.slice(Math.max(0, i - 2), Math.min(n, i + 3)).sort((x, y) => x - y), k = w.length;
    s.push(k % 2 ? w[(k - 1) / 2] : (w[k / 2 - 1] + w[k / 2]) / 2);
  }
  const top = Math.max(...s);
  for (let i = 0; i < n; i++) if (a[i] > ARTIFACT_RATIO * s[i] && a[i] > 0.5 * top) { out.artifact = true; return out; }
  let m = 0;
  for (let i = 1; i < n; i++) if (s[i] > s[m]) m = i;
  const amax = s[m];
  out.map = p[m];
  let th = SYS_RATIO * amax, sys = null;
  for (let i = m - 1; i >= 0; i--) if (s[i] < th) { sys = p[i] + ((th - s[i]) * (p[i + 1] - p[i])) / (s[i + 1] - s[i]); break; }
  th = DIA_RATIO * amax;
  let dia = null;
  for (let i = m + 1; i < n; i++) if (s[i] < th) { dia = p[i] + ((th - s[i]) * (p[i - 1] - p[i])) / (s[i - 1] - s[i]); break; }
  if (sys === null || dia === null) return out;
  out.sys = sys; out.dia = dia;
  out.ok = sys > out.map && out.map > dia;
  return out;
}

export class Guard {
  constructor(pLimit = P_LIMIT, tLimit = T_LIMIT) { this.pLimit = pLimit; this.tLimit = tLimit; this.tripped = false; this.reason = 0; }
  step(p, t) {
    if (!this.tripped) {
      if (p >= this.pLimit) { this.tripped = true; this.reason = 1; }
      else if (t >= this.tLimit) { this.tripped = true; this.reason = 2; }
    }
    return this.tripped;
  }
}

export function run(press, fs = FS) {
  const o = new Osc(fs);
  for (const x of press) o.push(x);
  const r = o.finish();
  r.pairs = o.beats.map((b) => [b[0], b[1]]);
  return r;
}

function lcg(seed) {
  let st = seed & 0x7fffffff;
  return () => { st = Number((1103515245n * BigInt(st) + 12345n) & 0x7fffffffn); return st / 0x7fffffff - 0.5; };
}
export function envelopeWidths(sys, dia, map) {
  return [(sys - map) / Math.sqrt(-Math.log(SYS_RATIO)), (map - dia) / Math.sqrt(-Math.log(DIA_RATIO))];
}
// Boşaltma sırasında manşon basıncı (mmHg). Açıklama: bp_model.synth.
export function synth({ sys = 120, dia = 80, hr = 72, start = 170, end = 40, rate = 3, amp = 2, noise = 0, artifact = 0, fs = FS, seed = 1 } = {}) {
  const map = dia + (sys - dia) / 3;
  const [wh, wl] = envelopeWidths(sys, dia, map);
  const rnd = lcg(seed);
  const secs = (start - end) / rate, n = Math.trunc(secs * fs), base = 60 / hr;
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / fs;
    let v = start - rate * t;
    const k = t >= 0.4 ? Math.floor((t - 0.4) / base) : -1;
    if (k >= 0) {
      const d = t - 0.4 - k * base;
      if (d < 0.3) {
        const pk = start - rate * (0.4 + k * base), w = pk > map ? wh : wl;
        v += amp * Math.exp(-(((pk - map) / w) ** 2)) * Math.sin((Math.PI * d) / 0.3);
      }
    }
    if (artifact && Math.abs(t - secs / 2) < 0.4) v += artifact * Math.sin((Math.PI * (t - secs / 2 + 0.4)) / 0.8);
    v += noise * rnd();
    out.push(v);
  }
  return { press: out, map };
}

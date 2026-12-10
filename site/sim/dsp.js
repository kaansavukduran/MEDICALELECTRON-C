// Sinyal işleme çekirdeği. notebooks/m00-sinyal.ipynb ile aynı hesap.
// Biquad katsayıları: RBJ "Audio EQ Cookbook" formülleri. filtfilt: ileri + geri süzme (faz kayması yok).
// Tarayıcıda ve Node'da çalışır (tools/check.mjs bu dosyayı test eder).

const TAU = Math.PI * 2;

// Gauss dağılımlı rastgele sayı (Box-Muller), tohumlu üreteç ile.
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  const uni = () => ((s = (s * 1664525 + 1013904223) >>> 0) + 0.5) / 4294967296;
  return () => Math.sqrt(-2 * Math.log(uni())) * Math.cos(TAU * uni());
}

export function makeSignal({ fs = 500, seconds = 8.192, f0 = 1.2, amp = 1, mains = 0.4, drift = 0.8, white = 0.15, seed = 7 } = {}) {
  const n = Math.round(fs * seconds);
  const g = rng(seed);
  const t = new Float64Array(n), clean = new Float64Array(n), x = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    t[i] = i / fs;
    clean[i] = amp * Math.sin(TAU * f0 * t[i]);
    x[i] = clean[i] + mains * Math.sin(TAU * 50 * t[i]) + drift * Math.sin(TAU * 0.15 * t[i]) + white * g();
  }
  return { t, clean, x, fs };
}

function norm(b0, b1, b2, a0, a1, a2) {
  return { b: [b0 / a0, b1 / a0, b2 / a0], a: [1, a1 / a0, a2 / a0] };
}
export function lowpass(fc, fs, Q) {
  const w = (TAU * fc) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
  return norm((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al);
}
export function highpass(fc, fs, Q) {
  const w = (TAU * fc) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
  return norm((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
}
export function notch(fc, fs, Q) {
  const w = (TAU * fc) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
  return norm(1, -2 * c, 1, 1 + al, -2 * c, 1 - al);
}
// Butterworth kademeleri: 2. derece için Q = 0,7071; 4. derece için Q = 0,5412 ve 1,3066.
export const BUTTER_Q = { 2: [Math.SQRT1_2], 4: [0.5411961, 1.3065630] };

function biquad(x, { b, a }) {
  const y = new Float64Array(x.length);
  let x1 = x[0], x2 = x[0], y1 = x[0], y2 = x[0];
  // Başlangıç durumu: ilk örnek sabitmiş gibi (kenar sıçramasını azaltır).
  const dc = (b[0] + b[1] + b[2]) / (1 + a[1] + a[2] || 1);
  y1 = y2 = x[0] * (Number.isFinite(dc) ? dc : 0);
  for (let i = 0; i < x.length; i++) {
    const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
export function cascade(x, stages) {
  return stages.reduce((s, st) => biquad(s, st), x);
}
export function filtfilt(x, stages) {
  const f = cascade(x, stages);
  f.reverse();
  const r = cascade(f, stages);
  return r.reverse();
}

// Hann pencereli FFT genlik spektrumu (n, 2'nin kuvveti olmalı).
export function spectrum(x, fs) {
  let n = 1;
  while (n * 2 <= x.length) n *= 2;
  const re = new Float64Array(n), im = new Float64Array(n);
  let wsum = 0;
  for (let i = 0; i < n; i++) {
    const w = 0.5 - 0.5 * Math.cos((TAU * i) / (n - 1));
    re[i] = x[i] * w; wsum += w;
  }
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -TAU / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k + len / 2] = re[i + k] - ar; im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar; im[i + k] += ai;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
  const half = n / 2 + 1, f = new Float64Array(half), A = new Float64Array(half);
  for (let i = 0; i < half; i++) { f[i] = (i * fs) / n; A[i] = (2 * Math.hypot(re[i], im[i])) / wsum; }
  return { f, A };
}

export function rmsBetween(a, b, from, to) {
  let s = 0, c = 0;
  for (let i = from; i < to; i++) { const d = a[i] - b[i]; s += d * d; c++; }
  return Math.sqrt(s / c);
}

// Notebook ile aynı zincir: yüksek geçiren -> çentik -> alçak geçiren.
export function chain({ fs, hp = 0.5, lp = 15, notchOn = true, hpOn = true, lpOn = true }) {
  const st = [];
  if (hpOn) st.push(...BUTTER_Q[2].map((q) => highpass(hp, fs, q)));
  if (notchOn) st.push(notch(50, fs, 30));
  if (lpOn) st.push(...BUTTER_Q[4].map((q) => lowpass(lp, fs, q)));
  return st;
}

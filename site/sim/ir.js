// MODÜL 1 · Kızılötesi ölçüm modeli. Saf JavaScript, tarayıcı ve Node'da çalışır.
// Aynı hesap: notebooks/m01-atesolcer.ipynb (Python) ve firmware/m01-atesolcer/include/ir_math.h (C++).
// Üçü aynı referans tablosuyla denetlenir: site/sim/ir-ref.json, node tools/check-m01.mjs.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

const H = 6.62607015e-34, C0 = 2.99792458e8, KB = 1.380649e-23;
export const BAND = [5.5, 14]; // sensör filtresinin geçirdiği dalga boyu aralığı, mikrometre (µm). Kaynak: MLX90614 veri sayfası.

// Planck yasası: siyah cismin bir dalga boyundaki ışınımı (W·m⁻²·sr⁻¹·m⁻¹).
export function planck(lambdaUm, tC) {
  const l = lambdaUm * 1e-6, t = tC + 273.15;
  return (2 * H * C0 * C0) / l ** 5 / Math.expm1((H * C0) / (l * KB * t));
}

// Sensör bandındaki toplam ışınım (Simpson kuralı, 200 aralık).
export function bandRadiance(tC, lo = BAND[0], hi = BAND[1]) {
  const n = 200, h = (hi - lo) / n;
  let s = planck(lo, tC) + planck(hi, tC);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * planck(lo + i * h, tC);
  return (s * h * 1e-6) / 3;
}

// Ters işlem: banttaki ışınımdan sıcaklık (ikiye bölme yöntemi, -60..200 °C).
export function bandToTemp(L) {
  let a = -60, b = 200;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (bandRadiance(m) < L) a = m; else b = m; }
  return (a + b) / 2;
}

// Görüş alanı (FOV): sensör bir koni içini görür. d uzaklıkta lekenin çapı = 2·d·tan(FOV/2).
export function spotDiameter(distCm, fovDeg) { return 2 * distCm * Math.tan((fovDeg * Math.PI) / 360); }
// Hedef lekenin ne kadarını doldurur (0..1). Kalan kısım arka planı (ortamı) görür.
export function fillFraction(distCm, targetCm, fovDeg) {
  const s = spotDiameter(distCm, fovDeg);
  return s <= targetCm ? 1 : (targetCm / s) ** 2;
}

// Firmware ile aynı düzeltme (Stefan-Boltzmann yaklaşımı). ir_math.h: emissivityCorrect.
export function emissivityCorrect(tmC, taC, eps) {
  if (eps >= 0.999) return tmC;
  eps = Math.max(eps, 0.1);
  const tm = tmC + 273.15, ta = taC + 273.15;
  const t4 = Math.max(0, (tm ** 4 - (1 - eps) * ta ** 4) / eps);
  return t4 ** 0.25 - 273.15;
}

// Tam ölçüm zinciri: cisim → koni → sensör (eps = 1) → firmware düzeltmesi → kalibrasyon.
// p: { tObj, tAmb, epsTrue, epsSet, dist, target, fov, gain, offset }
export function reading(p) {
  const f = fillFraction(p.dist, p.target, p.fov);
  const surf = p.epsTrue * bandRadiance(p.tObj) + (1 - p.epsTrue) * bandRadiance(p.tAmb);
  const L = f * surf + (1 - f) * bandRadiance(p.tAmb);
  const tSensor = bandToTemp(L);
  const tEps = emissivityCorrect(tSensor, p.tAmb, p.epsSet);
  const tCal = (p.gain ?? 1) * tEps + (p.offset ?? 0);
  return { fill: f, tSensor, tEps, tCal, error: tCal - p.tObj };
}

// En küçük kareler doğrusu: ref = gain · olcum + offset.
export function fitLinear(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  const gain = sxx > 0 ? sxy / sxx : 1;
  return { gain, offset: my - gain * mx };
}

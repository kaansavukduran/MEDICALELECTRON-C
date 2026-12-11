// Sentetik örnekler yalnız yazılım dersinde kullanılır.
export function syntheticRhythm(kind, fs = 125) {
  const x = [], t = [];
  for (let i = 0; i < 4 * fs; i++) {
    const s = i / fs;
    const phase = s % .8;
    const normal = Math.exp(-((phase - .15) ** 2) / .00035) - .18 * Math.exp(-((phase - .19) ** 2) / .0004);
    const flutter = .7 * Math.sin(2 * Math.PI * 4 * s + .6 * Math.sin(2 * s)) + .19 * Math.sin(2 * Math.PI * 7 * s);
    t.push(s); x.push(kind === "normal" ? normal : flutter);
  }
  return { t, x };
}
export function classify(x, fs) {
  const quantile = (values, q) => {
    const sorted = [...values].sort((a,b) => a-b), idx = q * (sorted.length-1), lo = Math.floor(idx);
    return sorted[lo] + (idx-lo) * (sorted[Math.ceil(idx)]-sorted[lo]);
  };
  const median = quantile(x,.5), centered = x.map(v => v-median);
  const scale = quantile(centered.map(Math.abs),.95);
  if (scale < 1e-6) return false;
  let occupied = 0, changes = 0;
  for (let i = 0; i < centered.length; i++) {
    if (Math.abs(centered[i]) > .3 * scale) occupied++;
    if (i && (centered[i] > 0) !== (centered[i-1] > 0)) changes++;
  }
  const rate = changes * fs / x.length;
  return occupied / x.length >= .36 && rate >= 2 && rate <= 28;
}

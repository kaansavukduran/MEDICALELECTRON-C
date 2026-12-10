// MODÜL 5 · Osilometrik tansiyon hesabı ve güvenlik bekçisi. Donanımdan bağımsızdır.
// Aynı hesap: notebooks/lib/bp_model.py ve site/sim/bp.js. Denetim: node tools/check-models.mjs.
// Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once
#include <math.h>

namespace bp {
const double HP_HZ = 0.5, LP_HZ = 5.0, REFRACTORY_S = 0.33, LEARN_S = 1.0, THRESHOLD = 0.35, TRACK_DECAY = 0.995;
const double SYS_RATIO = 0.55, DIA_RATIO = 0.85, ARTIFACT_RATIO = 2.0, P_LIMIT = 200.0, T_LIMIT = 60.0;
const int MIN_BEATS = 8, MAX_BEATS = 160;
inline long iround(double x) { return (long)floor(x + 0.5); }

struct Biquad {
  double b0, b1, b2, a1, a2, x1, x2, y1, y2;
  void init(bool lowpass, double f0, double fs, double q) {
    double w = 2 * M_PI * f0 / fs, c = cos(w), s = sin(w), al = s / (2 * q), b[3];
    if (lowpass) { b[0] = (1 - c) / 2; b[1] = 1 - c; b[2] = (1 - c) / 2; }
    else { b[0] = (1 + c) / 2; b[1] = -(1 + c); b[2] = (1 + c) / 2; }
    double a0 = 1 + al;
    b0 = b[0] / a0; b1 = b[1] / a0; b2 = b[2] / a0; a1 = -2 * c / a0; a2 = (1 - al) / a0;
    x1 = x2 = y1 = y2 = 0;
  }
  double step(double x) {
    double y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  }
};

struct Result { bool ok, artifact; double sys, map, dia; int beats; };

// (basınç, genlik) çiftlerinden SYS, MAP, DIA. Basınçlar azalan sıradadır.
inline Result estimate(const double* p, const double* a, int n) {
  Result r = {false, false, 0, 0, 0, n};
  if (n < MIN_BEATS) return r;
  static double s[MAX_BEATS];
  for (int i = 0; i < n; i++) {
    double w[5]; int k = 0;
    for (int j = (i - 2 < 0 ? 0 : i - 2); j < (i + 3 > n ? n : i + 3); j++) {
      double v = a[j]; int q = k++;
      while (q > 0 && w[q - 1] > v) { w[q] = w[q - 1]; q--; }
      w[q] = v;
    }
    s[i] = (k % 2) ? w[k / 2] : (w[k / 2 - 1] + w[k / 2]) / 2;
  }
  double top = s[0];
  for (int i = 1; i < n; i++) if (s[i] > top) top = s[i];
  for (int i = 0; i < n; i++) if (a[i] > ARTIFACT_RATIO * s[i] && a[i] > 0.5 * top) { r.artifact = true; return r; }
  int m = 0;
  for (int i = 1; i < n; i++) if (s[i] > s[m]) m = i;
  double amax = s[m];
  r.map = p[m];
  double th = SYS_RATIO * amax; bool fs_ = false, fd = false;
  for (int i = m - 1; i >= 0; i--) if (s[i] < th) { r.sys = p[i] + (th - s[i]) * (p[i + 1] - p[i]) / (s[i + 1] - s[i]); fs_ = true; break; }
  th = DIA_RATIO * amax;
  for (int i = m + 1; i < n; i++) if (s[i] < th) { r.dia = p[i] + (th - s[i]) * (p[i - 1] - p[i]) / (s[i - 1] - s[i]); fd = true; break; }
  if (!fs_ || !fd) { r.sys = r.dia = 0; return r; }
  r.ok = r.sys > r.map && r.map > r.dia;
  return r;
}

struct Osc {
  Biquad hp, lp; long refr, learn, n, last; double o1, o2, p1, p0, low, osc, amp;
  double bp_[MAX_BEATS], ba[MAX_BEATS]; int nb;
  explicit Osc(double fs = 40) { begin(fs); }
  void begin(double fs) {
    hp.init(false, HP_HZ, fs, 0.7071); lp.init(true, LP_HZ, fs, 0.7071);
    refr = iround(REFRACTORY_S * fs); learn = iround(LEARN_S * fs);
    n = 0; o1 = o2 = p1 = p0 = low = osc = amp = 0; last = -1000000; nb = 0;
  }
  // Bir örnek ekler. Yeni atım bulunursa true döner.
  bool push(double p) {
    if (n == 0) p0 = p;
    double o = lp.step(hp.step(p - p0));
    osc = o;
    if (n > learn) amp = (amp * TRACK_DECAY > o) ? amp * TRACK_DECAY : o;
    long k = n - 1; bool found = false;
    if (n >= 2 && k > learn && o1 > o2 && o1 >= o && o1 > THRESHOLD * amp && o1 > 0 && k - last >= refr) {
      if (last > -1000000 && nb < MAX_BEATS) { bp_[nb] = p1; ba[nb] = o1 - low; nb++; }
      last = k; low = o1; found = true;
    }
    if (o < low) low = o;
    o2 = o1; o1 = o; p1 = p; n++;
    return found;
  }
  Result finish() const { return estimate(bp_, ba, nb); }
};

// Güvenlik bekçisi (B1 kural 6). step() true dönerse pompa durur ve valf açılır. reason: 1 basınç, 2 süre.
struct Guard {
  double pLimit, tLimit; bool tripped; int reason;
  explicit Guard(double pl = P_LIMIT, double tl = T_LIMIT) : pLimit(pl), tLimit(tl), tripped(false), reason(0) {}
  bool step(double p, double t) {
    if (!tripped) {
      if (p >= pLimit) { tripped = true; reason = 1; }
      else if (t >= tLimit) { tripped = true; reason = 2; }
    }
    return tripped;
  }
};
}  // namespace bp

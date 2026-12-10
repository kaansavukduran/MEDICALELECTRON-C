// MODÜL 2 · Nabız oksimetre hesabı. Donanımdan bağımsızdır.
// Aynı hesap: notebooks/lib/ppg_model.py ve site/sim/ppg.js. Denetim: node tools/check-models.mjs.
// Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once
#include <math.h>
#include <string.h>

namespace ppg {
const double FC_DC = 0.5, REFRACTORY_S = 0.3, FINGER_MIN = 30000, SPO2_A = 110, SPO2_B = 25;
const double ENV_DECAY = 0.997, THRESHOLD = 0.5, GAP_FRAC = 0.5, REGULAR = 0.25;
const int LP_N = 5;

inline double spo2FromR(double r) { double s = SPO2_A - SPO2_B * r; return s < 0 ? 0 : (s > 100 ? 100 : s); }

// Küçük dizinin ortancası (en çok 8 eleman).
inline double median(const double* v, int n) {
  double s[8];
  for (int i = 0; i < n; i++) s[i] = v[i];
  for (int i = 1; i < n; i++) { double x = s[i]; int j = i - 1; while (j >= 0 && s[j] > x) { s[j + 1] = s[j]; j--; } s[j + 1] = x; }
  return n % 2 ? s[n / 2] : 0.5 * (s[n / 2 - 1] + s[n / 2]);
}

struct Ppg {
  double fs, a; int refractory;
  long n; double dcR, dcI, bufR[LP_N], bufI[LP_N], p2, p1, amp; long lastPeak;
  double intervals[5]; int nInt; double rs[4]; int nRs; bool hasCyc; double cyc[4];
  double hr, r, spo2, pi; bool finger, armed, valid;

  explicit Ppg(double fs_ = 100) : fs(fs_) {
    a = 1.0 - exp(-2.0 * M_PI * FC_DC / fs);
    refractory = (int)lround(REFRACTORY_S * fs);
    reset();
  }
  void reset() {
    n = 0; dcR = dcI = 0; memset(bufR, 0, sizeof bufR); memset(bufI, 0, sizeof bufI);
    p2 = p1 = 0; amp = 0; armed = true; valid = false; lastPeak = -1000000000L; nInt = 0; nRs = 0; hasCyc = false;
    hr = r = spo2 = pi = 0; finger = false;
  }
  // Bir örnek ekler. Yeni atım bulunursa true döner.
  bool push(double red, double ir) {
    if (ir < FINGER_MIN) { reset(); return false; }
    if (n == 0) { dcR = red; dcI = ir; }
    finger = true;
    dcR += a * (red - dcR);
    dcI += a * (ir - dcI);
    int k = (int)(n % LP_N);
    bufR[k] = red - dcR; bufI[k] = ir - dcI;
    int m = n + 1 < LP_N ? (int)(n + 1) : LP_N;
    double sr = 0, si = 0;
    for (int j = 0; j < m; j++) { sr += bufR[j]; si += bufI[j]; }
    double acR = sr / m, acI = si / m, p0 = -acI;
    if (!hasCyc) { cyc[0] = cyc[1] = acR; cyc[2] = cyc[3] = acI; hasCyc = true; }
    else { cyc[0] = fmin(cyc[0], acR); cyc[1] = fmax(cyc[1], acR); cyc[2] = fmin(cyc[2], acI); cyc[3] = fmax(cyc[3], acI); }
    bool beat = false;
    long idx = n - 1;
    amp = fmax(amp * ENV_DECAY, p0);
    if (p0 < 0) armed = true;
    long gap = refractory;
    if (nInt) { long g = (long)(GAP_FRAC * median(intervals, nInt)); if (g > gap) gap = g; }
    if (armed && n >= 2 && p1 > p2 && p1 >= p0 && p1 > THRESHOLD * amp && idx - lastPeak >= gap) {
      if (lastPeak > 0 && n > 2 * fs) {
        if (nInt == 5) { memmove(intervals, intervals + 1, 4 * sizeof(double)); nInt = 4; }
        intervals[nInt++] = (double)(idx - lastPeak);
        double med = median(intervals, nInt), lo = intervals[0], hi = intervals[0];
        for (int i = 1; i < nInt; i++) { lo = fmin(lo, intervals[i]); hi = fmax(hi, intervals[i]); }
        valid = nInt >= 3 && (hi - lo) <= REGULAR * med;
        double acr = cyc[1] - cyc[0], aci = cyc[3] - cyc[2];
        if (aci > 0 && dcR > 0) {
          if (nRs == 4) { memmove(rs, rs + 1, 3 * sizeof(double)); nRs = 3; }
          rs[nRs++] = (acr / dcR) / (aci / dcI);
          double s = 0; for (int i = 0; i < nRs; i++) s += rs[i];
          r = s / nRs; pi = 100.0 * aci / dcI;
        }
        hr = valid ? 60.0 * fs / med : 0;
        spo2 = valid ? spo2FromR(r) : 0;
        beat = true;
      }
      lastPeak = idx;
      armed = false;
      hasCyc = false;
    }
    p2 = p1; p1 = p0;
    n++;
    return beat;
  }
};
}  // namespace ppg

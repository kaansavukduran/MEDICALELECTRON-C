// MODÜL 7 · Spirometre hesabı: akış, sıfır, hacim, başlangıç ve bitiş, FEV1, FVC, PEF, BTPS, kalibrasyon.
// Donanımdan bağımsızdır. Aynı hesap: notebooks/lib/spiro_model.py ve site/sim/spiro.js.
// Denetim: node tools/check-models.mjs. Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once
#include <math.h>

namespace spiro {
const double ZERO_S = 0.5, START_FLOW = 0.20, BASE_FLOW = 0.05, BACK_S = 0.5, PLATEAU_L = 0.025, MAX_S = 15.0, WAIT_S = 10.0;
const double BEV_FRAC = 0.05, BEV_MIN = 0.100, COUGH_RISE = 0.5, MIN_FVC = 0.5, SYRINGE_L = 3.0, CAL_TOL = 5.0;
const int HALF_W = 4;
// En çok örnek: bekleme (10 s) + üfleme (15 s) + 1 s pay, 100 Hz.
const int MAX_N = 2600;
enum State { ZERO = 0, WAIT = 1, BLOW = 2, DONE = 3 };
inline long iround(double x) { return (long)floor(x + 0.5); }

// Basınç farkından akış (L/s): dp = r1·Q + r2·Q·|Q| denkleminin çözümü.
inline double flowOf(double dp, double r1, double r2) {
  if (r2 <= 0) return dp / r1;
  double a = fabs(dp), q = 2.0 * a / (r1 + sqrt(r1 * r1 + 4.0 * r2 * a));
  return dp >= 0 ? q : -q;
}
// Suyun doymuş buhar basıncı (hPa), Antoine denklemi (sabitler DOĞRULANMADI).
inline double psatHpa(double t) { return 1.333224 * pow(10.0, 8.07131 - 1730.63 / (233.426 + t)); }
// ATPS → BTPS hacim çarpanı. t ortam ısısı (°C), p ortam basıncı (hPa), rh bağıl nem (%).
inline double btpsFactor(double t, double p, double rh) {
  double ph2o = rh / 100.0 * psatHpa(t);
  return (p - ph2o) / (p - psatHpa(37.0)) * (310.15 / (273.15 + t));
}
// Şırınga kalibrasyonu: yüzde hata ve yeni kazanç.
inline double calError(double vMeas, double vSyr = SYRINGE_L) { return 100.0 * (vMeas - vSyr) / vSyr; }
inline bool calPass(double vMeas, double vSyr = SYRINGE_L) { return fabs(calError(vMeas, vSyr)) <= CAL_TOL; }
inline double calGain(double vMeas, double gain, double vSyr = SYRINGE_L) { return gain * vSyr / vMeas; }

struct Result {
  bool ok, slowStart, cough, small; int endReason; long kb, ke, ip;
  double fvc, fev1, ratio, pef, bev, t0, fet, vbase;
};

inline double interp(const double* a, long n, double x) {
  if (x <= 0) return a[0];
  long i = (long)floor(x);
  if (i >= n - 1) return a[n - 1];
  return a[i] + (x - i) * (a[i + 1] - a[i]);
}

// Akış ve hacim dizilerinden sonuçlar. ks: başlangıç örneği (yoksa −1).
inline Result evaluate(const double* q, const double* v, long n, long ks, double fs, int endReason) {
  Result r = {false, false, false, false, endReason, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
  const int w = HALF_W;
  if (ks < 0 || n - ks < 2 * w + 2) { r.small = true; return r; }
  long kb = ks, back = iround(BACK_S * fs);
  while (kb > 0 && q[kb] > BASE_FLOW && ks - kb < back) kb--;
  long ke = n - 1;
  double vb = v[kb], vmax = vb;
  for (long k = kb; k <= ke; k++) if (v[k] > vmax) vmax = v[k];
  double fvc = vmax - vb, pef = -1e9;
  long ip = -1;
  for (long k = kb + w; k <= ke - w; k++) { double qk = (v[k + w] - v[k - w]) / (2 * w / fs); if (qk > pef) { pef = qk; ip = k; } }
  if (ip < 0 || pef <= 0) { r.small = true; return r; }
  double vp = v[ip] - vb, t0 = ip / fs - vp / pef, x0 = t0 * fs;
  double bev = x0 <= kb ? 0.0 : interp(v, n, x0) - vb;
  double fev1 = interp(v, n, x0 + fs) - vb;
  if (fev1 > fvc) fev1 = fvc;
  bool cough = false; double lo = pef;
  long kend = (long)floor(x0 + fs);
  if (ke - w < kend) kend = ke - w;
  for (long k = ip + 1; k <= kend; k++) {
    double qk = (v[k + w] - v[k - w]) / (2 * w / fs);
    if (qk < lo) lo = qk;
    if (qk - lo > COUGH_RISE) { cough = true; break; }
  }
  double lim = BEV_FRAC * fvc > BEV_MIN ? BEV_FRAC * fvc : BEV_MIN;
  r.fvc = fvc; r.fev1 = fev1; r.ratio = fvc > 0 ? fev1 / fvc : 0.0; r.pef = pef; r.bev = bev; r.t0 = t0;
  r.fet = ke / fs - t0; r.slowStart = bev > lim; r.cough = cough; r.small = fvc < MIN_FVC;
  r.kb = kb; r.ke = ke; r.ip = ip; r.vbase = vb;
  r.ok = !(r.slowStart || r.cough || r.small);
  return r;
}

// Basınç farkı örneklerini (Pa) tek tek alır. Durum: ZERO → WAIT → BLOW → DONE.
// Diziler sınıfın içindedir (2 × 2600 × 8 bayt ≈ 41 KB). Firmware'de tek bir genel (global) nesne kullan.
struct Spiro {
  double fs, r1, r2, gain, btps, dt, zsum, offset;
  long zeroN, zcount, n, kStart; int state, endReason; bool done;
  Result res;
  double q[MAX_N], v[MAX_N];
  Spiro() { begin(100, 25.0, 0.5, 1.0, 1.0); }
  void begin(double fs_, double r1_, double r2_, double gain_, double btps_) {
    fs = fs_; r1 = r1_; r2 = r2_; gain = gain_; btps = btps_; dt = 1.0 / fs;
    zeroN = iround(ZERO_S * fs); zsum = 0; zcount = 0; offset = 0; n = 0; kStart = -1;
    state = ZERO; endReason = 0; done = false;
  }
  // Bir örnek ekler. Durumu döndürür.
  int push(double dp) {
    if (state == DONE) return DONE;
    if (state == ZERO) {
      zsum += dp; zcount++;
      if (zcount >= zeroN) { offset = zsum / zcount; state = WAIT; }
      return state;
    }
    if (n >= MAX_N) { if (endReason == 0) endReason = 2; finish(); return state; }
    double qq = gain * flowOf(dp - offset, r1, r2) * btps;
    double vol = n == 0 ? 0.0 : v[n - 1] + (qq + q[n - 1]) * 0.5 * dt;
    q[n] = qq; v[n] = vol;
    long i = n; n++;
    long f = (long)fs;
    if (state == WAIT) {
      if (qq >= START_FLOW) { state = BLOW; kStart = i; }
      else if (i >= iround(WAIT_S * fs)) { endReason = 3; finish(); }
    } else if (state == BLOW) {
      if (i - kStart >= f && v[i] - v[i - f] < PLATEAU_L) { endReason = 1; finish(); }
      else if (i - kStart >= iround(MAX_S * fs)) { endReason = 2; finish(); }
    }
    return state;
  }
  // Testi bitirir ve sonuçları hesaplar.
  const Result& finish() {
    if (done) return res;
    done = true; state = DONE;
    if (endReason == 0) endReason = 2;
    res = evaluate(q, v, n, kStart, fs, endReason);
    return res;
  }
  // Son örneğin hacmi (L), taban noktası bilinmeden: canlı gösterim için.
  double volumeNow() const { return n ? v[n - 1] - (kStart >= 0 ? v[kStart] : 0.0) : 0.0; }
  double flowNow() const { return n ? q[n - 1] : 0.0; }
};
}  // namespace spiro

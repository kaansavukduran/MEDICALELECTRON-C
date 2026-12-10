// MODÜL 3 · EKG hesabı (Pan-Tompkins). Donanımdan bağımsızdır.
// Aynı hesap: notebooks/lib/ecg_model.py ve site/sim/ecg.js. Denetim: node tools/check-models.mjs.
// Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once
#include <math.h>

namespace ecg {
const double MWI_S = 0.15, LEARN_S = 2.0, REFRACTORY_S = 0.2, TWAVE_S = 0.36, SEARCHBACK = 1.66;
const int RR_N = 8, MAXW = 64;
inline int iround(double x) { return (int)floor(x + 0.5); }

struct Biquad {
  double b0, b1, b2, a1, a2, x1, x2, y1, y2;
  // kind: 'l' alçak geçiren, 'h' yüksek geçiren, 'n' çentik
  void init(char kind, double f0, double fs, double q) {
    double w = 2 * M_PI * f0 / fs, c = cos(w), s = sin(w), al = s / (2 * q), b[3];
    if (kind == 'l') { b[0] = (1 - c) / 2; b[1] = 1 - c; b[2] = (1 - c) / 2; }
    else if (kind == 'h') { b[0] = (1 + c) / 2; b[1] = -(1 + c); b[2] = (1 + c) / 2; }
    else { b[0] = 1; b[1] = -2 * c; b[2] = 1; }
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

struct PanTompkins {
  double fs; bool notchOn; int nMwi, learn, refr, twave;
  Biquad notch, hp, lp, dn, dhp, dlp;
  double bpHist[5], sq[MAXW], bpbuf[MAXW], sum, m1, m2, learnMax, learnSum, spki, npki, thr1, lastSlope, sbVal, sbSlope;
  long n, lastQrs, sbIdx, rIndex;
  double rr[RR_N]; int nRr;
  double hr, disp, bp, der2, mwi;

  explicit PanTompkins(double fs_ = 250, bool notch_ = true) { begin(fs_, notch_); }
  void begin(double fs_, bool notch_) {
    fs = fs_; notchOn = notch_;
    nMwi = iround(MWI_S * fs); if (nMwi > MAXW) nMwi = MAXW;
    learn = iround(LEARN_S * fs); refr = iround(REFRACTORY_S * fs); twave = iround(TWAVE_S * fs);
    notch.init('n', 50, fs, 30); hp.init('h', 5, fs, 0.7071); lp.init('l', 15, fs, 0.7071);
    dn.init('n', 50, fs, 30); dhp.init('h', 0.5, fs, 0.7071); dlp.init('l', 40, fs, 0.7071);
    for (int j = 0; j < 5; j++) bpHist[j] = 0;
    for (int j = 0; j < MAXW; j++) sq[j] = bpbuf[j] = 0;
    sum = m1 = m2 = learnMax = learnSum = spki = npki = thr1 = lastSlope = sbVal = sbSlope = 0;
    n = 0; lastQrs = -1; sbIdx = -1; rIndex = -1; nRr = 0;
    hr = disp = bp = der2 = mwi = 0;
  }
  double rrMean() const { double s = 0; for (int j = 0; j < nRr; j++) s += rr[j]; return s / nRr; }
  void qrs(long idx, double val, double slope, bool searchback) {
    spki = searchback ? 0.25 * val + 0.75 * spki : 0.125 * val + 0.875 * spki;
    double best = -1; int bk = 0;
    for (int j = 0; j < nMwi; j++) {
      double v = fabs(bpbuf[(((n - j) % nMwi) + nMwi) % nMwi]);
      if (v > best) { best = v; bk = j; }
    }
    long r = n - bk;
    if (lastQrs >= 0) {
      if (nRr == RR_N) { for (int j = 1; j < RR_N; j++) rr[j - 1] = rr[j]; nRr--; }
      rr[nRr++] = (double)(r - rIndex);
      hr = 60.0 * fs / rrMean();
    }
    rIndex = r; lastQrs = idx; lastSlope = slope;
    sbVal = 0; sbIdx = -1; sbSlope = 0;
  }
  // Bir örnek (mV) işler. QRS bulunursa true döner; yeri rIndex.
  bool push(double x) {
    long i = n;
    double d = notchOn ? dn.step(x) : x;
    disp = dlp.step(dhp.step(d));
    double y = notchOn ? notch.step(x) : x;
    bp = lp.step(hp.step(y));
    for (int j = 0; j < 4; j++) bpHist[j] = bpHist[j + 1];
    bpHist[4] = bp;
    double der = (2 * bpHist[4] + bpHist[3] - bpHist[1] - 2 * bpHist[0]) / 8.0;
    double s = der * der;
    der2 = s;
    int k = (int)(i % nMwi);
    sum += s - sq[k];
    sq[k] = s; bpbuf[k] = bp;
    mwi = sum / nMwi;
    bool beat = false;
    if (i < learn) {
      if (mwi > learnMax) learnMax = mwi;
      learnSum += mwi;
    } else if (i == learn) {
      spki = 0.25 * learnMax; npki = 0.5 * learnSum / learn;
      thr1 = npki + 0.25 * (spki - npki);
    } else {
      if (m1 > m2 && m1 >= mwi) {
        long idx = i - 1; double v = m1, slope = sq[0];
        for (int j = 1; j < nMwi; j++) if (sq[j] > slope) slope = sq[j];
        if (lastQrs < 0 || idx - lastQrs >= refr) {
          if (v > thr1) {
            if (lastQrs >= 0 && idx - lastQrs < twave && slope < 0.5 * lastSlope) npki = 0.125 * v + 0.875 * npki;
            else { qrs(idx, v, slope, false); beat = true; }
          } else {
            npki = 0.125 * v + 0.875 * npki;
            if (v > 0.5 * thr1 && v > sbVal) { sbVal = v; sbIdx = idx; sbSlope = slope; }
          }
          thr1 = npki + 0.25 * (spki - npki);
        }
      }
      if (!beat && nRr && sbIdx > lastQrs && i - lastQrs > SEARCHBACK * rrMean()) {
        qrs(sbIdx, sbVal, sbSlope, true);
        thr1 = npki + 0.25 * (spki - npki);
        beat = true;
      }
    }
    m2 = m1; m1 = mwi;
    n++;
    return beat;
  }
};
}  // namespace ecg

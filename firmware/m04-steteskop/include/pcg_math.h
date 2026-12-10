// MODÜL 4 · Elektronik steteskop hesabı (kalp sesi, PCG). Donanımdan bağımsızdır.
// Aynı hesap: notebooks/lib/pcg_model.py ve site/sim/pcg.js. Denetim: node tools/check-models.mjs.
// Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once
#include <math.h>

namespace pcg {
const int DECIM = 20;
const double ENV_DECAY = 0.995, THRESHOLD = 0.3, REFRACTORY_S = 0.12, LEARN_S = 1.0, ENV_DELAY_S = 0.055;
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

struct Pcg {
  double fs, efs; Biquad f[4], e[2];
  long refr, learn, delay, n, j, lastEv, ev[3], s1[5], labelIdx; int nEv, nS1, label;
  double bp, env, e1, e2, amp, hr; bool armed;

  explicit Pcg(double fs_ = 2000) { begin(fs_); }
  void begin(double fs_) {
    fs = fs_; efs = fs / DECIM;
    f[0].init(false, 25, fs, 0.7071); f[1].init(false, 25, fs, 0.7071); f[2].init(true, 150, fs, 0.7071); f[3].init(true, 150, fs, 0.7071);
    e[0].init(true, 8, fs, 0.7071); e[1].init(true, 8, fs, 0.7071);
    refr = iround(REFRACTORY_S * efs); learn = iround(LEARN_S * efs); delay = iround(ENV_DELAY_S * fs);
    n = j = 0; bp = env = e1 = e2 = amp = hr = 0; armed = true; lastEv = -1000000; nEv = nS1 = 0; label = 0; labelIdx = -1;
  }
  // Bir ses örneği işler. Bir olayın adı belli olursa true döner (label: 1 = S1, 2 = S2; yeri labelIdx).
  bool push(double x) {
    double y = x;
    for (int i = 0; i < 4; i++) y = f[i].step(y);
    bp = y;
    double v = fabs(y);
    for (int i = 0; i < 2; i++) v = e[i].step(v);
    env = v;
    n++;
    if (n % DECIM) return false;
    double e0 = env;
    bool out = false;
    amp = fmax(amp * ENV_DECAY, e0);
    if (e0 < 0.5 * THRESHOLD * amp) armed = true;
    if (j > learn && armed && e1 > e2 && e1 >= e0 && e1 > THRESHOLD * amp && (j - 1) - lastEv >= refr) {
      long k = j - 1;
      lastEv = k; armed = false;
      if (nEv == 3) { ev[0] = ev[1]; ev[1] = ev[2]; nEv = 2; }
      ev[nEv++] = k;
      if (nEv == 3) {
        long a = ev[0], b = ev[1], c = ev[2];
        label = (c - b) < (b - a) ? 1 : 2;
        labelIdx = b * DECIM - delay;
        if (label == 1) {
          if (nS1 == 5) { for (int i = 1; i < 5; i++) s1[i - 1] = s1[i]; nS1 = 4; }
          s1[nS1++] = b;
          if (nS1 >= 2) {
            double sum = 0;
            for (int i = 0; i < nS1 - 1; i++) sum += (double)(s1[i + 1] - s1[i]);
            hr = 60.0 * efs / (sum / (nS1 - 1));
          }
        }
        out = true;
      }
    }
    e2 = e1; e1 = e0;
    j++;
    return out;
  }
};
}  // namespace pcg

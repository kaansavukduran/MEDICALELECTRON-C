// MODÜL 8 · Şırınga pompası hesabı: hız → adım/s, DDA sabit adım hızı, tıkanma bulucu, kalan hacim.
// Donanımdan bağımsızdır. Aynı hesap: notebooks/lib/pump_model.py ve site/sim/pump.js.
// Denetim: node tools/check-models.mjs. Adımların açıklaması Python dosyasındadır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sadece su. İnsana bağlanmaz (B1 kural 5).
#pragma once
#include <math.h>
#include <stdint.h>

namespace pump {
const double MMHG_PA = 133.322;
const double D_REF = 19.1, C_TUBE = 0.3, C_STOP = 1.4, F_FRIC = 4.0;
const int N_AVG = 5, SETTLE_N = 50, BASE_N = 50, CONFIRM_N = 3;
const double F_CONTACT = 0.5, F_MAX_N = 35.0, NEAR_MIN = 5.0, NEAR_ML = 0.5;
const double MAX_SPS = 10000.0;
const double TWO32 = 4294967296.0;
enum State { IDLE = 0, APPROACH = 1, RUN = 2, ALARM = 3, BACKOFF = 4, EMPTY = 5 };
enum Alarm { A_NONE = 0, A_OCC = 1, A_FMAX = 2, A_NEAR = 3, A_EMPTY = 4 };
enum DetState { D_WAIT = 0, D_SETTLE = 1, D_BASE = 2, D_WATCH = 3, D_ALARM = 4 };

inline double iround(double x) { return floor(x + 0.5); }
// Şırınga kesit alanı (mm²). d: iç çap (mm).
inline double areaMm2(double d) { return M_PI * d * d / 4.0; }
inline double stepsPerMm(double lead, int spr, int ms) { return spr * ms / lead; }
// Bir mikro adımın hacmi (µL = mm³).
inline double ulPerStep(double d, double lead, int spr, int ms) { return areaMm2(d) / stepsPerMm(lead, spr, ms); }
// Akış hızından (mL/sa) adım hızı (adım/s).
inline double spsOfRate(double rate, double d, double lead, int spr, int ms) { return rate * 1000.0 / 3600.0 / ulPerStep(d, lead, spr, ms); }
// DDA artımı: yuvarla(adım/s · 2^32 / kesme frekansı). 0 ile MAX_SPS arasına sınırlanır.
inline uint32_t ddaInc(double sps, double tickHz) {
  if (sps <= 0) return 0;
  if (sps > MAX_SPS) sps = MAX_SPS;
  return (uint32_t)iround(sps * TWO32 / tickHz);
}
// Artımın gerçek akış hızı (mL/sa).
inline double rateOfInc(uint32_t inc, double d, double tickHz, double lead, int spr, int ms) {
  return inc * tickHz / TWO32 * ulPerStep(d, lead, spr, ms) * 3600.0 / 1000.0;
}
// n kesmede atılan adım sayısı (kapalı biçim). acc yeni toplayıcı değerini alır.
inline uint64_t ddaSteps(uint32_t& acc, uint32_t inc, uint64_t n) {
  uint64_t tot = (uint64_t)acc + n * (uint64_t)inc;
  acc = (uint32_t)(tot & 0xFFFFFFFFull);
  return tot >> 32;
}
// Kesme içindeki DDA: her kesmede tick() çağrılır. true dönerse bir adım atılır (toplayıcı taştı).
struct Dda {
  volatile uint32_t acc, inc;
  Dda() : acc(0), inc(0) {}
  inline bool tick() { uint32_t old = acc; acc = old + inc; return acc < old; }
};

// Hattın kompliyansı (µL/mmHg) ve alarm kuvveti (N). Değerler ÖNERİ; kendi hattın için notebook bölüm 6'ya bak.
inline double complianceUl(double d) { return C_TUBE + C_STOP * (d / D_REF) * (d / D_REF); }
inline double dforceAlarm(double d, double pAlarm) { return pAlarm * MMHG_PA * areaMm2(d) * 1e-6; }
inline double pressureOfForce(double df, double d) { return df / (areaMm2(d) * 1e-6) / MMHG_PA; }
// Tıkanmadan alarma yaklaşık süre (s): t = C · P_alarm / Q.
inline double alarmTimeS(double rate, double d, double pAlarm) { return complianceUl(d) * pAlarm / (rate * 1000.0 / 3600.0); }
// "Şırınga bitiyor" sınırı (mL): en büyük(NEAR_ML, hız · NEAR_MIN / 60).
inline double nearLimitMl(double rate) { double a = rate * NEAR_MIN / 60.0; return a > NEAR_ML ? a : NEAR_ML; }
// Ön sınıra kalan hacim (mL).
inline double remainingMl(long endSteps, long steps, double ulStep) { double r = (endSteps - steps) * ulStep / 1000.0; return r > 0 ? r : 0.0; }

// Tıkanma bulucu. Her kuvvet örneği (N, 10 örnek/s) push() ile verilir.
// 1. Kayan ortalama (son N_AVG örnek). 2. Temas (> F_CONTACT) bekle. 3. SETTLE_N örnek bekle.
// 4. BASE_N örneğin ortalaması taban olur. 5. Ortalama − taban > ΔF_alarm, CONFIRM_N kez üst üste: TIKANMA.
// Her zaman: ortalama > F_MAX_N: KUVVET SINIRI.
struct Detector {
  double d, dfAlarm, buf[N_AVG], filt, sum, base;
  int nb, ib, state, k, over, reason;
  Detector() { begin(19.1, 300.0); }
  void begin(double d_, double pAlarm) { d = d_; dfAlarm = dforceAlarm(d_, pAlarm); reset(); }
  void reset() {
    for (int i = 0; i < N_AVG; i++) buf[i] = 0.0;
    nb = 0; ib = 0; filt = 0.0; state = D_WAIT; k = 0; sum = 0.0; base = 0.0; over = 0; reason = A_NONE;
  }
  int push(double f) {
    buf[ib] = f; ib = (ib + 1) % N_AVG;
    if (nb < N_AVG) nb++;
    double s = 0.0;
    for (int i = 0; i < nb; i++) s += buf[i];
    filt = s / nb;
    if (state == D_ALARM) return state;
    if (filt > F_MAX_N) { state = D_ALARM; reason = A_FMAX; return state; }
    if (state == D_WAIT) { if (filt > F_CONTACT) { state = D_SETTLE; k = 0; } }
    else if (state == D_SETTLE) { k++; if (k >= SETTLE_N) { state = D_BASE; k = 0; sum = 0.0; } }
    else if (state == D_BASE) { sum += filt; k++; if (k >= BASE_N) { base = sum / k; state = D_WATCH; } }
    else if (state == D_WATCH) {
      if (filt - base > dfAlarm) over++; else over = 0;
      if (over >= CONFIRM_N) { state = D_ALARM; reason = A_OCC; }
    }
    return state;
  }
  // Taban değerine göre basınç tahmini (mmHg). Taban yoksa 0.
  double pEst() const { return state < D_WATCH ? 0.0 : pressureOfForce(filt - base, d); }
};
}  // namespace pump

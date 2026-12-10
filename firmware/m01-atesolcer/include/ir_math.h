// MODÜL 1 · Ateşölçer hesapları. Donanımdan bağımsızdır.
// Aynı dosya bilgisayarda test edilir: node tools/check-m01.mjs (g++ ile derler).
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once
#include <math.h>
#include <stdint.h>

// MLX90614 ham sayısı: 0,02 K adım. Sonuç santigrat derece (°C).
inline float mlxRawToC(uint16_t raw) { return raw * 0.02f - 273.15f; }

// SMBus PEC: CRC-8, polinom x^8 + x^2 + x + 1 (0x07), başlangıç 0.
// Sensör her okumanın sonunda bu sayıyı gönderir. Sayı tutmazsa okuma bozuktur.
inline uint8_t crc8(const uint8_t* d, int n) {
  uint8_t c = 0;
  for (int i = 0; i < n; i++) {
    c ^= d[i];
    for (int b = 0; b < 8; b++) c = (c & 0x80) ? (uint8_t)((c << 1) ^ 0x07) : (uint8_t)(c << 1);
  }
  return c;
}

// Yayınım katsayısı düzeltmesi (Stefan-Boltzmann yaklaşımı, Kelvin ile).
// Sensörün gördüğü ışınım = eps x cisim + (1 - eps) x yansıyan ortam.
// tmC: sensörün eps = 1 ile verdiği sıcaklık. taC: ortam (sensör kılıfı) sıcaklığı.
inline float emissivityCorrect(float tmC, float taC, float eps) {
  if (eps >= 0.999f) return tmC;
  if (eps < 0.1f) eps = 0.1f;
  const double tm = tmC + 273.15, ta = taC + 273.15;
  double t4 = (tm * tm * tm * tm - (1.0 - eps) * ta * ta * ta * ta) / eps;
  if (t4 < 0) t4 = 0;
  return (float)(pow(t4, 0.25) - 273.15);
}

// İki sayılı doğrusal kalibrasyon.
inline float calibrate(float t, float gain, float offset) { return gain * t + offset; }

// Kayan pencere: son N ölçümün ortalaması ve en büyük - en küçük farkı.
template <int N>
struct Window {
  float v[N];
  int n = 0, i = 0;
  void push(float x) { v[i] = x; i = (i + 1) % N; if (n < N) n++; }
  bool full() const { return n == N; }
  float mean() const { float s = 0; for (int k = 0; k < n; k++) s += v[k]; return n ? s / n : NAN; }
  float span() const {
    if (!n) return NAN;
    float lo = v[0], hi = v[0];
    for (int k = 1; k < n; k++) { if (v[k] < lo) lo = v[k]; if (v[k] > hi) hi = v[k]; }
    return hi - lo;
  }
  void clear() { n = 0; i = 0; }
};

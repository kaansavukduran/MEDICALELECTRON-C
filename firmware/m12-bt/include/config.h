#pragma once
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Okuyucu yalnız bu dosyadaki sayıları değiştirir.
// Step motor sürücüsü (ULN2003) giriş pinleri: IN1, IN2, IN3, IN4 (GPIO numarası).
constexpr int motorPins[] = {16,17,18,19};
// 74HC4051 kanal seçme pinleri: S0, S1, S2 (GPIO numarası).
constexpr int selectPins[] = {25,26,27};
// 74HC4051 ortak çıkışının bağlandığı analog giriş (GPIO numarası).
#define SIGNAL_PIN 34
// Tablanın bir tam turu için step motor adım sayısı (adım/tur). Tablayı bir tam turla kalibre et.
constexpr int stepsPerTurn = 2048;

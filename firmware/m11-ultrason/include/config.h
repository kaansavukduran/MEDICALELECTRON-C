#pragma once
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Okuyucu yalnız bu dosyadaki sayıları değiştirir.
// TRIG: HC-SR04 tetik pini. ECHO: bölücü üstünden yankı pini. SERVO: servo sinyal pini (GPIO numarası).
constexpr int TRIG = 25, ECHO = 26, SERVO = 27;
// Yankı için en uzun bekleme süresi (mikrosaniye, µs). 24000 µs, havada yaklaşık 4 m hedef uzaklığına karşılık gelir.
constexpr unsigned long TIMEOUT_US = 24000;

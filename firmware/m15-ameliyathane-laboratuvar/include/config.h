#pragma once
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Okuyucu yalnız bu dosyadaki sayıları değiştirir.
// TMP117 sıcaklık kartının I2C veri pini (GPIO numarası).
#define SDA_PIN 21
// TMP117 sıcaklık kartının I2C saat pini (GPIO numarası).
#define SCL_PIN 22
// DC sürücü girişine giden ısıtıcı çıkış pini (GPIO numarası).
#define HEATER_PIN 25
// Haznenin hedef sıcaklığı (°C). Program 39 °C ve üstünü sensör hatası sayar ve durur.
constexpr float targetC = 37;
// TMP117 kartının I2C adresi (onaltılık). Adres ucu GND'ye bağlıyken 0x48 olur.
constexpr int sensorAddr = 0x48;

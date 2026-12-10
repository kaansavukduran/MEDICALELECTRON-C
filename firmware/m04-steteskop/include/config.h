// MODÜL 4 · Elektronik steteskop modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu model üfürüm veya hastalık yorumu yapmaz.
#pragma once

// ---------- Bağlantı ----------
#define I2S_SCK_PIN 26      // INMP441 SCK → ESP32 D26 (bit saati)
#define I2S_WS_PIN 25       // INMP441 WS → ESP32 D25 (kanal seçimi, örnek saati)
#define I2S_SD_PIN 32       // INMP441 SD → ESP32 D32 (ses verisi)
#define SDA_PIN 21          // OLED SDA → ESP32 D21
#define SCL_PIN 22          // OLED SCL → ESP32 D22
// INMP441 L/R pini GND'ye bağlanır: mikrofon sol kanalda konuşur.

// ---------- Ses ----------
#define MIC_RATE 8000       // mikrofon örnekleme frekansı (Hz)
#define PCG_RATE 2000       // hesap frekansı (Hz); 4 örneğin ortalaması alınır. pcg_math.h bu sayıyı kullanır
// Yazılım kazancı. Zarf çok küçükse artır (ör. 64), ses kesiliyorsa azalt (ör. 8).
#define MIC_GAIN 16.0f

// ---------- Veri gönderme ----------
#define BT_NAME "Steteskop-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// 0: sadece S1/S2 olayları. 1: zarf (100 satır/s). 2: ses (2000 satır/s; spektrogram için, ders 4.4).
#define SEND_MODE 1

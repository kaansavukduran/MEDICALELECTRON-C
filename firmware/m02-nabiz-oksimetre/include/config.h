// MODÜL 2 · Nabız oksimetre modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. SpO2 değeri eğitim içindir; klinik kalibrasyonu yoktur.
#pragma once

// ---------- Bağlantı ----------
#define SDA_PIN 21          // ESP32 D21
#define SCL_PIN 22          // ESP32 D22
#define I2C_HZ 400000       // MAX30102 ve OLED 400 kHz destekler
#define MAX_ADDR 0x57       // MAX30102 adresi (sabit)

// ---------- Işık ----------
// LED akımı (miliamper). 0,2 mA adımlarla. Parmak koyunca IR değeri 50 000 - 200 000 arasında olmalıdır.
// Değer küçükse akımı artır; 250 000 üstündeyse azalt. En çok 25 mA (ÖNERİ: 5-12 mA yeterlidir).
#define LED_RED_MA 7.0f
#define LED_IR_MA 7.0f

// ---------- Hesap ----------
// Örnekleme frekansı 100 Hz (sensör ayarı). ppg_math.h bu sayıyı kullanır.
#define SAMPLE_HZ 100
// Sensörün kırmızı ve IR sırası bazı kartlarda ters lehimlidir. SpO2 değeri çok düşük (< 70) çıkarsa 1 yap.
#define SWAP_RED_IR 0

// ---------- Veri gönderme ----------
#define BT_NAME "Oksimetre-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// Her örneği (100 satır/s) gönder: 1. Sadece her atımda bir satır gönder: 0.
#define SEND_RAW 1

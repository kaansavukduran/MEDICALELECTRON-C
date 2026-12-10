// MODÜL 3 · EKG modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu model ritim yorumu yapmaz ve alarm vermez.
#pragma once

// ---------- Bağlantı ----------
#define ECG_PIN 34          // AD8232 OUTPUT → ESP32 D34 (sadece giriş; ADC1)
#define LO_PLUS_PIN 32      // AD8232 LO+ → ESP32 D32 (elektrot çıktı uyarısı)
#define LO_MINUS_PIN 33     // AD8232 LO- → ESP32 D33 (elektrot çıktı uyarısı)
#define SDA_PIN 21          // OLED SDA → ESP32 D21
#define SCL_PIN 22          // OLED SCL → ESP32 D22

// ---------- Ölçüm ----------
#define SAMPLE_HZ 250       // örnekleme frekansı; ecg_math.h süzgeçleri bu sayıya göre kurulur
// AD8232 kartının toplam kazancı. Yaygın kartlarda yaklaşık 1100 (DOĞRULANMADI: kartın şemasına bak).
// Sadece ekrandaki mV ölçeğini değiştirir; QRS bulmayı değiştirmez.
#define AD_GAIN 1100.0f
#define AD_MID_MV 1650.0f   // AD8232 çıkışının orta noktası (3,3 V / 2)
// 50 Hz çentik süzgeci: 1 açık, 0 kapalı. Kapatıp farkı ekranda gör (ders 3.3).
#define NOTCH_ON 1

// ---------- Veri gönderme ----------
#define BT_NAME "EKG-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// Her örneği (250 satır/s) gönder: 1. Sadece her QRS'te bir satır gönder: 0.
#define SEND_RAW 1

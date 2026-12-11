// MODÜL 7 · Spirometre modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu modelin sonucuyla kendine veya başkasına tanı koyma. (B1 kural 7)
#pragma once

// ---------- Bağlantı ----------
#define SDA_PIN 21          // sensör SDA ve OLED SDA → ESP32 D21
#define SCL_PIN 22          // sensör SCL ve OLED SCL → ESP32 D22
#define BUTTON_PIN 27       // TEST düğmesi → ESP32 D27 ve GND (iç çekme direnci kullanılır)
#define CAL_PIN 14          // KALİBRASYON düğmesi → ESP32 D14 ve GND (iç çekme direnci kullanılır)

// ---------- Basınç sensörü (SDP810-500Pa) ----------
// I2C adresi 0x25. Sürekli ölçüm komutu 0x3615. Ölçek sensörden okunur (500 Pa sürümde 60 sayı/Pa).
// Bu değerler veri sayfasına göredir (DOĞRULANMADI). Ders 7.2 YAP 3'te etiketi, ders 7.3'te "SENSÖR YOK" denetimini yap.
#define SDP_ADDR 0x25
#define I2C_HZ 400000
#define SAMPLE_HZ 100       // spiro_math.h hesabı bu frekansı kullanır

// ---------- Akış borusu ----------
// Elek direnci: dp = R1 · Q + R2 · Q · |Q|  (dp Pa, Q L/s). Tasarım değerleridir (ÖNERİ).
// Senin borun farklı olabilir. Fark, 3 L şırınga kalibrasyonuyla (kazanç) düzelir.
#define TUBE_R1 25.0        // Pa·s/L
#define TUBE_R2 0.5         // Pa·s²/L². 0 yazarsan model doğrusal olur (notebook bölüm 5'e bak).
#define GAIN_START 1.0      // kalibrasyon yapılmadıysa kullanılan kazanç

// ---------- Kalibrasyon ----------
#define CAL_SYRINGE_L 3.0   // kalibrasyon şırıngasının hacmi (L)

// ---------- Ortam (BTPS düzeltmesi) ----------
// Odadaki termometre, barometre ve nem ölçerden oku. Basınç bilinmiyorsa 1013.25 bırak.
#define AMB_T_C 22.0        // oda ısısı (°C)
#define AMB_HPA 1013.25     // hava basıncı (hPa)
#define AMB_RH 50.0         // bağıl nem (%)

// ---------- Veri gönderme ----------
#define BT_NAME "Spirometre-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// 1: her örnek (t, dp, akış, hacim, durum) 100 satır/s. 0: sadece sonuç.
#define SEND_MODE 1

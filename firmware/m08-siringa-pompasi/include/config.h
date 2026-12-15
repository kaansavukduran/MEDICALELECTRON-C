// MODÜL 8 · Şırınga pompası modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Şırıngada sadece su olur. Hortum insana bağlanmaz. (B1 kural 5 ve 7)
#pragma once

// ---------- Bağlantı (hardware/m08-siringa-pompasi/wiring.md) ----------
#define STEP_PIN 25         // TMC2209 STEP → ESP32 D25 (her darbe bir mikro adım)
#define DIR_PIN 26          // TMC2209 DIR → ESP32 D26 (yön)
#define EN_PIN 33           // TMC2209 EN → ESP32 D33 (LOW = motor açık)
#define HX_DT_PIN 32        // HX711 DT (veri) → ESP32 D32
#define HX_SCK_PIN 4        // HX711 SCK (saat) → ESP32 D4
#define HOME_SW_PIN 18      // ARKA sınır anahtarı → ESP32 D18 ve GND (basılınca LOW)
#define END_SW_PIN 19       // ÖN sınır anahtarı (şırınga boş) → ESP32 D19 ve GND (basılınca LOW)
#define BTN_START_PIN 13    // BAŞLAT/DUR düğmesi → ESP32 D13 ve GND
#define BTN_UP_PIN 14       // HIZ + düğmesi → ESP32 D14 ve GND
#define BTN_DOWN_PIN 27     // HIZ − düğmesi → ESP32 D27 ve GND. 2 s basılı tut: itici geri gider (şırınga takma)
#define BUZZER_PIN 23       // piezo hoparlör (+) → 100 Ω → ESP32 D23; (−) → GND
#define SDA_PIN 21          // OLED SDA → ESP32 D21
#define SCL_PIN 22          // OLED SCL → ESP32 D22
// Motor ters dönerse (BAŞLAT'ta itici geri gider) bu sayıyı 0 yap.
#define DIR_FORWARD 1

// ---------- Mekanik ----------
#define STEPS_REV 200       // motorun tur başına tam adımı (1,8° motor: 200)
#define MICROSTEP 16        // sürücünün mikro adımı. TMC2209'da MS1 ve MS2 uçlarıyla seçilir (wiring.md)
#define LEAD_MM 1.0         // mil adımı (mm/tur). M6 dişli çubuk: 1,0 mm. T8 vidalı mil: 8 mm veya 2 mm (etikete bak)
#define TICK_HZ 20000       // adım zamanlayıcısının kesme frekansı (Hz). Değiştirme.

// ---------- Şırınga ----------
// İç çapı kumpasla ölç veya terazi testinden hesapla (notebook bölüm 3, ders 8.4 YAP 4). Çaptaki %1 hata, hacimde %2 hata yapar.
#define SYRINGE_ML 20       // şırınganın adı (mL); ekranda görünür
#define SYRINGE_ID_MM 19.1  // şırınganın iç çapı (mm). 20 mL için yaygın değer (markaya göre değişir; DOĞRULANMADI)
// ARKA anahtardan, piston dibe değdiği (şırınga boş) konuma kadar itici yolu (mm). Bir kez ölç (ders 8.3).
// Kalan hacim ve "ŞIRINGA BİTİYOR" uyarısı bu sayıyla hesaplanır. ÖN anahtar bu konumda basılacak biçimde ayarlanır.
#define EMPTY_MM 75.0

// ---------- Hız ----------
#define RATE_START 10.0     // açılıştaki hız (mL/sa)
#define RATE_MIN 0.1        // en küçük hız (mL/sa)
#define RATE_MAX 100.0      // en büyük hız (mL/sa)

// ---------- Hareket ----------
#define APPROACH_MM_S 0.2   // YAKLAŞ: itici pistona bu hızla yaklaşır (mm/s). Temas kuvvetle bulunur.
#define APPROACH_MAX_MM 40.0 // YAKLAŞ en çok yol (mm). Temas yoksa "ŞIRINGA YOK" alarmı.
#define HOME_MM_S 2.0       // ARKA anahtara dönüş hızı (mm/s)
#define BACKOFF_ON 1        // 1: tıkanma alarmından sonra itici geri çekilir (bolus küçülür). 0: kapalı.
#define BACKOFF_MM_S 0.1    // geri çekme hızı (mm/s)
#define BACKOFF_MAX_MM 1.0  // geri çekme en çok yol (mm)

// ---------- Kuvvet sensörü (yük hücresi + HX711) ----------
// Kalibrasyon (ders 8.4): yük hücresine bilinen bir ağırlık koy. Bluetooth satırındaki ham sayının farkını
// kuvvete (N = kg · 9,81) böl. Sonucu buraya yaz. Aşağıdaki sayı bir örnektir (DOĞRULANMADI).
#define LOAD_COUNTS_PER_N 21000.0
#define LOAD_SIGN 1         // itme kuvveti eksi görünürse -1 yap
#define TARE_N 8            // BAŞLAT'ta sıfır (dara) için ortalanan örnek sayısı (10 örnek/s)
#define SENSOR_TIMEOUT_MS 1000 // HX711 bu süre örnek vermezse motor durur: "SENSÖR YOK"

// ---------- Alarm ----------
#define P_ALARM_MMHG 300.0  // tıkanma basınç eşiği (mmHg). Küçük sayı: alarm erken gelir, yanlış alarm artar.
#define BUZZER_HZ 2000      // piezo ses frekansı (Hz)

// ---------- Veri gönderme ----------
#define BT_NAME "Pompa-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// 0: her saniye bir satır. 1: her kuvvet örneği (10 satır/s; tıkanma kaydı için).
#define SEND_MODE 0

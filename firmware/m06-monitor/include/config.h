// MODÜL 6 · Hasta başı monitörü modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu modelin alarmıyla kendine veya başkasına tanı koyma. (B1 kural 7)
// UYARI: Sensörler vücuttayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır. (B1 kural 1 ve 2)
#pragma once

// ---------- Bağlantı ----------
// I2C hattı 1 (Wire): MAX30102 ve OLED, 400 kHz.
#define SDA_PIN 21          // MAX30102 SDA ve OLED SDA → ESP32 D21
#define SCL_PIN 22          // MAX30102 SCL ve OLED SCL → ESP32 D22
#define I2C_HZ 400000
// I2C hattı 2 (Wire1): MLX90614 tek başına, 100 kHz. MLX90614 400 kHz ile çalışmaz (MODÜL 1). ÖNERİ: ayrı hat.
#define MLX_SDA_PIN 16      // MLX90614 SDA → ESP32 D16 (RX2)
#define MLX_SCL_PIN 17      // MLX90614 SCL → ESP32 D17 (TX2)
#define MLX_HZ 100000
#define MLX_ADDR 0x5A       // fabrika değeri
#define MAX_ADDR 0x57       // MAX30102 adresi (sabit)
// AD8232 EKG kartı (MODÜL 3 ile aynı)
#define ECG_PIN 34          // AD8232 OUTPUT → ESP32 D34 (sadece giriş; ADC1)
#define LO_PLUS_PIN 32      // AD8232 LO+ → ESP32 D32
#define LO_MINUS_PIN 33     // AD8232 LO- → ESP32 D33
// Alarm işaretleri
#define BUZZER_PIN 25       // piezo hoparlör (+) → 100 Ω → ESP32 D25; (-) → GND
#define LED_R_PIN 26        // RGB LED kırmızı bacak → 220 Ω → ESP32 D26
#define LED_G_PIN 27        // RGB LED yeşil bacak → 220 Ω → ESP32 D27
#define LED_B_PIN 14        // RGB LED mavi bacak → 220 Ω → ESP32 D14 (ortak bacak GND: ortak katot)
#define ACK_PIN 13          // onay (alarm sesini durdur) düğmesi → ESP32 D13 ve GND (iç çekme direnci)

// ---------- Ölçüm ----------
#define ECG_HZ 250          // EKG örnekleme frekansı (MODÜL 3)
#define PPG_HZ 100          // MAX30102 örnekleme frekansı (MODÜL 2)
#define AD_GAIN 1100.0f     // AD8232 toplam kazancı (DOĞRULANMADI: kartın şemasına bak; MODÜL 3)
#define AD_MID_MV 1650.0f   // AD8232 çıkışının orta noktası (mV)
#define NOTCH_ON 1          // 50 Hz çentik süzgeci
#define LED_RED_MA 7.0f     // MAX30102 LED akımı (mA; MODÜL 2)
#define LED_IR_MA 7.0f
#define SWAP_RED_IR 0
#define EMISSIVITY 0.98f    // deri yayınım katsayısı (MODÜL 1)
#define CAL_GAIN 1.000f     // MODÜL 1 kalibrasyonu
#define CAL_OFFSET 0.00f
// Isı sensörü bu değerden düşük okursa "ISI SENSÖRÜ OKUNMUYOR" sayılır (sensör deriye yönelmemiş). ÖNERİ.
#define TEMP_MIN_VALID 30.0f
// Tansiyon (NIBP) değeri bu süreden (dakika) eskiyse silinir ve alarm kuralı çalışmaz. ÖNERİ.
#define NIBP_MAX_AGE_MIN 30

// ---------- Alarm ----------
// Eşikler, gecikmeler ve öncelikler alarm_math.h içindedir. Üç dil (Python, JS, C++) aynı tabloyu kullanır.
// 1: akıllı kip (gecikme + histerezis). 0: ham kip (alarm yorgunluğunu görmek için; ders 6.4).
#define SMART_ALARMS 1
#define BUZZER_HZ 2000      // ses frekansı (Hz). Piezo hoparlörün en yüksek ses verdiği frekansı seç.
#define LED_COMMON_ANODE 0  // RGB LED ortak anotlu ise 1 yap (ortak bacak 3,3 V'a gider)

// ---------- Veri gönderme ----------
#define BT_NAME "Monitor-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// 1: EKG ve pletismografi dalgasını 50 satır/s gönder (telefonda canlı eğri). 0: sadece saniyede bir ölçüm satırı.
#define SEND_WAVE 1

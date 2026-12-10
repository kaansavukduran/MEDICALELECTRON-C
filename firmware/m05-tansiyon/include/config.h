// MODÜL 5 · Otomatik tansiyon aleti modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu modelin sonucuyla kendine veya başkasına tanı koyma. (B1 kural 7)
#pragma once

// ---------- Bağlantı ----------
#define HX_DOUT_PIN 19      // HX710B OUT → ESP32 D19
#define HX_SCK_PIN 18       // HX710B SCK → ESP32 D18
#define PUMP_PIN 25         // pompa MOSFET kapısı → ESP32 D25
#define VALVE_PIN 26        // valf MOSFET kapısı → ESP32 D26 (HIGH = valf kapalı; valf "normalde açık" tiptir)
#define BUTTON_PIN 27       // başlat/durdur düğmesi → ESP32 D27 ve GND (iç çekme direnci kullanılır)
#define SDA_PIN 21          // OLED SDA → ESP32 D21
#define SCL_PIN 22          // OLED SCL → ESP32 D22

// ---------- Basınç sensörü ----------
// HX710B darbe sayısı: 25 = fark girişi 10 Hz, 27 = fark girişi 40 Hz (veri sayfasına göre; DOĞRULANMADI, ders 5.2'de denetle).
#define HX_PULSES 27
#define SAMPLE_HZ 40        // bp_math.h hesabı bu frekansı kullanır
// Ölçek: 1 mmHg kaç ham sayıdır. Ders 5.3'teki iki noktalı ayarla bulunur. Bu değer bir başlangıç tahminidir (DOĞRULANMADI).
#define COUNTS_PER_MMHG 2600.0

// ---------- Ölçüm ----------
#define TARGET_MMHG 170.0   // şişirme hedefi. 180'den büyük yazılsa da yazılım 180'de keser.
#define DEFLATE_RATE 3.0    // boşaltma hızı (mmHg/s). Önerilen aralık 2–4 (ÖNERİ).
#define END_MMHG 40.0       // bu basınca inince ölçüm biter ve valf tamamen açılır

// ---------- Güvenlik (B1 kural 6; değiştirme) ----------
// Bu iki sınır bp_math.h içinde sabittir: P_LIMIT = 200 mmHg, T_LIMIT = 60 s. config.h ile büyütülemez.

// ---------- Veri gönderme ----------
#define BT_NAME "Tansiyon-Egitim"
#define BT_ON 1
#define SERIAL_BAUD 115200
// 1: her örnek (t, basınç, salınım, durum) 40 satır/s. 0: sadece sonuç.
#define SEND_MODE 1

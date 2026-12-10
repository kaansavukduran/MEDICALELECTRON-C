// MODÜL 0 · İlk program · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
#pragma once

// Kartın üstündeki mavi LED. ESP32 DevKit V1 kartında GPIO 2.
#define LED_PIN 2

// Potansiyometrenin orta bacağı bu pine bağlanır. GPIO 34 sadece giriştir.
#define POT_PIN 34

// LED yanık kalma ve sönük kalma süresi (milisaniye).
#define BLINK_MS 500

// Örnekleme frekansı: saniyede kaç ölçüm alınır (Hz).
#define SAMPLE_HZ 50

// ESP32 analog girişinin en büyük değeri (12 bit: 0..4095) ve karşılık gelen voltaj.
#define ADC_MAX 4095
#define ADC_VREF 3.3f

// Seri port hızı (baud: saniyedeki bit sayısı). Seri monitör aynı sayıyı kullanır.
#define SERIAL_BAUD 115200

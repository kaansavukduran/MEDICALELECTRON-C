// MODÜL 0 · İlk program
// 1. Kartın LED'ini yakar ve söndürür.
// 2. Potansiyometreden voltaj okur ve seri porta yazar.
// Seri Çizici (Serial Plotter) bu satırları grafik olarak çizer.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

#include <Arduino.h>
#include "config.h"

static unsigned long lastBlink = 0;
static unsigned long lastSample = 0;
static bool ledOn = false;
static const unsigned long SAMPLE_US = 1000000UL / SAMPLE_HZ;

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(LED_PIN, OUTPUT);
  analogReadResolution(12);
  delay(200);
  Serial.println("# MODUL 0 - ilk program. EGITIM MODELI - TANI ICIN DEGIL");
  Serial.println("# sutunlar: zaman_ms ham_deger voltaj_V");
}

void loop() {
  unsigned long nowMs = millis();
  if (nowMs - lastBlink >= BLINK_MS) {
    lastBlink = nowMs;
    ledOn = !ledOn;
    digitalWrite(LED_PIN, ledOn ? HIGH : LOW);
  }

  unsigned long nowUs = micros();
  if (nowUs - lastSample >= SAMPLE_US) {
    lastSample += SAMPLE_US;
    int raw = analogRead(POT_PIN);
    float volts = raw * ADC_VREF / ADC_MAX;
    Serial.print(nowMs);
    Serial.print(' ');
    Serial.print(raw);
    Serial.print(' ');
    Serial.println(volts, 3);
  }
}

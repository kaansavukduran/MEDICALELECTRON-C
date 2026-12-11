#include <Arduino.h>
#include "config.h"

enum Phase { Idle, Filling, Ready };
Phase phase = Idle;
unsigned long started;
bool lastCharge, lastEvent;
void setup() {
  Serial.begin(115200);
  pinMode(CHARGE_KEY, INPUT_PULLUP); pinMode(EVENT_KEY, INPUT_PULLUP);
  for (int pin : LED_PINS) { pinMode(pin, OUTPUT); digitalWrite(pin, LOW); }
  Serial.println("EĞİTİM MODELİ – TANI İÇİN DEĞİL. Yalniz LED ve olay kaydi.");
}
void loop() {
  bool charge = !digitalRead(CHARGE_KEY), event = !digitalRead(EVENT_KEY);
  if (charge && !lastCharge && phase == Idle) { started = millis(); phase = Filling; }
  unsigned long elapsed = millis() - started;
  if (phase == Filling && elapsed >= 2000) { phase = Ready; Serial.println("Sanal gosterge hazir"); }
  if (event && !lastEvent && phase == Ready) { phase = Idle; Serial.println("Egitim olayi kaydedildi"); }
  int level = phase == Ready ? 5 : phase == Filling ? elapsed / 400 : 0;
  for (int i=0; i<5; i++) digitalWrite(LED_PINS[i], i < level);
  lastCharge = charge; lastEvent = event;
  delay(20);
}

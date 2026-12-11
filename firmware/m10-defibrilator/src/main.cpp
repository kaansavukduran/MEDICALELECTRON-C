#include <Arduino.h>
#include <Adafruit_ILI9341.h>
#include "config.h"
#include "trace.h"

Adafruit_ILI9341 display(TFT_CS,TFT_DC,TFT_RST);

enum Phase { Idle, Filling, Ready };
Phase phase = Idle;
unsigned long started;
bool lastCharge, lastEvent;
void screenStatus(const char *text) {
  display.fillRect(8,180,305,24,ILI9341_BLACK);
  display.setCursor(8,180);
  display.print(text);
}
void setup() {
  Serial.begin(115200);
  display.begin();
  display.setRotation(1);
  display.fillScreen(ILI9341_BLACK);
  display.setTextColor(ILI9341_WHITE);
  display.setTextSize(2);
  display.setCursor(8,8);
  display.println("EGITIM MODELI");
  display.println(" TANI ICIN DEGIL");
  display.setTextSize(1);
  display.setCursor(8,58);
  display.print("VFDB 418 | VFL | 4 saniye");
  for (int x=0;x<280;x++) {
    display.drawFastVLine(18+x,168-trace[x][1],1+trace[x][1]-trace[x][0],ILI9341_GREEN);
    if(x>0) display.drawLine(17+x,168-trace[x-1][1],18+x,168-trace[x][1],ILI9341_GREEN);
  }
  screenStatus("Dugmeyi bekliyor");
  pinMode(CHARGE_KEY, INPUT_PULLUP); pinMode(EVENT_KEY, INPUT_PULLUP);
  for (int pin : LED_PINS) { pinMode(pin, OUTPUT); digitalWrite(pin, LOW); }
  Serial.println("EĞİTİM MODELİ – TANI İÇİN DEĞİL. Yalniz LED ve olay kaydi.");
}
void loop() {
  bool charge = !digitalRead(CHARGE_KEY), event = !digitalRead(EVENT_KEY);
  if (charge && !lastCharge && phase == Idle) { started = millis(); phase = Filling; screenStatus("Sanal gosterge doluyor"); }
  unsigned long elapsed = millis() - started;
  if (phase == Filling && elapsed >= 2000) { phase = Ready; screenStatus("Sanal gosterge hazir"); Serial.println("Sanal gosterge hazir"); }
  if (event && !lastEvent && phase == Ready) { phase = Idle; screenStatus("Egitim olayi kaydedildi"); Serial.println("Egitim olayi kaydedildi"); }
  int level = phase == Ready ? 5 : phase == Filling ? elapsed / 400 : 0;
  for (int i=0; i<5; i++) digitalWrite(LED_PINS[i], i < level);
  lastCharge = charge; lastEvent = event;
  delay(20);
}

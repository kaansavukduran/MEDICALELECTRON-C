// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Yalnız test balonu.
#include <Arduino.h>
#include <Wire.h>
#include <esp_arduino_version.h>
#include "config.h"
#include "vent_math.h"

TwoWire flowBus(1);
constexpr uint8_t address = 0x25;
bool startSensor(TwoWire &bus) {
  bus.beginTransmission(address);
  bus.write(0x36); bus.write(0x15);
  return bus.endTransmission() == 0;
}
bool validWord(const uint8_t *bytes) {
  uint8_t crc = 0xff;
  for (int i = 0; i < 2; ++i) {
    crc ^= bytes[i];
    for (int bit = 0; bit < 8; ++bit) crc = (crc & 0x80) ? (crc << 1) ^ 0x31 : crc << 1;
  }
  return crc == bytes[2];
}
bool readPressure(TwoWire &bus, float &pa) {
  if (bus.requestFrom(address, uint8_t(9)) != 9) return false;
  uint8_t b[9];
  for (auto &value : b) value = bus.read();
  const int scale = (b[6] << 8) | b[7];
  if (!validWord(b) || !validWord(b + 6) || scale == 0) return false;
  pa = int16_t((b[0] << 8) | b[1]) / float(scale);
  return isfinite(pa);
}
bool ready, active, fault, leakAlarm;
unsigned long start, previous;
float inspired, expired;
int cycle;
float pwm;
void writeFan(uint8_t duty) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(FAN_PIN, duty);
#else
  ledcWrite(0, duty);
#endif
}
void setup() {
  Serial.begin(115200);
  pinMode(RUN_PIN, INPUT_PULLUP); pinMode(MODE_PIN, INPUT_PULLUP);
  pinMode(ALARM_PIN, OUTPUT);
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  const bool driverReady = ledcAttach(FAN_PIN, 2000, 8);
#else
  const bool driverReady = ledcSetup(0, 2000, 8) > 0;
  ledcAttachPin(FAN_PIN, 0);
#endif
  writeFan(0);
  Wire.begin(PRESSURE_SDA, PRESSURE_SCL); flowBus.begin(FLOW_SDA, FLOW_SCL);
  ready = driverReady && startSensor(Wire) && startSensor(flowBus);
  Serial.println("EGITIM MODELI - TANI ICIN DEGIL");
}
void loop() {
  const unsigned long now = millis();
  if (now - previous < 20) return;
  const float dt = (now - previous) * .001f;
  previous = now;
  float pressure = 0, differential = 0;
  const bool valid = ready && readPressure(Wire, pressure) && readPressure(flowBus, differential);
  if (digitalRead(RUN_PIN) == HIGH) {
    active = false; fault = false; leakAlarm = false;
  } else if (!valid || pressure > LIMIT_PA || (active && dt > .2f)) {
    fault = true;
  } else if (!active && !fault) {
    start = now; cycle = 0; inspired = expired = 0; active = true;
  }
  const float flow = differential / FLOW_RESISTANCE;
  if (active && !fault) {
    const unsigned long elapsed = now - start;
    if (int(elapsed / 4000) != cycle) {
      leakAlarm = cycle >= 1 && unreturnedVolume(inspired, expired);
      cycle = elapsed / 4000; inspired = expired = 0;
    }
    inspired += max(0.f, flow) * dt; expired += max(0.f, -flow) * dt;
    const bool filling = elapsed % 4000 < 1400;
    const bool volumeMode = digitalRead(MODE_PIN) == LOW;
    const float error = filling && volumeMode ? FLOW_ML_S - flow : (filling ? TARGET_PA : 12.f) - pressure;
    pwm = constrain(pwm + 2.f * error * dt, 0.f, 220.f);
    if (filling && volumeMode && inspired >= 112.f) pwm = 0;
  } else pwm = 0;
  writeFan(pwm);
  digitalWrite(ALARM_PIN, fault || leakAlarm || !valid);
  Serial.printf("P_Pa:%.2f,Q_mL_s:%.2f,Alarm:%d\n", pressure, flow, fault || leakAlarm || !valid);
}

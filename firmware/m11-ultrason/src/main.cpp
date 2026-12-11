// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#include <Arduino.h>
#include <esp_arduino_version.h>
#include "config.h"
int angle = -60, direction = 2;
bool servoReady;
void setup() {
  Serial.begin(115200);
  pinMode(TRIG,OUTPUT); digitalWrite(TRIG,LOW); pinMode(ECHO,INPUT);
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  servoReady = ledcAttach(SERVO,50,16);
#else
  servoReady = ledcSetup(0,50,16)>0;
  ledcAttachPin(SERVO,0);
#endif
  Serial.println("# EĞİTİM MODELİ – TANI İÇİN DEĞİL");
  Serial.println("angle_deg,echo_us");
}
void loop() {
  if (!servoReady) {
    Serial.println("# Servo zamanlayicisi baslatilamadi.");
    delay(1000);
    return;
  }
  const long pulseUs = map(angle,-60,60,1150,1850);
  const uint32_t duty = pulseUs*65535L/20000L;
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(SERVO,duty);
#else
  ledcWrite(0,duty);
#endif
  delay(120);
  digitalWrite(TRIG,HIGH); delayMicroseconds(10); digitalWrite(TRIG,LOW);
  const unsigned long us = pulseIn(ECHO,HIGH,TIMEOUT_US);
  Serial.printf("%d,%lu\n",angle,us);
  if (angle == 60) direction = -2;
  if (angle == -60) direction = 2;
  angle += direction;
}

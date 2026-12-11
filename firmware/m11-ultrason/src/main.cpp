// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#include <Arduino.h>
#include "config.h"
int angle = -60, direction = 2;
void setup() {
  Serial.begin(115200);
  pinMode(TRIG,OUTPUT); digitalWrite(TRIG,LOW); pinMode(ECHO,INPUT);
  ledcSetup(0,50,16); ledcAttachPin(SERVO,0);
  Serial.println("# EĞİTİM MODELİ – TANI İÇİN DEĞİL");
  Serial.println("angle_deg,echo_us");
}
void loop() {
  const long pulseUs = map(angle,-60,60,1150,1850);
  ledcWrite(0,pulseUs*65535L/20000L);
  delay(120);
  digitalWrite(TRIG,HIGH); delayMicroseconds(10); digitalWrite(TRIG,LOW);
  const unsigned long us = pulseIn(ECHO,HIGH,TIMEOUT_US);
  Serial.printf("%d,%lu\n",angle,us);
  if (angle == 60) direction = -2;
  if (angle == -60) direction = 2;
  angle += direction;
}

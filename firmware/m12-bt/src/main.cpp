// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sabit tezgâhta yalnız görünür ışık kullanılır.
#include <Arduino.h>
#include "config.h"
int dark[8], blank[8], position = 0;
bool hasDark=false, ready=false;
int readChannel(int channel) {
  for(int b=0;b<3;b++) digitalWrite(selectPins[b],(channel>>b)&1);
  delay(5);
  int total=0;
  for(int i=0;i<16;i++) total+=analogRead(SIGNAL_PIN);
  return total/16;
}
void moveTo(int target) {
  const byte fullStep[]={3,6,12,9};
  while(position<target) {
    position++;
    for(int k=0;k<4;k++) digitalWrite(motorPins[k],(fullStep[position%4]>>k)&1);
    delay(6);
  }
}
void setup() {
  Serial.begin(115200);
  for(int pin:motorPins) pinMode(pin,OUTPUT);
  for(int pin:selectPins) pinMode(pin,OUTPUT);
  Serial.println("# EĞİTİM MODELİ – TANI İÇİN DEĞİL");
  Serial.println("# Komutlar: D=karanlık B=boş S=tara");
}
void loop() {
  if(!Serial.available()) return;
  char command=Serial.read();
  if(command=='D') {
    for(int b=0;b<8;b++) dark[b]=readChannel(b);
    hasDark=true; ready=false; Serial.println("Karanlık kaydedildi.");
  } else if(command=='B' && hasDark) {
    ready=true;
    for(int b=0;b<8;b++) {
      blank[b]=readChannel(b);
      if(blank[b]<dark[b]+30 || blank[b]>4065) ready=false;
    }
    Serial.println(ready ? "Boş referans kaydedildi." : "Işık aralığını kontrol et.");
  } else if(command=='S' && ready) {
    position=0;
    Serial.println("angle_index,channel,dark,blank,signal");
    for(int a=0;a<32;a++) {
      moveTo(a*stepsPerTurn/64);
      delay(100);
      for(int b=0;b<8;b++) Serial.printf("%d,%d,%d,%d,%d\n",a,b,dark[b],blank[b],readChannel(b));
    }
    moveTo(stepsPerTurn);
    for(int pin:motorPins) digitalWrite(pin,LOW);
  }
}

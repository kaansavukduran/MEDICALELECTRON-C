// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Masa üstünde boş hazne, bağımsız termostat ve sigorta ile ısı kesme.
#include <Arduino.h>
#include <Wire.h>
#include "config.h"
float integral=0, previous=NAN;
bool stopped=false;
bool readTemperature(float &value) {
  Wire.beginTransmission(sensorAddr);
  Wire.write(0);
  if(Wire.endTransmission(false)!=0 || Wire.requestFrom(sensorAddr,2)!=2) return false;
  int16_t raw=(Wire.read()<<8);
  raw |= Wire.read();
  value=raw/128.0f;
  return value>=5 && value<39;
}
void setup() {
  pinMode(HEATER_PIN,OUTPUT); digitalWrite(HEATER_PIN,LOW);
  Serial.begin(115200); Wire.begin(SDA_PIN,SCL_PIN); Wire.setTimeOut(40);
  delay(1000);
  Serial.println("# EĞİTİM MODELİ – TANI İÇİN DEĞİL");
  Serial.println("second,temperature_c,duty,status");
}
void loop() {
  unsigned long start=millis();
  float temperature=NAN, duty=0;
  if(!readTemperature(temperature)) stopped=true;
  if(!stopped) {
    const float error=targetC-temperature;
    const float slope=isnan(previous) ? 0 : temperature-previous;
    const float raw=.22f*error+integral-.4f*slope;
    // Koşullu toplama: ısıtıcı tam güçteyken integral terimi sınır içinde kalır.
    if((raw<1 || error<0) && (raw>0 || error>0))
      integral=constrain(integral+.0008f*error,0.f,1.f);
    duty=constrain(.22f*error+integral-.4f*slope,0.f,1.f);
    previous=temperature;
  }
  Serial.printf("%lu,%.3f,%.3f,%s\n",start/1000,temperature,duty,stopped?"STOP":"RUN");
  if(duty>0) digitalWrite(HEATER_PIN,HIGH);
  while(millis()-start < (unsigned long)(1000*duty)) delay(1);
  digitalWrite(HEATER_PIN,LOW);
  while(millis()-start < 1000) delay(1);
}

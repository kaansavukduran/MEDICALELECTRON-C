// MODÜL 5 · Otomatik (osilometrik) tansiyon aleti modeli
// 1. Düğmeye basınca sıfır noktasını ölçer (valf açık, 1 s).
// 2. Valfi kapatır, pompayı çalıştırır. Hedef basınca (en çok 180 mmHg) gelince pompayı durdurur.
// 3. Valfi kısa açıp kapatarak basıncı DEFLATE_RATE hızıyla düşürür. Her örneği bp_math.h hesabına verir.
// 4. END_MMHG altında valfi tamamen açar. Sonucu (SYS, MAP, DIA) ekrana ve Bluetooth'a yazar.
// Güvenlik bekçisi her örnekte çalışır: 200 mmHg veya 60 s → pompa durur, valf açılır (B1 kural 6).
// Valf "normalde açık" tiptir: elektrik kesilirse manşon kendiliğinden boşalır.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include "config.h"
#include "bp_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);
enum State { IDLE, ZERO, INFLATE, DEFLATE, DONE, ABORT };
static State st = IDLE;
static bp::Osc osc(SAMPLE_HZ);
static bp::Guard guard;
static bp::Result res;
static long zeroSum = 0; static int zeroN = 0; static double zeroRaw = 0;
static double press = 0, pStart = 0;
static unsigned long tStart = 0, tDeflate = 0, lastBtn = 0;

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}
void outputs(bool pump, bool valveClosed) {
  digitalWrite(PUMP_PIN, pump ? HIGH : LOW);
  digitalWrite(VALVE_PIN, valveClosed ? HIGH : LOW);
}
void safe() { outputs(false, false); }  // pompa kapalı, valf açık

// HX710B: veri hazır olunca OUT LOW olur. 24 bit okunur; ek darbeler sonraki ölçümün türünü seçer.
bool hxRead(long& v) {
  if (digitalRead(HX_DOUT_PIN)) return false;
  long x = 0;
  for (int i = 0; i < 24; i++) {
    digitalWrite(HX_SCK_PIN, HIGH); delayMicroseconds(1);
    x = (x << 1) | digitalRead(HX_DOUT_PIN);
    digitalWrite(HX_SCK_PIN, LOW); delayMicroseconds(1);
  }
  for (int i = 24; i < HX_PULSES; i++) { digitalWrite(HX_SCK_PIN, HIGH); delayMicroseconds(1); digitalWrite(HX_SCK_PIN, LOW); delayMicroseconds(1); }
  if (x & 0x800000) x |= ~0xFFFFFFL;  // 24 bit iki tümleyen → işaretli sayı
  v = x;
  return true;
}

void draw() {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  char a[28];
  snprintf(a, sizeof a, "Manşon %5.1f mmHg", press); oled.setCursor(0, 11); oled.print(a);
  oled.setCursor(0, 24);
  if (st == IDLE) oled.print("Başlat: düğmeye bas");
  else if (st == ZERO) oled.print("Sıfır ayarı...");
  else if (st == INFLATE) oled.print("Şişiriliyor");
  else if (st == DEFLATE) oled.print("Ölçülüyor: kıpırdama");
  else if (st == ABORT) oled.print(guard.reason == 1 ? "GÜVENLİK: BASINÇ" : guard.reason == 2 ? "GÜVENLİK: SÜRE" : "DURDURULDU");
  else if (st == DONE) {
    if (res.ok) { snprintf(a, sizeof a, "%3.0f/%3.0f  OAB %3.0f", res.sys, res.dia, res.map); oled.print(a); }
    else oled.print(res.artifact ? "HAREKET - TEKRARLA" : "GEÇERSİZ - TEKRARLA");
  }
  oled.setCursor(0, 54); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 64); oled.print("TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

void startMeasurement() {
  osc.begin(SAMPLE_HZ); guard = bp::Guard(); zeroSum = 0; zeroN = 0;
  tStart = millis(); st = ZERO; safe();
}

void setup() {
  pinMode(PUMP_PIN, OUTPUT); pinMode(VALVE_PIN, OUTPUT); safe();
  pinMode(HX_SCK_PIN, OUTPUT); digitalWrite(HX_SCK_PIN, LOW); pinMode(HX_DOUT_PIN, INPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(SERIAL_BAUD);
#if BT_ON
  bt.begin(BT_NAME);
#endif
  Wire.begin(SDA_PIN, SCL_PIN);
  oled.begin(); oled.enableUTF8Print();
  send("# MODÜL 5 tansiyon modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL");
  send("t_s,basinc_mmHg,salinim_mmHg,durum");
  draw();
}

void loop() {
  // Düğme: boşta başlatır, ölçüm sırasında durdurur (valf açılır).
  if (!digitalRead(BUTTON_PIN) && millis() - lastBtn > 400) {
    lastBtn = millis();
    if (st == IDLE || st == DONE || st == ABORT) startMeasurement();
    else { safe(); st = ABORT; guard.reason = 0; draw(); }
  }
  long raw;
  if (!hxRead(raw)) return;
  double t = (millis() - tStart) / 1000.0;
  if (st == ZERO) {
    zeroSum += raw; zeroN++;
    if (zeroN >= SAMPLE_HZ) { zeroRaw = (double)zeroSum / zeroN; st = INFLATE; }
  }
  press = (raw - zeroRaw) / COUNTS_PER_MMHG;
  // Güvenlik bekçisi: şişirme ve boşaltmada her örnekte. (Sıfır ayarında valf zaten açıktır; sıfır henüz bilinmez.)
  if (st == INFLATE || st == DEFLATE) {
    if (guard.step(press, t)) { safe(); st = ABORT; }
  }
  const double target = TARGET_MMHG > 180.0 ? 180.0 : TARGET_MMHG;
  if (st == INFLATE) {
    outputs(true, true);
    if (press >= target) { outputs(false, true); st = DEFLATE; tDeflate = millis(); pStart = press; }
  } else if (st == DEFLATE) {
    osc.push(press);
    // Basınç hedef doğrunun üstündeyse valf bir örnek süresince açılır; değilse kapalı kalır.
    double line = pStart - DEFLATE_RATE * (millis() - tDeflate) / 1000.0;
    outputs(false, press <= line);
    if (press < END_MMHG) { safe(); res = osc.finish(); st = DONE;
      send(String("# SONUC,") + (res.ok ? "gecerli" : res.artifact ? "hareket" : "gecersiz") + "," + String(res.sys, 1) + "," + String(res.map, 1) + "," + String(res.dia, 1) + "," + res.beats); }
  }
  if (SEND_MODE == 1 && st != IDLE) send(String(t, 3) + "," + String(press, 2) + "," + String(osc.osc, 3) + "," + (int)st);
  static unsigned long lastDraw = 0;
  if (millis() - lastDraw > 200) { lastDraw = millis(); draw(); }
}

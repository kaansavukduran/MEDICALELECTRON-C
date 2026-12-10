// MODÜL 4 · Elektronik steteskop modeli
// 1. INMP441 mikrofonu I2S ile 8000 Hz okur. 4 örneğin ortalamasıyla 2000 Hz'e indirir.
// 2. Her örneği pcg_math.h hesabına verir: 25–150 Hz süzgeç, zarf, S1/S2 bulma, kalp hızı.
// 3. Ekrana kalp hızını, son sesin adını (S1 veya S2) ve kayan zarfı çizer.
// 4. Seçilen veriyi seri porta ve Bluetooth'a CSV satırı olarak yazar.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu model üfürüm veya hastalık yorumu yapmaz.

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include <ESP_I2S.h>
#include "config.h"
#include "pcg_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);
I2SClass mic;
pcg::Pcg proc(PCG_RATE);
static float wave[128];
static int waveHead = 0, lastLabel = 0;
static unsigned long lastDraw = 0, lastEvMs = 0;
static int32_t buf[256];
static double acc = 0; static int accN = 0;

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}

bool micBegin() {
  // INMP441: 24 bit veri, 32 bit çerçeve, tek kanal (sol). I2S sürücüsünün DMA tamponu ekran çizimi sırasında örnekleri saklar.
  mic.setPins(I2S_SCK_PIN, I2S_WS_PIN, -1, I2S_SD_PIN);
  mic.setTimeout(20);
  return mic.begin(I2S_MODE_STD, MIC_RATE, I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_MONO, I2S_STD_SLOT_LEFT);
}

void draw() {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  char a[24];
  if (proc.hr > 0) snprintf(a, sizeof a, "KALP HIZI %3.0f /dk", proc.hr);
  else snprintf(a, sizeof a, "Dinleniyor...");
  oled.setCursor(0, 11); oled.print(a);
  if (millis() - lastEvMs < 300) { oled.setCursor(108, 24); oled.print(lastLabel == 1 ? "S1" : "S2"); }
  float hi = 1e-9;
  for (float v : wave) hi = fmaxf(hi, v);
  for (int x = 1; x < 128; x++) {
    int i0 = (waveHead + x - 1) % 128, i1 = (waveHead + x) % 128;
    oled.drawLine(x - 1, 44 - (int)(28 * wave[i0] / hi), x, 44 - (int)(28 * wave[i1] / hi));
  }
  oled.setCursor(0, 54); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 64); oled.print("TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  Wire.begin(SDA_PIN, SCL_PIN, 400000);
  oled.begin();
  oled.enableUTF8Print();
#if BT_ON
  bt.begin(BT_NAME);
#endif
  if (!micBegin()) send("# mikrofon baslatilamadi: kablolari kontrol et");
  send("# MODUL 4 - elektronik steteskop. EGITIM MODELI - TANI ICIN DEGIL.");
  send("# UYARI: baslik gogusteyken USB kablosu bilgisayara takili olmaz (B1 kural 2).");
  if (SEND_MODE == 2) send("ses");
  else if (SEND_MODE == 1) send("zaman_ms,zarf,olay,kalp_hizi");
  else send("zaman_ms,olay,kalp_hizi");
}

void loop() {
  size_t got = mic.readBytes((char*)buf, sizeof buf);
  int n = got / sizeof(int32_t);
  for (int i = 0; i < n; i++) {
    acc += (double)(buf[i] >> 8) / 8388608.0;      // 24 bit veri → −1 … +1
    if (++accN < MIC_RATE / PCG_RATE) continue;
    double x = acc / accN * MIC_GAIN;
    acc = 0; accN = 0;
    bool ev = proc.push(x);
    if (ev) { lastLabel = proc.label; lastEvMs = millis(); }
    // Ses satırları (2000 satır/s) sadece Bluetooth'a gider. 115200 baud seri port bu hızı taşıyamaz; döngü tıkanırdı.
#if BT_ON
    if (SEND_MODE == 2 && bt.hasClient()) bt.println(String(x, 5));
#endif
    if (proc.n % pcg::DECIM == 0) {
      wave[waveHead] = (float)proc.env; waveHead = (waveHead + 1) % 128;
      if (SEND_MODE == 1) send(String(millis()) + "," + String(proc.env, 6) + "," + (ev ? proc.label : 0) + "," + String(proc.hr, 1));
    }
    if (SEND_MODE == 0 && ev) send(String(millis()) + "," + (proc.label == 1 ? "S1" : "S2") + "," + String(proc.hr, 1));
  }
  if (millis() - lastDraw > 150) { lastDraw = millis(); draw(); }
}

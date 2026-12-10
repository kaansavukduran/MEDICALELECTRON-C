// MODÜL 2 · Nabız oksimetre modeli
// 1. MAX30102 sensörünü 100 Hz, kırmızı + kızılötesi (IR) modunda çalıştırır.
// 2. Her örneği ppg_math.h hesabına verir: DC izleme, süzgeç, atım bulma, nabız, R oranı, SpO2 (eğitim).
// 3. Ekrana nabız, SpO2 (eğitim), perfüzyon indeksi ve kayan PPG dalgasını çizer.
// 4. Ham örnekleri ve sonuçları seri porta ve Bluetooth'a CSV satırı olarak yazar.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu model alarm vermez; düşük SpO2 uyarısı yapmaz.

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include "config.h"
#include "ppg_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);

// MAX30102 kayıt adresleri (veri sayfası kayıt haritası).
enum : uint8_t { FIFO_WR = 0x04, OVF = 0x05, FIFO_RD = 0x06, FIFO_DATA = 0x07, FIFO_CFG = 0x08, MODE = 0x09, SPO2_CFG = 0x0A,
                 LED1_PA = 0x0C, LED2_PA = 0x0D, PART_ID = 0xFF };

ppg::Ppg proc(SAMPLE_HZ);
static float wave[128];   // ekrandaki kayan dalga
static int waveHead = 0;
static unsigned long lastDraw = 0, lastBeatMs = 0;
static bool sensorOk = false;

bool wr(uint8_t reg, uint8_t v) { Wire.beginTransmission(MAX_ADDR); Wire.write(reg); Wire.write(v); return Wire.endTransmission() == 0; }
int rd(uint8_t reg) {
  Wire.beginTransmission(MAX_ADDR); Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return -1;
  if (Wire.requestFrom((uint8_t)MAX_ADDR, (uint8_t)1) != 1) return -1;
  return Wire.read();
}
uint8_t paOf(float mA) { float v = mA / 0.2f; if (v < 0) v = 0; if (v > 255) v = 255; return (uint8_t)(v + 0.5f); }

bool sensorBegin() {
  int id = rd(PART_ID);
  if (id < 0) return false;
  if (id != 0x15) Serial.printf("# uyari: PART_ID 0x%02X (beklenen 0x15). Kart farkli olabilir.\n", id);
  wr(MODE, 0x40);                         // yazılımla sıfırla
  for (int i = 0; i < 50 && (rd(MODE) & 0x40); i++) delay(2);
  wr(FIFO_CFG, 0x10);                     // ortalama yok, FIFO dolunca baştan yaz
  wr(SPO2_CFG, 0x27);                     // ADC aralığı 4096 nA, 100 Hz, LED darbesi 411 µs (18 bit)
  wr(LED1_PA, paOf(LED_RED_MA));          // LED1 = kırmızı
  wr(LED2_PA, paOf(LED_IR_MA));           // LED2 = kızılötesi
  wr(FIFO_WR, 0); wr(OVF, 0); wr(FIFO_RD, 0);
  return wr(MODE, 0x03);                  // SpO2 modu: kırmızı + IR
}

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}

void header() {
  oled.setFont(u8g2_font_6x12_te);
  oled.setCursor(0, 52); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 63); oled.print("TANI İÇİN DEĞİL");
}

void draw() {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  if (!sensorOk) {
    oled.setCursor(0, 12); oled.print("SENSÖR OKUNMUYOR");
    oled.setCursor(0, 26); oled.print("Kabloları kontrol et");
  } else if (!proc.finger) {
    oled.setCursor(0, 12); oled.print("Parmağını koy");
    oled.setCursor(0, 26); oled.print("Kıpırdama, konuşma");
  } else if (proc.hr <= 0 && proc.nInt >= 3) {
    // Atım aralıkları düzensiz: yanlış sayı göstermek yerine uyarı verilir.
    oled.setCursor(0, 12); oled.print("ZAYIF SİNYAL");
    oled.setCursor(0, 26); oled.print("Parmağı sabit tut");
  } else if (proc.hr <= 0) {
    oled.setCursor(0, 12); oled.print("Ölçülüyor...");
    oled.setCursor(0, 26); oled.print("5-10 saniye bekle");
  } else {
    char a[24];
    snprintf(a, sizeof a, "NABIZ %3.0f /dk", proc.hr);
    oled.setCursor(0, 11); oled.print(a);
    snprintf(a, sizeof a, "SpO2* %3.0f %% PI %.1f", proc.spo2, proc.pi);
    oled.setCursor(0, 23); oled.print(a);
    if (millis() - lastBeatMs < 150) oled.drawDisc(122, 6, 4);   // atım işareti
  }
  // Kayan PPG dalgası (y = 26..40)
  float lo = 1e9, hi = -1e9;
  for (float v : wave) { lo = fminf(lo, v); hi = fmaxf(hi, v); }
  if (hi > lo) {
    for (int x = 1; x < 128; x++) {
      int i0 = (waveHead + x - 1) % 128, i1 = (waveHead + x) % 128;
      int y0 = 40 - (int)(14 * (wave[i0] - lo) / (hi - lo)), y1 = 40 - (int)(14 * (wave[i1] - lo) / (hi - lo));
      oled.drawLine(x - 1, y0, x, y1);
    }
  }
  header();
  oled.sendBuffer();
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  Wire.begin(SDA_PIN, SCL_PIN, I2C_HZ);
  oled.setBusClock(I2C_HZ);
  oled.begin();
  oled.enableUTF8Print();
#if BT_ON
  bt.begin(BT_NAME);
#endif
  send("# MODUL 2 - nabiz oksimetre. EGITIM MODELI - TANI ICIN DEGIL. SpO2 egitim icindir.");
  send("# UYARI: parmak sensordeyken USB kablosu bilgisayara takili olmaz (B1 kural 2).");
  sensorOk = sensorBegin();
  send(sensorOk ? "# sensor hazir" : "# sensor bulunamadi");
  send("zaman_ms,kirmizi,ir,nabiz,spo2_egitim,pi,atim");
}

void loop() {
  if (!sensorOk) { if (millis() - lastDraw > 1000) { lastDraw = millis(); sensorOk = sensorBegin(); draw(); } return; }
  int w = rd(FIFO_WR), r = rd(FIFO_RD);
  if (w < 0 || r < 0) { sensorOk = false; return; }
  int count = (w - r) & 0x1F;
  for (int s = 0; s < count; s++) {
    Wire.beginTransmission(MAX_ADDR); Wire.write(FIFO_DATA);
    if (Wire.endTransmission(false) != 0 || Wire.requestFrom((uint8_t)MAX_ADDR, (uint8_t)6) != 6) { sensorOk = false; return; }
    uint8_t b[6]; for (auto& x : b) x = Wire.read();
    uint32_t led1 = ((uint32_t)b[0] << 16 | (uint32_t)b[1] << 8 | b[2]) & 0x3FFFF;
    uint32_t led2 = ((uint32_t)b[3] << 16 | (uint32_t)b[4] << 8 | b[5]) & 0x3FFFF;
    uint32_t red = SWAP_RED_IR ? led2 : led1, ir = SWAP_RED_IR ? led1 : led2;
    bool beat = proc.push(red, ir);
    if (beat) lastBeatMs = millis();
    wave[waveHead] = proc.p1; waveHead = (waveHead + 1) % 128;
    if (SEND_RAW || beat)
      send(String(millis()) + "," + red + "," + ir + "," + String(proc.hr, 1) + "," + String(proc.spo2, 1) + "," + String(proc.pi, 2) + "," + (beat ? "1" : "0"));
  }
  if (millis() - lastDraw > 100) { lastDraw = millis(); draw(); }
}

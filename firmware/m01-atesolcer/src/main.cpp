// MODÜL 1 · Dijital ateşölçer modeli
// 1. MLX90614 sensöründen ortam ve cisim sıcaklığını okur (I2C, PEC denetimli).
// 2. Yayınım katsayısı ve kalibrasyon düzeltmesini uygular.
// 3. Son 2 saniyenin ortalamasını OLED ekranda gösterir. Değer oturunca "SABİT" yazar.
// 4. Her ölçümü seri porta ve Bluetooth'a CSV satırı olarak yazar.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu model ateş tanısı koymaz; ateş uyarısı vermez.

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include "config.h"
#include "ir_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

// 1,3" OLED çoğunlukla SH1106 denetleyicisi kullanır. Ekran kayık görünürse SSD1306 sınıfını dene:
// U8G2_SSD1306_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);
U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);

static const uint8_t REG_TA = 0x06;   // ortam sıcaklığı (sensör kılıfı)
static const uint8_t REG_TOBJ = 0x07; // cisim sıcaklığı (sensörün eps = 1 ile hesabı)

Window<AVG_N> win;
static unsigned long lastSample = 0;
static int badReads = 0;

// Sensörden bir kelime (16 bit) okur. PEC tutmazsa false döner.
bool readWord(uint8_t reg, uint16_t& out) {
  Wire.beginTransmission(MLX_ADDR);
  Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return false;  // false: yeniden başlatma (repeated start)
  if (Wire.requestFrom((uint8_t)MLX_ADDR, (uint8_t)3) != 3) return false;
  uint8_t lo = Wire.read(), hi = Wire.read(), pec = Wire.read();
  const uint8_t frame[5] = {(uint8_t)(MLX_ADDR << 1), reg, (uint8_t)((MLX_ADDR << 1) | 1), lo, hi};
  if (crc8(frame, 5) != pec) return false;
  out = (uint16_t)(hi << 8) | lo;
  return (out & 0x8000) == 0;  // en üst bit 1 ise sensör hata bildirir
}

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}

void drawError(const char* line1, const char* line2) {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  oled.setCursor(0, 11); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 23); oled.print("TANI İÇİN DEĞİL");
  oled.setCursor(0, 41); oled.print(line1);
  oled.setCursor(0, 53); oled.print(line2);
  oled.sendBuffer();
}

void drawReading(float t, float ta, bool stable) {
  char big[12], small[24];
  snprintf(big, sizeof big, "%.1f", t);
  snprintf(small, sizeof small, "Ortam %.1f °C", ta);
  oled.clearBuffer();
  oled.setFont(u8g2_font_logisoso24_tf);
  oled.setCursor(0, 28); oled.print(big);
  const int w = oled.getStrWidth(big);
  oled.setFont(u8g2_font_6x12_te);
  oled.setCursor(w + 3, 12); oled.print("°C");
  oled.setCursor(92, 28); oled.print(stable ? "SABİT" : "bekle");
  oled.setCursor(0, 41); oled.print(small);
  oled.setCursor(0, 52); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 63); oled.print("TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  Wire.begin(SDA_PIN, SCL_PIN, I2C_HZ);
  oled.setBusClock(I2C_HZ);  // ekran da 100 kHz kullanır; sensör daha hızlı hattı kaldırmaz
  oled.begin();
  oled.enableUTF8Print();
#if BT_ON
  bt.begin(BT_NAME);
#endif
  drawError("Başlıyor...", "");
  delay(300);
  send("# MODUL 1 - ateşölçer. EGITIM MODELI - TANI ICIN DEGIL");
  send("# eps=" + String(EMISSIVITY, 2) + " gain=" + String(CAL_GAIN, 4) + " offset=" + String(CAL_OFFSET, 3));
  send("zaman_ms,ortam_C,ham_C,eps_C,kalibre_C,ortalama_C,sabit");
}

void loop() {
  const unsigned long now = millis();
  if (now - lastSample < SAMPLE_MS) return;
  lastSample = now;

  uint16_t rawA, rawO;
  if (!readWord(REG_TA, rawA) || !readWord(REG_TOBJ, rawO)) {
    if (++badReads >= 4) { drawError("SENSÖR OKUNMUYOR", "Kabloları kontrol et"); win.clear(); }
    send("# okuma hatasi");
    return;
  }
  badReads = 0;
  const float ta = mlxRawToC(rawA);
  const float tm = mlxRawToC(rawO);
  const float te = emissivityCorrect(tm, ta, EMISSIVITY);
  const float tc = calibrate(te, CAL_GAIN, CAL_OFFSET);
  win.push(tc);
  const float avg = win.mean();
  const bool stable = win.full() && win.span() < STABLE_BAND_C;
  drawReading(avg, ta, stable);
  send(String(now) + "," + String(ta, 2) + "," + String(tm, 2) + "," + String(te, 2) + "," + String(tc, 2) + "," + String(avg, 2) + "," + (stable ? "1" : "0"));
}

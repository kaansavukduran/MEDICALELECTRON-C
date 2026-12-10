// MODÜL 3 · EKG modeli
// 1. AD8232 kartının analog çıkışını 250 Hz okur.
// 2. Her örneği ecg_math.h hesabına verir: çentik ve bant geçiren süzgeç, Pan-Tompkins QRS bulma, kalp hızı.
// 3. Ekrana kalp hızını ve kayan EKG dalgasını çizer. Elektrot çıkarsa uyarı yazar.
// 4. Örnekleri ve sonuçları seri porta ve Bluetooth'a CSV satırı olarak yazar.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Bu model ritim yorumu yapmaz ve alarm vermez.

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include "config.h"
#include "ecg_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);

ecg::PanTompkins proc(SAMPLE_HZ, NOTCH_ON);
static float wave[128];          // ekrandaki kayan dalga (her 2 örnekten biri: yaklaşık 1 s)
static int waveHead = 0, decim = 0;
static unsigned long lastDraw = 0, lastBeatMs = 0;
static bool leadOff = false;
// Örnekleme ayrı bir görevde, tam 4 ms aralıkla yapılır. Ekran çizimi (yaklaşık 25 ms) örneklemeyi geciktirmez.
// Örnekler kuyrukla ana döngüye gider: değer mV, elektrot çıktıysa en üst bit 1.
static QueueHandle_t q;

void sampler(void*) {
  TickType_t t = xTaskGetTickCount();
  const TickType_t period = pdMS_TO_TICKS(1000 / SAMPLE_HZ);
  for (;;) {
    vTaskDelayUntil(&t, period);
    uint16_t v = (uint16_t)analogReadMilliVolts(ECG_PIN);
    if (digitalRead(LO_PLUS_PIN) || digitalRead(LO_MINUS_PIN)) v |= 0x8000;
    xQueueSend(q, &v, 0);   // kuyruk doluysa örnek atılır
  }
}

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}

void draw() {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  if (leadOff) {
    oled.setCursor(0, 12); oled.print("ELEKTROT ÇIKTI");
    oled.setCursor(0, 26); oled.print("Elektrotları kontrol et");
  } else {
    char a[24];
    if (proc.hr > 0) snprintf(a, sizeof a, "KALP HIZI %3.0f /dk", proc.hr);
    else snprintf(a, sizeof a, "Ölçülüyor...");
    oled.setCursor(0, 11); oled.print(a);
    if (millis() - lastBeatMs < 150) oled.drawDisc(122, 6, 4);   // QRS işareti
    // Kayan EKG dalgası (y = 14..44)
    float lo = 1e9, hi = -1e9;
    for (float v : wave) { lo = fminf(lo, v); hi = fmaxf(hi, v); }
    if (hi > lo) {
      for (int x = 1; x < 128; x++) {
        int i0 = (waveHead + x - 1) % 128, i1 = (waveHead + x) % 128;
        int y0 = 44 - (int)(30 * (wave[i0] - lo) / (hi - lo)), y1 = 44 - (int)(30 * (wave[i1] - lo) / (hi - lo));
        oled.drawLine(x - 1, y0, x, y1);
      }
    }
  }
  oled.setCursor(0, 54); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 64); oled.print("TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(LO_PLUS_PIN, INPUT);
  pinMode(LO_MINUS_PIN, INPUT);
  analogReadResolution(12);
  analogSetPinAttenuation(ECG_PIN, ADC_11db);   // 0-3,3 V aralığı
  Wire.begin(SDA_PIN, SCL_PIN, 400000);
  oled.begin();
  oled.enableUTF8Print();
#if BT_ON
  bt.begin(BT_NAME);
#endif
  send("# MODUL 3 - EKG. EGITIM MODELI - TANI ICIN DEGIL.");
  send("# UYARI: elektrotlar vucuttayken USB kablosu bilgisayara takili olmaz (B1 kural 2).");
  send("zaman_ms,adc_mV,ekg_mV,suzulmus_mV,qrs,kalp_hizi");
  q = xQueueCreate(256, sizeof(uint16_t));
  xTaskCreatePinnedToCore(sampler, "ornek", 3072, nullptr, 5, nullptr, 0);
}

void loop() {
  uint16_t v;
  while (xQueueReceive(q, &v, 0) == pdTRUE) {
    leadOff = v & 0x8000;
    int adcMv = v & 0x7FFF;
    float ecgMv = leadOff ? 0.0f : (adcMv - AD_MID_MV) / AD_GAIN * 1000.0f;  // elektrottaki voltaj (mV)
    bool beat = proc.push(ecgMv);
    if (beat) lastBeatMs = millis();
    if (++decim >= 2) { decim = 0; wave[waveHead] = proc.disp; waveHead = (waveHead + 1) % 128; }
    if (SEND_RAW || beat)
      send(String(millis()) + "," + adcMv + "," + String(ecgMv, 3) + "," + String(proc.disp, 3) + "," + (beat ? "1" : "0") + "," + String(proc.hr, 1));
  }
  if (millis() - lastDraw > 120) { lastDraw = millis(); draw(); }
}

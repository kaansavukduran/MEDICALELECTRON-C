// MODÜL 6 · Hasta başı monitörü modeli (MODÜL 1, 2 ve 3 tek kutuda)
// 1. EKG: AD8232 çıkışını 250 Hz okur (ayrı görev). Pan-Tompkins ile kalp hızını bulur (MODÜL 3, ecg_math.h).
// 2. SpO2: MAX30102 sensörünü 100 Hz okur. Nabız ve SpO2 (eğitim) hesaplar (MODÜL 2, ppg_math.h).
// 3. Isı: MLX90614 sensörünü saniyede bir okur (MODÜL 1, ir_math.h). Ayrı I2C hattındadır (100 kHz).
// 4. Tansiyon: MODÜL 5 manşonu bu kutuya bağlanmaz. Okuyucu sonucu Bluetooth veya seri porttan yazar: "NIBP 122 78".
//    Neden: manşon pompası ve valfi ayrı bir güç ve güvenlik devresi ister (B1 kural 6). İki cihaz ayrı kalır.
// 5. Alarm: saniyede bir alarm_math.h motoru çalışır. Üç öncelik: YÜKSEK, ORTA, DÜŞÜK.
//    Görsel işaret: RGB LED (renk + yanıp sönme). Sesli işaret: piezo (darbe grubu). Onay düğmesi sesi 120 s durdurur.
// 6. Ekran: OLED. Veri: Bluetooth ve seri port, CSV satırları.
// Hesap dosyaları MODÜL 1, 2 ve 3 klasörlerinden okunur. firmware/ klasörünü bütün olarak tut.
// UYARI: Sensörler vücuttayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır. (B1 kural 1 ve 2)
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Eşikler eğitim içindir; bu modelin alarmına güvenerek kimse izlenmez.

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include "config.h"
#include "alarm_math.h"
#include "../../m01-atesolcer/include/ir_math.h"
#include "../../m02-nabiz-oksimetre/include/ppg_math.h"
#include "../../m03-ekg/include/ecg_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);

// ---------- Ortak ----------
void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}

// ---------- EKG (MODÜL 3) ----------
ecg::PanTompkins ecgProc(ECG_HZ, NOTCH_ON);
static QueueHandle_t ecgQ;
static bool leadOff = true;
void ecgSampler(void*) {
  TickType_t t = xTaskGetTickCount();
  const TickType_t period = pdMS_TO_TICKS(1000 / ECG_HZ);
  for (;;) {
    vTaskDelayUntil(&t, period);
    uint16_t v = (uint16_t)analogReadMilliVolts(ECG_PIN);
    if (digitalRead(LO_PLUS_PIN) || digitalRead(LO_MINUS_PIN)) v |= 0x8000;
    xQueueSend(ecgQ, &v, 0);
  }
}

// ---------- SpO2 (MODÜL 2) ----------
enum : uint8_t { FIFO_WR = 0x04, OVF = 0x05, FIFO_RD = 0x06, FIFO_DATA = 0x07, FIFO_CFG = 0x08, MODE = 0x09, SPO2_CFG = 0x0A,
                 LED1_PA = 0x0C, LED2_PA = 0x0D, PART_ID = 0xFF };
ppg::Ppg ppgProc(PPG_HZ);
static bool maxOk = false;
bool wr(uint8_t reg, uint8_t v) { Wire.beginTransmission(MAX_ADDR); Wire.write(reg); Wire.write(v); return Wire.endTransmission() == 0; }
int rd(uint8_t reg) {
  Wire.beginTransmission(MAX_ADDR); Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return -1;
  if (Wire.requestFrom((uint8_t)MAX_ADDR, (uint8_t)1) != 1) return -1;
  return Wire.read();
}
uint8_t paOf(float mA) { float v = mA / 0.2f; if (v < 0) v = 0; if (v > 255) v = 255; return (uint8_t)(v + 0.5f); }
bool maxBegin() {
  if (rd(PART_ID) < 0) return false;
  wr(MODE, 0x40);
  for (int i = 0; i < 50 && (rd(MODE) & 0x40); i++) delay(2);
  wr(FIFO_CFG, 0x10); wr(SPO2_CFG, 0x27); wr(LED1_PA, paOf(LED_RED_MA)); wr(LED2_PA, paOf(LED_IR_MA));
  wr(FIFO_WR, 0); wr(OVF, 0); wr(FIFO_RD, 0);
  return wr(MODE, 0x03);
}
void maxRead() {
  int w = rd(FIFO_WR), r = rd(FIFO_RD);
  if (w < 0 || r < 0) { maxOk = false; return; }
  int count = (w - r) & 0x1F;
  for (int s = 0; s < count; s++) {
    Wire.beginTransmission(MAX_ADDR); Wire.write(FIFO_DATA);
    if (Wire.endTransmission(false) != 0 || Wire.requestFrom((uint8_t)MAX_ADDR, (uint8_t)6) != 6) { maxOk = false; return; }
    uint8_t b[6]; for (auto& x : b) x = Wire.read();
    uint32_t led1 = ((uint32_t)b[0] << 16 | (uint32_t)b[1] << 8 | b[2]) & 0x3FFFF;
    uint32_t led2 = ((uint32_t)b[3] << 16 | (uint32_t)b[4] << 8 | b[5]) & 0x3FFFF;
    ppgProc.push(SWAP_RED_IR ? led2 : led1, SWAP_RED_IR ? led1 : led2);
  }
}

// ---------- Isı (MODÜL 1), ikinci I2C hattı ----------
Window<4> tempWin;
bool mlxWord(uint8_t reg, uint16_t& out) {
  Wire1.beginTransmission(MLX_ADDR); Wire1.write(reg);
  if (Wire1.endTransmission(false) != 0) return false;
  if (Wire1.requestFrom((uint8_t)MLX_ADDR, (uint8_t)3) != 3) return false;
  uint8_t lo = Wire1.read(), hi = Wire1.read(), pec = Wire1.read();
  const uint8_t frame[5] = {(uint8_t)(MLX_ADDR << 1), reg, (uint8_t)((MLX_ADDR << 1) | 1), lo, hi};
  if (crc8(frame, 5) != pec) return false;
  out = (uint16_t)(hi << 8) | lo;
  return (out & 0x8000) == 0;
}
// Döner: sıcaklık (°C) veya 0 (okunamadı ya da deriye yönelmemiş).
float readTemp() {
  uint16_t ra, ro;
  if (!mlxWord(0x06, ra) || !mlxWord(0x07, ro)) { tempWin.clear(); return 0; }
  float tc = calibrate(emissivityCorrect(mlxRawToC(ro), mlxRawToC(ra), EMISSIVITY), CAL_GAIN, CAL_OFFSET);
  tempWin.push(tc);
  float m = tempWin.mean();
  return m < TEMP_MIN_VALID ? 0 : m;
}

// ---------- Tansiyon (komutla) ----------
static double nibpSys = 0, nibpDia = 0;
static unsigned long nibpAt = 0;
static String cmdBuf;
static bool ackRequest = false;   // düğme veya "ACK" komutu; sonraki alarm tıkında işlenir
void command(String c) {
  c.trim(); c.toUpperCase();
  if (c == "ACK") { ackRequest = true; return; }
  int a = 0, b = 0;
  if (sscanf(c.c_str(), "NIBP %d %d", &a, &b) == 2) {
    if (a == 0) { nibpSys = nibpDia = 0; send("# NIBP silindi"); return; }
    if (a < 40 || a > 260 || b < 20 || b >= a) { send("# NIBP gecersiz: ornek NIBP 122 78"); return; }
    nibpSys = a; nibpDia = b; nibpAt = millis();
    send("# NIBP alindi " + String(a) + "/" + String(b));
  }
}
void pollCommands(Stream& s) {
  while (s.available()) {
    char ch = (char)s.read();
    if (ch == '\n' || ch == '\r') { if (cmdBuf.length()) command(cmdBuf); cmdBuf = ""; }
    else if (cmdBuf.length() < 32) cmdBuf += ch;
  }
}

// ---------- Alarm ----------
alarms::Monitor mon(SMART_ALARMS);
alarms::Out out = {};
static unsigned long lastBtn = 0, tickAt = 0, burstStart = 0, nextBurst = 0;
static long tick = 0;
static int burstPulses = 0, lastTop = 0;
static bool toneOn = false;
static double vit[alarms::N_PARAMS];

void led(bool r, bool g, bool b) {
  const bool inv = LED_COMMON_ANODE;
  digitalWrite(LED_R_PIN, r != inv); digitalWrite(LED_G_PIN, g != inv); digitalWrite(LED_B_PIN, b != inv);
}
// Görsel işaret: YÜKSEK kırmızı, ORTA sarı (kırmızı + yeşil), DÜŞÜK camgöbeği (yeşil + mavi). Değerler DOĞRULANMADI.
bool flashOn(unsigned long now) {
  const alarms::Pattern& p = alarms::PATTERN[out.top];
  if (p.flashHz <= 0) return true;
  return fmod(now / 1000.0 * p.flashHz, 1.0) < 0.5;
}
void signals(unsigned long now) {
  bool on = out.top > 0 && flashOn(now);
  if (out.top == alarms::P_HIGH) led(on, false, false);
  else if (out.top == alarms::P_MED) led(on, on, false);
  else if (out.top == alarms::P_LOW) led(false, on, on);
  else led(false, false, false);
  // Sesli işaret: darbe grubu (pulses × PULSE_MS), repeatS saniyede bir tekrar. Ses durdurulduysa susar.
  bool want = false;
  if (out.top > 0 && !out.paused) {
    const alarms::Pattern& p = alarms::PATTERN[out.top];
    if (out.top > lastTop || now >= nextBurst) { burstStart = now; burstPulses = p.pulses; nextBurst = now + p.repeatS * 1000UL; }
    unsigned long d = now - burstStart, period = alarms::PULSE_MS + alarms::GAP_MS;
    want = (long)(d / period) < burstPulses && (d % period) < (unsigned long)alarms::PULSE_MS;
  } else nextBurst = 0;
  lastTop = out.paused ? 0 : out.top;
  if (want != toneOn) { toneOn = want; if (want) tone(BUZZER_PIN, BUZZER_HZ); else noTone(BUZZER_PIN); }
}

void alarmTick(unsigned long now) {
  float tc = readTemp();
  if (nibpSys > 0 && now - nibpAt > NIBP_MAX_AGE_MIN * 60000UL) nibpSys = nibpDia = 0;
  bool probeOff = !maxOk || !ppgProc.finger;
  vit[alarms::HR] = leadOff ? 0 : floor(ecgProc.hr + 0.5);
  vit[alarms::SPO2] = probeOff ? 0 : floor(ppgProc.spo2 + 0.5);
  vit[alarms::TEMP] = tc > 0 ? floor(tc * 10 + 0.5) / 10 : 0;
  vit[alarms::SYS] = nibpSys; vit[alarms::DIA] = nibpDia;
  vit[alarms::LEAD_OFF] = leadOff; vit[alarms::PROBE_OFF] = probeOff; vit[alarms::TEMP_OFF] = tc > 0 ? 0 : 1;
  out = mon.step(vit, tick, ackRequest);
  ackRequest = false;
  String ids;
  for (int k = 0; k < out.nShown; k++) { if (k) ids += "|"; ids += alarms::RULES[out.shown[k]].id; }
  send("V," + String(tick) + "," + String(vit[0], 0) + "," + String(vit[1], 0) + "," + String(vit[2], 1) + "," + String(vit[3], 0) + "," + String(vit[4], 0)
       + "," + (int)vit[5] + "," + (int)vit[6] + "," + (int)vit[7] + "," + out.top + "," + (out.paused ? 1 : 0) + "," + ids);
  tick++;
}

// ---------- Ekran ----------
void draw(unsigned long now) {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  char a[28];
  oled.setCursor(0, 10);
  if (vit[alarms::HR] > 0) snprintf(a, sizeof a, "NABIZ %3.0f", vit[alarms::HR]); else snprintf(a, sizeof a, "NABIZ  --");
  oled.print(a);
  oled.setCursor(68, 10);
  if (vit[alarms::SPO2] > 0) snprintf(a, sizeof a, "SpO2 %3.0f", vit[alarms::SPO2]); else snprintf(a, sizeof a, "SpO2  --");
  oled.print(a);
  oled.setCursor(0, 22);
  if (vit[alarms::TEMP] > 0) snprintf(a, sizeof a, "ISI %4.1f", vit[alarms::TEMP]); else snprintf(a, sizeof a, "ISI  --");
  oled.print(a);
  oled.setCursor(68, 22);
  if (nibpSys > 0) snprintf(a, sizeof a, "TA %3.0f/%-3.0f", nibpSys, nibpDia); else snprintf(a, sizeof a, "TA --/--");
  oled.print(a);
  if (out.top > 0) {
    // YÜKSEK ve ORTA: yazı kutusu yanıp söner. DÜŞÜK: sürekli.
    bool on = flashOn(now);
    if (on) { oled.drawBox(0, 25, 128, 13); oled.setDrawColor(0); }
    oled.setCursor(1, 35); oled.print(alarms::RULES[out.shown[0]].text);
    oled.setDrawColor(1);
    oled.setCursor(0, 46);
    const char* pn[] = {"", "DÜŞÜK", "ORTA", "YÜKSEK"};
    snprintf(a, sizeof a, "%s%s", pn[out.top], out.nShown > 1 ? " +diğer" : "");
    oled.print(a);
    if (out.paused) { oled.setCursor(80, 46); oled.print("SES KAPALI"); }
  } else { oled.setCursor(0, 35); oled.print("Alarm yok"); }
  // B1 kural 7: tam uyarı yazısı iki satırdadır (bir satıra 21 harf sığar).
  oled.setCursor(0, 55); oled.print("EĞİTİM MODELİ");
  oled.setCursor(0, 64); oled.print("TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(LO_PLUS_PIN, INPUT); pinMode(LO_MINUS_PIN, INPUT);
  pinMode(LED_R_PIN, OUTPUT); pinMode(LED_G_PIN, OUTPUT); pinMode(LED_B_PIN, OUTPUT); led(false, false, false);
  pinMode(BUZZER_PIN, OUTPUT); pinMode(ACK_PIN, INPUT_PULLUP);
  analogReadResolution(12);
  analogSetPinAttenuation(ECG_PIN, ADC_11db);
  Wire.begin(SDA_PIN, SCL_PIN, I2C_HZ);
  Wire1.begin(MLX_SDA_PIN, MLX_SCL_PIN, MLX_HZ);
  oled.setBusClock(I2C_HZ);
  oled.begin(); oled.enableUTF8Print();
#if BT_ON
  bt.begin(BT_NAME);
#endif
  send("# MODUL 6 - hasta basi monitoru. EGITIM MODELI - TANI ICIN DEGIL.");
  send("# UYARI: sensorler vucuttayken USB kablosu bilgisayara takili olmaz (B1 kural 2).");
  send("# komut: NIBP 122 78 (tansiyon sonucu), NIBP 0 0 (sil), ACK (onay)");
  send("V,t_s,nabiz,spo2,isi,sys,dia,elektrot_cikti,prob_cikti,isi_cikti,oncelik,ses_durdu,alarmlar");
  if (SEND_WAVE) send("W,ekg_mV,pleth");
  maxOk = maxBegin();
  ecgQ = xQueueCreate(256, sizeof(uint16_t));
  xTaskCreatePinnedToCore(ecgSampler, "ekg", 3072, nullptr, 5, nullptr, 0);
  tickAt = millis();
}

void loop() {
  const unsigned long now = millis();
  static unsigned long lastDraw = 0, lastRetry = 0;
  static int decim = 0;
  uint16_t v;
  while (xQueueReceive(ecgQ, &v, 0) == pdTRUE) {
    leadOff = v & 0x8000;
    float mv = leadOff ? 0.0f : ((v & 0x7FFF) - AD_MID_MV) / AD_GAIN * 1000.0f;
    ecgProc.push(mv);
    if (SEND_WAVE && ++decim >= ECG_HZ / 50) { decim = 0; send("W," + String(ecgProc.disp, 3) + "," + String(ppgProc.p1, 1)); }
  }
  if (maxOk) maxRead();
  else if (now - lastRetry > 1000) { lastRetry = now; maxOk = maxBegin(); }
  pollCommands(Serial);
#if BT_ON
  pollCommands(bt);
#endif
  if (!digitalRead(ACK_PIN) && now - lastBtn > 400) { lastBtn = now; ackRequest = true; }
  if (now - tickAt >= 1000UL * alarms::TICK_S) { tickAt += 1000UL * alarms::TICK_S; alarmTick(now); }
  signals(now);
  if (now - lastDraw > 150) { lastDraw = now; draw(now); }
}

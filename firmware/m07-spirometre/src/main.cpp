// MODÜL 7 · Spirometre modeli
// 1. TEST düğmesi: sensörün sıfır noktasını ölçer (0,5 s, üfleme yok). Sonra "ÜFLE" yazar.
// 2. Akış START_FLOW değerini geçince test başlar. Her örnek (100 Hz) spiro_math.h hesabına gider.
// 3. Hacim 1 s içinde 25 mL'den az artınca (düzlük) veya 15 s dolunca test biter.
// 4. Sonuç (FVC, FEV1, FEV1/FVC, PEF) ekrana ve Bluetooth'a yazılır. Yavaş başlangıç ve öksürük denetlenir.
// KALİBRASYON düğmesi: aynı ölçüm 3 L şırınga ile yapılır (BTPS = 1). Ekran yüzde hatayı ve ±%5 kabulünü gösterir.
//   Sonuç ekranında KALİBRASYON düğmesine bir daha basarsan yeni kazanç hesaplanır ve kalıcı belleğe yazılır.
// UYARI: Ağızlık ağızdayken USB kablosu takılı olmaz. Sadece pil (B1 kural 1 ve 2). Veri Bluetooth ile gider.
// UYARI: Her kişi yeni, tek kullanımlık ağızlık filtresi kullanır. Boruyu her kullanımdan sonra yıka ve kurut.
// UYARI: Zorlu üfleme baş dönmesi yapabilir. Otururken üfle. Başın dönerse dur. (ÖNERİ)
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

#include <Arduino.h>
#include <Wire.h>
#include <Preferences.h>
#include <U8g2lib.h>
#include "config.h"
#include "spiro_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);
Preferences prefs;
enum Mode { IDLE, TEST, RESULT, CAL, CAL_RESULT, NO_SENSOR };
static Mode mode = IDLE;
static spiro::Spiro S;         // diziler ~41 KB: genel nesne
static double gain = GAIN_START, btps = 1.0, dp = 0, calVol = 0;
static bool calSaved = false;
static unsigned long nextUs = 0, tStart = 0, lastBtn = 0, lastCal = 0;
static long readErrors = 0, lateSamples = 0;
static const unsigned long PERIOD_US = 1000000UL / SAMPLE_HZ;

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}

// Sensirion CRC-8: çokterim 0x31, başlangıç 0xFF (veri sayfasına göre; DOĞRULANMADI).
uint8_t crc8(const uint8_t* d, int n) {
  uint8_t c = 0xFF;
  for (int i = 0; i < n; i++) { c ^= d[i]; for (int b = 0; b < 8; b++) c = (c & 0x80) ? (uint8_t)((c << 1) ^ 0x31) : (uint8_t)(c << 1); }
  return c;
}
bool sdpStart() {
  Wire.beginTransmission(SDP_ADDR);
  Wire.write(0x36); Wire.write(0x15);  // sürekli ölçüm, fark basıncı, okumaya kadar ortalama
  return Wire.endTransmission() == 0;
}
// 9 bayt: basınç (2 + CRC), sıcaklık (2 + CRC), ölçek (2 + CRC). Basınç = ham / ölçek (Pa).
bool sdpRead(double& out) {
  if (Wire.requestFrom(SDP_ADDR, 9) != 9) return false;
  uint8_t b[9];
  for (int i = 0; i < 9; i++) b[i] = Wire.read();
  if (crc8(b, 2) != b[2] || crc8(b + 6, 2) != b[8]) return false;
  int16_t raw = (int16_t)((b[0] << 8) | b[1]);
  int16_t scale = (int16_t)((b[6] << 8) | b[7]);
  if (scale <= 0) return false;
  out = (double)raw / scale;
  return true;
}

void line(int y, const char* s) { oled.setCursor(0, y); oled.print(s); }
void draw() {
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  char a[32];
  const spiro::Result& r = S.res;
  if (mode == NO_SENSOR) { line(10, "SENSÖR YOK"); line(21, "Kabloları denetle"); }
  else if (mode == IDLE) {
    line(10, "TEST: sol düğme");
    line(21, "KALİBRASYON: sağ");
    snprintf(a, sizeof a, "Kazanç %.4f", gain); line(32, a);
    snprintf(a, sizeof a, "BTPS %.3f", btps); line(43, a);
  } else if (mode == TEST || mode == CAL) {
    line(10, mode == CAL ? "KALİBRASYON 3 L" : "TEST");
    if (S.state == spiro::ZERO) { line(21, "Sıfır ayarı..."); line(32, "Üfleme, bekle"); }
    else if (mode == CAL) { line(21, "Şırıngayı bir kez"); line(32, "düzgün it"); }
    else { line(21, "Derin nefes al."); line(32, "Hızlı ve güçlü üfle"); line(43, "Sonuna kadar üfle"); }
  } else if (mode == RESULT) {
    if (r.small) { line(10, "ÜFLEME YOK/ÇOK AZ"); line(21, "Tekrarla"); }
    else {
      snprintf(a, sizeof a, "FVC %.2f FEV1 %.2f", r.fvc, r.fev1); line(10, a);
      snprintf(a, sizeof a, "Oran %.2f PEF %.1f", r.ratio, r.pef); line(21, a);
      line(32, r.ok ? "Test kabul edildi" : r.slowStart ? "YAVAŞ BAŞLANGIÇ" : "ÖKSÜRÜK - TEKRARLA");
      snprintf(a, sizeof a, "L, L/s  süre %.1f s", r.fet); line(43, a);
    }
  } else if (mode == CAL_RESULT) {
    double e = spiro::calError(calVol, CAL_SYRINGE_L);
    snprintf(a, sizeof a, "Hacim %.3f L", calVol); line(10, a);
    snprintf(a, sizeof a, "Hata %+.1f %% %s", e, fabs(e) <= spiro::CAL_TOL ? "GEÇTİ" : "KALDI"); line(21, a);
    line(32, calSaved ? "Yeni kazanç yazıldı" : "Ayar: sağ düğme");
    snprintf(a, sizeof a, "Kazanç %.4f", gain); line(43, a);
  }
  line(54, "EĞİTİM MODELİ");
  line(64, "TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

void begin(Mode m) {
  mode = m;
  S.begin(SAMPLE_HZ, TUBE_R1, TUBE_R2, gain, m == CAL ? 1.0 : btps);  // şırıngadaki hava oda havasıdır: BTPS = 1
  calSaved = false; tStart = millis();
  draw();
  nextUs = micros();
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(CAL_PIN, INPUT_PULLUP);
  Serial.begin(SERIAL_BAUD);
#if BT_ON
  bt.begin(BT_NAME);
#endif
  Wire.begin(SDA_PIN, SCL_PIN, I2C_HZ);
  oled.begin(); oled.enableUTF8Print();
  prefs.begin("spiro", false);
  gain = prefs.getDouble("gain", GAIN_START);
  btps = spiro::btpsFactor(AMB_T_C, AMB_HPA, AMB_RH);
  send("# MODÜL 7 spirometre modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL");
  send(String("# kazanc,") + String(gain, 5) + ",btps," + String(btps, 4));
  send("t_s,dp_Pa,akis_Ls,hacim_L,durum");
  mode = sdpStart() ? IDLE : NO_SENSOR;
  delay(20);
  draw();
}

void finishMode() {
  const spiro::Result& r = S.finish();
  if (mode == TEST) {
    mode = RESULT;
    send(String("# SONUC,") + (r.small ? "az" : r.ok ? "gecerli" : r.slowStart ? "yavas_baslangic" : "oksuruk") + "," + String(r.fvc, 3) + "," + String(r.fev1, 3) + "," +
         String(r.ratio, 3) + "," + String(r.pef, 2) + "," + String(r.bev, 3) + "," + String(r.fet, 2) + "," + r.endReason);
  } else {
    mode = CAL_RESULT; calVol = r.fvc;
    double e = spiro::calError(calVol, CAL_SYRINGE_L);
    send(String("# KALIBRASYON,") + String(calVol, 4) + "," + String(e, 2) + "," + (fabs(e) <= spiro::CAL_TOL ? "gecti" : "kaldi") + "," + String(gain, 5));
  }
  draw();
}

void loop() {
  // Düğme olayı sadece basılma anında (bırakılmış → basılı geçişi) oluşur. Basılı tutmak ikinci basış sayılmaz.
  // 50 ms içindeki geçişler kontak sıçramasıdır ve yok sayılır.
  static bool prevB = false, prevC = false;
  bool lb = !digitalRead(BUTTON_PIN), lc = !digitalRead(CAL_PIN);
  bool btn = lb && !prevB && millis() - lastBtn > 50;
  bool cal = lc && !prevC && millis() - lastCal > 50;
  if (lb != prevB) lastBtn = millis();
  if (lc != prevC) lastCal = millis();
  prevB = lb; prevC = lc;
  if (mode == NO_SENSOR) { if (btn || cal) { mode = sdpStart() ? IDLE : NO_SENSOR; draw(); } return; }
  if (btn && mode != TEST && mode != CAL) begin(TEST);
  else if (cal && mode == CAL_RESULT && !calSaved && calVol > 0.5) {
    gain = spiro::calGain(calVol, gain, CAL_SYRINGE_L);  // yeni kazanç = eski · 3 L / ölçülen
    prefs.putDouble("gain", gain); calSaved = true;
    send(String("# YENI_KAZANC,") + String(gain, 5));
    draw();
  } else if (cal && mode != TEST && mode != CAL) begin(CAL);
  else if ((btn || cal) && (mode == TEST || mode == CAL)) { S.finish(); mode = IDLE; draw(); return; }  // ölçümü iptal et

  if (mode != TEST && mode != CAL) return;
  // Sabit örnekleme: her 10 ms bir okuma. Ekran ölçüm sırasında yenilenmez (I2C hattı meşgul olmasın).
  if ((long)(micros() - nextUs) < 0) return;
  nextUs += PERIOD_US;
  if ((long)(micros() - nextUs) > (long)(5 * PERIOD_US)) { nextUs = micros(); lateSamples++; }
  double x;
  if (sdpRead(x)) dp = x; else readErrors++;  // okuma hatasında önceki değer kullanılır
  int before = S.state;
  int st = S.push(dp);
  if (SEND_MODE == 1) send(String((millis() - tStart) / 1000.0, 3) + "," + String(dp, 3) + "," + String(S.flowNow(), 4) + "," + String(S.volumeNow(), 4) + "," + st);
  if (st == spiro::DONE) finishMode();
  else if (before == spiro::ZERO && st == spiro::WAIT) draw();  // "ÜFLE" yazısı; üfleme başlamadan önce bir kez çizilir
}

// MODÜL 8 · Şırınga (infüzyon) pompası modeli
// 1. HIZ − düğmesini 2 s basılı tut: itici ARKA anahtara döner. Şırıngayı (sadece su) yatağına tak.
// 2. HIZ + ve HIZ − ile hızı (mL/sa) seç. BAŞLAT'a bas.
// 3. Model kuvvet sensörünü sıfırlar (dara). İtici yavaşça ilerler (YAKLAŞ). Temas kuvveti görünce akış başlar.
// 4. Akış: donanım zamanlayıcısı saniyede 20 000 kesme üretir. Her kesmede DDA toplayıcısı artar; taşınca bir adım atılır.
//    Bu yöntem, ana döngü ekran çizerken veya Bluetooth gönderirken bile adım hızını sabit tutar.
// 5. Tıkanma: kuvvet tabandan P_ALARM_MMHG · alan kadar artarsa motor durur, alarm çalar. BACKOFF_ON: itici geri çekilir.
// 6. Kalan hacim azalınca "ŞIRINGA BİTİYOR" uyarısı, ÖN anahtar basılınca "ŞIRINGA BOŞ" alarmı.
// 7. Alarm sırasında BAŞLAT/DUR: alarmı onaylar ve sesi keser. Pompa durur; yeniden başlatmak için BAŞLAT'a bir daha bas.
// UYARI: Şırıngada sadece su olur. Hortum insana bağlanmaz (B1 kural 5). Çıkan su terazideki bardağa akar.
// UYARI: Tıkanma denemesinde hortumu klemple kapat. Luer kilitli şırınga kullan. Koruyucu gözlük tak (C-P17).
// EĞİTİM MODELİ – TANI İÇİN DEĞİL

#include <Arduino.h>
#include <Wire.h>
#include <U8g2lib.h>
#include "soc/gpio_reg.h"
#include "config.h"
#include "pump_math.h"
#if BT_ON
#include <BluetoothSerial.h>
BluetoothSerial bt;
#endif

U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0, U8X8_PIN_NONE);

// Bu firmware'e özel durumlar ve alarmlar (pump_math.h listesine ek)
enum { HOMING = 10 };
enum { A_NOSYR = 5, A_SENSOR = 6 };
static const char* ALARM_TXT[] = {"", "TIKANMA", "KUVVET SINIRI", "ŞIRINGA BİTİYOR", "ŞIRINGA BOŞ", "ŞIRINGA YOK", "SENSÖR YOK"};

static const double SPMM = pump::stepsPerMm(LEAD_MM, STEPS_REV, MICROSTEP);
static const double UL_STEP = pump::ulPerStep(SYRINGE_ID_MM, LEAD_MM, STEPS_REV, MICROSTEP);
static const long END_STEPS = (long)floor(EMPTY_MM * SPMM);

// ---------- adım üretici (kesme) ----------
// Kesme her 50 µs çalışır. Adım darbesi bir kesmede HIGH, sonraki kesmede LOW olur (50 µs genişlik).
// En büyük adım hızı TICK_HZ / 2 olduğu için toplayıcı iki kesmede en çok bir kez taşar.
static hw_timer_t* timer = nullptr;
static pump::Dda dda;
static volatile int dirSign = 0;          // +1 ileri, −1 geri, 0 dur
static volatile bool stepHigh = false, counting = false, endHit = false, homeHit = false;
static volatile long posSteps = 0, runSteps = 0, backSteps = 0;

void ARDUINO_ISR_ATTR onTick() {
  if (stepHigh) { REG_WRITE(GPIO_OUT_W1TC_REG, BIT(STEP_PIN)); stepHigh = false; }
  int s = dirSign;
  if (s == 0) return;
  uint32_t in = REG_READ(GPIO_IN_REG);
  // Sınır anahtarları kesme içinde okunur: anahtar basılınca o yöne bir adım bile atılmaz.
  if (s > 0 && !(in & BIT(END_SW_PIN))) { dirSign = 0; endHit = true; return; }
  if (s < 0 && !(in & BIT(HOME_SW_PIN))) { dirSign = 0; homeHit = true; return; }
  if (dda.tick()) {
    REG_WRITE(GPIO_OUT_W1TS_REG, BIT(STEP_PIN));
    stepHigh = true;
    posSteps = posSteps + s;
    if (counting) runSteps = runSteps + 1;
    if (s < 0) backSteps = backSteps + 1;
  }
}

// Hareket: yön ve adım hızı (adım/s). sps = 0 motoru durdurur.
void setMotion(int sgn, double sps) {
  dirSign = 0;
  if (sgn == 0 || sps <= 0) { dda.inc = 0; return; }
  digitalWrite(DIR_PIN, (sgn > 0) == (DIR_FORWARD == 1) ? HIGH : LOW);
  digitalWrite(EN_PIN, LOW);
  delayMicroseconds(5);                   // yön değişince sürücüye kısa bekleme
  dda.inc = pump::ddaInc(sps, TICK_HZ);
  dirSign = sgn;
}

// ---------- HX711 (24 bit, A kanalı, kazanç 128) ----------
bool hxReady() { return digitalRead(HX_DT_PIN) == LOW; }
long hxRead() {
  long v = 0;
  for (int i = 0; i < 24; i++) {
    digitalWrite(HX_SCK_PIN, HIGH); delayMicroseconds(1);
    v = (v << 1) | digitalRead(HX_DT_PIN);
    digitalWrite(HX_SCK_PIN, LOW); delayMicroseconds(1);
  }
  digitalWrite(HX_SCK_PIN, HIGH); delayMicroseconds(1);  // 25. darbe: sonraki ölçüm A kanalı, kazanç 128
  digitalWrite(HX_SCK_PIN, LOW);
  if (v & 0x800000) v |= ~0xFFFFFFL;                      // işaret uzatma
  return v;
}

// ---------- düğme: basma anı ve 2 s basılı tutma ----------
struct Button {
  int pin; bool prev = false, longDone = false; unsigned long tChange = 0, tDown = 0;
  bool pressed = false, released = false, longPress = false;
  void update() {
    pressed = released = longPress = false;
    bool now = !digitalRead(pin);
    if (now != prev && millis() - tChange > 50) {          // 50 ms içindeki geçişler kontak sıçramasıdır
      tChange = millis(); prev = now;
      if (now) { tDown = millis(); longDone = false; pressed = true; } else released = true;
    }
    if (prev && !longDone && millis() - tDown > 2000) { longDone = true; longPress = true; }
  }
};
static Button bStart{BTN_START_PIN}, bUp{BTN_UP_PIN}, bDown{BTN_DOWN_PIN};

// ---------- durum ----------
static int state = pump::IDLE, alarmCode = pump::A_NONE;
static bool homed = false, nearWarn = false, alarmAck = true;
static double rate = RATE_START, force = 0.0;
static long tare = 0, lastRaw = 0;
static unsigned long tStart = 0, lastSample = 0, lastSend = 0, lastDraw = 0, lastNearBeep = 0;
static long approachStart = 0, homeStart = 0;
static pump::Detector det;

void send(const String& line) {
  Serial.println(line);
#if BT_ON
  if (bt.hasClient()) bt.println(line);
#endif
}
double delivered() { return runSteps * UL_STEP / 1000.0; }
double remaining() { return homed ? pump::remainingMl(END_STEPS, posSteps, UL_STEP) : -1.0; }
double rateSps() { return pump::spsOfRate(rate, SYRINGE_ID_MM, LEAD_MM, STEPS_REV, MICROSTEP); }

void raiseAlarm(int a) {
  setMotion(0, 0); counting = false;
  alarmCode = a; alarmAck = false;
  state = (a == pump::A_EMPTY) ? pump::EMPTY : pump::ALARM;
  send(String("# ALARM,") + ALARM_TXT[a] + "," + String((millis() - tStart) / 1000.0, 1) + "," + String(delivered(), 4) + "," + String(det.pEst(), 0));
}

void line(int y, const char* s) { oled.setCursor(0, y); oled.print(s); }
void draw() {
  static const char* ST[] = {"HAZIR", "YAKLAŞ", "ÇALIŞIYOR", "ALARM", "GERİ ÇEKME", "BOŞ"};
  char a[32];
  oled.clearBuffer();
  oled.setFont(u8g2_font_6x12_te);
  snprintf(a, sizeof a, "%.1f mL/sa  %d mL", rate, SYRINGE_ML); line(10, a);
  line(21, state == HOMING ? "GERİ GİDİYOR" : ST[state]);
  if (alarmCode != pump::A_NONE) { snprintf(a, sizeof a, "!! %s", ALARM_TXT[alarmCode]); line(21, a); }
  snprintf(a, sizeof a, "Verilen %.3f mL", delivered()); line(32, a);
  double r = remaining();
  if (state == pump::RUN || state == pump::ALARM || state == pump::BACKOFF) snprintf(a, sizeof a, "P %.0f mmHg F %.1fN", det.pEst() > 0 ? det.pEst() : 0.0, force);  // eksi tahmin 0 gösterilir
  else if (r >= 0) snprintf(a, sizeof a, "Kalan %.2f mL", r);
  else snprintf(a, sizeof a, "Kalan ? (geri al)");
  line(43, a);
  line(54, "EĞİTİM MODELİ");
  line(64, "TANI İÇİN DEĞİL");
  oled.sendBuffer();
}

// Dara: TARE_N örneğin ortalaması (temas yokken). Yaklaşık 0,8 s sürer.
bool doTare() {
  long sum = 0; int n = 0; unsigned long t0 = millis();
  while (n < TARE_N && millis() - t0 < 3000) { if (hxReady()) { sum += hxRead(); n++; } delay(2); }
  if (n < TARE_N) return false;
  tare = sum / n;
  return true;
}

void startPump() {
  alarmCode = pump::A_NONE; nearWarn = false; endHit = false;
  if (!doTare()) { raiseAlarm(A_SENSOR); return; }
  det.begin(SYRINGE_ID_MM, P_ALARM_MMHG);
  tStart = millis(); lastSample = millis();
  approachStart = posSteps;
  state = pump::APPROACH;
  setMotion(+1, APPROACH_MM_S * SPMM);
  send(String("# BASLAT,") + String(rate, 2) + ",mL/sa," + String(UL_STEP * 1000.0, 2) + ",nL/adim," + String(rateSps(), 3) + ",adim/s");
}

void setup() {
  pinMode(STEP_PIN, OUTPUT); pinMode(DIR_PIN, OUTPUT); pinMode(EN_PIN, OUTPUT);
  digitalWrite(STEP_PIN, LOW); digitalWrite(EN_PIN, HIGH);   // açılışta motor kapalı
  pinMode(HX_DT_PIN, INPUT); pinMode(HX_SCK_PIN, OUTPUT); digitalWrite(HX_SCK_PIN, LOW);
  pinMode(HOME_SW_PIN, INPUT_PULLUP); pinMode(END_SW_PIN, INPUT_PULLUP);
  pinMode(BTN_START_PIN, INPUT_PULLUP); pinMode(BTN_UP_PIN, INPUT_PULLUP); pinMode(BTN_DOWN_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(SERIAL_BAUD);
#if BT_ON
  bt.begin(BT_NAME);
#endif
  Wire.begin(SDA_PIN, SCL_PIN, 400000);
  oled.begin(); oled.enableUTF8Print();
  det.begin(SYRINGE_ID_MM, P_ALARM_MMHG);
  timer = timerBegin(1000000);                 // 1 MHz sayaç
  timerAttachInterrupt(timer, &onTick);
  timerAlarm(timer, 1000000 / TICK_HZ, true, 0);  // her 50 µs bir kesme
  send("# MODÜL 8 şırınga pompası modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sadece su.");
  send(String("# siringa,") + SYRINGE_ML + ",mL,ic_cap," + String(SYRINGE_ID_MM, 2) + ",mm,adim_hacmi," + String(UL_STEP * 1000.0, 3) + ",nL");
  send("t_s,durum,hiz_mLsa,verilen_mL,kuvvet_N,basinc_mmHg,kalan_mL,alarm,ham");
  draw();
}

void sound() {
  unsigned long m = millis();
  bool on = false;
  if (alarmCode != pump::A_NONE && alarmCode != pump::A_NEAR && !alarmAck) on = (m / 500) % 2 == 0;  // 0,5 s açık, 0,5 s kapalı
  else if (nearWarn && state == pump::RUN) {
    if (m - lastNearBeep > 10000) lastNearBeep = m;
    on = m - lastNearBeep < 150;                                                         // 10 s'de bir kısa ses
  }
  static bool toneOn = false;
  if (on != toneOn) { toneOn = on; if (on) tone(BUZZER_PIN, BUZZER_HZ); else noTone(BUZZER_PIN); }
}

void loop() {
  bStart.update(); bUp.update(); bDown.update();

  // ---------- düğmeler ----------
  if (bStart.pressed) {
    if (!alarmAck) { alarmAck = true; send("# ONAY"); }   // alarmı onayla, sesi kes. Geri çekme sürerse tamamlanır.
    else if (state == pump::IDLE || state == pump::EMPTY || state == pump::ALARM) startPump();
    else { setMotion(0, 0); counting = false; state = pump::IDLE; send("# DUR"); }  // çalışırken: dur
  }
  if (bDown.longPress && (state == pump::IDLE || state == pump::EMPTY)) {
    alarmCode = pump::A_NONE; endHit = false; homeHit = false; state = HOMING; homeStart = posSteps;
    setMotion(-1, HOME_MM_S * SPMM);
  } else if (bUp.released || bDown.released) {
    if (state == pump::IDLE || state == pump::RUN) {
      // 10 mL/sa altında 0,1 adımla, üstünde 1 adımla değişir.
      if (bUp.released && !bUp.longDone) rate += rate < 10.0 ? 0.1 : 1.0;
      if (bDown.released && !bDown.longDone) rate -= rate <= 10.0 ? 0.1 : 1.0;
      rate = floor(rate * 10.0 + 0.5) / 10.0;
      if (rate < RATE_MIN) rate = RATE_MIN;
      if (rate > RATE_MAX) rate = RATE_MAX;
      if (state == pump::RUN) { setMotion(+1, rateSps()); send(String("# HIZ,") + String(rate, 1)); }
    }
  }

  // ---------- ARKA anahtara dönüş ----------
  if (state == HOMING && homeHit) { homeHit = false; posSteps = 0; homed = true; state = pump::IDLE; send("# ARKA_ANAHTAR,konum=0"); }
  // ARKA anahtar (EMPTY_MM + 20) mm içinde basılmazsa motor durur: anahtar kablosu kopuk olabilir.
  if (state == HOMING && homeStart - posSteps > (EMPTY_MM + 20.0) * SPMM) { setMotion(0, 0); state = pump::IDLE; send("# HATA,ARKA_ANAHTAR_YOK"); }

  // ---------- kuvvet örneği (10 örnek/s) ve durum geçişleri ----------
  bool sendNow = millis() - lastSend >= 1000;
  bool active = state == pump::APPROACH || state == pump::RUN || state == pump::BACKOFF;
  if (active && millis() - lastSample > SENSOR_TIMEOUT_MS) raiseAlarm(A_SENSOR);   // sensörsüz pompa çalışmaz
  if (hxReady()) {
    lastRaw = hxRead();
    force = LOAD_SIGN * (lastRaw - tare) / LOAD_COUNTS_PER_N;
    lastSample = millis();
    if (active) {
      det.push(force);
      if (state == pump::APPROACH) {
        if (force > pump::F_CONTACT) { state = pump::RUN; counting = true; setMotion(+1, rateSps()); send("# TEMAS"); }
        else if ((posSteps - approachStart) > APPROACH_MAX_MM * SPMM) raiseAlarm(A_NOSYR);
      } else if (state == pump::RUN) {
        if (det.state == pump::D_ALARM) {
          raiseAlarm(det.reason);
          if (BACKOFF_ON && det.reason == pump::A_OCC) { backSteps = 0; state = pump::BACKOFF; setMotion(-1, BACKOFF_MM_S * SPMM); }
        } else if (homed && !nearWarn && remaining() <= pump::nearLimitMl(rate)) {
          nearWarn = true; alarmCode = pump::A_NEAR; send(String("# UYARI,") + ALARM_TXT[pump::A_NEAR]);
        }
      } else if (state == pump::BACKOFF) {
        if (force < pump::F_CONTACT || backSteps >= (long)(BACKOFF_MAX_MM * SPMM)) { setMotion(0, 0); state = pump::ALARM; send(String("# GERI_CEKME_BITTI,") + String(backSteps / SPMM, 3) + ",mm"); }
      }
    }
    if (SEND_MODE == 1 && active) sendNow = true;  // her örnekte bir satır
  }
  if ((state == pump::RUN || state == pump::APPROACH) && endHit) raiseAlarm(pump::A_EMPTY);

  // ---------- veri ve ekran ----------
  if (sendNow) {
    lastSend = millis();
    int st = state == HOMING ? 9 : state;
    send(String((millis() - tStart) / 1000.0, 1) + "," + st + "," + String(rate, 1) + "," + String(delivered(), 4) + "," + String(force, 3) + "," +
         String(det.pEst(), 1) + "," + String(remaining(), 3) + "," + alarmCode + "," + lastRaw);
  }
  if (millis() - lastDraw > 250) { lastDraw = millis(); draw(); }
  sound();
}

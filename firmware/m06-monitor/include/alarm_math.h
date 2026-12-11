// MODÜL 6 · Hasta başı monitörü: çok parametreli alarm motoru. Donanımdan bağımsızdır.
// Aynı hesap: notebooks/lib/alarm_model.py ve site/sim/alarm.js. Denetim: node tools/check-models.mjs.
// Kuralların açıklaması Python dosyasındadır.
// Eşikler ÖNERİ'dir (klinik değil). Pattern değerleri DOĞRULANMADI (IEC 60601-1-8 metni okunmadı).
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once

namespace alarms {  // "alarm" adı POSIX alarm() işleviyle çakışır (ESP32 newlib)
const int TICK_S = 1, ACK_PAUSE_S = 120, ESCALATE_S = 180;
enum Prio { P_NONE = 0, P_LOW = 1, P_MED = 2, P_HIGH = 3 };  // LOW ve HIGH Arduino makrosudur; P_ ön eki gerekir
// Parametre sırası: Python PARAMS ile aynı.
enum Param { HR = 0, SPO2 = 1, TEMP = 2, SYS = 3, DIA = 4, LEAD_OFF = 5, PROBE_OFF = 6, TEMP_OFF = 7, N_PARAMS = 8 };
enum Op { GT, LT, FLAG };

struct Pattern { const char* color; double flashHz; int pulses; int repeatS; };
const Pattern PATTERN[4] = {{"yok", 0.0, 0, 0}, {"camgöbeği", 0.0, 1, 30}, {"sarı", 0.6, 3, 15}, {"kırmızı", 2.0, 10, 8}};
const int PULSE_MS = 150, GAP_MS = 100;

struct Rule { const char* id; const char* text; int param; int op; double thr, clr; int prio, delay, group; };
const Rule RULES[] = {
  {"HR_COK_YUKSEK", "KALP HIZI ÇOK YÜKSEK", HR, GT, 150, 145, P_HIGH, 5, 0},
  {"HR_COK_DUSUK", "KALP HIZI ÇOK DÜŞÜK", HR, LT, 40, 45, P_HIGH, 5, 0},
  {"HR_YUKSEK", "KALP HIZI YÜKSEK", HR, GT, 120, 115, P_MED, 10, 0},
  {"HR_DUSUK", "KALP HIZI DÜŞÜK", HR, LT, 50, 55, P_MED, 10, 0},
  {"SPO2_COK_DUSUK", "SpO2 ÇOK DÜŞÜK", SPO2, LT, 85, 88, P_HIGH, 10, 1},
  {"SPO2_DUSUK", "SpO2 DÜŞÜK", SPO2, LT, 90, 92, P_MED, 15, 1},
  {"ISI_COK_YUKSEK", "ISI ÇOK YÜKSEK", TEMP, GT, 39.0, 38.8, P_MED, 30, 2},
  {"ISI_YUKSEK", "ISI YÜKSEK", TEMP, GT, 38.0, 37.8, P_LOW, 30, 2},
  {"ISI_DUSUK", "ISI DÜŞÜK", TEMP, LT, 35.5, 35.8, P_MED, 30, 2},
  {"SYS_YUKSEK", "SİSTOLİK YÜKSEK", SYS, GT, 180, 175, P_MED, 0, 3},
  {"SYS_DUSUK", "SİSTOLİK DÜŞÜK", SYS, LT, 80, 85, P_MED, 0, 3},
  {"EKG_ELEKTROT", "EKG ELEKTRODU ÇIKTI", LEAD_OFF, FLAG, 0, 0, P_LOW, 5, 4},
  {"SPO2_PROB", "SpO2 PROBU ÇIKTI", PROBE_OFF, FLAG, 0, 0, P_LOW, 5, 5},
  {"ISI_SENSOR", "ISI SENSÖRÜ OKUNMUYOR", TEMP_OFF, FLAG, 0, 0, P_LOW, 5, 6},
};
const int N_RULES = sizeof(RULES) / sizeof(RULES[0]), N_GROUPS = 7, TECH_FIRST = 11;
// Fizyolojik parametrenin geçerliliğini bozan teknik bayrak (-1: yok).
inline int guardFlag(int p) { return p == HR ? LEAD_OFF : p == SPO2 ? PROBE_OFF : p == TEMP ? TEMP_OFF : -1; }

struct Out {
  int shown[N_GROUPS], prio[N_GROUPS], nShown;   // ekrandaki alarmlar (öncelik sırasıyla)
  int fresh[N_GROUPS], nFresh;                   // bu tıkta başlayan alarmlar
  int top; bool paused;                          // en yüksek öncelik; ses duraklatıldı mı
};

struct Monitor {
  bool smart;
  int cnt[N_RULES]; bool cond[N_RULES], latched[N_RULES], acked[N_RULES]; long onset[N_RULES];
  bool gprev[N_GROUPS]; long pauseUntil; int episodes, byPrio[4];

  explicit Monitor(bool smart_ = true) { begin(smart_); }
  void begin(bool smart_) {
    smart = smart_;
    for (int i = 0; i < N_RULES; i++) { cnt[i] = 0; cond[i] = latched[i] = acked[i] = false; onset[i] = 0; }
    for (int g = 0; g < N_GROUPS; g++) gprev[g] = false;
    pauseUntil = -1; episodes = 0; for (int k = 0; k < 4; k++) byPrio[k] = 0;
  }
  bool active(int i) const { return cond[i] || latched[i]; }
  void ack(long t) {
    for (int i = 0; i < N_RULES; i++) { if (active(i)) acked[i] = true; latched[i] = false; }
    pauseUntil = t + ACK_PAUSE_S;
  }
  int eff(int i, long t) const {
    int p = RULES[i].prio;
    if (p == P_MED && i < TECH_FIRST && active(i) && !acked[i] && t - onset[i] >= ESCALATE_S) return P_HIGH;
    return p;
  }
  // v: N_PARAMS değer (Param sırası). Değer 0 = henüz değer yok.
  Out step(const double* v, long t, bool doAck = false) {
    if (doAck) ack(t);
    bool gnow[N_GROUPS]; int gprio[N_GROUPS];
    for (int g = 0; g < N_GROUPS; g++) { gnow[g] = false; gprio[g] = 0; }
    for (int i = 0; i < N_RULES; i++) {
      const Rule& r = RULES[i];
      double clr = smart ? r.clr : r.thr; int dly = smart ? r.delay : 0;
      bool raw;
      if (r.op == FLAG) raw = v[r.param] >= 0.5;
      else {
        double x = v[r.param]; int gf = guardFlag(r.param);
        bool valid = x > 0 && (gf < 0 || v[gf] < 0.5);
        double lim = cond[i] ? clr : r.thr;
        raw = valid && (r.op == GT ? x > lim : x < lim);
      }
      bool was = active(i);
      if (cond[i]) { if (!raw) { cond[i] = false; cnt[i] = 0; } }
      else if (raw) { cnt[i]++; if (cnt[i] > dly) cond[i] = true; }
      else cnt[i] = 0;
      if (cond[i] && !was) { onset[i] = t; acked[i] = false; if (r.prio == P_HIGH) latched[i] = true; }
      if (cond[i]) { gnow[r.group] = true; if (r.prio > gprio[r.group]) gprio[r.group] = r.prio; }
    }
    for (int g = 0; g < N_GROUPS; g++) { if (gnow[g] && !gprev[g]) { episodes++; byPrio[gprio[g]]++; } gprev[g] = gnow[g]; }
    int best[N_GROUPS];
    for (int g = 0; g < N_GROUPS; g++) best[g] = -1;
    for (int i = 0; i < N_RULES; i++) {
      if (!active(i)) continue;
      int g = RULES[i].group;
      if (best[g] < 0 || eff(i, t) > eff(best[g], t)) best[g] = i;
    }
    Out o; o.nShown = 0; o.nFresh = 0;
    for (int i = 0; i < N_RULES; i++) if (best[RULES[i].group] == i) o.shown[o.nShown++] = i;
    // Sıralama: öncelik azalan, eşitlikte kural sırası (ekleme sıralaması; en çok 7 eleman).
    for (int a = 1; a < o.nShown; a++) {
      int x = o.shown[a], b = a - 1;
      while (b >= 0 && (eff(o.shown[b], t) < eff(x, t))) { o.shown[b + 1] = o.shown[b]; b--; }
      o.shown[b + 1] = x;
    }
    for (int k = 0; k < o.nShown; k++) {
      int i = o.shown[k];
      o.prio[k] = eff(i, t);
      if (onset[i] == t && cond[i]) o.fresh[o.nFresh++] = i;
    }
    if (o.nFresh) pauseUntil = -1;  // yeni alarm sesi yeniden açar (ÖNERİ)
    o.top = o.nShown ? o.prio[0] : P_NONE;
    o.paused = o.top > P_NONE && t < pauseUntil;
    return o;
  }
};
}  // namespace alarms

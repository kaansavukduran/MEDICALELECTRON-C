"""MODÜL 6 · Hasta başı monitörü: çok parametreli alarm motoru (Python).
Aynı hesap: site/sim/alarm.js (JavaScript) ve firmware/m06-monitor/include/alarm_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/alarm-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL

Monitör her saniye (1 Hz, bir "tık") bir ölçüm seti alır:
kalp hızı (hr, atım/dk), SpO2 (%), vücut ısısı (temp, °C), son tansiyon ölçümü (sys, dia, mmHg)
ve üç teknik bayrak: EKG elektrodu çıktı (lead_off), SpO2 probu çıktı (probe_off), ısı sensörü okunmuyor (temp_off).
Değer 0 ise "henüz değer yok" demektir. Değeri olmayan veya sensörü çıkmış parametre için fizyolojik kural çalışmaz.

Kurallar (RULES):
- Her kural bir parametreyi bir eşikle karşılaştırır. Örnek: SpO2 < 90.
- Her kuralın önceliği vardır: YÜKSEK (3), ORTA (2), DÜŞÜK (1).
- Eşikler bu modelin eğitim seçimidir (ÖNERİ). Klinik geçerlilikleri yoktur. Gerçek monitörde eşiği hekim hastaya göre ayarlar.

Alarm yorgunluğunu azaltan iki yöntem ("akıllı" kip, smart=True):
1. Gecikme (delay): koşul en az N saniye sürmeden alarm başlamaz. Kısa artefakt (kıpırdama) alarm yapmaz.
2. Histerezis (clear): alarm başlayınca, değer eşiğe değil daha güvenli bir "temizleme" eşiğine dönünce biter.
   Eşiğin çevresinde salınan değer alarmı tekrar tekrar açıp kapatmaz.
"Ham" kipte (smart=False) gecikme 0, temizleme eşiği = alarm eşiğidir.

Diğer davranışlar:
- Kilitleme (latching): YÜKSEK öncelikli alarm, koşul bitse de onaylanana (ack) kadar ekranda kalır.
- Onay (ack): bütün etkin alarmlar onaylanır, kilitler açılır. Ses ACK_PAUSE_S saniye durur. Görsel işaret sürer.
  Yeni bir alarm başlarsa ses duraklaması biter (ÖNERİ).
- Yükseltme (escalation): ORTA öncelikli fizyolojik alarm ESCALATE_S saniye onaylanmazsa YÜKSEK gösterilir (ÖNERİ).
- Grup: aynı parametrenin kurallarından sadece en yüksek öncelikli olan listede görünür.
  Örnek: kalp hızı 160 iken "çok yüksek" görünür, "yüksek" gizlenir.

Çıktı (her tık): etkin alarm listesi, en yüksek öncelik, görsel işaret (renk, yanıp sönme frekansı), sesli işaret (darbe sayısı).

IEC 60601-1-8 (tıbbi elektrikli cihaz alarm sistemleri) değerleri: PATTERN tablosundaki renk, yanıp sönme frekansı,
darbe sayısı ve tekrar aralığı yaygın kaynaklardaki değerlerdir. Standart metni okunmadı: hepsi DOĞRULANMADI.
"""
import math

TICK_S = 1              # alarm motoru adımı (s)
ACK_PAUSE_S = 120       # onaydan sonra ses duraklaması (s). DOĞRULANMADI: IEC 60601-1-8 üst sınırı; ÖNERİ değeri.
ESCALATE_S = 180        # ORTA alarm bu kadar saniye onaylanmazsa YÜKSEK gösterilir (ÖNERİ)

NONE, LOW, MED, HIGH = 0, 1, 2, 3
PRIO_NAME = {NONE: "YOK", LOW: "DÜŞÜK", MED: "ORTA", HIGH: "YÜKSEK"}

# Öncelik → görsel ve sesli işaret. DOĞRULANMADI (IEC 60601-1-8 metni okunmadı).
# flash_hz: yanıp sönme frekansı (0 = sürekli yanar). pulses: bir ses grubundaki darbe sayısı.
# repeat_s: ses grubunun tekrar aralığı. Yaygın kaynaklara göre: YÜKSEK 1,4–2,8 Hz kırmızı, 10 darbe;
# ORTA 0,4–0,8 Hz sarı, 3 darbe; DÜŞÜK sürekli camgöbeği veya sarı, 1–2 darbe. Seçilen sayılar ÖNERİ'dir.
PATTERN = {
    NONE: {"color": "yok", "flash_hz": 0.0, "pulses": 0, "repeat_s": 0},
    LOW: {"color": "camgöbeği", "flash_hz": 0.0, "pulses": 1, "repeat_s": 30},
    MED: {"color": "sarı", "flash_hz": 0.6, "pulses": 3, "repeat_s": 15},
    HIGH: {"color": "kırmızı", "flash_hz": 2.0, "pulses": 10, "repeat_s": 8},
}
PULSE_MS = 150          # bir ses darbesinin süresi (ms), ÖNERİ
GAP_MS = 100            # iki darbe arası sessizlik (ms), ÖNERİ

# Parametreler. Sıra C++ dizisiyle aynıdır.
PARAMS = ["hr", "spo2", "temp", "sys", "dia", "lead_off", "probe_off", "temp_off"]
# Fizyolojik parametrenin geçerliliğini bozan teknik bayrak.
GUARD_FLAG = {"hr": "lead_off", "spo2": "probe_off", "temp": "temp_off", "sys": None}

# Kurallar: (kimlik, ekran yazısı, parametre, işlem, eşik, temizleme eşiği, öncelik, gecikme s, grup)
# işlem: "gt" değer > eşik, "lt" değer < eşik, "flag" bayrak = 1. Bütün eşikler ÖNERİ'dir (klinik değil).
RULES = [
    ("HR_COK_YUKSEK", "KALP HIZI ÇOK YÜKSEK", "hr", "gt", 150.0, 145.0, HIGH, 5, 0),
    ("HR_COK_DUSUK", "KALP HIZI ÇOK DÜŞÜK", "hr", "lt", 40.0, 45.0, HIGH, 5, 0),
    ("HR_YUKSEK", "KALP HIZI YÜKSEK", "hr", "gt", 120.0, 115.0, MED, 10, 0),
    ("HR_DUSUK", "KALP HIZI DÜŞÜK", "hr", "lt", 50.0, 55.0, MED, 10, 0),
    ("SPO2_COK_DUSUK", "SpO2 ÇOK DÜŞÜK", "spo2", "lt", 85.0, 88.0, HIGH, 10, 1),
    ("SPO2_DUSUK", "SpO2 DÜŞÜK", "spo2", "lt", 90.0, 92.0, MED, 15, 1),
    ("ISI_COK_YUKSEK", "ISI ÇOK YÜKSEK", "temp", "gt", 39.0, 38.8, MED, 30, 2),
    ("ISI_YUKSEK", "ISI YÜKSEK", "temp", "gt", 38.0, 37.8, LOW, 30, 2),
    ("ISI_DUSUK", "ISI DÜŞÜK", "temp", "lt", 35.5, 35.8, MED, 30, 2),
    ("SYS_YUKSEK", "SİSTOLİK YÜKSEK", "sys", "gt", 180.0, 175.0, MED, 0, 3),
    ("SYS_DUSUK", "SİSTOLİK DÜŞÜK", "sys", "lt", 80.0, 85.0, MED, 0, 3),
    ("EKG_ELEKTROT", "EKG ELEKTRODU ÇIKTI", "lead_off", "flag", 0.0, 0.0, LOW, 5, 4),
    ("SPO2_PROB", "SpO2 PROBU ÇIKTI", "probe_off", "flag", 0.0, 0.0, LOW, 5, 5),
    ("ISI_SENSOR", "ISI SENSÖRÜ OKUNMUYOR", "temp_off", "flag", 0.0, 0.0, LOW, 5, 6),
]
N_RULES = len(RULES)
N_GROUPS = 7
TECH_FIRST = 11         # bu sıradan sonraki kurallar teknik alarmdır (yükseltme yok)


def iround(x):
    """Yarıyı yukarı yuvarlar. Python round() yarıda çifte yuvarlar; üç dil aynı sonucu versin diye floor kullanılır."""
    return math.floor(x + 0.5)


class Monitor:
    """Alarm motoru. step(v, t, ack) her saniye bir kez çağrılır. v: PARAMS anahtarlı sözlük."""

    def __init__(self, smart=True):
        self.smart = smart
        n = N_RULES
        self.cnt = [0] * n          # koşulun art arda sürdüğü tık sayısı
        self.cond = [False] * n     # alarm koşulu var (gecikme geçti)
        self.latched = [False] * n  # kilitli (sadece YÜKSEK)
        self.acked = [False] * n    # onaylandı
        self.onset = [0] * n        # alarmın başladığı tık
        self.gprev = [False] * N_GROUPS
        self.pause_until = -1       # ses bu tıktan önce susar
        self.episodes = 0           # alarm sayısı (yorgunluk ölçütü): grup sessizken başlayan alarm durumları
        self.by_prio = [0, 0, 0, 0]

    def active(self, i):
        return self.cond[i] or self.latched[i]

    def ack(self, t):
        """Onay düğmesi: etkin alarmlar onaylanır, kilitler açılır, ses ACK_PAUSE_S susar."""
        for i in range(N_RULES):
            if self.active(i):
                self.acked[i] = True
            self.latched[i] = False
        self.pause_until = t + ACK_PAUSE_S

    def eff(self, i, t):
        """Gösterilen öncelik (yükseltme dahil)."""
        p = RULES[i][6]
        if p == MED and i < TECH_FIRST and self.active(i) and not self.acked[i] and t - self.onset[i] >= ESCALATE_S:
            return HIGH
        return p

    def step(self, v, t, ack=False):
        if ack:
            self.ack(t)
        gnow = [False] * N_GROUPS
        gprio = [0] * N_GROUPS
        for i, (_, _, par, op, thr, clr, prio, dly, grp) in enumerate(RULES):
            if not self.smart:
                clr, dly = thr, 0
            if op == "flag":
                raw = v[par] >= 0.5
            else:
                x = v[par]
                g = GUARD_FLAG[par]
                valid = x > 0 and (g is None or v[g] < 0.5)
                lim = clr if self.cond[i] else thr
                raw = valid and (x > lim if op == "gt" else x < lim)
            was = self.active(i)
            if self.cond[i]:
                if not raw:
                    self.cond[i] = False
                    self.cnt[i] = 0
            elif raw:
                self.cnt[i] += 1
                if self.cnt[i] > dly:
                    self.cond[i] = True
            else:
                self.cnt[i] = 0
            if self.cond[i] and not was:
                self.onset[i] = t
                self.acked[i] = False
                if prio == HIGH:
                    self.latched[i] = True
            if self.cond[i]:
                gnow[grp] = True
                gprio[grp] = max(gprio[grp], prio)
        for g in range(N_GROUPS):
            if gnow[g] and not self.gprev[g]:
                self.episodes += 1
                self.by_prio[gprio[g]] += 1
        self.gprev = gnow
        # Grup içinde en yüksek öncelikli etkin alarm (eşitlikte küçük sıra numarası).
        best = [-1] * N_GROUPS
        for i in range(N_RULES):
            if self.active(i):
                g = RULES[i][8]
                if best[g] < 0 or self.eff(i, t) > self.eff(best[g], t):
                    best[g] = i
        shown = [i for i in range(N_RULES) if i in best]
        shown.sort(key=lambda i: (-self.eff(i, t), i))
        new = [i for i in shown if self.onset[i] == t and self.cond[i]]
        if new:
            self.pause_until = -1  # yeni alarm sesi yeniden açar (ÖNERİ)
        top = self.eff(shown[0], t) if shown else NONE
        pat = PATTERN[top]
        return {"t": t, "shown": shown, "prio": [self.eff(i, t) for i in shown], "top": top, "new": new,
                "paused": top > NONE and t < self.pause_until, "latched": [i for i in shown if self.latched[i]],
                "color": pat["color"], "flash_hz": pat["flash_hz"], "pulses": pat["pulses"], "repeat_s": pat["repeat_s"]}


def run(stream, smart=True, acks=()):
    """Bütün akışı çalıştırır. Döner: her tıkta en yüksek öncelik, yeni alarmlar [t, kural], ses durumu, sayaçlar."""
    m = Monitor(smart)
    n = len(stream["hr"])
    acks = set(acks)
    top, new, paused = [], [], []
    for t in range(n):
        v = {k: stream[k][t] for k in PARAMS}
        o = m.step(v, t, t in acks)
        top.append(o["top"])
        paused.append(1 if o["paused"] else 0)
        for i in o["new"]:
            new.append([t, i])
    return {"top": top, "new": new, "paused": paused, "episodes": m.episodes, "by_prio": list(m.by_prio)}


# ---------- Sentetik senaryo ----------

def _lcg(seed):
    st = [seed & 0x7FFFFFFF]

    def rnd():
        st[0] = (1103515245 * st[0] + 12345) & 0x7FFFFFFF
        return st[0] / 0x7FFFFFFF - 0.5
    return rnd


def shape(i, t0, dur, ramp):
    """Olay biçimi (0..1): t0'da başlar, ramp saniyede tam değere çıkar, sonda aynı hızla iner."""
    if i < t0 or i >= t0 + dur:
        return 0.0
    if ramp <= 0:
        return 1.0
    x = i - t0
    return min(1.0, min(x, dur - 1 - x) / ramp)


def synth_stream(seconds=600, seed=1, hr=78.0, spo2=97.0, temp=36.8, sys_=122.0, dia=78.0, noise=1.0,
                 nibp_first=20, nibp_s=300, events=()):
    """Saniyede bir ölçüm seti üretir. Gürültü: birinci dereceden özbağlanımlı (AR(1)) süreç, tohumlu LCG.
    Olay türleri (k): "hr", "spo2", "temp" değeri lvl'ye taşır; "spike" kalp hızına lvl ekler (artefakt);
    "nibp" o aralıktaki tansiyon ölçümünü lvl/lvl2 yapar; "lead", "probe", "toff" teknik bayraktır.
    Ölçülen değerler monitör ekranındaki gibi yuvarlanır. Tansiyon nibp_first'te başlar, nibp_s saniyede bir ölçülür."""
    rnd = _lcg(seed)
    nh = ns = nt = 0.0
    out = {k: [] for k in PARAMS}
    last_sys = last_dia = 0.0
    for i in range(seconds):
        nh = 0.8 * nh + 4.0 * noise * rnd()
        ns = 0.7 * ns + 1.2 * noise * rnd()
        nt = 0.95 * nt + 0.04 * noise * rnd()
        h, s, tc = hr + nh, spo2 + ns, temp + nt
        sy, di = sys_, dia
        lead = probe = toff = 0
        for e in events:
            f = shape(i, e["t0"], e["dur"], e.get("ramp", 0))
            if f <= 0:
                continue
            k = e["k"]
            if k == "hr":
                h += (e["lvl"] - hr) * f
            elif k == "spo2":
                s += (e["lvl"] - spo2) * f
            elif k == "temp":
                tc += (e["lvl"] - temp) * f
            elif k == "spike":
                h += e["lvl"] * f
            elif k == "nibp":
                sy, di = e["lvl"], e.get("lvl2", dia)
            elif k == "lead":
                lead = 1
            elif k == "probe":
                probe = 1
            elif k == "toff":
                toff = 1
        if s > 100.0:
            s = 100.0
        if i >= nibp_first and (i - nibp_first) % nibp_s == 0:
            last_sys, last_dia = float(iround(sy)), float(iround(di))
        out["hr"].append(0.0 if lead else float(iround(h)))
        out["spo2"].append(0.0 if probe else float(iround(s)))
        out["temp"].append(0.0 if toff else iround(tc * 10) / 10)
        out["sys"].append(last_sys)
        out["dia"].append(last_dia)
        out["lead_off"].append(lead)
        out["probe_off"].append(probe)
        out["temp_off"].append(toff)
    return out


# Simülatör ve notebook senaryoları (10 dakika). "sinirda": SpO2 eşiğin çevresinde salınır (yorgunluk örneği).
SCENARIOS = {
    "normal": {"seed": 1},
    "desaturasyon": {"seed": 2, "events": [{"k": "spo2", "t0": 90, "dur": 300, "lvl": 80.0, "ramp": 90}]},
    "tasikardi": {"seed": 3, "events": [
        {"k": "spike", "t0": 40, "dur": 3, "lvl": 95.0}, {"k": "spike", "t0": 75, "dur": 2, "lvl": 100.0},
        {"k": "hr", "t0": 120, "dur": 360, "lvl": 165.0, "ramp": 120}]},
    "teknik": {"seed": 4, "events": [
        {"k": "probe", "t0": 60, "dur": 3}, {"k": "probe", "t0": 120, "dur": 40},
        {"k": "lead", "t0": 220, "dur": 2}, {"k": "lead", "t0": 300, "dur": 60}, {"k": "toff", "t0": 450, "dur": 40}]},
    "karisik": {"seed": 5, "nibp_s": 240, "events": [
        {"k": "temp", "t0": 30, "dur": 560, "lvl": 38.6, "ramp": 150},
        {"k": "nibp", "t0": 250, "dur": 30, "lvl": 188.0, "lvl2": 104.0},
        {"k": "spo2", "t0": 300, "dur": 150, "lvl": 81.0, "ramp": 50}]},
    "sinirda": {"seed": 6, "spo2": 91.0, "noise": 1.5},
}
# Örnek onay anları (s): simülatör ve referans tabloda düğmeye basılan saniyeler.
SCENARIO_ACKS = {"desaturasyon": [200, 420], "karisik": [470]}


def scenario(name, seconds=600):
    return synth_stream(seconds=seconds, **SCENARIOS[name])


def fatigue(stream):
    """Alarm yorgunluğu ölçütü: ham ve akıllı kipte alarm sayısı ve saatlik oran."""
    n = len(stream["hr"])
    a, b = run(stream, smart=False), run(stream, smart=True)
    return {"ham": a["episodes"], "akilli": b["episodes"], "ham_saat": a["episodes"] * 3600 / n, "akilli_saat": b["episodes"] * 3600 / n,
            "ham_oncelik": a["by_prio"], "akilli_oncelik": b["by_prio"]}


def reference():
    """site/sim/alarm-ref.json içeriği: üç dil bu tabloyla karşılaştırılır."""
    cases = []
    for name in SCENARIOS:
        st = scenario(name)
        acks = SCENARIO_ACKS.get(name, [])
        probe = {k: [st[k][i] for i in (0, 17, 150, 333, 599)] for k in PARAMS}
        res = {}
        for smart in (True, False):
            r = run(st, smart, acks)
            res["akilli" if smart else "ham"] = {"top": r["top"], "new": r["new"], "paused": r["paused"], "episodes": r["episodes"], "by_prio": r["by_prio"]}
        cases.append({"name": name, "acks": acks, "probe": probe, **res})
    st = scenario("karisik")
    stream = {"vitals": {k: st[k] for k in PARAMS}, "acks": SCENARIO_ACKS["karisik"]}
    r = run(st, True, stream["acks"])
    stream.update({"top": r["top"], "new": r["new"], "paused": r["paused"], "episodes": r["episodes"]})
    shapes = [[i, t0, d, rp, shape(i, t0, d, rp)] for i, t0, d, rp in [(5, 0, 20, 5), (12, 0, 20, 5), (19, 0, 20, 5), (3, 0, 10, 0), (2, 0, 10, 7)]]
    return {"rules": [list(r) for r in RULES], "cases": cases, "stream": stream, "shape": shapes,
            "const": {"ACK_PAUSE_S": ACK_PAUSE_S, "ESCALATE_S": ESCALATE_S}}


if __name__ == "__main__":
    # Referans tabloyu yeniden üretir: python3 notebooks/lib/alarm_model.py
    import json
    from pathlib import Path
    out = Path(__file__).resolve().parents[2] / "site" / "sim" / "alarm-ref.json"
    out.write_text(json.dumps(reference(), separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print("yazıldı:", out)
    for name in SCENARIOS:
        f = fatigue(scenario(name))
        print(f"{name:13s} ham {f['ham']:3d}  akıllı {f['akilli']:3d}  öncelik(akıllı) {f['akilli_oncelik']}")

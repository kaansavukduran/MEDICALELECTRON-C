"""MODÜL 8 · Şırınga (infüzyon) pompası hesabı (Python).
Aynı hesap: site/sim/pump.js (JavaScript) ve firmware/m08-siringa-pompasi/include/pump_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/pump-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL. Model sadece su ile çalışır. Hortum insana bağlanmaz (B1 kural 5).

Terimler:
- Akış hızı (mL/sa): bir saatte verilen sıvı hacmi.
- Mil adımı (lead): vidalı mil bir tur dönünce somunun ilerlediği yol (mm). M6 dişli çubukta 1,0 mm.
- Mikro adım: sürücü motorun bir tam adımını eşit küçük adımlara böler. 1/16 = bir tam adım 16 mikro adım.
- Tıkanma (oklüzyon): sıvı yolunun kapanması. Örnek: hortum kıvrılır veya klemp kapalı kalır.
- Kompliyans (esneklik, C): basınç 1 mmHg artınca şırınga lastiği ve hortumun içine sığan ek hacim (µL/mmHg).
- Bolus: kısa sürede verilen fazla hacim.

Hesap zinciri:
1. Şırınga kesit alanı A = π · D² / 4 (mm²). D şırınganın iç çapıdır.
2. Bir mikro adımın hacmi: V_adım = A · LEAD_MM / (STEPS_REV · MICROSTEP) (mm³ = µL).
3. Adım hızı (adım/s) = hız (mL/sa) · 1000 / 3600 / V_adım.
4. Sabit adım hızı: donanım zamanlayıcısı saniyede TICK_HZ kez kesme (interrupt) üretir. Her kesmede 32 bitlik bir
   toplayıcıya (akümülatör) "artım" eklenir. Toplayıcı taşınca bir adım atılır. artım = yuvarla(adım/s · 2³² / TICK_HZ).
   Bu yönteme sayısal diferansiyel çözücü (DDA) denir. Hız hatası 2³²'de birden küçüktür; adımlar arası titreme
   en çok 1 / TICK_HZ saniyedir.
5. Mekanik: mil her turda küçük bir yalpalama yapar (WOBBLE_MM). İtici ile piston arasında başlangıçta boşluk
   (SLACK_MM) vardır: somun boşluğu, itici ile piston tablası arası, lastiğin ilk sıkışması.
   YAKLAŞ kipi: itici yavaşça ilerler; kuvvet sensörü temas görünce akış başlar. Boşluk böylece alınır.
6. Sıvı: hattaki basınç P (mmHg). C · dP/dt = Q_itilen − Q_çıkan. Açık hatta Q_çıkan = P / R (R: hortum direnci).
   Tıkalı hatta Q_çıkan = 0; basınç Q / C hızıyla yükselir.
7. Kuvvet sensörü (yük hücresi + HX711, 10 örnek/s) itici ile piston arasındadır. Ölçtüğü kuvvet:
   F = P · A + sürtünme. Tıkanma bulucu: kuvvetin taban değerinin üstüne ΔF_alarm = P_ALARM · A kadar çıkması.
   Taban değeri temas olduktan SETTLE_N örnek sonra BASE_N örneğin ortalamasıdır.
8. Tıkanma alarmı gelince motor durur. GERİ ÇEKME açıksa itici yavaşça geri gelir; hattaki basınç azalır.
   Klemp açılınca hatta sıkışan hacim (C · P) bolus olarak çıkar.
9. Kalan hacim ve "şırınga bitiyor" uyarısı: kalan ≤ en büyük(NEAR_ML, hız · NEAR_MIN / 60).
   BOŞ: ön sınır anahtarı basılır, motor durur.
10. Trompet eğrisi (IEC 60601-2-24 tarzı; standardın yöntemi ve sayıları DOĞRULANMADI): terazi her 30 s okunur.
   Analiz süresindeki her P dakikalık pencerede hacim hatası hesaplanır. En büyük ve en küçük hata, pencere boyuna
   göre çizilir. Kısa pencerede hata geniştir, uzun pencerede daralır: eğri trompete benzer.

Bütün sayısal değerler tasarım önerisidir (ÖNERİ). Şırınga iç çapları markaya göre değişir (DOĞRULANMADI):
kendi şırınganı kumpasla ölç veya terazi ile kalibre et.
"""
import math

# ---------- mekanik (ÖNERİ) ----------
STEPS_REV = 200         # step motor: tur başına tam adım (1,8°)
MICROSTEP = 16          # sürücü mikro adımı (TMC2209, MS1 ve MS2 ile seçilir; DOĞRULANMADI)
LEAD_MM = 1.0           # mil adımı (mm/tur). M6 dişli çubuk: 1,0 mm
TICK_HZ = 20000         # zamanlayıcı kesme frekansı (Hz)
MAX_SPS = 10000         # en büyük adım hızı (adım/s); TICK_HZ / 2
APPROACH_MM_S = 0.2     # YAKLAŞ hızı (mm/s)
BACKOFF_MM_S = 0.1      # GERİ ÇEKME hızı (mm/s)
BACKOFF_MAX_MM = 1.0    # GERİ ÇEKME en çok yol (mm)
SLACK_MM = 0.15         # başlangıç boşluğu (mm)
WOBBLE_MM = 0.01        # milin tur başına yalpalama genliği (mm)
RATE_MIN, RATE_MAX = 0.1, 100.0   # ayarlanabilir hız (mL/sa)

# ---------- şırıngalar: [ad (mL), iç çap (mm)] (DOĞRULANMADI; markaya göre değişir) ----------
SYRINGES = [[5, 12.0], [10, 14.5], [20, 19.1], [50, 26.7]]
D_REF = 19.1            # 20 mL şırınga: kompliyans ve sürtünme bu çapa göre ölçeklenir

# ---------- sıvı ve kuvvet (ÖNERİ; DOĞRULANMADI) ----------
C_TUBE = 0.3            # hortum kompliyansı (µL/mmHg)
C_STOP = 1.4            # 20 mL şırınga lastiğinin kompliyansı (µL/mmHg); alanla ölçeklenir
R_OUT = 0.45            # hortum direnci (mmHg·s/µL). 150 cm, 1 mm iç çaplı hortum, su, Poiseuille hesabı
F_FRIC = 4.0            # 20 mL şırınga lastiğinin kayma sürtünmesi (N); çapla ölçeklenir
FRIC_VAR = 0.05         # sürtünmenin yol boyunca değişimi (oran)
FRIC_PERIOD = 7.0       # sürtünme değişiminin yol periyodu (mm)
MMHG_PA = 133.322       # 1 mmHg = 133,322 Pa
NOISE_N = 0.02          # kuvvet sensörü gürültüsü (N, tepe-tepe)
FORCE_SCALE = 1000.0    # kuvvet 1/1000 N adımla okunur

# ---------- tıkanma bulucu (ÖNERİ) ----------
FORCE_HZ = 10           # HX711 örnek hızı (örnek/s). Hesap adımı DT = 1 / FORCE_HZ
DT = 0.1
N_AVG = 5               # kayan ortalama: son 5 örnek (0,5 s)
F_CONTACT = 0.5         # temas eşiği (N)
SETTLE_N = 50           # temastan sonra bekleme (örnek): 5 s
BASE_N = 50             # taban ortalaması (örnek): 5 s
CONFIRM_N = 3           # alarm için üst üste eşik üstü örnek
F_MAX_N = 35.0          # mutlak kuvvet sınırı (N)
P_ALARM = 300.0         # tıkanma basınç eşiği (mmHg). Gerçek pompalarda seçilebilir düzeyler vardır (DOĞRULANMADI)
NEAR_MIN = 5.0          # "şırınga bitiyor": kalan süre (dk)
NEAR_ML = 0.5           # "şırınga bitiyor": en az kalan hacim (mL)

# ---------- terazi ve trompet (ÖNERİ; standardın sayıları DOĞRULANMADI) ----------
RHO = 0.998             # suyun yoğunluğu, yaklaşık 20 °C (g/mL)
SCALE_RES = 0.01        # terazi çözünürlüğü (g)
SCALE_S = 30.0          # terazi okuma aralığı (s)
TR_T0_MIN = 10.0        # trompet analizi başlangıcı (dk)
TR_LEN_MIN = 60.0       # trompet analizi süresi (dk)
TR_WINDOWS = [2, 5, 11, 30]   # pencere boyları (dk)
ACCEPT_PCT = 5.0        # PLAN MODÜL 8 kabul ölçütü: 10 mL/sa, 30 dk, hata < %5

# durumlar
IDLE, APPROACH, RUN, ALARM, BACKOFF, EMPTY = 0, 1, 2, 3, 4, 5
STATE_NAME = ["HAZIR", "YAKLAŞ", "ÇALIŞIYOR", "ALARM", "GERİ ÇEKME", "BOŞ"]
# alarm kodları
A_NONE, A_OCC, A_FMAX, A_NEAR, A_EMPTY = 0, 1, 2, 3, 4
ALARM_NAME = ["", "TIKANMA", "KUVVET SINIRI", "ŞIRINGA BİTİYOR", "ŞIRINGA BOŞ"]
# tıkanma bulucu durumları
D_WAIT, D_SETTLE, D_BASE, D_WATCH, D_ALARM = 0, 1, 2, 3, 4

TWO32 = 4294967296


def iround(x):
    """Yarımı yukarı yuvarlama (üç dilde aynı)."""
    return int(math.floor(x + 0.5))


def area_mm2(d_mm):
    """Şırınga kesit alanı (mm²)."""
    return math.pi * d_mm * d_mm / 4.0


def steps_per_mm(lead=LEAD_MM, spr=STEPS_REV, ms=MICROSTEP):
    return spr * ms / lead


def ul_per_step(d_mm, lead=LEAD_MM, spr=STEPS_REV, ms=MICROSTEP):
    """Bir mikro adımın hacmi (µL)."""
    return area_mm2(d_mm) / steps_per_mm(lead, spr, ms)


def sps_of_rate(rate_mlh, d_mm, lead=LEAD_MM, spr=STEPS_REV, ms=MICROSTEP):
    """Akış hızından adım hızı (adım/s)."""
    return rate_mlh * 1000.0 / 3600.0 / ul_per_step(d_mm, lead, spr, ms)


def dda_inc(sps, tick_hz=TICK_HZ):
    """DDA artımı. Adım hızı 0 ile MAX_SPS arasına sınırlanır."""
    if sps <= 0:
        return 0
    if sps > MAX_SPS:
        sps = MAX_SPS
    return iround(sps * TWO32 / tick_hz)


def rate_of_inc(inc, d_mm, tick_hz=TICK_HZ, lead=LEAD_MM, spr=STEPS_REV, ms=MICROSTEP):
    """Artımın gerçek akış hızı (mL/sa)."""
    return inc * tick_hz / TWO32 * ul_per_step(d_mm, lead, spr, ms) * 3600.0 / 1000.0


def dda_steps(acc, inc, n):
    """n kesmede atılan adım sayısı ve yeni toplayıcı değeri. Döner: [adım, toplayıcı]."""
    tot = acc + n * inc
    s = tot // TWO32
    return [s, tot - s * TWO32]


def compliance_ul(d_mm):
    """Hattın toplam kompliyansı (µL/mmHg): hortum + şırınga lastiği (alanla ölçeklenir)."""
    return C_TUBE + C_STOP * (d_mm / D_REF) ** 2


def friction_n(d_mm, p_mm=0.0):
    """Lastiğin kayma sürtünmesi (N): çapla ölçeklenir ve yol boyunca az değişir."""
    return F_FRIC * (d_mm / D_REF) * (1.0 + FRIC_VAR * math.sin(2.0 * math.pi * p_mm / FRIC_PERIOD))


def dforce_alarm(d_mm, p_alarm=P_ALARM):
    """Alarm basıncının kuvvet karşılığı (N): ΔF = P · A."""
    return p_alarm * MMHG_PA * area_mm2(d_mm) * 1e-6


def pressure_of_force(df, d_mm):
    """Kuvvet farkından basınç (mmHg)."""
    return df / (area_mm2(d_mm) * 1e-6) / MMHG_PA


def alarm_time_s(rate_mlh, d_mm, p_alarm=P_ALARM):
    """Tıkanmadan alarma kadar yaklaşık süre (s): t = C · P_alarm / Q. Süzgeç gecikmesi eklenmez."""
    q = rate_mlh * 1000.0 / 3600.0
    return compliance_ul(d_mm) * p_alarm / q


def near_limit_ml(rate_mlh):
    """'Şırınga bitiyor' sınırı (mL)."""
    a = rate_mlh * NEAR_MIN / 60.0
    return a if a > NEAR_ML else NEAR_ML


class Detector:
    """Tıkanma bulucu. Her kuvvet örneği (N) push() ile verilir. 10 örnek/s."""

    def __init__(self, d_mm, p_alarm=P_ALARM):
        self.d = d_mm
        self.df_alarm = dforce_alarm(d_mm, p_alarm)
        self.reset()

    def reset(self):
        self.buf = [0.0] * N_AVG
        self.nb = 0
        self.ib = 0
        self.filt = 0.0
        self.state = D_WAIT
        self.k = 0
        self.sum = 0.0
        self.base = 0.0
        self.over = 0
        self.reason = A_NONE

    def push(self, f):
        self.buf[self.ib] = f
        self.ib = (self.ib + 1) % N_AVG
        if self.nb < N_AVG:
            self.nb += 1
        s = 0.0
        for i in range(self.nb):
            s += self.buf[i]
        self.filt = s / self.nb
        if self.state == D_ALARM:
            return self.state
        if self.filt > F_MAX_N:
            self.state, self.reason = D_ALARM, A_FMAX
            return self.state
        if self.state == D_WAIT:
            if self.filt > F_CONTACT:
                self.state, self.k = D_SETTLE, 0
        elif self.state == D_SETTLE:
            self.k += 1
            if self.k >= SETTLE_N:
                self.state, self.k, self.sum = D_BASE, 0, 0.0
        elif self.state == D_BASE:
            self.sum += self.filt
            self.k += 1
            if self.k >= BASE_N:
                self.base = self.sum / self.k
                self.state = D_WATCH
        elif self.state == D_WATCH:
            if self.filt - self.base > self.df_alarm:
                self.over += 1
            else:
                self.over = 0
            if self.over >= CONFIRM_N:
                self.state, self.reason = D_ALARM, A_OCC
        return self.state

    def p_est(self):
        """Taban değerine göre basınç tahmini (mmHg). Taban yoksa 0."""
        if self.state < D_WATCH:
            return 0.0
        return pressure_of_force(self.filt - self.base, self.d)


def _lcg(seed):
    st = [seed & 0x7FFFFFFF]

    def rnd():
        st[0] = (1103515245 * st[0] + 12345) & 0x7FFFFFFF
        return st[0] / 0x7FFFFFFF - 0.5
    return rnd


class Pump:
    """Pompa + şırınga + hortum + kuvvet sensörü + yazılım (tek nesne). step() 0,1 s ilerletir.
    rate: ayar (mL/sa). syr: şırınga adı (5, 10, 20, 50). d_err: gerçek iç çapın ayardan farkı (oran; 0,01 = %1).
    fill: şırıngadaki su (mL). approach: YAKLAŞ kipi (kuvvetle temas bulma). backoff: alarm sonrası geri çekme.
    occ: [başlangıç s, bitiş s] tıkanma aralığı veya None. Değerler adımlar arasında değiştirilebilir."""

    def __init__(self, rate=10.0, syr=20, d_err=0.0, fill=None, approach=True, backoff=True, p_alarm=P_ALARM,
                 slack=SLACK_MM, wobble=WOBBLE_MM, noise=NOISE_N, occ=None, seed=1):
        self.d = dict(SYRINGES)[syr]
        self.d_true = self.d * (1.0 + d_err)
        self.a_true = area_mm2(self.d_true)
        self.ul_step = ul_per_step(self.d)
        self.spmm = steps_per_mm()
        self.rate = rate
        self.fill = float(syr) if fill is None else fill
        self.approach, self.backoff = approach, backoff
        self.slack, self.wobble, self.noise = slack, wobble, noise
        self.occ = occ
        self.c = compliance_ul(self.d_true)
        self.rnd = _lcg(seed)
        self.det = Detector(self.d, p_alarm)
        # Ön sınır anahtarı: piston dibe değince basılır. Konumu okuyucu bir kez ölçer (config.h EMPTY_MM).
        self.end_steps = int(math.floor((slack + self.fill * 1000.0 / self.a_true) * self.spmm))
        self.t = 0.0
        self.k = 0
        self.acc = 0
        self.steps = 0          # motor konumu (mikro adım)
        self.run_steps = 0      # ÇALIŞIYOR kipinde atılan adımlar: ekrandaki "verilen hacim" bunlardan hesaplanır
        self.back_steps = 0
        self.p = slack          # piston tablasının konumu (mm); itici x ≥ p olunca temas
        self.contact = False
        self.pres = 0.0         # hat basıncı (mmHg)
        self.vout = 0.0         # hortumdan çıkan hacim (µL)
        self.force = 0.0        # ölçülen kuvvet (N)
        self.state = IDLE
        self.alarm = A_NONE
        self.near = False
        self.t_alarm = -1.0
        self.t_near = -1.0
        self.t_empty = -1.0
        self.p_alarm_true = 0.0
        self.occluded = False

    def start(self):
        """BAŞLAT düğmesi: tıkanma bulucu sıfırlanır. YAKLAŞ kipi açıksa önce temas aranır."""
        self.det.reset()
        self.alarm = A_NONE
        self.state = APPROACH if self.approach else RUN

    def stop(self):
        self.state = IDLE

    def remaining_ml(self):
        """Yazılımın bildiği kalan hacim (mL): ön sınıra kalan adım · adım hacmi."""
        r = (self.end_steps - self.steps) * self.ul_step / 1000.0
        return r if r > 0 else 0.0

    def delivered_ml(self):
        """Ekrandaki verilen hacim (mL): ÇALIŞIYOR kipindeki adım sayısından."""
        return self.run_steps * self.ul_step / 1000.0

    def step(self):
        dt = DT
        n = iround(TICK_HZ * dt)
        st = self.state
        # 1. Motor: bu aralıktaki adım hızı ve yön
        if st == APPROACH:
            inc, sgn = dda_inc(APPROACH_MM_S * self.spmm), 1
        elif st == RUN:
            inc, sgn = dda_inc(sps_of_rate(self.rate, self.d)), 1
        elif st == BACKOFF:
            inc, sgn = dda_inc(BACKOFF_MM_S * self.spmm), -1
        else:
            inc, sgn = 0, 0
        ds = 0
        end_hit = False
        if inc > 0:
            ds, self.acc = dda_steps(self.acc, inc, n)
            if sgn > 0 and self.steps + ds >= self.end_steps:
                ds = self.end_steps - self.steps if self.end_steps > self.steps else 0
                end_hit = True
            if sgn < 0:
                lim = iround(BACKOFF_MAX_MM * self.spmm) - self.back_steps
                if ds > lim:
                    ds = lim
                self.back_steps += ds
            self.steps += sgn * ds
            if st == RUN:
                self.run_steps += ds
        # 2. Mekanik: itici konumu (mil yalpalaması ile) ve piston
        s_mm = self.steps / self.spmm
        x = s_mm + self.wobble * math.sin(2.0 * math.pi * s_mm / LEAD_MM)
        p_old = self.p
        back = False
        if x >= self.p:
            self.p = x
            self.contact = True
        elif self.contact and self.pres * MMHG_PA * self.a_true * 1e-6 > friction_n(self.d_true, self.p):
            self.p = x                    # hattaki basınç pistonu iticiye bastırır; piston geri gelir
            back = True
        else:
            self.contact = False
        qin = (self.p - p_old) * self.a_true / dt     # µL/s
        # 3. Sıvı: kompliyans ve hortum direnci
        self.occluded = self.occ is not None and self.occ[0] <= self.t < self.occ[1]
        c = self.c
        if self.occluded:
            p_new = self.pres + qin * dt / c
        else:
            e = math.exp(-dt / (R_OUT * c))
            p_new = self.pres * e + qin * R_OUT * (1.0 - e)
            self.vout += qin * dt - c * (p_new - self.pres)
        self.pres = p_new
        # 4. Kuvvet sensörü
        pa = self.pres * MMHG_PA * self.a_true * 1e-6
        fr = friction_n(self.d_true, self.p)
        if not self.contact:
            f = 0.0
        elif back:
            f = pa - fr if pa > fr else 0.0
        else:
            f = pa + fr
        f += self.noise * self.rnd()
        self.force = math.floor(f * FORCE_SCALE + 0.5) / FORCE_SCALE
        self.k += 1
        self.t = self.k * dt
        # 5. Yazılım: tıkanma bulucu ve durum geçişleri
        if st in (APPROACH, RUN, BACKOFF):
            self.det.push(self.force)
        if st == APPROACH and self.force > F_CONTACT:
            self.state = RUN
        elif st == RUN:
            if self.det.state == D_ALARM:
                self.alarm = self.det.reason
                self.t_alarm = self.t
                self.p_alarm_true = self.pres
                self.back_steps = 0
                self.state = BACKOFF if self.backoff else ALARM
            elif end_hit:
                self.state, self.alarm, self.t_empty = EMPTY, A_EMPTY, self.t
            elif not self.near and self.remaining_ml() <= near_limit_ml(self.rate):
                self.near, self.t_near = True, self.t
                self.alarm = A_NEAR
        elif st == BACKOFF:
            if self.force < F_CONTACT or self.back_steps >= iround(BACKOFF_MAX_MM * self.spmm):
                self.state = ALARM
        return self.state


def scale_read(vout_ul):
    """Terazi okuması (g): su kütlesi, SCALE_RES adımla."""
    return math.floor(vout_ul / 1000.0 * RHO / SCALE_RES + 0.5) * SCALE_RES


def run(rate=10.0, minutes=30.0, **kw):
    """Pompayı başlatır ve süre boyunca çalıştırır. Döner: sözlük (terazi okumaları, son değerler, olay zamanları)."""
    pm = Pump(rate=rate, **kw)
    pm.start()
    n = iround(minutes * 60.0 / DT)
    every = iround(SCALE_S / DT)
    scale = [scale_read(0.0)]
    trace = {"t": [0.0], "vout": [0.0], "pres": [0.0], "force": [0.0], "state": [pm.state]}
    for i in range(n):
        pm.step()
        if (i + 1) % every == 0:
            scale.append(scale_read(pm.vout))
        trace["t"].append(pm.t)
        trace["vout"].append(pm.vout)
        trace["pres"].append(pm.pres)
        trace["force"].append(pm.force)
        trace["state"].append(pm.state)
    return {"pump": pm, "scale": scale, "trace": trace}


def volume_error(scale, rate, minutes):
    """Terazi ile hacim hatası (%): son okuma / yoğunluk ile hedef hacim karşılaştırılır."""
    v = scale[-1] / RHO
    target = rate * minutes / 60.0
    return 100.0 * (v - target) / target


def trumpet(scale, rate, t0=TR_T0_MIN, length=TR_LEN_MIN, windows=TR_WINDOWS):
    """Trompet eğrisi. scale: 30 s aralıklı terazi okumaları (g). Döner: {"windows", "emax", "emin", "overall"}.
    Her P dakikalık pencere [t, t+P], analiz süresinin içinde 30 s kaydırılır. Hata = 100 · (V − hedef) / hedef."""
    step_min = SCALE_S / 60.0
    v = [m / RHO for m in scale]
    j0 = iround(t0 / step_min)
    j1 = iround((t0 + length) / step_min)
    emax, emin = [], []
    for p in windows:
        w = iround(p / step_min)
        target = rate * p / 60.0
        hi, lo = -1e9, 1e9
        for j in range(j0, j1 - w + 1):
            e = 100.0 * ((v[j + w] - v[j]) - target) / target
            if e > hi:
                hi = e
            if e < lo:
                lo = e
        emax.append(hi)
        emin.append(lo)
    tgt = rate * length / 60.0
    overall = 100.0 * ((v[j1] - v[j0]) - tgt) / tgt
    return {"windows": list(windows), "emax": emax, "emin": emin, "overall": overall}


def flow_curve(scale):
    """Başlangıç eğrisi: her 30 s aralığındaki akış (mL/sa), teraziden."""
    h = SCALE_S / 3600.0
    return [(scale[j] - scale[j - 1]) / RHO / h for j in range(1, len(scale))]


def occlusion_run(rate=10.0, syr=20, t_occ=120.0, t_rel=None, minutes=None, backoff=False, p_alarm=P_ALARM, seed=2, after_s=20.0):
    """Tıkanma deneyi: t_occ saniyede klemp kapanır. t_rel verilmezse alarmdan 30 s sonra açılır.
    Döner: alarm zamanı (tıkanmadan sonra, s), alarm anındaki gerçek basınç, açılıştaki basınç, bolus (µL)."""
    pm = Pump(rate=rate, syr=syr, backoff=backoff, p_alarm=p_alarm, occ=[t_occ, 1e12], seed=seed)
    pm.start()
    t_max = (minutes * 60.0) if minutes else t_occ + 6.0 * alarm_time_s(rate, pm.d, p_alarm) + 120.0
    while pm.t < t_max and pm.t_alarm < 0:
        pm.step()
    if pm.t_alarm < 0:
        return {"alarm": False, "t_alarm": -1.0, "p_alarm": 0.0, "p_release": 0.0, "bolus": 0.0, "reason": 0}
    rel = (pm.t_alarm + 30.0) if t_rel is None else t_rel
    while pm.t < rel - 1e-9:
        pm.step()
    pm.occ = [t_occ, pm.t]
    p_rel = pm.pres
    v0 = pm.vout
    for _ in range(iround(after_s / DT)):
        pm.step()
    return {"alarm": True, "t_alarm": pm.t_alarm - t_occ, "p_alarm": pm.p_alarm_true, "p_release": p_rel,
            "bolus": pm.vout - v0, "reason": pm.alarm, "p_est": pm.det.p_est(), "base": pm.det.base}


# ---------- referans tablo ----------
GEOM_RATES = [0.1, 0.5, 1.0, 10.0, 100.0]
ALARM_RATES = [0.5, 1.0, 2.0, 5.0, 10.0, 25.0, 50.0, 100.0]
RUN_CASES = [
    {"name": "10mLsa_yaklas", "rate": 10.0, "minutes": 30.0},
    {"name": "10mLsa_yaklasma_yok", "rate": 10.0, "minutes": 30.0, "approach": False},
    {"name": "10mLsa_cap_+1.5%", "rate": 10.0, "minutes": 30.0, "d_err": 0.015},
    {"name": "1mLsa_yaklasma_yok", "rate": 1.0, "minutes": 30.0, "approach": False, "seed": 3},
    {"name": "bos_20mL_2mL", "rate": 10.0, "minutes": 15.0, "fill": 2.0, "seed": 4},
]
OCC_CASES = [
    {"rate": 10.0, "backoff": False},
    {"rate": 10.0, "backoff": True},
    {"rate": 100.0, "backoff": False, "seed": 5},
    {"rate": 1.0, "backoff": False, "syr": 50, "seed": 6},
]
NEAR_CASES = [0.1, 1.0, 6.0, 10.0, 100.0]


def _run_summary(c):
    kw = {k: v for k, v in c.items() if k not in ("name", "rate", "minutes")}
    r = run(c["rate"], c["minutes"], **kw)
    pm, tr = r["pump"], r["trace"]
    n = len(tr["t"])
    probes = [[i, tr["vout"][i], tr["pres"][i], tr["force"][i], tr["state"][i]] for i in (10, 100, 1000, n // 2, n - 1)]
    return {"case": c, "scale_n": len(r["scale"]), "scale_last": r["scale"][-1], "scale_probe": [r["scale"][j] for j in (1, 2, 10, len(r["scale"]) - 1)],
            "err": volume_error(r["scale"], c["rate"], c["minutes"]), "vout": pm.vout, "delivered": pm.delivered_ml(),
            "steps": pm.steps, "end_steps": pm.end_steps, "run_steps": pm.run_steps, "remaining": pm.remaining_ml(), "state": pm.state, "alarm": pm.alarm,
            "t_near": pm.t_near, "t_empty": pm.t_empty, "base": pm.det.base, "probes": probes}


def reference():
    """site/sim/pump-ref.json içeriği: üç dil bu tabloyla karşılaştırılır."""
    geom = []
    for name, d in SYRINGES:
        for rt in GEOM_RATES:
            sps = sps_of_rate(rt, d)
            inc = dda_inc(sps)
            geom.append({"syr": name, "d": d, "rate": rt, "area": area_mm2(d), "ul_step": ul_per_step(d), "sps": sps, "inc": inc,
                         "rate_act": rate_of_inc(inc, d), "c": compliance_ul(d), "df_alarm": dforce_alarm(d), "t_alarm": alarm_time_s(rt, d)})
    dda = []
    for acc, inc, n in [[0, 123456789, 2000], [4000000000, 3000000000, 1], [17, 6442451, 36000000], [0, 0, 2000]]:
        dda.append([acc, inc, n] + dda_steps(acc, inc, n))
    runs = [_run_summary(c) for c in RUN_CASES]
    occ = []
    for c in OCC_CASES:
        o = occlusion_run(**c)
        occ.append({"case": c, **o})
    alarm_tbl = []
    for rt in ALARM_RATES:
        o = occlusion_run(rate=rt, t_rel=None, seed=7)
        alarm_tbl.append([rt, alarm_time_s(rt, dict(SYRINGES)[20]), o["t_alarm"], o["p_alarm"], o["bolus"]])
    tr_run = run(10.0, TR_T0_MIN + TR_LEN_MIN, seed=8)
    tp = trumpet(tr_run["scale"], 10.0)
    fc = flow_curve(tr_run["scale"])
    # Tıkanma bulucunun bütün kuvvet örnekleri (C++ sınaması): 10 mL/sa, tıkanma 120 s
    pm = Pump(rate=10.0, occ=[120.0, 1e12], seed=9, backoff=False)
    pm.start()
    forces = []
    while pm.t < 400.0:
        pm.step()
        forces.append(pm.force)
    det = Detector(dict(SYRINGES)[20])
    states, filt = [], []
    k_alarm = -1
    for i, f in enumerate(forces):
        s = det.push(f)
        states.append(s)
        filt.append(det.filt)
        if s == D_ALARM and k_alarm < 0:
            k_alarm = i
    stream = {"forces": forces, "k_alarm": k_alarm, "base": det.base, "reason": det.reason, "p_est": det.p_est(),
              "probe": [[i, states[i], filt[i]] for i in (0, 3, 60, 200, k_alarm - 1, k_alarm, len(forces) - 1)]}
    near = [[rt, near_limit_ml(rt)] for rt in NEAR_CASES]
    return {"geom": geom, "dda": dda, "runs": runs, "occ": occ, "alarm_tbl": alarm_tbl,
            "trumpet": {**tp, "scale_n": len(tr_run["scale"]), "flow_probe": [fc[j] for j in (0, 1, 2, 19, len(fc) - 1)]},
            "stream": stream, "near": near}


if __name__ == "__main__":
    # Referans tabloyu yeniden üretir: python3 notebooks/lib/pump_model.py
    import json
    from pathlib import Path
    out = Path(__file__).resolve().parents[2] / "site" / "sim" / "pump-ref.json"
    ref = reference()
    out.write_text(json.dumps(ref, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print("yazıldı:", out)
    for g in ref["geom"]:
        if g["rate"] == 10.0:
            print(f"{g['syr']:2d} mL D {g['d']} mm  A {g['area']:.1f} mm²  {g['ul_step'] * 1000:.1f} nL/adım  10 mL/sa = {g['sps']:.2f} adım/s  C {g['c']:.2f} µL/mmHg  ΔF {g['df_alarm']:.2f} N")
    for r in ref["runs"]:
        print(f"{r['case']['name']:22s} hata {r['err']:+.2f} %  çıkan {r['vout'] / 1000:.4f} mL  ekran {r['delivered']:.4f} mL  durum {r['state']} alarm {r['alarm']} t_near {r['t_near']} t_empty {r['t_empty']}")
    for o in ref["occ"]:
        print(o["case"], f"alarm {o['t_alarm']:.1f} s  P {o['p_alarm']:.0f} mmHg  açılış P {o['p_release']:.0f}  bolus {o['bolus']:.1f} µL")
    for a in ref["alarm_tbl"]:
        print(f"{a[0]:6.1f} mL/sa  tahmin {a[1] / 60:6.1f} dk  benzetim {a[2] / 60:6.1f} dk  bolus {a[4]:.0f} µL")
    t = ref["trumpet"]
    print("trompet", [round(x, 2) for x in t["emax"]], [round(x, 2) for x in t["emin"]], round(t["overall"], 3))
    print("akış", t["flow_probe"])
    print("stream k_alarm", ref["stream"]["k_alarm"], ref["stream"]["base"])

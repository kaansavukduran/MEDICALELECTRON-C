"""MODÜL 7 · Spirometre hesabı (Python).
Aynı hesap: site/sim/spiro.js (JavaScript) ve firmware/m07-spirometre/include/spiro_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/spiro-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL

Ölçüm ilkesi (pnömotakograf): akış borusunun ortasında ince bir elek vardır. Elek havaya küçük bir direnç verir.
Hava akınca eleğin iki yanında basınç farkı (dp, Pa) oluşur. Diferansiyel basınç sensörü bu farkı ölçer.
  dp = R1 · Q + R2 · Q · |Q|      (Q: akış, L/s)
R1 doğrusal (düzgün, katmanlı akış) terimdir. R2 küçük karesel (girdaplı akış) terimdir. R2 = 0 ise model doğrusaldır.
Akış dp'den geri hesaplanır. Akışın zamanla toplamı (integrali) hacmi verir.

Akış (FS = 100 Hz):
1. Sıfır: ilk ZERO_S saniye boru boştur (üfleme yok). Bu sürenin ortalama dp değeri sensörün sıfır kaymasıdır (ofset).
   Sonraki her örnekten çıkarılır.
2. Akış: Q = kazanç · ters(dp − ofset) · BTPS. "kazanç" 3 L şırınga kalibrasyonundan gelir. BTPS aşağıda.
3. Hacim: Q yamuk (trapez) kuralıyla toplanır.
4. Başlangıç: Q ilk kez START_FLOW değerini geçince test başlar. Taban noktası: bu örnekten geri gidilir;
   Q en çok BASE_FLOW olan ilk örnek (en çok 0,5 s geri). Hacim bu noktadan ölçülür.
5. Bitiş: son 1 s içinde hacim PLATEAU_L değerinden az arttıysa (düzlük, "plato") veya test MAX_S saniyeyi geçtiyse.
6. Sonuçlar:
   - PEF (tepe akış): 80 ms pencereli akışın en büyüğü. Pencereli akış = (V[k+4] − V[k−4]) / 0,08 s.
   - Sıfır zamanı (t0), geri ekstrapolasyon: hacim-zaman eğrisine PEF noktasında teğet çizilir. Teğetin hacim tabanını
     kestiği an t0'dır: t0 = t_PEF − V_PEF / PEF. (ATS/ERS yöntemine benzer; burada teğet PEF noktasındadır. ÖNERİ)
   - BEV (geri ekstrapolasyon hacmi): t0 anındaki hacim.
   - FEV1: t0 + 1 s anındaki hacim. FVC: testteki en büyük hacim. Oran: FEV1 / FVC.
7. Kalite denetimi (ÖNERİ; sınırlar ATS/ERS 2019 önerisine benzer, DOĞRULANMADI):
   - Yavaş başlangıç: BEV > en büyük(0,05 · FVC, 0,100 L) ise test geçersiz.
   - Öksürük: ilk 1 s içinde, PEF'ten sonra pencereli akış en düşük değerinden COUGH_RISE kadar yeniden yükselirse geçersiz.
   - Çok küçük hacim: FVC < MIN_FVC ise geçersiz.

BTPS düzeltmesi: akciğerdeki hava 37 °C ve su buharına doymuştur (BTPS: vücut ısısı, ortam basıncı, doymuş).
Sensördeki hava oda sıcaklığına yaklaşır (ATPS: ortam ısısı ve basıncı). Aynı hava daha az yer kaplar.
  BTPS = (Pb − PH2O) / (Pb − PH2O_37) · (310,15 / (273,15 + T))
  PH2O = RH/100 · Psat(T),   Psat(T) Antoine denklemi: log10(Psat mmHg) = 8,07131 − 1730,63 / (233,426 + T)
Antoine sabitleri su için 1–100 °C aralığında yaygın kullanılan değerlerdir (DOĞRULANMADI). Psat(37) ≈ 47 mmHg.
Basitleştirme: hava sensörde tam oda sıcaklığına iner kabul edilir. Gerçek cihazda sensördeki ısı ölçülür veya
üretici düzeltmesi kullanılır (ISO 26782; standart metni okunmadı, DOĞRULANMADI).
Kalibrasyon şırıngasındaki hava oda havasıdır: kalibrasyonda BTPS = 1 kullanılır.

Kalibrasyon: 3 L şırınga bir kez itilir. Ölçülen hacim V ise yeni kazanç = eski kazanç · 3 / V.
Kabul ölçütü (PLAN MODÜL 7): şırınga hacmi ±%5 içinde ölçülür. (ATS/ERS daha dar bir sınır önerir; DOĞRULANMADI.)
"""
import math

FS = 100                # örnekleme frekansı (Hz) (ÖNERİ)
R1 = 25.0               # elek direnci, doğrusal terim (Pa·s/L) (ÖNERİ; tasarım değeri)
R2 = 0.5                # elek direnci, karesel terim (Pa·s²/L²) (ÖNERİ; tasarım değeri)
DP_MAX = 500.0          # sensör aralığı ±500 Pa (SDP810-500Pa; DOĞRULANMADI)
DP_SCALE = 60.0         # sensörün 1 Pa için sayısı (ölçek); sentetik veri bu adımla yuvarlanır (DOĞRULANMADI)
ZERO_S = 0.5            # sıfır ayarı süresi (s)
START_FLOW = 0.20       # test başlangıç akışı (L/s) (ÖNERİ)
BASE_FLOW = 0.05        # taban noktası akışı (L/s) (ÖNERİ)
BACK_S = 0.5            # taban noktası için en çok geri gidiş (s)
HALF_W = 4              # 80 ms pencerenin yarısı (örnek); 4 örnek = 40 ms
PLATEAU_L = 0.025       # düzlük: 1 s içinde en çok hacim artışı (L) (ATS/ERS'e benzer; DOĞRULANMADI)
MAX_S = 15.0            # en uzun üfleme (s)
WAIT_S = 10.0           # sıfırdan sonra üflemeyi bekleme süresi (s)
BEV_FRAC = 0.05         # yavaş başlangıç sınırı: FVC oranı (DOĞRULANMADI)
BEV_MIN = 0.100         # yavaş başlangıç sınırı: en küçük değer (L) (DOĞRULANMADI)
COUGH_RISE = 0.5        # öksürük: PEF sonrası yeniden yükselme (L/s) (ÖNERİ)
MIN_FVC = 0.5           # geçerli test için en küçük FVC (L) (ÖNERİ)
SYRINGE_L = 3.0         # kalibrasyon şırıngası hacmi (L)
CAL_TOL = 5.0           # kalibrasyon kabul sınırı (%), PLAN MODÜL 7

ZERO, WAIT, BLOW, DONE = 0, 1, 2, 3
STATE_NAME = ["SIFIR", "BEKLE", "ÜFLE", "BİTTİ"]


def flow_of(dp, r1=R1, r2=R2):
    """Basınç farkından akış (L/s). dp = r1·Q + r2·Q·|Q| denkleminin çözümü.
    Sayısal olarak kararlı biçim: |Q| = 2|dp| / (r1 + kök(r1² + 4·r2·|dp|))."""
    if r2 <= 0:
        return dp / r1
    a = abs(dp)
    q = 2.0 * a / (r1 + math.sqrt(r1 * r1 + 4.0 * r2 * a))
    return q if dp >= 0 else -q


def dp_of(q, r1=R1, r2=R2):
    """Akıştan basınç farkı (Pa). Sentetik veri ve kalibrasyon sınaması için."""
    return r1 * q + r2 * q * abs(q)


def psat_hpa(t_c):
    """Suyun doymuş buhar basıncı (hPa), Antoine denklemi (sabitler DOĞRULANMADI)."""
    return 1.333224 * 10.0 ** (8.07131 - 1730.63 / (233.426 + t_c))


def btps_factor(t_c=22.0, p_hpa=1013.25, rh=50.0):
    """ATPS → BTPS hacim çarpanı. t_c ortam ısısı (°C), p_hpa ortam basıncı (hPa), rh bağıl nem (%)."""
    ph2o = rh / 100.0 * psat_hpa(t_c)
    return (p_hpa - ph2o) / (p_hpa - psat_hpa(37.0)) * (310.15 / (273.15 + t_c))


def interp(arr, x):
    """Kesirli sıra numarasında doğrusal ara değer."""
    if x <= 0:
        return arr[0]
    i = int(math.floor(x))
    if i >= len(arr) - 1:
        return arr[-1]
    return arr[i] + (x - i) * (arr[i + 1] - arr[i])


class Spiro:
    """Basınç farkı örneklerini (Pa) tek tek alır. Durum: SIFIR → BEKLE → ÜFLE → BİTTİ."""

    def __init__(self, fs=FS, r1=R1, r2=R2, gain=1.0, btps=1.0):
        self.fs, self.r1, self.r2, self.gain, self.btps = fs, r1, r2, gain, btps
        self.dt = 1.0 / fs
        self.zero_n = int(round(ZERO_S * fs))
        self.zsum = 0.0
        self.zcount = 0
        self.offset = 0.0
        self.state = ZERO
        self.q = []         # akış (L/s), sıfırdan sonraki her örnek
        self.v = []         # toplam hacim (L), sıfırdan sonraki her örnek
        self.k_start = -1
        self.end_reason = 0  # 1 düzlük, 2 süre, 3 bekleme süresi doldu
        self.res = None

    def push(self, dp):
        """Bir örnek ekler. Durumu döndürür."""
        if self.state == DONE:
            return DONE
        if self.state == ZERO:
            self.zsum += dp
            self.zcount += 1
            if self.zcount >= self.zero_n:
                self.offset = self.zsum / self.zcount
                self.state = WAIT
            return self.state
        q = self.gain * flow_of(dp - self.offset, self.r1, self.r2) * self.btps
        n = len(self.q)
        vol = 0.0 if n == 0 else self.v[n - 1] + (q + self.q[n - 1]) * 0.5 * self.dt
        self.q.append(q)
        self.v.append(vol)
        i = n
        if self.state == WAIT:
            if q >= START_FLOW:
                self.state, self.k_start = BLOW, i
            elif i >= int(round(WAIT_S * self.fs)):
                self.end_reason = 3
                self.finish()
        elif self.state == BLOW:
            if i - self.k_start >= self.fs and self.v[i] - self.v[i - self.fs] < PLATEAU_L:
                self.end_reason = 1
                self.finish()
            elif i - self.k_start >= int(round(MAX_S * self.fs)):
                self.end_reason = 2
                self.finish()
        return self.state

    def finish(self):
        """Testi bitirir ve sonuçları hesaplar. Veri bitince de çağrılabilir."""
        if self.res is not None:
            return self.res
        self.state = DONE
        if self.end_reason == 0:
            self.end_reason = 2
        self.res = evaluate(self.q, self.v, self.k_start, self.fs, self.end_reason)
        return self.res


def evaluate(q, v, ks, fs, end_reason):
    """Akış ve hacim dizilerinden sonuçlar. ks: başlangıç örneği (yoksa −1)."""
    out = {"ok": False, "fvc": 0.0, "fev1": 0.0, "ratio": 0.0, "pef": 0.0, "bev": 0.0, "t0": 0.0, "fet": 0.0,
           "slow_start": False, "cough": False, "small": False, "end_reason": end_reason, "kb": 0, "ke": 0, "ip": 0, "vbase": 0.0}
    n = len(q)
    if ks < 0 or n - ks < 2 * HALF_W + 2:
        out["small"] = True
        return out
    kb = ks
    back = int(round(BACK_S * fs))
    while kb > 0 and q[kb] > BASE_FLOW and ks - kb < back:
        kb -= 1
    ke = n - 1
    vb = v[kb]
    vmax = vb
    for k in range(kb, ke + 1):
        if v[k] > vmax:
            vmax = v[k]
    fvc = vmax - vb
    w = HALF_W
    pef, ip = -1e9, -1
    for k in range(kb + w, ke - w + 1):
        qk = (v[k + w] - v[k - w]) / (2 * w / fs)
        if qk > pef:
            pef, ip = qk, k
    if ip < 0 or pef <= 0:
        out["small"] = True
        return out
    vp = v[ip] - vb
    t0 = ip / fs - vp / pef
    x0 = t0 * fs
    bev = 0.0 if x0 <= kb else interp(v, x0) - vb
    fev1 = interp(v, x0 + fs) - vb
    if fev1 > fvc:
        fev1 = fvc
    # Öksürük: PEF'ten t0 + 1 s'ye kadar pencereli akış en düşük değerinden yeniden yükseliyor mu?
    cough = False
    lo = pef
    kend = min(ke - w, int(math.floor(x0 + fs)))
    for k in range(ip + 1, kend + 1):
        qk = (v[k + w] - v[k - w]) / (2 * w / fs)
        if qk < lo:
            lo = qk
        if qk - lo > COUGH_RISE:
            cough = True
            break
    slow = bev > max(BEV_FRAC * fvc, BEV_MIN)
    small = fvc < MIN_FVC
    out.update({"fvc": fvc, "fev1": fev1, "ratio": fev1 / fvc if fvc > 0 else 0.0, "pef": pef, "bev": bev, "t0": t0,
                "fet": ke / fs - t0, "slow_start": slow, "cough": cough, "small": small,
                "kb": kb, "ke": ke, "ip": ip, "vbase": vb})
    out["ok"] = not (slow or cough or small)
    return out


def run(dp, fs=FS, r1=R1, r2=R2, gain=1.0, btps=1.0):
    """Bütün kaydı işler. Sonuç sözlüğü ve eğriler (hacim-zaman, akış-hacim) döner."""
    s = Spiro(fs, r1, r2, gain, btps)
    for x in dp:
        if s.push(x) == DONE:
            break
    r = dict(s.finish())
    r["offset"] = s.offset
    kb, ke = r["kb"], r["ke"]
    r["t"] = [k / fs - r["t0"] for k in range(kb, ke + 1)] if not r["small"] or ke > kb else []
    r["vol"] = [s.v[k] - r["vbase"] for k in range(kb, ke + 1)] if r["t"] else []
    r["flow"] = [s.q[k] for k in range(kb, ke + 1)] if r["t"] else []
    return r


def cal_check(v_meas, v_syr=SYRINGE_L):
    """Şırınga sınaması: yüzde hata ve ±%5 kabul."""
    err = 100.0 * (v_meas - v_syr) / v_syr
    return {"err": err, "pass": abs(err) <= CAL_TOL}


def cal_gain(v_meas, gain=1.0, v_syr=SYRINGE_L):
    """Yeni kazanç: eski kazanç · şırınga hacmi / ölçülen hacim."""
    return gain * v_syr / v_meas


# ---------- sentetik veri ----------
def _lcg(seed):
    st = [seed & 0x7FFFFFFF]

    def rnd():
        st[0] = (1103515245 * st[0] + 12345) & 0x7FFFFFFF
        return st[0] / 0x7FFFFFFF - 0.5
    return rnd


HOLD = 0.05             # sentetik akış tepede bu kadar kalır (s); tepe yuvarlak olur
TAU1 = 0.15             # iki bölmeli (tıkayıcı) biçimde hızlı bölmenin zaman sabiti (s)
Q_STOP = 0.002          # sentetik akış bu değerin altına inince üfleme biter (L/s)


def _u(tau, a, k):
    """Tepe sonrası kalan hacim oranı u (1 → 0). du/dt = −k·u^a, a ≤ 1."""
    if a > 1.0 - 1e-9:
        return math.exp(-k * tau)
    b = 1.0 - (1.0 - a) * k * tau
    return b ** (1.0 / (1.0 - a)) if b > 0 else 0.0


def _after(s, pef, a, w, t2, k):
    """Tepe sonrası s saniyede akış (L/s)."""
    if w > 0:
        return pef * (w * math.exp(-s / TAU1) + (1.0 - w) * math.exp(-s / t2))
    return pef * _u(s, a, k) ** a


def shape(fvc, ratio, pef, rise):
    """Akış eğrisinin biçimi. Tepeye çıkış (rise) ve kısa tepe (HOLD) sonrası iki aile vardır:
    1. Tek bölme: Q = PEF · u^a, du/dt = −k·u^a. a = 1 doğrusal akış-hacim eğrisidir (üstel boşalma);
       a < 1 dışa bombeli eğri ve daha büyük FEV1/FVC verir.
    2. İki bölme (tıkayıcı örnek): Q = PEF · (w·e^(−s/TAU1) + (1−w)·e^(−s/t2)). Hızlı bölme çabuk boşalır,
       yavaş bölme uzun kuyruk yapar. Eğri içe çöker ("kepçe"), FEV1/FVC küçülür.
    a veya w, istenen FEV1/FVC için ikiye bölme ile bulunur.
    Döner: [a, w, t2, k, R]; R tepe sonrası hacim (L), k = PEF / R."""
    rv = pef * rise / 2.0 + pef * HOLD
    rr = fvc - rv
    if rr < 0.1 * fvc:
        rr = 0.1 * fvc
    k = pef / rr
    tt = 1.0 - rise - HOLD
    r_exp = (rv + rr * (1.0 - math.exp(-k * tt))) / fvc
    a, w, t2 = 1.0, 0.0, 1.0 / k
    if ratio >= r_exp:
        lo, hi = 0.2, 1.0
        for _ in range(60):
            a = 0.5 * (lo + hi)
            if (rv + rr * (1.0 - _u(tt, a, k))) / fvc > ratio:
                lo = a
            else:
                hi = a
        a = 0.5 * (lo + hi)
    else:
        lo, hi = 0.0, 0.97
        for _ in range(60):
            w = 0.5 * (lo + hi)
            t2 = (rr / pef - w * TAU1) / (1.0 - w)
            f1 = rv + pef * (w * TAU1 * (1.0 - math.exp(-tt / TAU1)) + (1.0 - w) * t2 * (1.0 - math.exp(-tt / t2)))
            if f1 / fvc > ratio:
                lo = w
            else:
                hi = w
        w = 0.5 * (lo + hi)
        t2 = (rr / pef - w * TAU1) / (1.0 - w)
    return [a, w, t2, k, rr]


def blow_time(pef, rise, sh):
    """Sentetik üflemenin süresi (s), en çok 14 s."""
    a, w, t2, k = sh[0], sh[1], sh[2], sh[3]
    if w <= 0 and a < 1.0 - 1e-9:
        d = rise + HOLD + 1.0 / ((1.0 - a) * k)
    else:
        d = rise + HOLD + t2 * math.log(pef / Q_STOP if pef > Q_STOP else 1.0)
    return d if d < 14.0 else 14.0


def true_flow(t, pef, rise, cough, sh):
    """Üfleme başından t saniye sonra gerçek akış (L/s, BTPS)."""
    if t < 0:
        return 0.0
    if t < rise:
        q = pef * (1.0 - math.cos(math.pi * t / rise)) / 2.0
    elif t < rise + HOLD:
        q = pef
    else:
        q = _after(t - rise - HOLD, pef, sh[0], sh[1], sh[2], sh[3])
    if cough > 0:
        d = t - (rise + 0.25)
        if 0 <= d < 0.24:
            q += -cough * math.sin(2.0 * math.pi * d / 0.24)
    return q


def _sensor(qs, noise, offset, tube_k, r1, r2, rnd):
    """Akış dizisini sensör okumasına çevirir: gerçek borunun dp'si + ofset + gürültü, ±DP_MAX sınırı, 1/DP_SCALE adımı."""
    out = []
    for q in qs:
        d = tube_k * dp_of(q, r1, r2) + offset + noise * rnd()
        if d > DP_MAX:
            d = DP_MAX
        if d < -DP_MAX:
            d = -DP_MAX
        out.append(math.floor(d * DP_SCALE + 0.5) / DP_SCALE)
    return out


def synth(fvc=4.0, ratio=0.80, pef=8.0, rise=0.10, cough=0.0, noise=0.3, offset=0.8, btps=1.0, tube_k=1.0,
          r1=R1, r2=R2, pre=1.0, post=1.5, fs=FS, seed=1):
    """Zorlu soluk verme (sentetik). Döner: sensör okuması dp (Pa) listesi.
    İlk `pre` saniye üfleme yoktur (sıfır ayarı bu sürenin ilk 0,5 s'sidir). Üflemeden sonra `post` saniye akış yoktur.
    rise: tepe akışa çıkış süresi (s); büyük değer yavaş başlangıçtır. cough: öksürük genliği (L/s).
    btps: akciğerdeki hacim sensörde btps kat küçüktür (ATPS). tube_k: gerçek eleğin tasarımdan farkı (kalibrasyon bunu düzeltir)."""
    sh = shape(fvc, ratio, pef, rise)
    dur = blow_time(pef, rise, sh)
    n = int((pre + dur + post) * fs)
    qs = []
    for i in range(n):
        t = i / fs - pre
        q = true_flow(t, pef, rise, cough, sh) if t < dur else 0.0
        qs.append(q / btps)
    return _sensor(qs, noise, offset, tube_k, r1, r2, _lcg(seed))


def synth_syringe(volume=SYRINGE_L, dur=1.0, noise=0.3, offset=0.8, tube_k=1.0, r1=R1, r2=R2, pre=1.0, fs=FS, seed=1):
    """Kalibrasyon şırıngası bir kez itilir. Akış yarım sinüstür: Q = V·π/(2T)·sin(π·t/T). Tepe akış = V·π/(2T)."""
    n = int((pre + dur + 1.5) * fs)
    qs = []
    for i in range(n):
        t = i / fs - pre
        qs.append(volume * math.pi / (2.0 * dur) * math.sin(math.pi * t / dur) if 0 <= t < dur else 0.0)
    return _sensor(qs, noise, offset, tube_k, r1, r2, _lcg(seed))


def syringe_volume(dur, gain=1.0, r2_model=R2, tube_k=1.0, noise=0.3, seed=1):
    """Bir şırınga itişinin ölçülen hacmi (L). Gerçek borunun karesel terimi her zaman R2'dir; model r2_model kullanır."""
    dp = synth_syringe(dur=dur, tube_k=tube_k, noise=noise, seed=seed)
    return run(dp, r2=r2_model, gain=gain)["fvc"]


# ---------- referans tablo ----------
REF_CASES = [
    {"fvc": 4.0, "ratio": 0.80, "pef": 8.0},
    {"fvc": 3.0, "ratio": 0.55, "pef": 4.5, "noise": 0.4, "seed": 3},
    {"fvc": 2.4, "ratio": 0.92, "pef": 6.0, "seed": 5},
    {"fvc": 4.5, "ratio": 0.82, "pef": 9.0, "rise": 0.6, "seed": 7},
    {"fvc": 4.0, "ratio": 0.80, "pef": 8.0, "cough": 2.5, "seed": 9},
    {"fvc": 3.5, "ratio": 0.78, "pef": 7.0, "btps": 1.1, "offset": -1.5, "seed": 11},
]
CAL_DURS = [0.5, 1.0, 3.0, 6.0]   # şırınga itiş süreleri (s): hızlı → yavaş
CAL_TUBE_K = 1.08                 # sentetik eleğin tasarımdan %8 farkı (kalibrasyon öncesi hata)
CAL_AT = 1.0                      # kalibrasyon itişi (s)
BTPS_CASES = [[22.0, 1013.25, 50.0], [20.0, 1000.0, 30.0], [25.0, 1013.25, 80.0], [30.0, 950.0, 60.0], [37.0, 1013.25, 100.0]]
FLOW_CASES = [-120.0, -3.0, 0.0, 0.5, 25.0, 100.0, 372.0]


def cal_table(r2_model):
    """Kalibrasyon tablosu: önce kazanç 1 ile CAL_AT itişi, kazanç hesaplanır; sonra her hızda ölçülen hacim ve hata."""
    g = cal_gain(syringe_volume(CAL_AT, 1.0, r2_model, CAL_TUBE_K))
    rows = []
    for d in CAL_DURS:
        v0 = syringe_volume(d, 1.0, r2_model, CAL_TUBE_K)
        v1 = syringe_volume(d, g, r2_model, CAL_TUBE_K)
        rows.append({"dur": d, "peak": SYRINGE_L * math.pi / (2 * d), "v_raw": v0, "err_raw": cal_check(v0)["err"],
                     "v": v1, "err": cal_check(v1)["err"], "pass": cal_check(v1)["pass"]})
    return {"gain": g, "rows": rows}


def reference():
    """site/sim/spiro-ref.json içeriği: üç dil bu tabloyla karşılaştırılır."""
    keys = ["ok", "fvc", "fev1", "ratio", "pef", "bev", "t0", "fet", "slow_start", "cough", "small", "end_reason", "kb", "ke", "ip", "offset"]
    cases = []
    for c in REF_CASES:
        dp = synth(**c)
        r = run(dp, btps=c.get("btps", 1.0))
        m = len(r["vol"])
        cases.append({"synth": c, "n": len(dp), "probe": {str(i): dp[i] for i in (0, 120, 160, len(dp) - 1)},
                      "res": {k: r[k] for k in keys},
                      "curve": [[j, r["t"][j], r["vol"][j], r["flow"][j]] for j in (0, m // 3, m // 2, m - 1)],
                      "shape": shape(c["fvc"], c["ratio"], c["pef"], c.get("rise", 0.10))})
    cal = {"linear": cal_table(0.0), "quad": cal_table(R2)}
    dp = synth(3.6, 0.74, 7.5, noise=0.35, offset=1.2, seed=21)
    r = run(dp)
    stream = {"dp": dp, "res": {k: r[k] for k in keys}}
    sy = synth_syringe(dur=0.8, tube_k=CAL_TUBE_K, seed=4)
    rs = run(sy, gain=0.95)
    syringe = {"dp": sy, "gain": 0.95, "fvc": rs["fvc"], "err": cal_check(rs["fvc"])["err"], "new_gain": cal_gain(rs["fvc"], 0.95)}
    return {"cases": cases, "cal": cal, "stream": stream, "syringe": syringe,
            "btps": [[t, p, h, btps_factor(t, p, h)] for t, p, h in BTPS_CASES],
            "flow": [[d, flow_of(d), flow_of(d, R1, 0.0)] for d in FLOW_CASES]}


if __name__ == "__main__":
    # Referans tabloyu yeniden üretir: python3 notebooks/lib/spiro_model.py
    import json
    from pathlib import Path
    out = Path(__file__).resolve().parents[2] / "site" / "sim" / "spiro-ref.json"
    ref = reference()
    out.write_text(json.dumps(ref, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print("yazıldı:", out)
    for c in ref["cases"]:
        r = c["res"]
        print(f"{str(c['synth']):70s} FVC {r['fvc']:.3f} FEV1 {r['fev1']:.3f} oran {r['ratio']:.3f} PEF {r['pef']:.2f} BEV {r['bev']:.3f} "
              f"ok {r['ok']} yavaş {r['slow_start']} öksürük {r['cough']} bitiş {r['end_reason']}")
    for name, t in ref["cal"].items():
        print(name, "kazanç", round(t["gain"], 4), [(x["dur"], round(x["err_raw"], 2), round(x["err"], 2), x["pass"]) for x in t["rows"]])
    print("BTPS", [round(x[3], 4) for x in ref["btps"]])
    print("şırınga", ref["syringe"]["fvc"], ref["syringe"]["err"])

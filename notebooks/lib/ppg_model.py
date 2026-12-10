"""MODÜL 2 · Nabız oksimetre hesabı (Python).
Aynı hesap: site/sim/ppg.js (JavaScript) ve firmware/m02-nabiz-oksimetre/include/ppg_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/ppg-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL

Akış (her örnek için):
1. DC (yavaş değişen taban) birinci derece alçak geçiren süzgeçle izlenir. AC = örnek − DC.
2. AC, 5 örneklik kayan ortalamayla yumuşatılır.
3. Kızılötesi (IR) AC ters çevrilir: kalp attığında kan artar, ışık azalır. Ters çevrilince her atım bir tepe olur.
4. Zarf: tepelerin yüksekliğini izler. Yeni tepeye hemen çıkar, sonra yavaşça düşer (her örnekte x 0,997).
5. Tepe bulma: yerel en büyük değer; zarfın %50'sinin üstünde; son tepeden en az 0,3 s ve son nabız
   aralığının yarısı kadar sonra; arada sinyal tabanın (0) altına inmiş (histerezis). Böylece ikinci
   (dikrotik) dalga ve tepe üstündeki gürültü atım sayılmaz.
6. Nabız: son 5 atım aralığının ortancası (medyan). Aralıklar düzensizse (en büyük − en küçük > %25 ortanca)
   nabız ve SpO2 gösterilmez: "zayıf sinyal". Yanlış sayı göstermek, sayı göstermemekten kötüdür.
7. R oranı: (AC_kırmızı / DC_kırmızı) / (AC_IR / DC_IR). AC = bir atım boyunca en büyük − en küçük.
8. SpO2 (EĞİTİM): 110 − 25 × R. Ders kitabı doğrusu; gerçek cihaz klinik kalibrasyon tablosu kullanır.
"""
import math

FC_DC = 0.5        # Hz, DC izleme süzgecinin kesim frekansı
LP_N = 5           # kayan ortalama uzunluğu (örnek)
REFRACTORY_S = 0.3 # iki atım arası en kısa süre (200 atım/dk)
FINGER_MIN = 30000 # IR DC bu sayının altındaysa parmak yok sayılır (18 bit ADC sayısı)
SPO2_A, SPO2_B = 110.0, 25.0
ENV_DECAY = 0.997  # zarfın her örnekteki düşüş çarpanı
THRESHOLD = 0.5    # tepe eşiği: zarfın oranı
GAP_FRAC = 0.5     # iki atım arası en kısa süre: son ortanca aralığın oranı
REGULAR = 0.25     # aralık düzeni ölçütü


def spo2_from_r(r):
    return max(0.0, min(100.0, SPO2_A - SPO2_B * r))


def r_from_spo2(s):
    return (SPO2_A - s) / SPO2_B


def median(v):
    s = sorted(v)
    n = len(s)
    return s[n // 2] if n % 2 else 0.5 * (s[n // 2 - 1] + s[n // 2])


class Ppg:
    def __init__(self, fs=100.0):
        self.fs = fs
        self.a = 1.0 - math.exp(-2.0 * math.pi * FC_DC / fs)
        self.refractory = int(round(REFRACTORY_S * fs))
        self.reset()

    def reset(self):
        self.n = 0
        self.dc_r = self.dc_i = 0.0
        self.buf_r = [0.0] * LP_N
        self.buf_i = [0.0] * LP_N
        self.p2 = self.p1 = 0.0
        self.amp = 0.0
        self.armed = True
        self.valid = False
        self.last_peak = -10**9
        self.intervals = []
        self.rs = []
        self.cyc = None  # [min_r, max_r, min_i, max_i]
        self.hr = 0.0
        self.r = 0.0
        self.spo2 = 0.0
        self.pi = 0.0
        self.finger = False

    def push(self, red, ir):
        """Bir örnek ekler. Yeni atım bulunursa True döner."""
        if ir < FINGER_MIN:
            self.reset()
            return False
        if self.n == 0:
            self.dc_r, self.dc_i = float(red), float(ir)
        self.finger = True
        self.dc_r += self.a * (red - self.dc_r)
        self.dc_i += self.a * (ir - self.dc_i)
        k = self.n % LP_N
        self.buf_r[k] = red - self.dc_r
        self.buf_i[k] = ir - self.dc_i
        m = min(self.n + 1, LP_N)
        ac_r = sum(self.buf_r[:m]) / m
        ac_i = sum(self.buf_i[:m]) / m
        p0 = -ac_i
        if self.cyc is None:
            self.cyc = [ac_r, ac_r, ac_i, ac_i]
        else:
            c = self.cyc
            c[0] = min(c[0], ac_r); c[1] = max(c[1], ac_r); c[2] = min(c[2], ac_i); c[3] = max(c[3], ac_i)
        beat = False
        idx = self.n - 1  # p1'in örnek numarası
        self.amp = max(self.amp * ENV_DECAY, p0)
        if p0 < 0:
            self.armed = True
        gap = self.refractory
        if self.intervals:
            gap = max(gap, int(GAP_FRAC * median(self.intervals)))
        if self.armed and self.n >= 2 and self.p1 > self.p2 and self.p1 >= p0 and self.p1 > THRESHOLD * self.amp and idx - self.last_peak >= gap:
            if self.last_peak > 0 and self.n > 2 * self.fs:  # ilk 2 s süzgeç oturur
                self.intervals = (self.intervals + [idx - self.last_peak])[-5:]
                med = median(self.intervals)
                self.valid = len(self.intervals) >= 3 and (max(self.intervals) - min(self.intervals)) <= REGULAR * med
                acr, aci = self.cyc[1] - self.cyc[0], self.cyc[3] - self.cyc[2]
                if aci > 0 and self.dc_r > 0:
                    self.rs = (self.rs + [(acr / self.dc_r) / (aci / self.dc_i)])[-4:]
                    self.r = sum(self.rs) / len(self.rs)
                    self.pi = 100.0 * aci / self.dc_i
                self.hr = 60.0 * self.fs / med if self.valid else 0.0
                self.spo2 = spo2_from_r(self.r) if self.valid else 0.0
                beat = True
            self.last_peak = idx
            self.armed = False
            self.cyc = None
        self.p2, self.p1 = self.p1, p0
        self.n += 1
        return beat


def synth(seconds=12.0, fs=100.0, hr=72.0, spo2=95.0, dc_ir=120000.0, dc_red=90000.0, pi=2.0,
          drift=0.004, noise=0.0, motion=0.0, seed=1):
    """Sentetik PPG: her atım bir sistolik tepe ve küçük bir dikrotik (ikinci) tepe. Deterministik.
    pi: perfüzyon indeksi (%), AC_IR / DC_IR x 100. R oranı spo2 değerinden hesaplanır."""
    r = r_from_spo2(spo2)
    ac_ir = dc_ir * pi / 100.0
    ac_red = r * ac_ir * dc_red / dc_ir
    n = int(seconds * fs)
    T = 60.0 / hr
    # Doğrusal eşlik üreteci (LCG): Python, JS ve C++ aynı gürültüyü üretebilir.
    state = seed & 0x7FFFFFFF
    def rnd():
        nonlocal state
        state = (1103515245 * state + 12345) & 0x7FFFFFFF
        return state / 0x7FFFFFFF - 0.5
    red, ir = [], []
    for k in range(n):
        t = k / fs
        ph = (t % T) / T
        pulse = math.exp(-((ph - 0.2) / 0.08) ** 2) + 0.35 * math.exp(-((ph - 0.55) / 0.07) ** 2)
        base = 1.0 + drift * math.sin(2 * math.pi * 0.15 * t)
        mot = motion * math.sin(2 * math.pi * 1.7 * t) * (1 if (t % 4) < 1.5 else 0)
        nz = noise * rnd()
        ir.append(dc_ir * base - ac_ir * pulse + dc_ir * (mot + nz) * 0.01)
        red.append(dc_red * base - ac_red * pulse + dc_red * (mot + nz) * 0.01)
    return red, ir


def run(red, ir, fs=100.0):
    p = Ppg(fs)
    beats = []
    for k, (a, b) in enumerate(zip(red, ir)):
        if p.push(a, b):
            beats.append(k)
    return {"hr": p.hr, "r": p.r, "spo2": p.spo2, "pi": p.pi, "beats": beats}

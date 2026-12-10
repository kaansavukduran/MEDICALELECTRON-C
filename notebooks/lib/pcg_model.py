"""MODÜL 4 · Elektronik steteskop hesabı (Python).
Aynı hesap: site/sim/pcg.js (JavaScript) ve firmware/m04-steteskop/include/pcg_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/pcg-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL

PCG: fonokardiyogram (kalp sesi kaydı). Akış (her ses örneği için, 2000 Hz):
1. Bant geçiren süzgeç: 25–150 Hz (iki yüksek geçiren + iki alçak geçiren biquad). Kalp sesleri bu banttadır.
   Konuşma, sürtünme ve solunum sesinin çoğu bu bandın dışındadır.
2. Zarf: süzülmüş sesin mutlak değeri, 8 Hz alçak geçiren süzgeçten (iki biquad) geçer.
3. Zarf 100 Hz'e indirilir (her 20 örnekten biri).
4. Olay bulma: zarfta yerel tepe; tepe zarf izleyicisinin %30'undan büyük; son olaydan en az 120 ms sonra;
   arada zarf eşiğin yarısının altına inmiş (histerezis). İlk 1 s olay sayılmaz.
5. S1 / S2 ayırma: sistol (S1 → S2) diyastolden (S2 → S1) kısadır. Bir olaydan sonraki aralık öncekinden kısaysa
   o olay S1'dir; uzunsa S2'dir. Bu yüzden her olayın adı bir sonraki olay gelince belli olur.
6. Kalp hızı: son 4 S1 → S1 aralığının ortalaması.
Sınır: kalp hızı yaklaşık 120 atım/dk üstüne çıkınca sistol ve diyastol birbirine yaklaşır. Ayırma zorlaşır.
"""
import math

FS = 2000
DECIM = 20               # zarf: 2000 Hz → 100 Hz
ENV_DECAY = 0.995        # zarf izleyicisinin her zarf örneğindeki düşüş çarpanı
THRESHOLD = 0.30         # olay eşiği: zarf izleyicisinin oranı
REFRACTORY_S = 0.12      # iki olay arası en kısa süre (s)
LEARN_S = 1.0            # öğrenme süresi (s)
ENV_DELAY_S = 0.055      # süzgeç ve zarfın gecikmesi (s); olay zamanı bu kadar geri alınır


class Biquad:
    """RBJ süzgeç tarifesi (MODÜL 3 ile aynı)."""

    def __init__(self, kind, f0, fs, q):
        w = 2 * math.pi * f0 / fs
        c, s = math.cos(w), math.sin(w)
        al = s / (2 * q)
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2] if kind == "lp" else [(1 + c) / 2, -(1 + c), (1 + c) / 2]
        a0 = 1 + al
        self.b0, self.b1, self.b2 = b[0] / a0, b[1] / a0, b[2] / a0
        self.a1, self.a2 = -2 * c / a0, (1 - al) / a0
        self.x1 = self.x2 = self.y1 = self.y2 = 0.0

    def step(self, x):
        y = self.b0 * x + self.b1 * self.x1 + self.b2 * self.x2 - self.a1 * self.y1 - self.a2 * self.y2
        self.x2, self.x1 = self.x1, x
        self.y2, self.y1 = self.y1, y
        return y


class Pcg:
    def __init__(self, fs=FS):
        self.fs = fs
        self.efs = fs / DECIM
        self.f = [Biquad("hp", 25, fs, 0.7071), Biquad("hp", 25, fs, 0.7071), Biquad("lp", 150, fs, 0.7071), Biquad("lp", 150, fs, 0.7071)]
        self.e = [Biquad("lp", 8, fs, 0.7071), Biquad("lp", 8, fs, 0.7071)]
        self.refr = int(round(REFRACTORY_S * self.efs))
        self.learn = int(round(LEARN_S * self.efs))
        self.delay = int(round(ENV_DELAY_S * fs))
        self.n = 0          # ses örneği sayacı
        self.j = 0          # zarf örneği sayacı
        self.bp = self.env = 0.0
        self.e1 = self.e2 = 0.0
        self.amp = 0.0
        self.armed = True
        self.last_ev = -1000000
        self.ev = []        # son olayların zarf indisleri (en çok 3)
        self.s1 = []        # son S1 zarf indisleri (en çok 5)
        self.hr = 0.0
        self.label = 0      # son adı belli olan olay: 1 = S1, 2 = S2
        self.label_idx = -1 # o olayın ses örneği indisi

    def push(self, x):
        """Bir ses örneği işler. Bir olayın adı belli olursa True döner (label, label_idx)."""
        y = x
        for b in self.f:
            y = b.step(y)
        self.bp = y
        v = abs(y)
        for b in self.e:
            v = b.step(v)
        self.env = v
        self.n += 1
        if self.n % DECIM:
            return False
        e0, j = self.env, self.j
        out = False
        self.amp = max(self.amp * ENV_DECAY, e0)
        if e0 < 0.5 * THRESHOLD * self.amp:
            self.armed = True
        if j > self.learn and self.armed and self.e1 > self.e2 and self.e1 >= e0 and self.e1 > THRESHOLD * self.amp and (j - 1) - self.last_ev >= self.refr:
            k = j - 1
            self.last_ev = k
            self.armed = False
            self.ev = (self.ev + [k])[-3:]
            if len(self.ev) == 3:
                a, b, c = self.ev
                self.label = 1 if (c - b) < (b - a) else 2
                self.label_idx = b * DECIM - self.delay
                if self.label == 1:
                    self.s1 = (self.s1 + [b])[-5:]
                    if len(self.s1) >= 2:
                        d = [self.s1[i + 1] - self.s1[i] for i in range(len(self.s1) - 1)]
                        self.hr = 60.0 * self.efs / (sum(d) / len(d))
                out = True
        self.e2, self.e1 = self.e1, e0
        self.j += 1
        return out


def run(sig, fs=FS):
    p = Pcg(fs)
    ev = []
    for x in sig:
        if p.push(x):
            ev.append([p.label_idx, p.label])
    return {"hr": p.hr, "events": ev}


def _lcg(seed):
    state = [seed & 0x7FFFFFFF]

    def rnd():
        state[0] = (1103515245 * state[0] + 12345) & 0x7FFFFFFF
        return state[0] / 0x7FFFFFFF - 0.5
    return rnd


def systole(hr):
    """Sistol süresi (s): S1'den S2'ye. Kalp hızı arttıkça biraz kısalır."""
    return 0.30 * math.sqrt(60.0 / hr)


def synth(seconds=10, fs=FS, hr=72.0, murmur=0.0, breath=0.0, noise=0.0, seed=1):
    """Sentetik kalp sesi. S1: 50 Hz, S2: 80 Hz titreşim, Gauss zarflı. Birim: göreli (S1 tepesi yaklaşık 1)."""
    rnd = _lcg(seed)
    base = 60.0 / hr
    sys_ = systole(hr)
    n = int(seconds * fs)
    out = []
    s1_t, s2_t = [], []
    t0 = 0.3
    k = 0
    while t0 + k * base < seconds:
        s1_t.append(t0 + k * base + 0.05)  # S1 sesinin merkezi
        s2_t.append(t0 + k * base + sys_)
        k += 1
    for i in range(n):
        t = i / fs
        r1, r2, r3 = rnd(), rnd(), rnd()
        kk = math.floor((t - t0) / base) if t >= t0 else -1
        v = 0.0
        for b in (kk - 1, kk, kk + 1):
            if b < 0:
                continue
            tb = t0 + b * base
            d1 = t - tb - 0.05
            if abs(d1) < 0.1:
                v += 1.0 * math.exp(-(d1 / 0.025) ** 2) * math.sin(2 * math.pi * 50 * d1)
            d2 = t - tb - sys_
            if abs(d2) < 0.08:
                v += 0.7 * math.exp(-(d2 / 0.018) ** 2) * math.sin(2 * math.pi * 80 * d2)
            if murmur and 0.1 < t - tb < sys_ - 0.04:
                v += murmur * r3
        v += breath * r2 * (0.5 + 0.5 * math.sin(2 * math.pi * 0.25 * t))
        v += noise * r1
        out.append(v)
    s1 = [int(math.floor(x * fs + 0.5)) for x in s1_t]
    s2 = [int(math.floor(x * fs + 0.5)) for x in s2_t]
    return out, s1, s2


def score(events, s1, s2, fs=FS, tol_s=0.06, skip_s=3.0):
    """Bulunan ve adlandırılan olayları gerçek S1 ve S2 ile karşılaştırır. İlk 3 s sayılmaz (öğrenme ve ilk iki olay).
    Döner: doğru adlandırılan, yanlış adlandırılan, kaçırılan, fazla olay sayısı."""
    tol = int(round(tol_s * fs))
    truth = [(r, 1) for r in s1 if r >= skip_s * fs] + [(r, 2) for r in s2 if r >= skip_s * fs]
    truth.sort()
    last = events[-1][0] if events else 0
    truth = [x for x in truth if x[0] <= last + tol]  # son olayın adı henüz belli değil
    used = set()
    ok = wrong = 0
    for r, lab in truth:
        for j, (f, fl) in enumerate(events):
            if j not in used and abs(f - r) <= tol:
                used.add(j)
                ok += fl == lab
                wrong += fl != lab
                break
    missed = len(truth) - ok - wrong
    extra = len([1 for j, (f, _) in enumerate(events) if j not in used and f >= skip_s * fs])
    return {"ok": ok, "wrong": wrong, "missed": missed, "extra": extra}

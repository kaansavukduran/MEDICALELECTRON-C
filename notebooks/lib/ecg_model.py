"""MODÜL 3 · EKG hesabı (Python).
Aynı hesap: site/sim/ecg.js (JavaScript) ve firmware/m03-ekg/include/ecg_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/ecg-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL

Pan-Tompkins algoritması (Pan ve Tompkins, 1985), örnek örnek çalışan sürüm:
1. Çentik süzgeç: 50 Hz şebeke gürültüsünü çıkarır (isteğe bağlı).
2. Bant geçiren süzgeç: 5–15 Hz. QRS enerjisi bu banttadır. P ve T dalgası, taban kayması ve kas gürültüsü azalır.
3. Türev: QRS'in dik eğimini öne çıkarır.
4. Kare alma: bütün değerler pozitif olur; büyük eğim daha da büyür.
5. Kayan pencere toplamı (MWI): 150 ms. Her QRS tek bir tümsek olur.
6. Uyarlamalı eşik: SPKI (sinyal tepesi düzeyi) ve NPKI (gürültü tepesi düzeyi) izlenir.
   EŞİK1 = NPKI + 0,25 × (SPKI − NPKI). EŞİK2 = EŞİK1 / 2.
7. Öğrenme: ilk 2 s tepe sayılmaz; SPKI ve NPKI başlangıç değerini alır.
8. Kural: iki QRS arası en az 200 ms (refrakter süre). 360 ms'den yakın tepenin eğimi bir önceki QRS'in
   yarısından küçükse T dalgasıdır.
9. Geri arama: son RR ortalamasının 1,66 katı boyunca QRS yoksa, EŞİK2'yi geçen en büyük tepe QRS sayılır.
10. Kalp hızı: son 8 RR aralığının ortalaması.

Gösterim süzgeci (ekran için): çentik + 0,5 Hz yüksek geçiren + 40 Hz alçak geçiren.
"""
import math

FS = 250                 # örnekleme frekansı (Hz)
MWI_S = 0.150            # kayan pencere uzunluğu (s)
LEARN_S = 2.0            # öğrenme süresi (s)
REFRACTORY_S = 0.200     # iki QRS arası en kısa süre (s)
TWAVE_S = 0.360          # T dalgası denetimi süresi (s)
SEARCHBACK = 1.66        # geri arama çarpanı
RR_N = 8                 # kalp hızı için RR sayısı


class Biquad:
    """RBJ süzgeç tarifesi, ikinci derece, doğrudan biçim I."""

    def __init__(self, kind, f0, fs, q):
        w = 2 * math.pi * f0 / fs
        c, s = math.cos(w), math.sin(w)
        al = s / (2 * q)
        if kind == "lp":
            b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
        elif kind == "hp":
            b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
        else:  # çentik
            b = [1.0, -2 * c, 1.0]
        a0 = 1 + al
        self.b0, self.b1, self.b2 = b[0] / a0, b[1] / a0, b[2] / a0
        self.a1, self.a2 = -2 * c / a0, (1 - al) / a0
        self.x1 = self.x2 = self.y1 = self.y2 = 0.0

    def step(self, x):
        y = self.b0 * x + self.b1 * self.x1 + self.b2 * self.x2 - self.a1 * self.y1 - self.a2 * self.y2
        self.x2, self.x1 = self.x1, x
        self.y2, self.y1 = self.y1, y
        return y


class PanTompkins:
    def __init__(self, fs=FS, notch=True):
        self.fs = fs
        self.notch_on = notch
        self.n_mwi = int(round(MWI_S * fs))
        self.learn = int(round(LEARN_S * fs))
        self.refr = int(round(REFRACTORY_S * fs))
        self.twave = int(round(TWAVE_S * fs))
        self.notch = Biquad("notch", 50.0, fs, 30.0)
        self.hp = Biquad("hp", 5.0, fs, 0.7071)
        self.lp = Biquad("lp", 15.0, fs, 0.7071)
        self.dn = Biquad("notch", 50.0, fs, 30.0)
        self.dhp = Biquad("hp", 0.5, fs, 0.7071)
        self.dlp = Biquad("lp", 40.0, fs, 0.7071)
        self.bp_hist = [0.0] * 5           # türev için son bant geçiren değerleri
        self.sq = [0.0] * self.n_mwi       # karesi alınmış türev, halka tampon
        self.bpbuf = [0.0] * self.n_mwi    # bant geçiren çıkışı, halka tampon (R yeri için)
        self.sum = 0.0
        self.n = 0
        self.m1 = self.m2 = 0.0
        self.learn_max = 0.0
        self.learn_sum = 0.0
        self.spki = self.npki = self.thr1 = 0.0
        self.last_qrs = -1
        self.last_slope = 0.0
        self.sb_val, self.sb_idx, self.sb_slope = 0.0, -1, 0.0
        self.rr = []
        self.hr = 0.0
        self.disp = self.bp = self.der2 = self.mwi = 0.0
        self.r_index = -1

    def _qrs(self, idx, val, slope, searchback):
        if searchback:
            self.spki = 0.25 * val + 0.75 * self.spki
        else:
            self.spki = 0.125 * val + 0.875 * self.spki
        # R tepesinin yeri: pencere içinde bant geçiren çıkışının mutlak değeri en büyük olan örnek.
        best, bk = -1.0, 0
        for j in range(self.n_mwi):
            v = abs(self.bpbuf[(self.n - j) % self.n_mwi])
            if v > best:
                best, bk = v, j
        r = self.n - bk
        if self.last_qrs >= 0:  # RR, R tepelerinin arasıdır (pencere tepesine göre daha az oynar)
            self.rr = (self.rr + [r - self.r_index])[-RR_N:]
            self.hr = 60.0 * self.fs / (sum(self.rr) / len(self.rr))
        self.r_index = r
        self.last_qrs = idx
        self.last_slope = slope
        self.sb_val, self.sb_idx, self.sb_slope = 0.0, -1, 0.0

    def push(self, x):
        """Bir örnek (mV) işler. QRS bulunursa True döner."""
        i = self.n
        d = self.dn.step(x) if self.notch_on else x
        self.disp = self.dlp.step(self.dhp.step(d))
        y = self.notch.step(x) if self.notch_on else x
        bp = self.lp.step(self.hp.step(y))
        self.bp = bp
        h = self.bp_hist
        h.pop(0)
        h.append(bp)
        der = (2 * h[4] + h[3] - h[1] - 2 * h[0]) / 8.0
        s = der * der
        self.der2 = s
        k = i % self.n_mwi
        self.sum += s - self.sq[k]
        self.sq[k] = s
        self.bpbuf[k] = bp
        mwi = self.sum / self.n_mwi
        self.mwi = mwi
        beat = False
        if i < self.learn:
            self.learn_max = max(self.learn_max, mwi)
            self.learn_sum += mwi
        elif i == self.learn:
            self.spki = 0.25 * self.learn_max
            self.npki = 0.5 * self.learn_sum / self.learn
            self.thr1 = self.npki + 0.25 * (self.spki - self.npki)
        else:
            if self.m1 > self.m2 and self.m1 >= mwi:  # i-1 örneğinde yerel tepe
                idx, v = i - 1, self.m1
                slope = max(self.sq)
                if self.last_qrs < 0 or idx - self.last_qrs >= self.refr:
                    if v > self.thr1:
                        if self.last_qrs >= 0 and idx - self.last_qrs < self.twave and slope < 0.5 * self.last_slope:
                            self.npki = 0.125 * v + 0.875 * self.npki  # T dalgası
                        else:
                            self._qrs(idx, v, slope, False)
                            beat = True
                    else:
                        self.npki = 0.125 * v + 0.875 * self.npki
                        if v > 0.5 * self.thr1 and v > self.sb_val:
                            self.sb_val, self.sb_idx, self.sb_slope = v, idx, slope
                    self.thr1 = self.npki + 0.25 * (self.spki - self.npki)
            if (not beat and self.rr and self.sb_idx > self.last_qrs
                    and i - self.last_qrs > SEARCHBACK * (sum(self.rr) / len(self.rr))):
                self._qrs(self.sb_idx, self.sb_val, self.sb_slope, True)
                self.thr1 = self.npki + 0.25 * (self.spki - self.npki)
                beat = True
        self.m2, self.m1 = self.m1, mwi
        self.n += 1
        return beat


def run(sig, fs=FS, notch=True):
    p = PanTompkins(fs, notch)
    r = []
    for x in sig:
        if p.push(x):
            r.append(p.r_index)
    return {"hr": p.hr, "r": r, "spki": p.spki, "npki": p.npki}


# ---------- Sentetik EKG ----------
# Her atım, R tepesine göre zamanlanmış beş Gauss dalgasının toplamıdır (mV).
# (zaman s, genlik mV, genişlik s). T dalgasının yeri RR ile kayar.
WAVES = [(-0.20, 0.15, 0.025), (-0.03, -0.10, 0.010), (0.0, 1.0, 0.010), (0.03, -0.25, 0.010), (0.30, 0.30, 0.060)]
PVC = [(0.0, 1.2, 0.040), (0.08, -0.40, 0.040), (0.32, -0.40, 0.080)]


def _lcg(seed):
    state = [seed & 0x7FFFFFFF]

    def rnd():
        state[0] = (1103515245 * state[0] + 12345) & 0x7FFFFFFF
        return state[0] / 0x7FFFFFFF - 0.5
    return rnd


def beat_times(seconds, hr=72.0, irregular=0.0, pvc_every=0, seed=1):
    """R tepelerinin zamanları ve tipleri (0 normal, 1 erken ventrikül atımı)."""
    rnd = _lcg(seed + 1000)
    base = 60.0 / hr
    t, out, k = 0.5, [], 0
    while t < seconds - 0.4:
        k += 1
        if pvc_every and out and k % pvc_every == 0:
            prev = out[-1][0]
            out.append((prev + 0.65 * base, 1))  # erken atım: 0,65 RR sonra
            t = prev + 2 * base                   # kompansatuvar duraklama: sonraki normal atım 2 RR sonra
            continue
        out.append((t, 0))
        t += base * (1 + 2 * irregular * rnd())
    return out


def synth(seconds=10, fs=FS, hr=72.0, irregular=0.0, pvc_every=0, mains=0.0, wander=0.0, emg=0.0, seed=1):
    beats = beat_times(seconds, hr, irregular, pvc_every, seed)
    rnd = _lcg(seed)
    n = int(seconds * fs)
    base = 60.0 / hr
    sig = []
    for i in range(n):
        t = i / fs
        v = 0.0
        for tb, kind in beats:
            dt = t - tb
            if dt < -0.4 or dt > 0.8:
                continue
            if kind == 0:
                for c, a, w in WAVES:
                    if c == 0.30:
                        c = 0.30 * math.sqrt(base)
                    v += a * math.exp(-((dt - c) / w) ** 2)
            else:
                for c, a, w in PVC:
                    v += a * math.exp(-((dt - c) / w) ** 2)
        v += mains * math.sin(2 * math.pi * 50 * t)
        v += wander * math.sin(2 * math.pi * 0.3 * t)
        v += emg * rnd()
        sig.append(v)
    return sig, [int(math.floor(tb * fs + 0.5)) for tb, _ in beats], [k for _, k in beats]


def score(true_r, found_r, fs=FS, tol_s=0.075, skip_s=LEARN_S + 0.3):
    """Duyarlılık (Se) ve pozitif kestirim değeri (PPV). Eşleşme: ±75 ms. Öğrenme süresi sayılmaz."""
    tol = int(round(tol_s * fs))
    early = [r for r in true_r if r < skip_s * fs]
    true_r = [r for r in true_r if r >= skip_s * fs]
    found_r = [f for f in found_r if f >= skip_s * fs - tol and all(abs(f - r) > tol for r in early)]
    used = set()
    tp = 0
    for r in true_r:
        for j, f in enumerate(found_r):
            if j not in used and abs(f - r) <= tol:
                used.add(j)
                tp += 1
                break
    fn = len(true_r) - tp
    fp = len(found_r) - len(used)
    se = tp / (tp + fn) if tp + fn else 1.0
    ppv = tp / (tp + fp) if tp + fp else 1.0
    return {"tp": tp, "fn": fn, "fp": fp, "se": se, "ppv": ppv}

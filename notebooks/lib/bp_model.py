"""MODÜL 5 · Otomatik (osilometrik) tansiyon aleti hesabı (Python).
Aynı hesap: site/sim/bp.js (JavaScript) ve firmware/m05-tansiyon/include/bp_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/bp-ref.json (node tools/check-models.mjs).
EĞİTİM MODELİ – TANI İÇİN DEĞİL

Osilometrik yöntem: manşon kolu sıkar, sonra basınç yavaşça düşer. Her kalp atımı manşon basıncında küçük bir
salınım (osilasyon) oluşturur. Salınımın büyüklüğü, manşon basıncı ortalama arter basıncına (MAP) yaklaşınca en büyük olur.

Akış (manşon basıncı p, mmHg, FS = 40 Hz; sadece boşaltma sırasında):
1. Salınım: p, 0,5 Hz yüksek geçiren ve 5 Hz alçak geçiren süzgeçten (birer biquad) geçer. Yavaş düşüş kalkar, atımlar kalır.
2. Atım bulma: salınımda yerel tepe; tepe, salınım izleyicisinin %35'inden büyük; son tepeden en az 0,33 s sonra.
   İzleyici her örnekte 0,995 ile çarpılarak azalır ve yeni büyük değerle yükselir. İlk 1 s sayılmaz (süzgeç oturur).
3. Atımın genliği: tepe ile önceki tepeden bu yana görülen en düşük değer arasındaki fark.
   Her atım için (o andaki manşon basıncı, genlik) çifti saklanır.
4. Zarf: genlikler beş noktalı kayan ortanca (medyan) ile yumuşatılır (uçlarda pencere kısalır).
   Ortanca, tek tük büyük atımı (kol hareketi) zarftan atar.
5. MAP: en büyük zarf değerindeki manşon basıncı.
6. Sistolik (SYS): MAP'ten yüksek basınçlarda, zarfın en büyük değerin %55'inin altına indiği yer.
   Diyastolik (DIA): MAP'ten düşük basınçlarda, zarfın %85'in altına indiği yer. İki atım arasında doğrusal ara değer.
   Bu oranlar (sabit oran yöntemi) üreticiye göre değişir; buradaki değerler modelin seçimidir (ÖNERİ).
7. Hareket denetimi: bir atımın genliği o yerdeki zarfın 2 katından ve en büyük zarfın yarısından büyükse
   kol hareketi (artefakt) sayılır.
   Sonuç geçersizdir; cihaz "HAREKET – TEKRARLA" yazar.
8. Geçerlilik: en az 8 atım, hareket yok, SYS ve DIA bulunmuş, SYS > MAP > DIA.

Güvenlik bekçisi (B1 kural 6): manşon basıncı 200 mmHg'ye ulaşırsa veya ölçüm 60 saniyeyi aşarsa pompa durur
ve valf açılır. Bekçi bir kez tetiklenince ölçüm bitene kadar açık kalır. Mekanik emniyet valfi (250 mmHg) yazılımdan
bağımsız ikinci korumadır.
"""
import math

FS = 40                 # basınç örnekleme frekansı (Hz)
HP_HZ = 0.5             # salınım süzgeci: yüksek geçiren köşe (Hz)
LP_HZ = 5.0             # salınım süzgeci: alçak geçiren köşe (Hz)
REFRACTORY_S = 0.33     # iki atım arası en kısa süre (s); 180 atım/dk
LEARN_S = 1.0           # süzgecin oturma süresi (s)
THRESHOLD = 0.35        # atım eşiği: salınım izleyicisinin oranı
TRACK_DECAY = 0.995     # salınım izleyicisinin her örnekteki düşüş çarpanı
SYS_RATIO = 0.55        # sistolik oran (ÖNERİ)
DIA_RATIO = 0.85        # diyastolik oran (ÖNERİ)
MIN_BEATS = 8
ARTIFACT_RATIO = 2.0    # hareket denetimi: genlik / zarf
P_LIMIT = 200.0         # yazılım basınç sınırı (mmHg), B1 kural 6
T_LIMIT = 60.0          # en uzun ölçüm süresi (s), B1 kural 6


class Biquad:
    """RBJ süzgeç tarifesi (MODÜL 3 ve 4 ile aynı)."""

    def __init__(self, kind, f0, fs, q):
        w = 2 * math.pi * f0 / fs
        c, s = math.cos(w), math.sin(w)
        al = s / (2 * q)
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2] if kind == "lp" else [(1 + c) / 2, -(1 + c), (1 + c) / 2]
        a0 = 1 + al
        self.b0, self.b1, self.b2 = b[0] / a0, b[1] / a0, b[2] / a0
        self.a1, self.a2 = (-2 * c) / a0, (1 - al) / a0
        self.x1 = self.x2 = self.y1 = self.y2 = 0.0

    def step(self, x):
        y = self.b0 * x + self.b1 * self.x1 + self.b2 * self.x2 - self.a1 * self.y1 - self.a2 * self.y2
        self.x2, self.x1, self.y2, self.y1 = self.x1, x, self.y1, y
        return y


class Osc:
    """Boşaltma sırasında manşon basıncını örnek örnek alır. finish() SYS, MAP, DIA döndürür."""

    def __init__(self, fs=FS):
        self.fs = fs
        self.hp = Biquad("hp", HP_HZ, fs, 0.7071)
        self.lp = Biquad("lp", LP_HZ, fs, 0.7071)
        self.refr = int(round(REFRACTORY_S * fs))
        self.learn = int(round(LEARN_S * fs))
        self.n = 0
        self.o1 = self.o2 = 0.0     # önceki iki salınım örneği
        self.p1 = 0.0               # önceki manşon basıncı
        self.p0 = 0.0               # ilk örnek
        self.low = 0.0              # son tepeden bu yana en düşük salınım
        self.last = -1000000
        self.osc = 0.0
        self.amp = 0.0              # salınım izleyicisi
        self.beats = []             # [(basınç, genlik)]

    def push(self, p):
        """Bir örnek ekler. Yeni atım bulunursa True döner."""
        if self.n == 0:
            self.p0 = p  # ilk örnek çıkarılır: süzgeç büyük bir basamak görmez
        o = self.lp.step(self.hp.step(p - self.p0))
        self.osc = o
        if self.n > self.learn:
            self.amp = max(self.amp * TRACK_DECAY, o)
        k = self.n - 1  # aday tepe: önceki örnek
        found = False
        if self.n >= 2 and k > self.learn and self.o1 > self.o2 and self.o1 >= o and self.o1 > THRESHOLD * self.amp and self.o1 > 0 and k - self.last >= self.refr:
            if self.last > -1000000:
                self.beats.append((self.p1, self.o1 - self.low))
            self.last = k
            self.low = self.o1
            found = True
        if o < self.low:
            self.low = o
        self.o2, self.o1, self.p1 = self.o1, o, p
        self.n += 1
        return found

    def finish(self):
        return estimate(self.beats)


def estimate(beats):
    """(basınç, genlik) listesinden SYS, MAP, DIA. Basınçlar azalan sıradadır (boşaltma)."""
    n = len(beats)
    out = {"ok": False, "sys": 0.0, "map": 0.0, "dia": 0.0, "beats": n, "artifact": False}
    if n < MIN_BEATS:
        return out
    p = [b[0] for b in beats]
    a = [b[1] for b in beats]
    s = []
    for i in range(n):
        w = sorted(a[max(0, i - 2):min(n, i + 3)])
        k = len(w)
        s.append(w[k // 2] if k % 2 else (w[k // 2 - 1] + w[k // 2]) / 2)
    top = max(s)
    for i in range(n):
        if a[i] > ARTIFACT_RATIO * s[i] and a[i] > 0.5 * top:
            out["artifact"] = True
            return out
    m = 0
    for i in range(1, n):
        if s[i] > s[m]:
            m = i
    amax = s[m]
    out["map"] = p[m]
    th = SYS_RATIO * amax
    sys_ = None
    for i in range(m - 1, -1, -1):          # daha yüksek basınçlar: daha önceki atımlar
        if s[i] < th:
            sys_ = p[i] + (th - s[i]) * (p[i + 1] - p[i]) / (s[i + 1] - s[i])
            break
    th = DIA_RATIO * amax
    dia = None
    for i in range(m + 1, n):               # daha düşük basınçlar
        if s[i] < th:
            dia = p[i] + (th - s[i]) * (p[i - 1] - p[i]) / (s[i - 1] - s[i])
            break
    if sys_ is None or dia is None:
        return out
    out["sys"], out["dia"] = sys_, dia
    out["ok"] = sys_ > out["map"] > dia
    return out


class Guard:
    """Güvenlik bekçisi. step(p, t) True dönerse pompa durur ve valf açılır."""

    def __init__(self, p_limit=P_LIMIT, t_limit=T_LIMIT):
        self.p_limit, self.t_limit = p_limit, t_limit
        self.tripped = False
        self.reason = 0  # 0 yok, 1 basınç, 2 süre

    def step(self, p, t):
        if not self.tripped:
            if p >= self.p_limit:
                self.tripped, self.reason = True, 1
            elif t >= self.t_limit:
                self.tripped, self.reason = True, 2
        return self.tripped


def run(press, fs=FS):
    o = Osc(fs)
    for x in press:
        o.push(x)
    r = o.finish()
    r["pairs"] = [[round(b[0], 9), round(b[1], 9)] for b in o.beats]
    return r


def _lcg(seed):
    st = [seed & 0x7FFFFFFF]

    def rnd():
        st[0] = (1103515245 * st[0] + 12345) & 0x7FFFFFFF
        return st[0] / 0x7FFFFFFF - 0.5
    return rnd


def envelope_widths(sys_, dia, map_):
    """Sentetik zarf: MAP'te en büyük; SYS'de en büyüğün %55'i, DIA'da %85'i olacak biçimde iki yarım Gauss."""
    wh = (sys_ - map_) / math.sqrt(-math.log(SYS_RATIO))
    wl = (map_ - dia) / math.sqrt(-math.log(DIA_RATIO))
    return wh, wl


def synth(sys_=120.0, dia=80.0, hr=72.0, start=170.0, end=40.0, rate=3.0, amp=2.0, noise=0.0, artifact=0.0, fs=FS, seed=1):
    """Boşaltma sırasında manşon basıncı (mmHg). Basınç start'tan rate mmHg/s hızla end'e iner.
    Her atım yarım sinüs biçiminde 0,3 s süren bir salınımdır. artifact > 0 ise ölçümün ortasında bir kol hareketi eklenir.
    Döner: basınç listesi, gerçek MAP."""
    map_ = dia + (sys_ - dia) / 3.0
    wh, wl = envelope_widths(sys_, dia, map_)
    rnd = _lcg(seed)
    secs = (start - end) / rate
    n = int(secs * fs)
    base = 60.0 / hr
    out = []
    for i in range(n):
        t = i / fs
        pc = start - rate * t
        v = pc
        k = math.floor((t - 0.4) / base) if t >= 0.4 else -1
        if k >= 0:
            d = t - 0.4 - k * base
            if d < 0.3:
                tk = 0.4 + k * base
                pk = start - rate * tk
                w = wh if pk > map_ else wl
                v += amp * math.exp(-((pk - map_) / w) ** 2) * math.sin(math.pi * d / 0.3)
        if artifact and abs(t - secs / 2) < 0.4:
            v += artifact * math.sin(math.pi * (t - secs / 2 + 0.4) / 0.8)
        v += noise * rnd()
        out.append(v)
    return out, map_


REF_CASES = [
    {"sys_": 120.0, "dia": 80.0, "hr": 72.0},
    {"sys_": 140.0, "dia": 90.0, "hr": 60.0, "noise": 0.2, "seed": 3},
    {"sys_": 100.0, "dia": 60.0, "hr": 100.0, "noise": 0.1},
    {"sys_": 170.0, "dia": 105.0, "hr": 55.0, "start": 200.0},
    {"sys_": 120.0, "dia": 80.0, "hr": 72.0, "noise": 0.1, "artifact": 8.0},
]
GUARD_CASES = [[150.0, 10.0], [199.9, 20.0], [200.0, 21.0], [120.0, 30.0], [210.0, 5.0], [100.0, 59.9], [100.0, 60.0]]


def reference():
    """site/sim/bp-ref.json içeriği: üç dil bu tabloyla karşılaştırılır."""
    cases = []
    for c in REF_CASES:
        press, _ = synth(**c)
        r = run(press)
        js = {("sys" if k == "sys_" else k): v for k, v in c.items()}
        cases.append({"synth": js, "probe": {str(i): press[i] for i in (0, 37, 400, len(press) - 1)},
                      "ok": r["ok"], "artifact": r["artifact"], "sys": r["sys"], "map": r["map"], "dia": r["dia"],
                      "beats": r["beats"], "pairs": r["pairs"]})
    press, _ = synth(130.0, 85.0, 75.0, noise=0.15, seed=7)
    r = run(press)
    stream = {"press": [round(x, 9) for x in press], "sys": r["sys"], "map": r["map"], "dia": r["dia"], "beats": r["beats"]}
    g, gs = Guard(), []
    for p, t in GUARD_CASES:
        gs.append([p, t, g.step(p, t), g.reason])
    g2 = Guard()
    gs2 = [[p, t, g2.step(p, t), g2.reason] for p, t in [[100.0, 59.9], [100.0, 60.0], [50.0, 61.0]]]
    return {"cases": cases, "stream": stream, "guard": [gs, gs2]}


if __name__ == "__main__":
    # Referans tabloyu yeniden üretir: python3 notebooks/lib/bp_model.py
    import json
    from pathlib import Path
    out = Path(__file__).resolve().parents[2] / "site" / "sim" / "bp-ref.json"
    out.write_text(json.dumps(reference(), separators=(",", ":")), encoding="utf-8")
    print("yazıldı:", out)

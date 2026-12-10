"""MODÜL 1 · Kızılötesi ölçüm modeli (Python).
Aynı hesap: site/sim/ir.js (JavaScript) ve firmware/m01-atesolcer/include/ir_math.h (C++).
Üçü aynı tabloyla denetlenir: site/sim/ir-ref.json.
EĞİTİM MODELİ – TANI İÇİN DEĞİL
"""
import math

H, C0, KB = 6.62607015e-34, 2.99792458e8, 1.380649e-23
BAND = (5.5, 14.0)  # µm, MLX90614 veri sayfası


def planck(lambda_um, t_c):
    l, t = lambda_um * 1e-6, t_c + 273.15
    return (2 * H * C0 * C0) / l**5 / math.expm1((H * C0) / (l * KB * t))


def band_radiance(t_c, lo=BAND[0], hi=BAND[1]):
    n, h = 200, (hi - lo) / 200
    s = planck(lo, t_c) + planck(hi, t_c)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * planck(lo + i * h, t_c)
    return s * h * 1e-6 / 3


def band_to_temp(L):
    a, b = -60.0, 200.0
    for _ in range(60):
        m = (a + b) / 2
        if band_radiance(m) < L:
            a = m
        else:
            b = m
    return (a + b) / 2


def spot_diameter(dist_cm, fov_deg):
    return 2 * dist_cm * math.tan(math.radians(fov_deg) / 2)


def fill_fraction(dist_cm, target_cm, fov_deg):
    s = spot_diameter(dist_cm, fov_deg)
    return 1.0 if s <= target_cm else (target_cm / s) ** 2


def emissivity_correct(tm_c, ta_c, eps):
    if eps >= 0.999:
        return tm_c
    eps = max(eps, 0.1)
    tm, ta = tm_c + 273.15, ta_c + 273.15
    t4 = max(0.0, (tm**4 - (1 - eps) * ta**4) / eps)
    return t4**0.25 - 273.15


def reading(tObj, tAmb, epsTrue, epsSet, dist, target, fov, gain=1.0, offset=0.0):
    f = fill_fraction(dist, target, fov)
    surf = epsTrue * band_radiance(tObj) + (1 - epsTrue) * band_radiance(tAmb)
    L = f * surf + (1 - f) * band_radiance(tAmb)
    t_sensor = band_to_temp(L)
    t_eps = emissivity_correct(t_sensor, tAmb, epsSet)
    t_cal = gain * t_eps + offset
    return {"fill": f, "tSensor": t_sensor, "tEps": t_eps, "tCal": t_cal, "error": t_cal - tObj}


def fit_linear(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    gain = sxy / sxx if sxx > 0 else 1.0
    return {"gain": gain, "offset": my - gain * mx}


def crc8(data):
    c = 0
    for d in data:
        c ^= d
        for _ in range(8):
            c = ((c << 1) ^ 0x07) & 0xFF if c & 0x80 else (c << 1) & 0xFF
    return c

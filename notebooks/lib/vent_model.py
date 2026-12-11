"""Masaüstü test balonunun basınç ve akış modeli. Klinik cihaz ayarı içermez."""
import numpy as np


def trace(compliance=2.0, leak=0.0, peep=12.0, mode="pressure"):
    dt, resistance = 0.02, 0.30
    time = np.arange(800) * dt
    pressure = np.empty_like(time)
    flow = np.empty_like(time)
    volume = compliance * peep
    for i in range(time.size):
        p = volume / compliance
        supply = peep
        if i % 200 < 70:
            supply = 90.0 if mode == "pressure" else min(130.0, p + 80.0 * resistance)
        q = (supply - p) / resistance
        pressure[i], flow[i] = p, q
        volume = max(0.0, volume + dt * (q - leak * p))
    last = flow[-200:]
    incoming = np.maximum(last, 0).sum() * dt
    returned = -np.minimum(last, 0).sum() * dt
    return time, pressure, flow, (incoming - returned) / incoming


if __name__ == "__main__":
    import json
    from pathlib import Path
    rows = []
    for mode in ["pressure", "volume"]:
        for leak in [0, 0.9]:
            _, p, q, loss = trace(mode=mode, leak=leak)
            rows.append(dict(mode=mode, leak=leak, peak=float(max(p)), minimum_flow=float(min(q)), loss=float(loss)))
    target = Path(__file__).resolve().parents[2] / "site/sim/vent-ref.json"
    target.write_text(json.dumps(rows, indent=2) + "\n")

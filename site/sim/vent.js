// Tek bölmeli test balonu. Hacim mL, basınç Pa, akış mL/s, zaman s.
export function balloonTrace({ mode = "pressure", compliance = 2, leak = 0, peep = 12 } = {}) {
  const dt = 0.02, resistance = 0.30, period = 4, samples = 800;
  const t = [], pressure = [], flow = [];
  let volume = compliance * peep, inspired = 0, expired = 0, alarm = false, loss = 0;
  for (let i = 0; i < samples; i++) {
    const phase = i % 200;
    const p = volume / compliance;
    const supply = phase < 70 ? (mode === "pressure" ? 90 : Math.min(130, p + 80 * resistance)) : peep;
    const q = (supply - p) / resistance;
    const escaped = leak * p;
    volume = Math.max(0, volume + dt * (q - escaped));
    inspired += Math.max(0, q) * dt;
    expired += Math.max(0, -q) * dt;
    if (phase === 199) {
      loss = inspired > 0 ? (inspired - expired) / inspired : 0;
      if (i >= period / dt) alarm = loss > 0.25;
      inspired = 0;
      expired = 0;
    }
    t.push(i * dt); pressure.push(p); flow.push(q);
  }
  return { t, pressure, flow, alarm, loss };
}

// Ortak çizim aracı: eksen, ızgara, çizgi, dikey işaret ve gölgeli aralık. Canvas 2D.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
export const cssVar = (name) => getComputedStyle(document.body).getPropertyValue(name).trim() || name;
export function plot(canvas, series, { xmin = 0, xmax, xlabel = "", ymin, ymax, ylabel = "", marks = [], bands = [], hbands = [], digits = 1 }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  const pad = { l: 44, r: 16, t: 16, b: 26 };
  const X = (v) => pad.l + ((v - xmin) / (xmax - xmin)) * (w - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - (v - ymin) / (ymax - ymin)) * (h - pad.t - pad.b);
  g.clearRect(0, 0, w, h);
  g.font = "11px ui-monospace, Menlo, monospace";
  for (const b of bands) { g.fillStyle = b.color || "rgba(128,128,128,.18)"; g.fillRect(X(b.from), pad.t, X(b.to) - X(b.from), h - pad.t - pad.b); if (b.label) { g.fillStyle = cssVar("--anatomy-muted"); g.fillText(b.label, X(b.from) + 4, pad.t + 12); } }
  for (const b of hbands) { g.fillStyle = b.color || "rgba(63,174,90,.18)"; g.fillRect(pad.l, Y(b.to), w - pad.l - pad.r, Y(b.from) - Y(b.to)); }
  g.strokeStyle = cssVar("--anatomy-faint"); g.fillStyle = cssVar("--anatomy-muted"); g.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const xv = xmin + ((xmax - xmin) * i) / 5, yv = ymin + ((ymax - ymin) * i) / 5;
    g.beginPath(); g.moveTo(X(xv), pad.t); g.lineTo(X(xv), h - pad.b); g.stroke();
    g.beginPath(); g.moveTo(pad.l, Y(yv)); g.lineTo(w - pad.r, Y(yv)); g.stroke();
    g.fillText(xv.toFixed(xmax - xmin < 10 ? 1 : 0), X(xv) - 8, h - 8);
    g.fillText(yv.toFixed(digits), 2, Y(yv) + 4);
  }
  g.fillText(xlabel, w - pad.r - g.measureText(xlabel).width, h - pad.b - 4);
  if (ylabel) g.fillText(ylabel, pad.l + 4, pad.t - 4);
  for (const m of marks) {
    g.strokeStyle = cssVar(m.color || "--anatomy-red"); g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(X(m.at), pad.t); g.lineTo(X(m.at), h - pad.b); g.stroke(); g.setLineDash([]);
    g.fillStyle = cssVar(m.color || "--anatomy-red"); g.fillText(m.label || "", X(m.at) + 3, pad.t + 24);
  }
  for (const s of series) {
    g.strokeStyle = cssVar(s.color); g.lineWidth = s.width || 1.4; g.setLineDash(s.dash || []); g.beginPath();
    let started = false;
    for (let i = 0; i < s.x.length; i++) {
      if (s.x[i] < xmin || s.x[i] > xmax) continue;
      const yv = Math.max(ymin, Math.min(ymax, s.y[i]));
      if (!started) { g.moveTo(X(s.x[i]), Y(yv)); started = true; } else g.lineTo(X(s.x[i]), Y(yv));
    }
    g.stroke(); g.setLineDash([]);
    if (s.label) { // etiket eğrinin en yüksek noktasının üstüne yazılır
      let k = 0; for (let i = 1; i < s.y.length; i++) if (s.y[i] > s.y[k]) k = i;
      g.fillStyle = cssVar(s.color); g.fillText(s.label, X(s.x[k]) + 6, Y(Math.max(ymin, Math.min(ymax, s.y[k]))) - 6);
    }
  }
}

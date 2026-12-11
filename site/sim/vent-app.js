import { balloonTrace } from "./vent.js";
import { plot } from "./plot.js";
const form = document.querySelector("#balloon-settings");
function draw() {
  const result = balloonTrace({ mode: form.elements.mode.value, compliance: Number(form.elements.compliance.value),
    leak: form.elements.leak.checked ? 0.9 : 0, peep: Number(form.elements.peep.value) });
  const graphs = [["pressure", result.pressure, "Basınç (Pa)", 0, 150], ["flow", result.flow, "Akış (mL/s)", -400, 400]];
  for (const [id, series, label, ymin, ymax] of graphs) {
    plot(document.getElementById(id), [{ x: result.t, y: series, color: "--color-accent" }],
      { xmax: 16, xlabel: "Zaman (s)", ylabel: label, ymin, ymax, digits: 0 });
  }
  document.querySelector("#balance").textContent = (result.alarm ? "Kaçak alarmı" : "Hacim dengesi uygun") +
    " · Son çevrimde geri dönmeyen hacim: %" + (100 * result.loss).toFixed(1);
}
form.addEventListener("input", draw);
new ResizeObserver(draw).observe(document.querySelector("#pressure"));
draw();

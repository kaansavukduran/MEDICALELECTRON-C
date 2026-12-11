import { plot } from "./plot.js";
import { classify, syntheticRhythm } from "./ritim.js";
const kind = document.querySelector("#ritim");
function draw() {
  const {t,x} = syntheticRhythm(kind.value);
  plot(document.querySelector("#ritimPlot"), [{x:t,y:x,color:"--color-accent"}], {xmax:4,ymin:-1.2,ymax:1.2,xlabel:"Zaman (s)",ylabel:"Göreli genlik"});
  document.querySelector("#sinif").textContent = classify(x,125) ? "Eğitim sınıfı: hızlı ventriküler örüntü" : "Eğitim sınıfı: diğer örüntü";
}
kind.addEventListener("change", draw);
new ResizeObserver(draw).observe(document.querySelector("#ritimPlot"));
const voltage = document.querySelector("#sanalV");
voltage.addEventListener("input", energy);
function energy() {
  const v = Number(voltage.value);
  document.querySelector("#joule").textContent = (0.5 * 0.001 * v * v).toFixed(3) + " J";
  const x = [0,0,4,4,8,8], y = [0,v,v,-v/2,-v/2,0];
  plot(document.querySelector("#ikiFaz"), [{x,y,color:"--color-accent"}], {xmax:8,ymin:-10,ymax:20,xlabel:"Zaman (ms)",ylabel:"Sanal gerilim (V)"});
}
new ResizeObserver(energy).observe(document.querySelector("#ikiFaz"));
energy();

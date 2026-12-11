import { plot } from "./plot.js";
import { classify, syntheticRhythm } from "./ritim.js";
const kind = document.querySelector("#ritim");
const report=await fetch("./vfdb-report.json").then(r=>r.json());
const stats=report.total;
document.querySelector("#vfStats").textContent = (stats.tp+stats.tn+stats.fp+stats.fn).toLocaleString("tr-TR")+" pencere · Duyarlılık %"+(100*stats.sensitivity).toFixed(1)+" · Özgüllük %"+(100*stats.specificity).toFixed(1)+" · Yanlış pozitif "+stats.fp+" · Yanlış negatif "+stats.fn;
function draw() {
  const recorded = report.examples[kind.value];
  const fs = recorded ? recorded.fs : 125;
  const {t,x} = recorded ? {x:recorded.samples,t:recorded.samples.map((_,i)=>i/fs)} : syntheticRhythm(kind.value==="synthNormal" ? "normal" : kind.value);
  document.querySelector("#sourceWindow").textContent=recorded ? "VFDB "+recorded.record+" · ilk örnek "+recorded.start+" · uzman etiketi "+recorded.rhythm : "Sentetik dalga";
  plot(document.querySelector("#ritimPlot"), [{x:t,y:x,color:"--color-accent"}], {xmax:4,ymin:Math.min(-.1,...x),ymax:Math.max(.1,...x),xlabel:"Zaman (s)",ylabel:recorded ? recorded.unit : "Göreli genlik"});
  document.querySelector("#sinif").textContent = classify(x,fs) ? "Eğitim sınıfı: hızlı ventriküler örüntü" : "Eğitim sınıfı: diğer örüntü";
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

import {thermalRun,assessReferenceLog} from "./incubator.js";
import {plot} from "./plot.js";
const $=id=>document.getElementById(id);
function draw() {
  const run=thermalRun(Number($("ambient").value),$("door").checked);
  plot($("thermalPlot"),[{x:run.t,y:run.values,color:"--color-accent"}],{xmax:120,ymin:16,ymax:40,xlabel:"Dakika",ylabel:"°C",hbands:[{from:36.5,to:37.5}],marks:[]});
  $("thermalResult").textContent="60–120. dakika · en düşük "+run.min.toFixed(2)+" °C · en yüksek "+run.max.toFixed(2)+" °C · "+(run.passed ? "model kabul aralığında" : "aralık dışına çıktı");
}
$("ambient").onchange=draw; $("door").onchange=draw;
new ResizeObserver(draw).observe($("thermalPlot"));draw();
$("referenceLog").onchange=async event=>{
  const file=event.target.files[0];
  if (!file) return;
  try {
    const record=assessReferenceLog(await file.text());
    $("referenceResult").textContent="Bağımsız prob · ilk 60 dakika · "+record.count+" örnek · "+record.min.toFixed(2)+"–"+record.max.toFixed(2)+" °C · "+(record.passed ? "ölçümler aralıkta" : "ölçüm aralık dışına çıktı");
  } catch (error) {
    $("referenceResult").textContent=error.message;
  }
};

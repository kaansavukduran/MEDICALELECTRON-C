import {emissionStudy} from "./pet.js";
import {heatmap} from "./tomografi.js";
const $=id=>document.getElementById(id);
function draw() {
  const s=emissionStudy(Number($("decay").value),Number($("gate").value));
  heatmap($("gamma"),s.camera,s.n,s.n);
  heatmap($("lor"),s.rows.flatMap(r=>Array.from(r)),s.bins,s.rows.length);
  heatmap($("petSlice"),s.image,s.n,s.n);
  $("pairs").textContent=s.truePairs.toLocaleString("tr-TR")+" gerçek çift · "+s.randomPairs+" rastlantısal çift. Süre ve pencereyi değiştirerek sayımları karşılaştır.";
}
$("decay").onchange=draw; $("gate").onchange=draw; draw();

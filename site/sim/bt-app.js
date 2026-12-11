import {project,reconstruct,heatmap} from "./tomografi.js";
const $ = id => document.getElementById(id);
let scan;
function render() {
  const n = scan ? 8 : 41;
  const model = Array.from({length:n*n}, (_,i) => {
    const x=i%n-20, y=Math.floor(i/n)-20;
    return Math.hypot(x,y)<16 ? .22 + .7*(Math.hypot(x-6,y+3)<5) : 0;
  });
  const rows = scan || project(model,n,Number($("angles").value),61);
  heatmap($("sinogram"), rows.flatMap(row=>Array.from(row)),rows[0].length,rows.length);
  heatmap($("slice"),reconstruct(rows,n,$("ramp").checked),n,n);
  $("scanStatus").textContent = (scan ? "Tezgâh ölçümü" : "Sentetik asimetrik disk") + " · " + rows.length + " açı · " + rows[0].length + " ışık yolu";
}
$("angles").onchange=()=>{scan=null; $("ctFile").value="";render();};
$("ramp").onchange=render;
$("ctFile").onchange=async event=>{
  const file=event.target.files[0];
  if (!file) return;
  try {
    const rows=Array.from({length:32},()=>Array(8).fill(null));
    for (const line of (await file.text()).trim().split(/\r?\n/)) {
      if (!/^\d+,/.test(line)) continue;
      const fields=line.split(",").map(Number);
      const [a,b,d,blank,raw]=fields;
      if (fields.length!==5 || !fields.every(Number.isFinite) || !Number.isInteger(a)||a<0||a>=32||!Number.isInteger(b)||b<0||b>=8||rows[a][b]!==null||blank<=d||raw<=d) throw Error();
      rows[a][b]=-Math.log((raw-d)/(blank-d));
    }
    if (rows.some(r=>r.includes(null))) throw Error();
    scan=rows;render();
  } catch { $("scanStatus").textContent="Kayıt okunamadı. 32 açı × 8 kanal ve geçerli karanlık/boş referansları gerekir."; }
};
render();

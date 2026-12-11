import { cartesian, scan } from "./sonar.js";
const canvas = document.querySelector("#harita");
const offset = document.querySelector("#ofset"), angle = document.querySelector("#aci");
let imported;
function draw() {
  const points = imported || scan(+offset.value);
  const g = canvas.getContext("2d"), w=canvas.width, h=canvas.height;
  const sx=x=>w/2+x*3, sy=y=>h-18-y*3;
  g.clearRect(0,0,w,h);
  g.strokeStyle="#738987";
  g.beginPath(); g.moveTo(sx(-90),sy(0)); g.lineTo(sx(90),sy(0));g.moveTo(sx(0),sy(0));g.lineTo(sx(0),sy(75));g.stroke();
  const selected = points.reduce((best,p)=>Math.abs(p.a-angle.value)<Math.abs(best.a-angle.value)?p:best);
  for (const p of points) {
    const [x,y]=cartesian(p.a,p.us);
    g.fillStyle=p===selected?"#df794b":"#299a8f";
    g.beginPath();g.arc(sx(x),sy(y),p===selected?5:2.5,0,Math.PI*2);g.fill();
    if(p===selected){g.beginPath();g.moveTo(sx(0),sy(0));g.lineTo(sx(x),sy(y));g.stroke();}
  }
  document.querySelector("#yanki").textContent = selected.a+"° · "+selected.us+" µs · "+(343*selected.us/20000).toFixed(1)+" cm";
}
document.querySelector("#ornek").onclick=()=>{imported=null;offset.disabled=false;draw()};
document.querySelector("#yukle").onclick=()=>{
  const rows=document.querySelector("#kayit").value.trim().split(/\r?\n/);
  const points=[];
  for(const line of rows){
    if(line==="angle_deg,echo_us" || line.startsWith("#"))continue;
    const fields=line.split(",");
    if(fields.length!==2 || fields.some(f=>!f.trim() || !Number.isFinite(+f)))continue;
    const [a,us]=fields.map(Number);
    if(Math.abs(a)<=60 && us>0 && us<=24000)points.push({a,us});
  }
  document.querySelector("#kayitDurumu").textContent=points.length+" geçerli yankı";
  if(points.length){imported=points;offset.disabled=true;draw();}
};
angle.oninput=draw;offset.oninput=draw;draw();

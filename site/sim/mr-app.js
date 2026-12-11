import {mrPhantom,sequences,transform} from "./mr.js";
import {heatmap} from "./tomografi.js";
const $=id=>document.getElementById(id), n=32;
function render() {
  const [tr,te]=sequences[$("sequence").value], limit=Number($("lines").value);
  const phantom=mrPhantom(n,tr,te);
  const [re,im]=transform(phantom,new Float64Array(n*n),n);
  const spectrum=new Float64Array(n*n);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=y*n+x, ky=(y+n/2)%n-n/2;
    if(ky < -limit/2 || ky >= limit/2) {re[i]=0; im[i]=0;}
    spectrum[((y+n/2)%n)*n+(x+n/2)%n]=Math.log1p(Math.hypot(re[i],im[i]));
  }
  const [image,phase]=transform(re,im,n,true);
  heatmap($("spectrum"),spectrum,n,n);
  heatmap($("mrImage"),image.map((v,i)=>Math.hypot(v,phase[i])),n,n);
  $("contrast").textContent="TR "+tr+" ms · TE "+te+" ms · "+limit+"/32 satır. Sol bölge "+image[16*n+10].toFixed(2)+", sağ bölge "+image[16*n+21].toFixed(2)+" (göreli sinyal).";
}
$("sequence").onchange=render; $("lines").onchange=render; render();

import {reconstruct} from "./tomografi.js";

// One slice and a parallel-hole gamma camera. All distances are in pixel units.
export function emissionStudy(elapsed, gate, seed=418) {
  const n=41, bins=61, views=60;
  let state=seed;
  function random() {state=(1664525*state+1013904223)>>>0;return (state+.5)/4294967296;}
  function normal() {return Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random());}
  const camera=new Float64Array(n*n);
  const rows=Array.from({length:views},()=>new Float64Array(bins));
  const emissions=Math.round(48000*2**(-elapsed/110));
  let truePairs=0, randomPairs=0;
  for(let i=0;i<emissions;i++) {
    let x,y;
    do {x=random()*36-18;y=random()*36-18;}
    while(x*x+y*y>17**2 || (Math.hypot(x-6,y+3)>4 && random()>.16));
    const cx=Math.round(20+x+1.5*normal()),cy=Math.round(20+y+1.5*normal());
    if(cx>=0&&cy>=0&&cx<n&&cy<n) camera[cy*n+cx]++;
    const a=Math.floor(random()*views),theta=a*Math.PI/views;
    if(Math.abs(1.2*normal())<=gate/2) {
      const offset=Math.round(x*Math.cos(theta)+y*Math.sin(theta)+(bins-1)/2);
      rows[a][offset]++; truePairs++;
    }
    if(random()<.1 && Math.abs(40*random()-20)<=gate/2) {
      rows[a][Math.floor(random()*bins)]++; randomPairs++;
    }
  }
  return {camera,rows,image:reconstruct(rows,n),truePairs,randomPairs,n,bins};
}

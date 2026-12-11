// Simplified spin echo and a separable 2D discrete Fourier transform.
export const sequences = {T1: [500, 12], T2: [2600, 100]};
export function mrPhantom(n, tr, te) {
  return Array.from({length:n*n}, (_,i)=>{
    const x=(i%n+.5)/n-.5, y=(Math.floor(i/n)+.5)/n-.5;
    if ((x/.44)**2+(y/.47)**2>1) return 0;
    const [density,t1,t2] = Math.hypot(x+.16,y)<.13 ? [1,320,65] :
      Math.hypot(x-.16,y)<.13 ? [1,1800,250] : [.7,900,75];
    return density*(1-Math.exp(-tr/t1))*Math.exp(-te/t2);
  });
}
export function transform(real, imag, n, inverse=false) {
  const scale=inverse ? 1/n : 1;
  const phase=Array.from({length:n},(_,i)=>(inverse?1:-1)*2*Math.PI*i/n);
  const cos=phase.map(Math.cos), sin=phase.map(Math.sin);
  let re=real, im=imag;
  for (let axis=0;axis<2;axis++) {
    const nextRe=new Float64Array(n*n), nextIm=new Float64Array(n*n);
    for (let line=0;line<n;line++) for(let k=0;k<n;k++) {
      const dest=axis===0 ? line*n+k : k*n+line;
      for (let j=0;j<n;j++) {
        const src=axis===0 ? line*n+j : j*n+line, t=(j*k)%n;
        nextRe[dest]+=(re[src]*cos[t]-im[src]*sin[t])*scale;
        nextIm[dest]+=(re[src]*sin[t]+im[src]*cos[t])*scale;
      }
    }
    re=nextRe; im=nextIm;
  }
  return [re,im];
}

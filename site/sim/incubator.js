// Single thermal mass. One step = 1 s. Temperatures in °C.
export function thermalRun(ambient=22, door=false) {
  const t=[], values=[], power=[];
  let temp=ambient, previous=temp, integral=0;
  for(let second=0;second<=7200;second++) {
    const error=37-temp, slope=temp-previous;
    const raw=.22*error+integral-.4*slope;
    if ((raw<1 || error<0) && (raw>0 || error>0)) integral=Math.max(0,Math.min(1,integral+.0008*error));
    const duty=Math.max(0,Math.min(1,.22*error+integral-.4*slope));
    t.push(second/60);values.push(temp);power.push(duty);
    const loss=door && second>=4500 && second<4560 ? 4 : 1;
    previous=temp;
    temp+=(ambient-temp)*loss/500+.055*duty;
  }
  const portion=values.slice(3600);
  const min=Math.min(...portion), max=Math.max(...portion);
  return {t,values,power,min,max,passed:min>=36.5 && max<=37.5};
}

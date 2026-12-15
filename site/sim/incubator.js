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

// The file covers the post-warm-up observation period, in whole seconds.
export function assessReferenceLog(text) {
  const [header="",...lines]=text.replace(/^\uFEFF/,"").trim().split(/\r?\n/).filter(line=>!line.trimStart().startsWith("#"));
  if (header.trim()!=="second,reference_c") throw Error("Başlık second,reference_c olmalı.");
  let first, previous, count=0, min=Infinity, max=-Infinity;
  for (const line of lines) {
    if (!line.trim()) continue;
    const fields=line.split(",").map(field=>field.trim());
    if (fields.length!==2 || fields.some(field=>!field)) throw Error("Her satıra saniye ve referans sıcaklığı gir.");
    const [second,temp]=fields.map(Number);
    if (!Number.isSafeInteger(second) || second<0 || !Number.isFinite(temp)) throw Error("Saniye tam sayı, sıcaklık sayısal olmalı.");
    if (previous!==undefined && second!==previous+1) throw Error("Zaman dizisinde boşluk veya tekrar var.");
    if (first===undefined) first=second;
    if (second-first<=3600) {
      min=Math.min(min,temp);max=Math.max(max,temp);count++;
    }
    previous=second;
  }
  if (count<3601) throw Error("İlk ve son örnek arasında kesintisiz 3.600 saniye gerekir.");
  return {min,max,count,passed:min>=36.5 && max<=37.5};
}

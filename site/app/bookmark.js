// The overview keeps the latest destination. Device and catalogue links also
// remember their own mode, without patient identifiers or written responses.
const key="tca-son-ders";
const prefix="tca-konum:";
const route=/^((?:cihaz\/[a-zA-Z0-9_-]+|yap\/m\d\d)\.html#(montaj|kur|kullanim)(?:-kit|-montaj|-kur)?)\/(\d+)\/(\d+)$/;
const modeKey=path=>path.split("#")[0]+"#"+path.match(route)[2];

function read(storageKey) {
  try {
    const mark=JSON.parse(localStorage.getItem(storageKey));
    if(!mark || typeof mark.name!=="string" || mark.name.length>120 || typeof mark.path!=="string") return null;
    const path=mark.path.match(route);
    const {step,count}=mark;
    if(!path || !Number.isInteger(step) || !Number.isInteger(count) ||
      step<1 || step>count || count>500 || Number(path[3])!==step || +path[4]>500) return null;
    return mark;
  } catch { return null; }
}

export function remember(mark,finished) {
  try {
    if(finished) localStorage.removeItem(prefix+finished);
    if(!mark) return localStorage.removeItem(key);
    const data=JSON.stringify(mark);
    localStorage.setItem(key,data);
    if(!mark.upNext) localStorage.setItem(prefix+modeKey(mark.path),data);
  } catch { /* Dersler depolama olmadan da çalışır. */ }
}
export function lastLesson() { return read(key); }
export function resumeAt(path) {
  const mark=read(prefix+path);
  if(!mark || modeKey(mark.path)!==path || mark.upNext) return null;
  // Starting a clinical lesson from the catalogue stays on the clinical route.
  return {...mark,path:path+"/"+mark.step+"/"+mark.path.split("/").at(-1)};
}

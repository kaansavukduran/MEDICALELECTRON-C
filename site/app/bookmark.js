// Tek yer imi. Yanıt, arama geçmişi, kullanıcı veya hasta bilgisi tutma.
const key = "tca-son-ders";
export function remember(mark) {
  try {
    if (mark) localStorage.setItem(key, JSON.stringify(mark));
    else localStorage.removeItem(key);
  } catch { /* Özel taramada kayıt kapalıysa ders kesilmez. */ }
}

export function lastLesson() {
  try {
    const mark = JSON.parse(localStorage.getItem(key));
    if (!mark || typeof mark.name!=="string" || mark.name.length>120 ||
        typeof mark.path!=="string" || !/^(cihaz\/[a-zA-Z0-9_-]+|yap\/m\d\d)\.html#(montaj|kur|kullanim(?:-kit|-montaj|-kur)?)\/\d+\/\d+$/.test(mark.path)) return null;
    const {step,count} = mark;
    if (!Number.isInteger(step) || !Number.isInteger(count) || step<1 || step>count || count>500) return null;
    return mark;
  } catch { return null; }
}

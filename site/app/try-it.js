// Şemalar yalnız düğmeye basıldığında değişir. Metin aynı farkı sesli okuyucuya da verir.
const light = {
  start:"Işığı yak", stop:"Işığı söndür",
  off:"Işık kapalı. Görüş alanı karanlık.", on:"Enerji ışığa dönüştü. Hedef şimdi aydınlık.",
  drawing:`<rect x="14" y="26" width="57" height="32" rx="6"/><path d="M71 36h5v12h-5M25 42h12m15 0h12m-6-6v12M76 42h45"/>
    <path d="M121 34l26-10v36l-26-10Z"/><path class="beam" d="M148 25l96-18v70l-96-18Z"/>
    <ellipse cx="246" cy="42" rx="9" ry="34"/><path class="signal" d="M77 42h167"/>`
};
const lens = {
  start:"Merceği hizala", stop:"Hizayı boz",
  off:"Işınlar hedefin üstünde birleşiyor.", on:"Mercek hizalandı. Işınlar hedefte birleşiyor.",
  drawing:`<path d="M255 12v60"/><circle cx="255" cy="42" r="5"/>
    <g class="align"><ellipse cx="121" cy="42" rx="13" ry="28"/>
    <path class="rays" d="M13 22h108l132 20-132 20H13M13 42h240"/></g>`
};
const flow = {
  start:"Akışı başlat", stop:"Akışı durdur",
  off:"Şemadaki hatta akış yok.", on:"Akış yönünü izle. Akış durunca işaretler de durur.",
  drawing:`<path d="M12 20h70v43H12ZM192 20h70v43h-70ZM82 35h110M82 49h110"/>
    <path class="signal" d="M22 42h224"/><path d="M235 33l12 9-12 9"/>`
};
const trace = {
  start:"Sinyali kes", stop:"Sinyali geri getir",
  off:"Örnek sinyal ekrana ulaşıyor.", on:"Kayıt kesildi. Sinyal kaybı, ölçülen değerin sıfır olduğu anlamına gelmez.",
  drawing:`<rect x="37" y="6" width="204" height="72" rx="9"/>
    <path class="plot" d="M48 46h11l8-6 8 6h8l4 11 6-37 7 43 6-17h12q8-14 16 0h20l8-6 8 6h8l4 11 6-37 7 43 6-17h9q8-14 16 0h5"/>
    <path class="lost" d="M130 33l18 18m0-18l-18 18"/>`
};
// Synthetic shapes illustrate relative changes. No diagnostic values.
const ppg={
  start:"Sinyali zayıflat",stop:"Geri getir",
  off:"Atımlar eşit aralıklarla geliyor.",on:"Aynı ritim, daha küçük genlik.",
  drawing:`<path d="M8 62H268" opacity=".35"/>
    <path class="ppg rays" d="M8 62${" c8 0 9-47 19-47 s10 29 17 25 q5-5 10 7 t18 15".repeat(4)}"/>`
};
function pressurePath(amplitude) {
  return Array.from({length:251},(_,i)=>{
    const x=i/250;
    const pulse=Math.sin(x*20*Math.PI)*Math.exp(-((x-.5)**2)/.057);
    return (i?"L":"M")+(13+i)+" "+(18+48*x+amplitude*pulse).toFixed(1);
  }).join("");
}
const pressure={
  start:"Salınımı büyüt",stop:"Geri getir",
  off:"Manşetteki basınç azalıyor.",on:"Sensör atım salınımını da algılar.",
  drawing:`<path class="plot" d="${pressurePath(3)}"/><path class="lost" d="${pressurePath(21)}"/>`
};
const respiration={
  start:"Kaçak göster",stop:"Kaçağı kapat",
  off:"Örnek akış algılayıcıdan geçiyor.",on:"Havanın bir kısmı ölçüm yolunu atlıyor.",
  drawing:`<path d="M10 23H81M97 23H263M10 66H263M204 23V66"/>
    <path class="rays" d="M16 43H243l-9-7m9 7-9 7"/><path class="lost" d="M38 43Q89 39 89 7l-8 8m8-8 8 8"/>`
};
const measure = {
  start:"Çeneyi aç", stop:"Sıfıra dön",
  off:"Çeneler bitişik. Başlangıç değeri 0 mm.", on:"Açıklık 18 mm. Santimetreye çevirmek için 10’a böl.",
  drawing:`<path d="M19 12h238v21H19Z M30 33v40h8V33"/>
    ${Array.from({length:28},(_,i)=>`<path d="M${38+8*i} 12v${i%5 ? 5 : 11}"/>`).join("")}
    <g class="slide"><path d="M38 33v40h8V33M32 8h22v29H32Z"/></g>
    <path class="lost" d="M42 54h136m-130-6-6 6 6 6m124-12 6 6-6 6"/>`
};
const stereo = {
  start:"İkinci açıyı ekle", stop:"Tek açıya dön",
  off:"Tek kameradan bakınca noktanın derinliği belirsiz.", on:"İki eşleşen görüş ışınının kesişimi, noktanın yerini verir.",
  drawing:`<rect x="15" y="6" width="30" height="16" rx="4"/><path class="rays" d="M30 22l126 55"/>
    <g class="lost"><rect x="231" y="6" width="30" height="16" rx="4"/>
    <path d="M246 22L138 69"/><circle cx="138" cy="69" r="6"/></g>`
};
const demos = new Map();
for (const [demo,ids] of [
  [ppg,"oksimetre"], [pressure,"tansiyon"], [respiration,"spirometre"],
  [measure,"kumpas"], [stereo,"yuztarayici"],
  [light,"laringoskop otoskop oftalmoskop ameliyatlambasi baslambasi dermatoskop"],
  [lens,"mikroskop biyomikroskop lup trikoskop cerrahimikroskop"],
  [flow,"volumetrik aspirator cerrahiaspirator yuksekakis pompa konsantrator nebulizator"],
  [trace,"holter ekg efor monitor"]
]) for (const key of ids.split(" ")) demos.set(key,demo);

// Kullanım adımlarında şemayı ilgili bileşenle birlikte göster.
const demoStep={oksimetre:2,tansiyon:2,spirometre:2,kumpas:3,yuztarayici:5,lup:2,baslambasi:3,cerrahimikroskop:5,trikoskop:2};
export function demoHTML(id,step) {
  if (step!==undefined && step!==(demoStep[id] || 1)) return "";
  const demo=demos.get(id);
  if (!demo) return "";
  return `<div class="experiment"><svg viewBox="0 0 276 84" aria-hidden="true">${demo.drawing}</svg>
    <button type="button" data-demo="${id}">${demo.start}</button><p role="status">${demo.off}</p></div>`;
}
export function tryDemo(button) {
  const demo=demos.get(button.dataset.demo);
  const active=button.parentElement.classList.toggle("active");
  button.textContent=active?demo.stop:demo.start;
  button.nextElementSibling.textContent=active?demo.on:demo.off;
}

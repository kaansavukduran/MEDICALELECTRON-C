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
const demos = new Map();
for (const [demo,ids] of [
  [light,"laringoskop otoskop oftalmoskop ameliyatlambasi baslambasi woods dermatoskop"],
  [lens,"mikroskop biyomikroskop lup trikoskop cerrahimikroskop"],
  [flow,"volumetrik aspirator cerrahiaspirator yuksekakis pompa konsantrator nebulizator"],
  [trace,"holter ekg efor monitor"]
]) for (const key of ids.split(" ")) demos.set(key,demo);

export function demoHTML(id) {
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

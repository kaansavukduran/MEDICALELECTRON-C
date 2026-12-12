// Malzemeler örnektir. Kesin seçim cihaz sürümüne ve üreticinin doğrulamasına bağlıdır.
const families=new Map();
function family(shapes,family,spec,process,check) {
  for(const shape of shapes.split(" ")) families.set(shape,{family,spec,process,check,
    note:spec+". Üretici parçayı cihazın bağlantı ölçülerine ve güvenlik koşullarına göre doğrular."});
}
family("grip stop keyboard case button arm base spectacles headband","Gövde","Darbeye dayanıklı polimer",
  "Kalıptaki plastik soğurken büzülür. Duvar kalınlığının dengeli olması bağlantı yüzeyinin eğilmesini azaltır.",
  "Köşelerde çatlak veya birleşim çizgisinde açıklık var mı?");
family("column chin pedal slab door bath bow blade rod slider cart table jaw ruler ring","Taşıyıcı","Alüminyum profil veya paslanmaz çelik",
  "Profil kesilir, temas yüzeyleri işlenir. Kesit biçimi yük altındaki esnemeyi etkiler.",
  "Yükü taşıyan yüzeylerle bağlantı noktaları aynı hizada mı?");
family("lens scope canopy eyepiece objectives paddle glass binocular polar loupe","Optik","Saydam polimer veya optik cam",
  "Yüzeyler biçimlendirilip parlatılır. Yüzey eğriliği ve pürüzler ışığın izlediği yolu etkiler.",
  "Saydam yüzeyde görüşü engelleyen çizik ya da bulanıklık var mı?");
family("beam lighthead bluebar heater disk source detector tubehead probe load lamp","Algılama ve enerji","Yalıtılmış dönüştürücü ve koruyucu kılıf",
  "Üretici etkin elemanı taşıyıcıya hizalar. Koruyucu yüzeyin kalınlığı enerji aktarımını etkiler.",
  "Gösterilen etkin yüzeyin önü açık mı, koruyucu bölüm sağlam mı?");
family("cone filter valve outlet mask tank bottle","Akış yolu","Kalıplanmış polimer",
  "İç ve dış yüzeyler kalıpla biçimlendirilir. Ağız bölgesindeki ölçü farkı bağlantıda boşluk bırakabilir.",
  "Ağız ve yuva tam örtüşüyor mu, kenarda bozulma var mı?");
family("screen meter wave scan","Gösterge","Cam panel ve baskı devre",
  "Piksel katmanı sürücü devresine bağlanır. Çerçeve, paneli kenar baskısından korur.",
  "Deneme deseninde kayıp bölge var mı, gösterge okunuyor mu?");
family("console vent fan dial rack pump","İşlev modülü","Metal taşıyıcı ve yalıtılmış gövde",
  "Alt birimler referans yüzeylerine göre sabitlenir. Gövdenin açıklıkları gösterge ve denetimlere göre hizalanır.",
  "Kumanda veya erişim yüzeyini örten bir parça var mı?");
family("strip ports lead","Bağlantı","Yalıtkan taşıyıcı ve iletken temas alanı",
  "İletken yollar yalıtkan üzerinde biçimlendirilir. Temas alanı, karşı bağlantıya oturacak yerde açık bırakılır.",
  "Temas yüzeyinin yönü ve yuva düzeni eşleşiyor mu?");
family("bulb chair phones saddle belt cuff cap tread ball hammer roller pad","Esnek yüzey","Elastomer veya kaplı sünger",
  "Esnek katman şekillendirilir. Malzeme sertliği ve kalınlık, bası kalktıktan sonra biçime dönüşü etkiler.",
  "Esnek yüzeyde yırtık veya kalıcı çökme görülüyor mu?");
family("joint spring clamp tip","Hassas mekanik parça","Korozyona dayanıklı metal alaşımı",
  "İşlenen parçaların temas yüzeyleri son kontrolde büyütme altında incelenir. Yüzey kusurları kavrama simetrisini bozabilir.",
  "Hareketli yüzeylerde eğrilik, çapak veya aşınma var mı?");
export function fabrication(shape) {
  if (!families.has(shape)) throw Error("Üretim grubu eksik "+shape);
  return families.get(shape);
}

import {ward,instrument as device} from "./catalog.js";

export default [
ward(1,"havayolu","Hava yolu",
device("aspirator","Tıbbi aspiratör",[["Acil servis","Salgıların uzaklaştırılması için vakum sağlar."],["Nakil","Taşınabilir model, merkezi vakum olmayan yerde destek sunar."]],[
 ["Taşıma tabanı","base",34,4,22,null,"Motorla kabı bir arada taşır.","Maketin sabit olduğunu ve kabın devrilmediğini kontrol et."],
 ["Vakum ünitesi","dial",17,18,19,"T 1 -7","Hava çekerek basınç farkı oluşturur.","Modeldeki ibreyi bul. Gerçek ayar için yetkili ekibin protokolü geçerlidir."],
 ["Toplama kabı","bottle",12,16,12,"T 1 9","Sıvıyı motor yolundan ayrı tutar.","Doluluk çizgisini ve kap bütünlüğünü incele."],
 ["Taşma koruması","valve",7,4,7,"T 3","Sıvının vakum yoluna geçmesini sınırlamaya yardım eder.","Taşma uyarısında güvenli yedek için ekibe haber ver."]],[3,"Kapta çatlak var. Hangi risk doğar?","Kaçak ve temas riski","Yalnız renk değişimi",0,"Hasar hem kapalı yolu hem vakum performansını etkileyebilir."],
 ["Çekişin kaynağı hangi bölüm?","Kap","Vakum ünitesi",1,"Basınç farkını motorlu ünite oluşturur."]),
device("laringoskop","Laringoskop",[["Ameliyathane","Gırtlak yapılarının görülmesine yardım eder."],["Acil servis","Yetkili hava yolu ekibinin değerlendirmesinde kullanılır."]],[
 ["Güç sapı","grip",4,14,4,null,"Aydınlatmaya enerji taşır.","Eğitim maketinde sapın fiziksel bütünlüğünü incele."],
 ["Menteşe","arm",4,3,4,"T 1","Kaşığın sapla birleştiği noktadır.","Yuvanın ve kilit göstergesinin durumunu tanı."],
 ["Işıklı kaşık","blade",3,2,11,"T 2 0 3.7","Görüş hattına ışık sağlar.","Hazırlık ekranında ışık kontrolünü ve yeniden işleme kaydını eşleştir."]],[3,"Işık aralıklı sönüyor. Hazır sayılır mı?","Evet","Hayır, yedek gerekir",1,"Aralıklı ışık görüş kaybına yol açabilir. Arızayı bildir."],
 ["Temiz görünen kaşık için neyi doğrularsın?","İşleme ve uygunluk kaydını","Sap rengini",0,"Görünüm tek başına kullanıma uygunluğu göstermez."]),
device("ambu","Manuel resüsitatör (Ambu)",[["Acil servis","Yetkili ekip elle ventilasyon desteği verebilir."],["Simülasyon","Test akciğeriyle valf ve maske işlevleri öğrenilir."]],[
 ["Eğitim desteği","base",17,2,17,null,"Sanal kesitte balonu dik tutan maket kaidesidir.","Bu desteğin klinik cihazın parçası olmadığını ayırt et."],
 ["Kendiliğinden şişen balon","bulb",13,22,13,"T 1","Bası kalkınca yeniden genişler.","Simülasyonda yeniden doluşun gerçekleşip gerçekleşmediğini izle."],
 ["Hasta valfi","valve",5,5,5,"T 2","Giriş ve çıkış akımlarını yönlendirir.","Üretici kontrolünden geçmeyen valfi ekibe bildir."],
 ["Yüz maskesi","mask",12,7,10,"T 3","Yüzle hava yolu arasında sızdırmaz temas amaçlar.","Manken için uygun boy ve sağlam kenar seçimini değerlendir."]],[2,"Balon maket testinde yeniden dolmuyor. Ne seçersin?","Yedek ve yetkili kontrol","Daha sık bası",0,"Yeniden doluş kusuru desteğin sürekliliğini etkiler."],
 ["Akımı yönlendiren bölüm hangisi?","Valf","Maske kenarı",0,"Valf akım yollarını ayırır. Maske temas yüzeyi sağlar."])),
ward(1,"inhalasyon","Solunum desteği",
device("nebulizator","Kompresörlü nebulizatör",[["Göğüs hastalıkları","Reçetelenmiş sıvıyı solunabilir aerosole dönüştürür."],["Çocuk kliniği","Uygun arayüzle inhalasyon tedavisini destekler."]],[
 ["Kompresör","vent",23,13,16,null,"Hazneye gereken hava akışını üretir.","Örnek cihazın hava girişinin açık olduğunu kontrol et."],
 ["İlaç haznesi","bottle",6,8,6,"T 1 5","Hava akışıyla damlacık oluşumuna katılır.","İstemle etiketin ve hastaya ayrılan setin uyumunu kontrol et."],
 ["Maske","mask",10,7,8,"T 2","Üretilen aerosolü kullanıcıya yöneltir.","Model yüzünde uyumlu arayüzü belirle. Hijyen protokolünü doğrula."]],[2,"Hazne etiketi okunamıyor. Ne yapılır?","Rengine göre seçilir","İşlem bekletilip doğrulanır",1,"İçerik görünüşünden güvenle tanımlanamaz."],
 ["Cihazın ana çıktısı nedir?","Aerosol","Saf oksijen",0,"Kompresörlü sistem sıvıdan damlacık üretir."]),
device("konsantrator","Oksijen konsantratörü",[["Solunum servisi","Ortam havasından oksijence zengin gaz üretir."],["Evde bakım","Reçeteli oksijen desteği için kullanılır."]],[
 ["Tekerlekli taban","cart",40,10,32,null,"Ağır ayrıştırma grubunu taşır.","Örnek yerleşimde ısı ve ateş kaynaklarından uzak alanı seç."],
 ["Ayırma ünitesi","vent",38,46,31,"T 1","Moleküler elek azotu tercihli tutarak oksijen oranını artırır.","Hava girişinin engellenmediğini gözle."],
 ["Akış göstergesi","meter",15,17,4,"F 2 -7 9","Çıkış akışını gösterir.","Akış birimiyle oksijen yoğunluğu göstergesini karıştırma."],
 ["Çıkış bağlantısı","outlet",6,6,6,"T 2 10","Gazın kullanıcı hattına geçtiği arayüzdür.","Eğitim çiziminde kullanıcı hattını ve alarm durumunu bul."]],[3,"Akış var ama düşük oksijen uyarısı yanıyor. Ne yaparsın?","Ekibe bildirip yedek sürecini izlerim","Akışa bakarak yeterli sayarım",0,"Akış miktarı oksijen yüzdesini doğrulamaz."],
 ["Neden açık alevden uzak durulur?","Ölçüm süresi uzar","Oksijen yanmayı hızlandırır",1,"Oksijence zengin ortam yangının şiddetini artırabilir."]))
];

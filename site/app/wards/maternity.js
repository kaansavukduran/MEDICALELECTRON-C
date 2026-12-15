import {ward,instrument as device} from "./catalog.js";
export default [
ward(3,"yenidogan","Yenidoğan",
device("kuvoz","Bebek küvözü",[["Yenidoğan yoğun bakım","Bebeğin çevresindeki sıcaklık ve nemi düzenler."],["Yenidoğan izlem","Isı kaybının azaltılmasını destekler."]],[
 ["Tekerlekli kaide","cart",96,17,67,null,"Taşıyıcıyı ve hazneyi dengeler.","Simülasyondaki yerleşimi ve sabitlik göstergesini incele."],
 ["Çevre kontrol birimi","rack",74,66,52,"T 1","Hazne havasının koşullarını düzenleyen alt sistemleri içerir.","Hava sıcaklığıyla cilt sıcaklığı göstergelerini ayırt et."],
 ["Yatak tablası","pad",95,11,63,"T 2","Yalıtılmış iç ortamda destek yüzeyi sağlar.","Maket üzerinde yatak ve hava açıklıklarının konumunu bul."],
 ["Saydam kabin","canopy",91,44,60,"T 3","Çevreyle ısı alışverişini sınırlar.","Modelde kapak açık uyarısını bul. Klinikte bu uyarıyı sorumlu ekip hemen değerlendirir."],
 ["İzlem paneli","meter",32,18,5,"F 2 0 19","Ölçüm, hedef ve uyarı bilgilerini sunar.","Sanal kayıtta hedefle güncel ölçümü karşılaştır."]],[5,"İki sıcaklık göstergesi","Sensörler farklı bölgelerin sıcaklığını gösterir."],
 "Küvöz yenidoğana özgü güvenlik ve izlem işlevleri taşır."),
device("fototerapi","Fototerapi cihazı",[["Yenidoğan servisi","Seçilmiş sarılık olgularında ışıkla tedaviyi destekler."],["Yenidoğan yoğun bakım","Ekip gözetiminde kontrollü ışık sunar."]],[
 ["Hareketli taban","cart",62,14,70,null,"Işık başlığını dengeler.","Örnek düzende destek alanını ve sabitlemeyi kontrol et."],
 ["Taşıyıcı sütun","column",11,126,11,"T 1 0 -25","Işık panelini belirlenen konumda tutar.","Eğitim çiziminde panel konumunun ölçüm alanını nasıl etkilediğini incele."],
 ["Mavi ışık paneli","bluebar",55,11,66,"F 2 0 55","Uygun dalga boyundaki ışık bilirubinin dönüşümünü destekler.","Klinikte yetkili ekip uygulama öncesi ışık ölçümünü ve koruma kontrollerini yapar."],
 ["Durum göstergesi","meter",21,12,3,"R 2 0 29","Çalışma durumunu ve süreyi gösterir.","Süre kaydıyla ışık şiddeti ölçümünü ayrı değerlendir."]],[3,"Parlaklık ve ışınım","Gözle parlaklık değerlendirmesi ışınım ölçümünün yerini tutmaz."],
 "Fototerapinin hedefi ışığa duyarlı dönüşümdür."),
device("radyant","Radyant ısıtıcı",[["Doğum salonu","Açık bakım alanında ışınımla ısı sağlar."],["Yenidoğan bakımı","Ekibin bebeğe erişmesi gereken değerlendirmeleri destekler."]],[
 ["Tekerlekli gövde","cart",70,15,85,null,"Açık platformu taşır.","Örnek düzende sabitliği kontrol et."],
 ["Arka sütun","column",14,164,14,"T 1 0 -33","Isı kaynağını yatağın üzerinde tutar.","Kaynak ile yatak arasındaki görüş hattını bul."],
 ["Açık yatak","pad",65,15,75,"F 2 0 -8","Bakım yüzeyine doğrudan erişim sağlar.","Açık yatak ile kapalı küvöz ortamını karşılaştır."],
 ["Isıtıcı başlık","heater",48,17,62,"F 2 0 71","Kızılötesi ışınımla ısı aktarır.","Sanal düzende ısıtma göstergesi ile ölçülen sıcaklığı ayır."],
 ["Sensör paneli","meter",22,16,6,"F 2 0 35","Geri bildirim sinyalini gösterir.","Modelde sensör temas uyarısını bul. Klinikte bu uyarıyı yetkili ekip hemen değerlendirir."]],[5,"Sensörün teması bozulursa","Temas kaybı ölçümün temsil ettiği sıcaklığı değiştirebilir."],
 "Radyant ısı transferi kapalı hava haznesi gerektirmez.")),
ward(3,"dogum","Kadın doğum",
device("nst","NST cihazı",[["Kadın doğum","Fetal kalp hızını zaman içinde kaydeder."],["Gebelik izlem","Hareket işaretleri ve rahim aktivitesiyle ilişkiyi gösterir."]],[
 ["Kayıt konsolu","case",41,14,28,null,"Ölçümleri ortak zaman çizelgesinde toplar.","Örnek kaydın kimlik ve saatini kontrol et."],
 ["Ultrason algılayıcısı","disk",9,4,9,"T 1 -10","Doppler sinyalinden fetal kalp hızının tahminini sağlar.","Anne nabzıyla karışma olasılığını açıkla. Klinikte sinyal kaynağını ekip doğrular."],
 ["Toko algılayıcısı","disk",10,5,10,"T 1 10","Rahim aktivitesindeki göreli değişimleri algılar.","İki kanalı etiketlerine göre ayır."],
 ["Çift izli gösterge","wave",31,10,2,"F 1","Kalp hızı ve rahim aktivitesini zamanla gösterir.","Sinyal kaybı işaretlerini bul. Klinik yorumu uzman yapar."]],[4,"Kayıtta boşluk","Kayıp sinyal tek başına fizyolojik durumu göstermez. Klinikte ekip boşluğu hemen değerlendirir."],
 "Dış toko algılayıcısı göreli mekanik değişimi kaydeder."),
device("fetaldoppler","Fetal Doppler",[["Gebelik takibi","Harekete bağlı ultrason frekans değişimini algılar."],["Obstetri","Yetkili değerlendirmede kalp hızı tahminine yardım eder."]],[
 ["El ünitesi","case",8,15,4,null,"Doppler sinyalini işler.","Eğitim ekranında hasta bilgisi ve sinyal durumunu kontrol et."],
 ["Ultrason probu","probe",4,4,13,"R 1","Gönderilen sesin hareketli yapılardan dönüşünü algılar.","Örnek kayıttaki sinyalin olası kaynaklarını sırala. Klinikte kaynağı yetkili ekip doğrular."],
 ["Hız ekranı","meter",6,5,1,"F 1 0 3","Hesaplanan hızı gösterir.","Anlık değerin uzun süreli izlemden farkını açıkla."]],[3,"Birbirine yakın iki ritim","Anneye ait sinyal algılanabilir. Tek sayı güvence sağlamaz."],
 "NST zaman içindeki değişimleri birden fazla bilgiyle birlikte gösterir."))
];

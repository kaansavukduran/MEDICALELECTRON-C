import {ward,instrument as device} from "./catalog.js";
export default [
ward(3,"yenidogan","Yenidoğan",
device("kuvoz","Bebek küvözü",[["Yenidoğan yoğun bakım","Bebeğin çevresindeki sıcaklık ve nemi düzenler."],["Yenidoğan izlem","Isı kaybının azaltılmasını destekler."]],[
 ["Tekerlekli kaide","cart",96,17,67,null,"Taşıyıcıyı ve hazneyi dengeler.","Simülasyondaki yerleşimi ve sabitlik göstergesini incele."],
 ["Çevre kontrol birimi","rack",74,66,52,"T 1","Hazne havasının koşullarını düzenleyen alt sistemleri içerir.","Hava sıcaklığıyla cilt sıcaklığı göstergelerini ayırt et."],
 ["Yatak tablası","pad",95,11,63,"T 2","Yalıtılmış iç ortamda destek yüzeyi sağlar.","Maket üzerinde yatak ve hava açıklıklarının konumunu bul."],
 ["Saydam kabin","canopy",91,44,60,"T 3","Çevreyle ısı alışverişini sınırlar.","Kapak açık uyarısını fark et ve sorumlu ekibe bildir."],
 ["İzlem paneli","meter",32,18,5,"F 2 0 19","Ölçüm, hedef ve uyarı bilgilerini sunar.","Sanal kayıtta hedefle güncel ölçümü karşılaştır."]],[5,"Hava ve cilt göstergeleri farklı. Önce neyi okursun?","Sensör etiketini","Yalnız büyük sayıyı",0,"Sensörler farklı bölgelerin sıcaklığını gösterir."],
 ["Laboratuvar inkübatörüyle aynı amaçta mı?","Evet","Hayır",1,"Küvöz yenidoğana özgü güvenlik ve izlem işlevleri taşır."]),
device("fototerapi","Fototerapi cihazı",[["Yenidoğan servisi","Seçilmiş sarılık olgularında ışıkla tedaviyi destekler."],["Yenidoğan yoğun bakım","Ekip gözetiminde kontrollü ışık sunar."]],[
 ["Hareketli taban","cart",62,14,70,null,"Işık başlığını dengeler.","Örnek düzende destek alanını ve sabitlemeyi kontrol et."],
 ["Taşıyıcı sütun","column",11,126,11,"T 1 0 -25","Işık panelini belirlenen konumda tutar.","Eğitim çiziminde panel konumunun ölçüm alanını nasıl etkilediğini incele."],
 ["Mavi ışık paneli","bluebar",55,11,66,"F 2 0 55","Uygun dalga boyundaki ışık bilirubinin dönüşümünü destekler.","Gerçek uygulama öncesi yetkili ekibin ışık ölçümü ve koruma kontrollerini doğrula."],
 ["Durum göstergesi","meter",21,12,3,"R 2 0 29","Çalışma durumunu ve süreyi gösterir.","Süre kaydıyla ışık şiddeti ölçümünü ayrı değerlendir."]],[3,"Panel yanıyor. Işık düzeyi yeterli sayılır mı?","Parlaksa evet","Uygun ölçüm gerekir",1,"Gözle parlaklık değerlendirmesi ışınım ölçümünün yerini tutmaz."],
 ["Bu modelin ana çıktısı nedir?","Mavi ışık","Isıtılmış hava",0,"Fototerapinin hedefi ışığa duyarlı dönüşümdür."]),
device("radyant","Radyant ısıtıcı",[["Doğum salonu","Açık bakım alanında ışınımla ısı sağlar."],["Yenidoğan bakımı","Ekibin bebeğe erişmesi gereken değerlendirmeleri destekler."]],[
 ["Tekerlekli gövde","cart",70,15,85,null,"Açık platformu taşır.","Örnek düzende sabitliği kontrol et."],
 ["Arka sütun","column",14,164,14,"T 1 0 -33","Isı kaynağını yatağın üzerinde tutar.","Kaynak ile yatak arasındaki görüş hattını bul."],
 ["Açık yatak","pad",65,15,75,"F 2 0 -8","Bakım yüzeyine doğrudan erişim sağlar.","Açık yatak ile kapalı küvöz ortamını karşılaştır."],
 ["Isıtıcı başlık","heater",48,17,62,"F 2 0 71","Kızılötesi ışınımla ısı aktarır.","Sanal düzende ısıtma göstergesi ile ölçülen sıcaklığı ayır."],
 ["Sensör paneli","meter",22,16,6,"F 2 0 35","Geri bildirim sinyalini gösterir.","Sensör temas uyarısını hemen yetkili ekibe ilet."]],[5,"Sensör temas uyarısı var. Neye güvenilmez?","Geri bildirim ölçümüne","Cihazın kimlik etiketine",0,"Temas kaybı ölçümün temsil ettiği sıcaklığı değiştirebilir."],
 ["Küvözden temel farkı nedir?","Sesle ölçüm yapar","Açık alanda ısı aktarır",1,"Radyant ısı transferi kapalı hava haznesi gerektirmez."])),
ward(3,"dogum","Kadın doğum",
device("nst","NST cihazı",[["Kadın doğum","Fetal kalp hızını zaman içinde kaydeder."],["Gebelik izlem","Hareket işaretleri ve rahim aktivitesiyle ilişkiyi gösterir."]],[
 ["Kayıt konsolu","case",41,14,28,null,"Ölçümleri ortak zaman çizelgesinde toplar.","Örnek kaydın kimlik ve saatini kontrol et."],
 ["Ultrason algılayıcısı","disk",9,4,9,"T 1 -10","Doppler sinyalinden fetal kalp hızının tahminini sağlar.","Anne nabzıyla karışma olasılığını ekibe bildir."],
 ["Toko algılayıcısı","disk",10,5,10,"T 1 10","Rahim aktivitesindeki göreli değişimleri algılar.","İki kanalı etiketlerine göre ayır."],
 ["Çift izli gösterge","wave",31,10,2,"F 1","Kalp hızı ve rahim aktivitesini zamanla gösterir.","Sinyal kaybı işaretlerini bul. Klinik yorumu uzman yapar."]],[4,"İzde boşluk var. Ne söylenebilir?","Kesin kalp durması","Sinyal kalitesi doğrulanmalı",1,"Kayıp sinyal tek başına fizyolojik durumu göstermez. Ekibe hemen bildir."],
 ["Toko kanalı hangisini izler?","Rahim aktivitesini","Fetal kalp hızını",0,"Dış toko algılayıcısı göreli mekanik değişimi kaydeder."]),
device("fetaldoppler","Fetal Doppler",[["Gebelik takibi","Harekete bağlı ultrason frekans değişimini algılar."],["Obstetri","Yetkili değerlendirmede kalp hızı tahminine yardım eder."]],[
 ["El ünitesi","case",8,15,4,null,"Doppler sinyalini işler.","Eğitim ekranında hasta bilgisi ve sinyal durumunu kontrol et."],
 ["Ultrason probu","probe",4,4,13,"R 1","Gönderilen sesin hareketli yapılardan dönüşünü algılar.","Örnek kayıttaki sinyalin kaynağını yetkili ekiple doğrula."],
 ["Hız ekranı","meter",6,5,1,"F 1 0 3","Hesaplanan hızı gösterir.","Anlık değerin uzun süreli izlemden farkını açıkla."]],[3,"Ekran değeri anne nabzına benziyor. Ne gerekir?","Sinyal kaynağının doğrulanması","Doğrudan fetal diye kaydetmek",0,"Anneye ait sinyal algılanabilir. Tek sayı güvence sağlamaz."],
 ["NST ile farkı nedir?","Aynı çok kanallı kayıt","Burada anlık değerlendirme öne çıkar",1,"NST zaman içindeki değişimleri birden fazla bilgiyle birlikte gösterir."]))
];

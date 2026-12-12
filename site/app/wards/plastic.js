import {ward,instrument as device} from "./catalog.js";

export const plastic = ward(3,"estetik","Estetik ve plastik cerrahi",
device("lup","Cerrahi lup",[["Estetik cerrahi","İnce yüzey ayrıntılarını büyütür."],["Rekonstrüktif cerrahi","İki gözle büyütülmüş görüş, derinlik algısını destekler."]],[
 ["Gözlük çerçevesi","spectacles",14,4.8,1,null,"İki optik yolu gözlerin önünde taşır.","Çerçevedeki gevşekliği ve görüşü engelleyen izleri ara."],
 ["Sol optik tüp","loupe",2.6,2.6,4,"F 1 -3","Sol göz için büyütülmüş görüntü oluşturur.","Sol görüntüdeki ayrıntının sağda da net göründüğünü kontrol et."],
 ["Sağ optik tüp","loupe",2.6,2.6,4,"F 1 3","Sağ görüntüyü sol görüntüyle birlikte izlemeyi sağlar.","İki görüntü birleşmiyorsa cihazı hazır sayma."],
 ["Taşıyıcı bant","headband",13,4.8,12,"B 1","Çerçevenin konumunu korur.","Sanal kontrolde bandın ve bağlantı uçlarının bütünlüğünü incele."]],[3,"Deneme desenini çift görüyorsun. Ne yaparsın?","Hizayı kontrol ettiririm","Işığı artırırım",0,"İki optik eksenin uyumsuzluğu çift görüntüye yol açabilir."],
 ["Büyütme arttığında görüş alanı genellikle nasıl değişir?","Genişler","Daralır",1,"Benzer optik düzenlerde ayrıntı büyürken tek bakışta görülen alan küçülür."]),
device("baslambasi","Cerrahi baş lambası",[["Estetik cerrahi","Bakış yönüne yakın bir noktadan aydınlatma sağlar."],["KBB","Dar görüş alanlarında ek aydınlatmayı destekler."]],[
 ["Baş bandı","headband",19,4,20,null,"Lamba grubunu başta taşır.","Maket üzerindeki bant ve tokaların sağlamlığını incele."],
 ["Açı mafsalı","arm",3,3,2,"F 1","Işık başlığının açısını korur.","Mafsalın hedefi sabit tutabildiğini deneme yüzeyinde değerlendir."],
 ["Işık başlığı","beam",4,4,5,"F 2","Işığı belirli bir alana toplar.","Sanal ışık açılınca görüş alanının aydınlanmasını izle."],
 ["Enerji modülü","case",8,4,3,"B 1","Aydınlatma için enerji sağlar.","Hazırlık kaydında şarj durumunu ve yedek aydınlatmayı kontrol et."]],[2,"Işık yanıyor ama aydınlık nokta kayıyor. Neyi incelersin?","Şarj yüzdesini","Açı mafsalını",1,"Yön değişirken parlaklığın sabit kalması mekanik sabitlemeyi düşündürür."],
 ["Işık aralıklı kesiliyor. Hazır sayılır mı?","Hayır, yedek ve teknik kontrol gerekir","Evet, şarj simgesi yeterli",0,"Şarj göstergesi kesintisiz ışık çıkışını garanti etmez."]),
device("kumpas","Dijital ölçüm kumpası",[["Plastik cerrahi","Planlama modelindeki iki nokta arasındaki mesafeyi gösterir."],["Protez atölyesi","Bir parçanın dış ölçüsünü çizimdeki değerle karşılaştırmaya yarar."]],[
 ["Ölçüm rayı","ruler",21,2,.7,null,"Sürgünün doğrusal hareketi için referans oluşturur.","Eğitim modelinde ölçeğin ve yüzeyin temizliğine bak."],
 ["Sabit çene","jaw",1.3,4,.7,"T 1 -9.6","Mesafenin ilk referans yüzeyini oluşturur.","Kenarın hasarsız olduğunu doğrula."],
 ["Hareketli çene","jaw",1.3,4,.7,"T 1 -2","İkinci referans noktasını belirler.","Boşluk kapandığında sıfır göstergesini kontrol et."],
 ["Sayısal gösterge","meter",5,2.5,1.2,"F 1 -2 .26","Aradaki mesafeyi seçilen birimle gösterir.","Örnek kayıt 18 mm. Aynı uzunluğu santimetreyle ifade et."]],[4,"18 mm hangi değere eşittir?","1,8 cm","18 cm",0,"Bir santimetre on milimetredir."],
 ["Kapalı çenelerde gösterge sıfırdan farklı. Ne yaparsın?","Değeri olduğu gibi aktarırım","Ölçümü bekletip referansı kontrol ederim",1,"Başlangıçtaki sapma diğer ölçümleri de etkiler."]),
device("yuztarayici","3B yüz tarayıcı",[["Estetik cerrahi","Yüzeyin üç boyutlu biçimini planlama için kaydeder."],["Rekonstrüksiyon","Aynı referanslarla alınmış yüzey kayıtlarını karşılaştırmaya yardım eder."]],[
 ["Denge tabanı","base",45,5,34,null,"Optik sistemi sabit bir referansta tutar.","Sanal tarama alanının hareket etmediğini kontrol et."],
 ["Taşıyıcı sütun","column",7,40,7,"T 1","Kamera grubunun yüksekliğini korur.","Kayıtlar arasında bakış yüksekliğinin etkisini düşün."],
 ["Kamera kirişi","arm",56,7,7,"T 2","İki kameranın birbirine göre konumunu korur.","Örnek kalibrasyon kaydının cihaza ait olduğunu kontrol et."],
 ["Sol kamera","lens",6,6,5,"F 3 -22","Yüzeyi birinci açıdan kaydeder.","Yalnızca izinli eğitim verisi kullan. Yüz görüntüsü kimlik bilgisi taşıyabilir."],
 ["Sağ kamera","lens",6,6,5,"F 3 22","İkinci açıdan derinlik hesabına katkı verir.","Kurgusal ağ modelinde iki kameranın da göremediği boşlukları ara."]],[5,"Yüzey ağında boşluk var. Bu ne anlama gelebilir?","Kesin doku kaybı","Eksik optik kayıt",1,"Gölge veya görüş engeli yüzey örneklerini eksiltebilir."],
 ["Bu tarayıcı doğrudan neyi gösterir?","Dış yüzeyi","Kemik yoğunluğunu",0,"Optik yüzey kaydı iç yapıların yoğunluğunu ölçmez."]));

export const skin = ward(1,"dermatoloji","Dermatoloji",
device("dermatoskop","Dermatoskop",[["Dermatoloji","Cilt yüzeyindeki renk ve yapı ayrıntılarını büyütür."],["İzlem","Aynı bölgenin kayıtlarını zaman içinde karşılaştırmaya yardımcı olur."]],[
 ["Pil sapı","grip",3,12,3,null,"Başlığa enerji sağlar.","Sanal örnekte aydınlatmayı değiştir. Görüş alanını karşılaştır."],
 ["Optik başlık","lens",6,6,4,"T 1","Gözlenen alanın büyütülmüş görüntüsünü verir.","Bulanıklıkta önce optik yüzeyde iz olup olmadığını kontrol et."],
 ["Polarizasyon filtresi","polar",5,5,.4,"F 2","Yüzey yansımasının bir kısmını azaltır.","İki örnek görüntünün aynı ışık kipinde alınıp alınmadığını karşılaştır."],
 ["Temas plakası","glass",4,4,.3,"F 3","Ön optik yüzeyi koruyan saydam arayüzdür.","Gerçek temastan önce cihazın uygun yeniden işleme kaydını doğrulamak gerekir."]],[3,"Parlama değişmiş. Kaydın hangi özelliğine bakarsın?","Filtre kipine","Pil kapağına",0,"Polarizasyon yansımayı değiştirir."],
 ["Tek görüntü kesin tanı için yeterli mi?","Evet","Hayır",1,"Klinik öykü, uzman değerlendirmesi ve gerektiğinde ek incelemeler gerekir."]),
device("woods","Wood lambası",[["Dermatoloji","Bazı yüzey özelliklerinin uzun dalga ultraviyole altında görünürlüğünü değiştirir."],["Pigment değerlendirmesi","Pigment farklılıklarının sınırlarını değerlendirmeye yardım edebilir."]],[
 ["Tutma sapı","grip",4,13,4,null,"İnceleme başlığını taşır.","Şemadaki hasar kontrolünü incele. Bu model ışınım üretmez."],
 ["Lamba gövdesi","case",16,12,5,"T 1","Optik elemanları bir arada tutar.","Işık güvenliği için üretici talimatları ve göz koruması gereksinimini kontrol et."],
 ["Optik filtre","polar",11,11,.8,"F 2","Çıkan ışığın tayfını sınırlar.","Kurgusal kayıtta yüzey kalıntılarının görünümü etkileyebileceğini hatırla."]],[3,"Parlak bir iz tek başına tanı sağlar mı?","Evet","Hayır",1,"Kozmetik ürünler ve farklı yüzey maddeleri de ışıldayabilir."],
 ["Filtrenin görevi nedir?","Dalga boylarını seçmek","Kayıt tarihini eklemek",0,"Filtre ışığın hangi dalga boylarının geçeceğini sınırlar."]),
device("trikoskop","Dijital trikoskop",[["Saç hastalıkları","Saç tellerini ve saçlı deriyi büyüterek gösterir."],["Takip","Aynı alandaki görüntülerin zamanla karşılaştırılmasını sağlar."]],[
 ["Kamera gövdesi","case",5,5,11,null,"Optik görüntüyü sayısal kayda dönüştürür.","Eğitim görüntüsünde netliği ve kayıt bölgesini kontrol et."],
 ["Büyütme merceği","lens",4,4,3,"F 1","Küçük yüzey ayrıntılarını görünür kılar.","Ölçek çizgileri farklı iki kaydın neden doğrudan karşılaştırılamayacağını düşün."],
 ["Mesafe halkası","ring",4,4,1,"F 2","Başlıkla yüzey arasındaki mesafeyi tekrarlanabilir kılar.","Aynı başlık ve aynı büyütmeyle alınan kayıtları eşleştir."],
 ["İzleme ekranı","scan",6,4,.6,"B 1","Görüntü kadrajını ve netliğini gösterir.","Kurgusal örnekte tarih ve bölge etiketini doğrula."]],[2,"Büyütme farkı neyi etkiler?","Kayıt tarihini","Görüntüdeki alanı",1,"Kadraj değişince aynı sayıda piksel farklı fiziksel uzunlukları temsil edebilir."],
 ["Takip için en anlamlı eşleşme hangisi?","Aynı bölge ve ölçek","Aynı dosya boyutu",0,"Dosya boyutu fiziksel görüntü alanını belirtmez."]));

export const micro = ward(2,"mikrocerrahi","Mikrocerrahi",
device("cerrahimikroskop","Ameliyat mikroskobu",[["Mikrocerrahi","Küçük yapıların büyütülmüş üç boyutlu görünümünü sağlar."],["Göz cerrahisi","Hassas optik ayrıntıları izlemeye yardım eder."]],[
 ["Tekerlekli taban","cart",64,14,64,null,"Optik kolu dengede tutar.","Sanal hazırlıkta hareket ve sabitleme göstergelerini ayırt et."],
 ["Dikey taşıyıcı","column",14,125,14,"T 1 -18","Kolun ağırlığını tabana aktarır.","Sanal sistemin taşıyıcı bağlantılarını bul."],
 ["Denge kolu","arm",78,14,14,"T 2 26","Optik başlığın konumunu korur.","Örnek görüntü kayıyorsa kol ve başlık kararlılığını sorgula."],
 ["Optik başlık","case",26,30,26,"F 3 25 -8","Görüntüyü iki optik yola dağıtır.","Başlıktaki görüntü netliğini örnek desenle karşılaştır."],
 ["Objektif","disk",18,10,18,"D 4","Çalışma alanından gelen ışığı toplar.","Modelde objektifin görüş yönünü bul."],
 ["Çift gözlem tüpü","binocular",18,9,14,"F 4 0 8","İki gözle derinlik algısını destekler.","Gözlem deseninde tek ve çift görüntü farkını değerlendir."]],[3,"Başlık kendiliğinden konum değiştiriyor. Hazır mı?","Hayır, kontrol gerekir","Evet, görüntü netse yeterli",0,"Kararlı konum ve optik netlik ayrı kontrollerdir."],
 ["Derinlik algısına ne katkı verir?","Taban rengi","İki gözlem yolu",1,"İki açıdan gelen görüntüler uzamsal algıyı destekler."]),
device("mikropenset","Mikro penset",[["Mikrocerrahi","Öğrenme düzeneğindeki ince parçaların kontrollü tutulmasını sağlar."],["Plastik cerrahi","Hassas kavrama gerektiren işlerde kullanılır."]],[
 ["Yaylı gövde","spring",2,.7,9,null,"Esnek kolların başlangıç konumuna dönmesini sağlar.","Büyütülmüş modelde iki kolun simetrisini incele."],
 ["Sol tutucu uç","tip",.3,.45,3,"F 1 -.8","Birinci kavrama yüzeyini taşır.","Eğitim görüntüsünde yüzey bütünlüğünü kontrol et."],
 ["Sağ tutucu uç","tip",.3,.45,3,"F 1 .8","Karşı yüzeyle birlikte kavramayı sağlar.","İki ucun aynı hizada olup olmadığını karşılaştır."]],[2,"Uçlardan biri eğri görünüyor. Ne yapılır?","Kullanımdan ayırıp bildir","Kullanıma hazır say",0,"Hizası bozuk uçlar düzensiz kavramaya neden olabilir."],
 ["Yaylı bölüm hangi işlevi destekler?","Görüntü büyütme","Kolların geri dönüşü",1,"Elastik gövde şekil değişiminden sonra geri döner."]),
device("mikroportegu","Mikro portegü",[["Mikrocerrahi","Küçük dikiş iğnelerini tutan araçtır."],["Rekonstrüktif cerrahi","Küçük alanda kontrollü tutuş sağlar."]],[
 ["Esnek sap","spring",2.4,1,10,null,"El hareketini kavrama grubuna iletir.","Örnek kontrolde sapın simetrisine ve bütünlüğüne bak."],
 ["Eklem bölgesi","joint",2.4,1,1.6,"F 1","Sap hareketini çenelerin hareketine dönüştürür.","Görüntüdeki bağlantı eksenini bul."],
 ["Kavrama çeneleri","clamp",1.4,.65,2.2,"F 2","Tutuşu sağlayan karşılıklı yüzeylerdir.","Aşınma işaretlerini ve yüzeylerin hizasını değerlendir."]],[3,"Çene yüzeyinde aşınma var. Hangi işlev etkilenebilir?","Aydınlatma","Tutuş",1,"Temas yüzeyindeki bozukluk kavramayı zayıflatabilir."],
 ["Eklem neyi iletir?","Hareketi","Işığı",0,"Eklem sap ile çeneler arasındaki mekanik bağlantıdır."]));

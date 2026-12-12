import {ward,instrument as device} from "./catalog.js";
export default [
ward(3,"dis","Diş hekimliği",
device("disuniti","Diş üniti",[["Diş polikliniği","Hasta koltuğunu ve çalışma araçlarını bir araya getirir."],["Ağız cerrahisi","Erişim ve aydınlatmayı destekler."]],[
 ["Zemin plakası","base",74,11,111,null,"Koltuğu ve ekipman yükünü taşır.","Sanal yerleşimde ayak ve hareket boşluğunu incele."],
 ["Yükseltici","column",33,42,46,"T 1","Koltuk yüksekliğini destekler.","Hareket alanında engel olup olmadığını kontrol et."],
 ["Hasta koltuğu","chair",64,78,100,"T 2","Sırt ve oturma desteği sağlar.","Maket üzerinde sıkışma riski olan kenarları bul."],
 ["Yan konsol","console",28,22,39,"R 2 0 9","Bağlı araçların durum bilgilerini sunar.","Temizlik kaydıyla araç hazırlık durumunu eşleştir."]],[2,"Kablo koltuk hareket yolunda. Ne yapılır?","Hareket bekletilir","Konum değişimine devam edilir",0,"Hareketli eklem kabloyu sıkıştırabilir."],
 ["Araç durumunu nereden kontrol edersin?","Döşemeden","Konsoldan",1,"Konsol bağlı araçların durumunu gösterir."]),
device("dentalrontgen","Dental röntgen",[["Diş hekimliği","Diş ve çevresindeki sert dokuları görüntüler."],["Endodonti","Kök yapısının incelenmesini destekler."]],[
 ["Hareketli kaide","cart",66,12,78,null,"Bu taşınabilir modeli dengeler.","Eğitim sahnesinde konum ve sabitlik işaretlerini bul."],
 ["Destek sütunu","column",12,134,12,"T 1 0 -26","Başlığı taşıyan kolu destekler.","Koldaki hareket boşluğunu incele."],
 ["Mafsallı kol","arm",11,14,54,"F 2 0 50","Başlığın bölgeye göre hizalanmasını sağlar.","Örnek istemdeki diş ve taraf bilgisini denetle."],
 ["Başlık","tubehead",23,32,28,"F 3","X ışını kaynağını barındırır.","Sanal alanda yön işaretini bul. Gerçek işlem radyoloji güvenlik kurallarına tabidir."]],[3,"İstemdeki diş numarası kayıtla uyuşmuyor. Ne seçersin?","Tahmini tarafı","Doğrulama için beklemeyi",1,"Diş numarası ve taraf istemle eşleşmelidir."],
 ["Hangi enerji görüntü oluşturur?","X ışını","Ses dalgası",0,"Dental röntgen iyonlaştırıcı ışınım kullanır."]),
device("detartraj","Ultrasonik diş taşı temizleyici",[["Periodontoloji","Titreşen uçla diş taşı uzaklaştırılmasına yardım eder."],["Ağız sağlığı","Profesyonel bakımda mineralize birikintiler için kullanılır."]],[
 ["Kontrol ünitesi","dial",22,11,18,null,"Dönüştürücüye elektriksel sinyal sağlar.","Sanal cihaz ve el parçası uyumluluğunu kontrol et."],
 ["El parçası","grip",3,13,3,"T 1 7","Dönüştürücü titreşimini uca aktarır.","Eğitim modelinde gövde ve çalışma ucunu ayırt et."],
 ["Titreşim ucu","rod",.7,4,.7,"T 2","Mekanik titreşimin iletildiği uçtur.","Aşınma işareti ve yeniden işleme kaydını incele."],
 ["Sıvı haznesi","bottle",8,16,8,"T 1 -5","Bu modelin sıvı beslemesini taşır.","Sanal akış uyarısını ilgili ekibe bildir."]],[3,"Uçta hasar işareti var. Ne yapılır?","Kullanımdan ayrılır","Güç artırılır",0,"Hasarlı uçta hareket ve bütünlük güvenilir değildir."],
 ["Bu cihazın ultrason ile işlevi nedir?","Görüntülemek","Mekanik titreşim aktarmak",1,"Dönüştürücü uçta mekanik hareket sağlar."])),
ward(3,"goz","Göz",
device("tonometre","Temassız tonometre",[["Göz polikliniği","Göz içi basıncını dolaylı yoldan tahmin eder."],["Glokom takibi","Seri ölçümlerin değerlendirilmesine yardım eder."]],[
 ["Taban","base",33,6,47,null,"Optik grubun referans düzlemini taşır.","Sanal cihazda hareketli bölümün yönünü bul."],
 ["Ölçüm başlığı","case",25,37,25,"T 1 0 -8","Hava darbesiyle oluşan kornea yanıtını algılar.","Görüntüdeki hizalama ve kalite işaretlerini ayırt et."],
 ["Alın ve çene desteği","chin",25,36,10,"T 1 0 16","Baş konumunu tekrarlanabilir tutar.","Temas yüzeylerinin temizlik kaydını kontrol et."],
 ["Sonuç ekranı","meter",20,13,4,"B 2 0 7","Sağ ve sol göz değerlerini ayrı sunar.","Göz tarafı, ölçüm kalitesi ve birimi birlikte doğrula."]],[4,"Sol göz değeri sağ sütuna yazılmış. Ne yaparsın?","Tarafı kaynaktan doğrularım","Değerleri ortalarım",0,"Gözler ayrı değerlendirilir."],
 ["Tek yüksek sonuç glokom tanısı koydurur mu?","Evet","Hayır",1,"Tanı göz hekimi değerlendirmesi ve ek bulgular gerektirir."]),
device("biyomikroskop","Biyomikroskop (yarık lamba)",[["Göz muayenesi","Ön segment yapılarının büyütülmüş görüntüsünü sağlar."],["Kornea kliniği","İnce bir ışık kesitiyle yüzey ve derinlik değerlendirilir."]],[
 ["Kayar tabla","base",43,6,45,null,"Optik birimleri destekler.","Sanal modelde gözlemci ve hasta tarafını ayır."],
 ["Hasta desteği","chin",29,35,9,"T 1 0 16","Başın sabit durmasına yardım eder.","Temas yüzeylerinin uygunluğunu kontrol et."],
 ["Aydınlatma kolonu","lamp",8,32,8,"T 1 -13 -2","Dar bir ışık demeti oluşturur.","Örnek görüntüde ışık kesiti ile büyütmeyi karşılaştır."],
 ["Mikroskop gövdesi","column",9,28,9,"T 1 3 -6","Gözlem optiğini taşır.","Optik gövdenin baktığı yönü takip et."],
 ["Gözlem optiği","lens",12,10,14,"B 4 0 8","Görüntüyü büyüterek gözlemciye iletir.","Bulanıklıkta mercek yüzeyini ve odak durumunu değerlendir."]],[3,"Işık çizgisi genişledi. Neyi kontrol edersin?","Tabla rengini","Yarık açıklığını",1,"Açıklık ışık kesitinin genişliğini belirler."],
 ["Çene desteği ne sağlar?","Konum tutarlılığı","Görüntü kaydı",0,"Hareket azaldığında aynı bölgeyi incelemek kolaylaşır."]),
device("otorefraktometre","Otorefraktometre",[["Göz polikliniği","Gözün kırma kusurunu nesnel olarak tahmin eder."],["Optik değerlendirme","Öznel muayene için başlangıç verisi sunar."]],[
 ["Hareket tablası","base",32,6,48,null,"Başlığın hizalanmasına yardım eder.","Eğitim maketinde hareket eksenini bul."],
 ["Optik analizör","case",26,37,25,"T 1 0 -8","Gözden dönen ışığı çözümleyerek kırma değerini tahmin eder.","Örnek kayıtta sabitleme uyarısını kontrol et."],
 ["Hedef penceresi","lens",9,9,5,"F 2 0 6","Bakış hedefi ve ölçüm yolu sağlar.","Hedef netliğiyle ölçüm güvenilirliğini ayrı değerlendir."],
 ["Hasta desteği","chin",26,36,9,"T 1 0 16","Çene ve alın konumunu destekler.","Kurgusal raporda göz tarafını doğrula."],
 ["Değer ekranı","meter",21,13,4,"B 2 0 4","Küre, silindir ve eksen değerlerini listeler.","Diyoptri ile dereceyi ayırt et."]],[5,"Cihazın çıktısı tek başına reçete midir?","Hayır","Evet",0,"Reçete için klinik ve öznel değerlendirme gerekir."],
 ["Eksen hangi birimle ifade edilir?","Diyoptri","Derece",1,"Eksen bir açıyı, diyoptri optik gücü ifade eder."])),
ward(3,"kbb","KBB",
device("odyometre","Odyometre",[["Odyoloji","Farklı frekanslarda işitme eşiklerini araştırır."],["İş sağlığı","İşitmenin zaman içindeki değişimini izlemeyi destekler."]],[
 ["Ses üreteci","console",37,13,28,null,"Kontrollü işitsel uyaran oluşturur.","Sanal cihazın kalibrasyon kaydını kontrol et."],
 ["Kulaklık","phones",18,22,9,"T 1 -8","Uyaranı ilgili kulağa iletir.","Kanal işaretlerini ve kulak tarafını karşılaştır."],
 ["Yanıt düğmesi","button",6,4,10,"T 1 11","Kişinin yanıt zamanını kayda taşır.","Örnek grafikte yanıt simgesini bul."]],[2,"Sağ ve sol kanal eşleşmesi şüpheli. Ne yaparsın?","Kaydı ters çeviririm","Eşleşmeyi doğrulatırım",1,"Yanlış taraf işitme grafiğinin yorumunu değiştirir."],
 ["Frekans ekseni hangi birimdedir?","Hz","Saniye",0,"Hertz saniyedeki çevrim sayısını gösterir."]),
device("timpanometre","Timpanometre",[["KBB","Orta kulak sisteminin akustik davranışını değerlendirir."],["Çocuk odyolojisi","Kulak zarı hareketliliğine ilişkin bilgi sağlar."]],[
 ["Analiz gövdesi","case",28,17,20,null,"Ses ve basınç bilgisini ilişkilendirir.","Örnek raporda incelenen kulağı doğrula."],
 ["Ölçüm probu","probe",4,4,13,"R 1","Ses uyaranı ile yanıt algılamayı birleştirir.","Sanal sızdırmazlık uyarısını tanı."],
 ["Prob ucu","cone",2,2,2,"F 2","Kontrollü akustik temas yüzeyini oluşturur.","Uç uygunluğu ve hijyen kaydını kontrol et."],
 ["Eğri ekranı","screen",20,11,3,"F 1","Basınca bağlı akustik yanıtı gösterir.","Kalite uyarısını yorumdan önce incele."]],[2,"Kaçak uyarısı açıkken eğri güvenilir mi?","Kalite doğrulanmalı","Her zaman evet",0,"Kaçak, basınçla yanıtın ilişkisini bozabilir."],
 ["Timpanometri doğrudan işitme eşiği ölçer mi?","Evet","Hayır",1,"İşitme eşiği ile orta kulak mekaniği farklı bilgilerdir."])),
ward(3,"rehabilitasyon","Fizik tedavi",
device("tens","TENS cihazı",[["Fizik tedavi","Deri üzerinden elektriksel uyarımla ağrı yönetimini destekler."],["Ağrı kliniği","Uzman tarafından uygun görülen kişilerde kullanılır."]],[
 ["Sanal kontrol kutusu","case",8,13,3,null,"Uyarım programlarını ve kanal durumunu temsil eder.","Yalnızca sanal modeli incele. Uygunluğu yetkili sağlık ekibi değerlendirir."],
 ["Kanal bağlantıları","ports",7,3,2,"T 1","Ayrı çıkış kanallarını temsil eder.","Eğitim çiziminde kanal etiketlerini bul. Gerçek elektrik bağlantısı yapma."],
 ["Program ekranı","meter",6,5,.6,"F 1 0 2","Seçilen programın durumunu bildirir.","Program adının hasta uygunluğu anlamına gelmediğini değerlendir."],
 ["Başlatma kumandası","button",3,1.4,.5,"F 1 0 -3","Sanal durum değişimini temsil eder.","Uyarı varken uygulamayı beklet ve uzman değerlendirmesi iste."]],[3,"Kişide elektronik implant var. Hangi yaklaşım uygun?","Önce uzman değerlendirmesi","Son programı kullanmak",0,"Elektronik implantla etkileşim riski değerlendirilmelidir."],
 ["TENS ne amaçla kullanılır?","Kalp ritmini kaydetmek","Ağrı yönetimini desteklemek",1,"Bu cihaz tedavi amaçlı uyarım sistemidir."]),
device("rehabbisiklet","Rehabilitasyon bisikleti",[["Fizyoterapi","Kontrollü pedal hareketiyle egzersizi destekler."],["Kardiyak rehabilitasyon","Uzman gözetiminde yük yanıtı izlenebilir."]],[
 ["Denge tabanı","base",55,9,114,null,"Pedal çevirme sırasında gövdeyi destekler.","Örnek yerleşimde kayma ve çevre engellerini kontrol et."],
 ["Pedal grubu","pedal",51,46,46,"T 1 0 1","Bacak hareketini dönmeye aktarır.","Sanal ayak desteğinin bütünlüğünü incele."],
 ["Sele borusu","rod",7,67,7,"T 1 0 34","Oturma yüksekliğini taşır.","Model kilit göstergesinin durumunu kontrol et."],
 ["Sele","saddle",25,11,27,"T 3","Oturma yüzeyi sağlar.","Örnek duruşta fizyoterapistin uyum değerlendirmesini ara."],
 ["Ön direk","column",7,94,7,"T 1 0 -39","Göstergenin konumunu korur.","Göstergeyle pedalın birbirinden farklı işlevlerini bul."],
 ["Egzersiz ekranı","meter",33,21,9,"T 5","Devir ve süre gibi değerleri bildirir.","Süreyi, dönüş hızını ve kişinin belirtilerini birlikte düşün."]],[6,"Kişi baş dönmesi bildiriyor. Ne yapılır?","Hedef süre beklenir","Egzersiz durdurulup ekip uyarılır",1,"Belirtiler sayısal hedeften önce değerlendirilir."],
 ["Dakikadaki pedal dönüşü neyi gösterir?","Kadansı","Kan basıncını",0,"Kadans, birim zamandaki pedal devridir."]),
device("cpm","Sürekli pasif hareket cihazı (CPM)",[["Ortopedi","Seçilmiş durumlarda eklem hareketini motorla destekler."],["Rehabilitasyon","Uzman planındaki pasif hareketin takibini sağlar."]],[
 ["Yatak şasisi","base",36,8,98,null,"Eklem desteklerini ortak düzlemde taşır.","Sanal düzenekte hareket boşluğunu incele."],
 ["Hareket birimi","case",25,18,29,"T 1 0 -27","Motor hareketini taşıyıcıya aktarır.","Kontrol durumuyla eklem eksenini karşılaştır."],
 ["Bacak desteği","pad",29,12,54,"T 2 0 13","Uzvu destekleyerek hareketi iletir.","Hizanın uzman tarafından kontrol edildiğini doğrula."],
 ["Ayaklık","chair",28,28,23,"T 1 0 34","Ayağın konumunu destekler.","Bası ve rahatsızlık bildirimlerini dikkate al."],
 ["El kumandası","console",13,7,18,"T 1 0 7","Program ve durdurma durumunu gösterir.","Simülasyonda durdurma işaretini bul. Ayarları klinik ekip yönetir."]],[3,"Desteğin hizası kaymış. Ne yapılır?","Hareket bekletilip uzman çağrılır","Hareket sürdürülür",0,"Uygun olmayan eksen ekleme istenmeyen yük bindirebilir."],
 ["Pasif harekette temel hareket kaynağı nedir?","Kişinin pedal çevirmesi","Motorlu mekanizma",1,"Taşıyıcı hareketi motorla iletir."]))
];

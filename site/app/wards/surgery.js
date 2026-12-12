import {ward,instrument as device} from "./catalog.js";
export default [
ward(3,"diyaliz","Diyaliz",
device("hemodiyaliz","Hemodiyaliz cihazı",[["Nefroloji","Yarı geçirgen zar üzerinden madde ve sıvı uzaklaştırılmasını destekler."],["Diyaliz merkezi","Tedavi sürecindeki cihaz göstergelerini izler."]],[
 ["Taşıma tabanı","cart",61,16,63,null,"Dikey modülleri dengeler.","Bu maket işlevleri tanıtır. Klinik devre bağlantısı içermez."],
 ["Kontrol gövdesi","case",48,102,47,"T 1","Akış ve basınç bilgilerini birlikte işler.","Kurgusal kayıtla oturum kimliğini karşılaştır."],
 ["Pompa modülü","pump",29,29,10,"F 2 0 14","Devre hareketini destekler.","Hareket göstergesi ile etkin alarmı ayrı değerlendir."],
 ["Diyalizör","filter",12,38,12,"R 2 0 5","Zar iki sıvı bölmesini ayırır ve madde geçişine izin verir.","Kesitte zarın rolünü tanı. İşletim yalnızca uzman ekibe aittir."],
 ["Takip ekranı","meter",44,29,10,"T 2","Durumları ve uyarıları gösterir.","Sanal alarm metninde hangi büyüklüğün bildirildiğini bul."]],[5,"Alarm sürerken pompa göstergesi açık. Ne yapılır?","Alarm yok sayılır","Sorumlu diyaliz ekibi uyarılır",1,"Bir bileşenin çalışması tüm sistemin güvenli olduğunu göstermez."],
 ["Madde alışveriş yüzeyi nerededir?","Diyalizörde","Ekranda",0,"Diyalizör içindeki lifler geniş bir zar yüzeyi sağlar."]),
device("peritondiyaliz","Otomatik periton diyalizi cihazı",[["Nefroloji","Programlı sıvı değişimlerinin takibini destekler."],["Evde bakım","Eğitimli kullanıcılar için oturum kayıtları oluşturur."]],[
 ["Çevrim ünitesi","case",48,23,36,null,"Program sırasını ve hacim bilgilerini işler.","Örnek oturumun tarihini ve doğru kayıt profilini bul."],
 ["Kaset yuvası","door",26,16,5,"F 1 -8","Uyumlu tek kullanımlık setle mekanik arayüz sağlar.","Ekrandaki uyumsuzluk uyarısını tanı. Model gerçek bağlantı göstermez."],
 ["Kayıt paneli","meter",17,13,3,"F 1 14","Planlanan ve tamamlanan çevrimleri ayırır.","Eksik çevrimi not et ve ilgili ekibe ilet."],
 ["Üst tepsi","base",46,3,34,"T 1","Üst destek yüzeyini oluşturur.","Şemada dış gövdeyle tedavinin gerçekleştiği zarın farkını açıkla."]],[3,"Kayıt planlanan sayıdan az çevrim gösteriyor. Ne seçersin?","Eksikliği bildiririm","Planı tamamlandı sayarım",0,"Plan ve gerçekleşen kayıt ayrı bilgilerdir."],
 ["Periton diyalizindeki değişim yüzeyi hangisi?","Cihaz kaseti","Periton zarı",1,"Madde geçişinde kişinin periton zarı görev alır."])),
ward(3,"cerrahi","Cerrahi donanım",
device("ameliyatmasasi","Ameliyat masası",[["Ameliyathane","Hastanın girişim boyunca desteklenmesine yardım eder."],["Görüntüleme eşliğinde cerrahi","Ekibin çalışma alanına erişmesini destekler."]],[
 ["Sabitlenebilir taban","base",72,13,109,null,"Yükü zemine aktarır.","Simülatörde kilit göstergesini kontrol et."],
 ["Kaldırma sütunu","column",35,64,42,"T 1","Masa yüksekliğini taşıyan mekanik birimdir.","Maketin altındaki hareket boşluğunu incele."],
 ["Eklemli tabla","slab",62,14,202,"T 2","Bölümler farklı vücut alanlarını destekler.","Şemada eklem aralıklarını ve sıkışma riskini bul."],
 ["Yan ray","slider",5,5,73,"R 3","Uyumlu aksesuarlar için taşıyıcı yüzeydir.","Aksesuarın masa modeli ve taşıma sınırlarıyla uyumunu doğrula."]],[1,"Taban kilidi belirsiz. Güvenli yaklaşım hangisi?","Hareketi bekletip doğrulatmak","Görünüşe güvenmek",0,"İstenmeyen hareket düşme ve sıkışma riski taşır."],
 ["Aksesuarın raya oturması yeterli mi?","Evet","Yük ve model uyumu da gerekir",1,"Mekanik uyum tek başına taşıma güvenliğini kanıtlamaz."]),
device("ameliyatlambasi","Ameliyat lambası",[["Cerrahi","Farklı açılardan ışıkla gölgeleri azaltır."],["Girişim odası","Çalışma alanında ayrıntıların seçilmesine yardım eder."]],[
 ["Mobil kaide","cart",76,16,87,null,"Bu taşınabilir örnekte lambayı dengeler.","Tavan modelinden farklı olan taşıma tabanını tanı."],
 ["Dikey gövde","column",12,162,12,"T 1 0 -32","Başlığın yükünü taşır.","Maketin çevresinde çarpışma alanlarını bul."],
 ["Hareket kolu","arm",11,13,44,"F 2 0 70","Başlığın alan üzerinde konumlanmasını sağlar.","Örnek düzende steril alan sınırını ve eklem konumunu karşılaştır."],
 ["Çoklu ışık başlığı","lighthead",57,16,57,"F 3","Birden fazla ışık kaynağını bir araya getirir.","Tek kaynağın önü kapandığında diğer ışıkların rolünü düşün."]],[4,"Bir grup ışık yanmıyor. Ne yaparsın?","Sorunu bildirip yeterliliği doğrulatırım","Diğerleri yanıyorsa yok sayarım",0,"Kısmi kayıp gölge kontrolünü ve aydınlatma dağılımını değiştirebilir."],
 ["Çoklu ışık kaynağının amacı nedir?","Ağırlığı artırmak","Gölgeleri azaltmak",1,"Farklı açılar aynı alana ışık taşır."]),
device("laparoskopi","Laparoskopi kulesi",[["Genel cerrahi","Kapalı cerrahide kamera görüntüsünü ekibe sunar."],["Jinekoloji","Optik sistemden gelen görüntülerin kaydını destekler."]],[
 ["Donanım arabası","cart",65,18,63,null,"Elektronik birimleri birlikte taşır.","Sanal odada kulenin hareket yolunu kontrol et."],
 ["Görüntü işlemcisi ve raf","rack",54,79,51,"T 1","Kamera bilgisini ekran sinyaline dönüştürür.","Eğitim ekranında giriş kaynağı ve kayıt etiketini eşleştir."],
 ["Işık ünitesi","console",51,17,44,"T 2","Optik görüş için kontrollü aydınlatma sağlar.","Örnek durum ışığını görüntü sinyaliyle karıştırma."],
 ["Cerrahi ekran","scan",61,39,10,"T 3","Görüntüyü ekibe iletir.","Canlı görüntü simgesini kayıt oynatımından ayır."],
 ["Optik kamera grubu","scope",6,6,46,"F 2 18 23","Görüntüyü merceklerden kamera algılayıcısına iletir.","Gösterim yuvasındaki optiği tanı. Gerçek işlem ve sterilite ekibin sorumluluğundadır."]],[4,"Saat ilerliyor ama görüntü donmuş. Ne yapılır?","Canlı sayılır","Görüntü güvenilirliği ekibe bildirilir",1,"Ekran saati görüntü akışından bağımsız çalışabilir."],
 ["Kamera sinyalini ekran için hangi birim hazırlar?","İşlemci","Taşıma arabası",0,"İşlemci görüntü verisini düzenler."]),
device("cerrahiaspirator","Cerrahi aspiratör",[["Ameliyathane","Cerrahi görüş alanındaki sıvıların uzaklaştırılmasına yardım eder."],["Girişim odası","Kapalı toplama sisteminde sıvı miktarını izlemeyi destekler."]],[
 ["Tekerlekli taban","cart",58,14,46,null,"İki kabı ve vakum birimini taşır.","Simülatörde taban ve kapların sabitliğini kontrol et."],
 ["Vakum kumandası","dial",53,48,38,"T 1","Basınç farkının izlenmesini sağlar.","Örnek göstergenin basınç birimini bul."],
 ["Birinci hazne","bottle",19,33,19,"T 2 -13","Toplanan sıvıyı dereceli kapta gösterir.","Okuma düzeyi ile toplam ölçümün neyi temsil ettiğini sorgula."],
 ["İkinci hazne","bottle",19,33,19,"T 2 13","Ek toplama kapasitesi sunar.","Her kap kaydının doğru kimlikle eşleşmesini kontrol et."]],[3,"Haznede yıkama sıvısı da var. Hacim doğrudan kan kaybı mı?","Hayır","Evet",0,"Kap farklı sıvıları birlikte içerebilir. Ekip tüm girdileri değerlendirir."],
 ["Basınç ve hacim aynı göstergeden mi okunur?","Evet","Hayır, farklı ölçeklerden",1,"Vakum bilgisi manometrede, hacim kap ölçeğindedir."]))
];

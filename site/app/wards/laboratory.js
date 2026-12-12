import {ward,instrument as device} from "./catalog.js";
export default [
ward(2,"optik","Mikroskopi",
device("mikroskop","Işık mikroskobu",[["Patoloji","Hazır kesit görüntülerinde doku mimarisini gösterir."],["Tıp eğitimi","Optik büyütme ve çözünürlüğü karşılaştırmaya yarar."]],[
 ["Aydınlatma tabanı","base",21,5,29,null,"Işık kaynağını ve taşıyıcıyı destekler.","Boş optik modelde ışığın aşağıdan geldiğini bul."],
 ["Taşıyıcı kol","column",6,28,6,"T 1 0 -10","Optik eksenin konumunu korur.","Koldaki gövdeyle görüntüleme yolunu ayırt et."],
 ["Tabla","slider",18,2,16,"F 2 0 -5","Görüntü düzlemini destekler.","Örnek ölçek çiziminin görüş alanını incele."],
 ["Optik başlık","arm",8,6,13,"F 2 0 11","Işığı gözlem yoluna aktarır.","Şemada objektif ile oküler arasındaki bağlantıyı izle."],
 ["Objektif grubu","objectives",8,6,8,"D 4 0 1","Nesnenin ilk büyütülmüş optik görüntüsünü oluşturur.","Maket üzerindeki farklı mercek gruplarını ayırt et."],
 ["Oküler","eyepiece",4,8,4,"T 4 0 1","Ara görüntünün gözle incelenmesini sağlar.","Eğitim çiziminde büyüklük ile seçilebilen ayrıntıyı karşılaştır."]],[5,"Görüntü büyüyor ama iki nokta ayrılamıyor. Hangi sınır önemli?","Çözünürlük","Kasa yüksekliği",0,"Büyütme tek başına yeni ayrıntı kazandırmaz."],
 ["Gözlemciye en yakın mercek hangisi?","Objektif","Oküler",1,"İlk görüntüyü objektif, son görsel büyütmeyi oküler sağlar."]),
device("hemogram","Hemogram analizörü",[["Hematoloji","Kan hücrelerine ait sayısal göstergeler üretir."],["Klinik izlem","Önceki sonuçlarla değişimin değerlendirilmesini destekler."]],[
 ["Analiz gövdesi","case",48,48,47,null,"Optik veya elektriksel ölçüm alt sistemlerini taşır.","Dijital cihaz kartında ölçüm ilkesi ile sonuç alanını eşleştir."],
 ["Durum paneli","console",23,13,5,"F 1 9 12","Cihazın hazır ve uyarı durumlarını ayırır.","Sanal raporda kontrol işaretini bul."],
 ["Dağılım ekranı","screen",23,19,6,"T 1 6","Hücre dağılımını ve sayım özetini sunar.","Kurgusal raporda uyarılı değeri doğrulanmış sonuçtan ayır."]],[3,"Sonuç inceleme bayrağı taşıyor. Ne anlama gelir?","Kesin tanı","Yetkili değerlendirme gereksinimi",1,"Cihaz bayrağı ileri inceleme gerektiren bir durumu belirtebilir."],
 ["Ardışık sayımlar için hangi koşul gerekli?","Uyumlu birimler","Aynı ekran rengi",0,"Farklı birimler görünürde büyük bir değişim yaratabilir."])),
ward(2,"analiz","Klinik analiz",
device("biyokimya","Biyokimya analizörü",[["Klinik biyokimya","Çeşitli kimyasal göstergeleri ölçer."],["Takip","Zaman içindeki sonuçların karşılaştırılmasına yardım eder."]],[
 ["Ölçüm kabini","rack",92,72,59,null,"Farklı algılama birimlerini korur.","Sanal cihaz kimliği ile rapor kaynağını karşılaştır."],
 ["Optik bölüm kapağı","base",88,10,56,"T 1","Fotometrik bölümü ortam ışığından korur.","Şemada ışığa duyarlı bölümü tanı."],
 ["Sonuç terminali","screen",37,26,10,"T 2 22 -13","Sonucu, birimi ve uyarıyı gösterir.","Örnek sonuçta yöntem ve birim bilgisini bul."]],[3,"İki raporda farklı yöntem belirtilmiş. Ne kontrol edilir?","Karşılaştırılabilirlik","Yazı biçimi",0,"Yöntem farkı sonuç ve referans aralığını etkileyebilir."],
 ["Fotometrik modül neyi algılar?","Işık şiddetini","Kabin ağırlığını",0,"Işık sinyalindeki değişim hesaplamaya girdi sağlar."]),
device("kangazi","Kan gazı analizörü",[["Acil servis","Asit baz ve solunum durumuyla ilişkili sonuçlar üretir."],["Yoğun bakım","Gaz basınçlarındaki değişimlerin izlenmesini destekler."]],[
 ["Analiz ünitesi","case",32,36,40,null,"Sensör sinyallerini sayısal verilere dönüştürür.","Eğitim raporunun kurgusal kimlik ve zaman alanlarını incele."],
 ["Sensör kaseti","slider",8,20,6,"R 1","Kimyasal ve elektriksel algılama elemanlarını barındırır.","Hangi sonuçların sensörden geldiğini rapor açıklamasında bul."],
 ["Bilgi ekranı","meter",26,16,4,"F 1 0 7","Ölçülen ve hesaplanan sonuçları listeler.","Basınç ve yüzde birimlerini ayır."]],[3,"Raporda oksijen basıncı ve doygunluk var. Aynı büyüklük mü?","Evet","Hayır",1,"Kısmi basınç ile hemoglobin doygunluğu farklı büyüklüklerdir."],
 ["Hesaplanan satır nasıl tanınır?","Rapor açıklamasından","Büyük rakamdan",0,"Yöntem ve hesap bilgisi raporun açıklama bölümünde bulunur."])),
ward(2,"sterilizasyon","Sterilizasyon",
device("ultrasonikyikama","Ultrasonik yıkama cihazı",[["Merkezi sterilizasyon","Uygun aletlerin temizlenmesine ses enerjisiyle yardım eder."],["Diş kliniği","Yetkili yeniden işleme biriminde ön temizlik desteği sağlar."]],[
 ["Dönüştürücü tabanı","console",41,12,30,null,"Elektrik enerjisini mekanik titreşime çevirir.","Modelde titreşimin hangi yüzeyden iletildiğini bul."],
 ["Metal hazne","bath",40,17,29,"T 1","Titreşim enerjisini sıvı ortamına iletir.","Eğitim kesitinde hazne ve taban ilişkisini incele."],
 ["Koruma kapağı","base",41,2,30,"T 2","Haznenin üzerini örter.","Ekrandaki tamamlandı işaretinin yalnız ilgili aşamayı gösterdiğini doğrula."]],[1,"Çevrim bitti. Alet steril kabul edilir mi?","Hayır","Evet",0,"Ultrasonik temizlik tek başına sterilizasyon kanıtı değildir."],
 ["Titreşimi oluşturan bölüm hangisi?","Kapak","Dönüştürücü",1,"Dönüştürücü elektriksel girdiyi mekanik harekete çevirir."]),
device("yikayicidezenfektor","Yıkayıcı dezenfektör",[["Sterilizasyon birimi","Uygun ekipmanda kontrollü yıkama ve dezenfeksiyon sağlar."],["Kalite yönetimi","Çevrim kayıtlarının izlenmesini destekler."]],[
 ["İşlem kabini","case",75,134,72,null,"Kapalı işlem alanını taşır.","Örnek ekipman kaydıyla cihaz kimliğini karşılaştır."],
 ["Kapı","door",68,92,7,"F 1 0 -13","Kabini çevreden ayırır.","Sanal ekranda kapı uyarısıyla tamamlanma işaretini ayırt et."],
 ["Kayıt paneli","console",46,22,7,"F 1 0 49","Program durumu ve izlenebilirlik bilgisini gösterir.","Örnek raporda eksik kayıt varsa sorumlu birime bildir."]],[3,"Çevrim kimliği okunamıyor. Hangi bilgi kaybolur?","Cihaz boyutu","Yük ile rapor eşleşmesi",1,"İzlenebilirlik için işlem kaydının ilgili yükle eşleşmesi gerekir."],
 ["Dezenfeksiyon kaydı sterilizasyon kanıtı mı?","Hayır","Evet",0,"Her aşama kendi doğrulama kaydını gerektirir."]))
];

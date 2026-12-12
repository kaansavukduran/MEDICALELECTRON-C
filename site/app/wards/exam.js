import {ward,instrument as device} from "./catalog.js";

export default [
ward(1,"muayene","Muayene",
device("otoskop","Otoskop",[["KBB","Dış kulak yolu ile kulak zarını aydınlatır."],["Çocuk polikliniği","Kulak yakınmasında görsel incelemeyi destekler."]],[
 ["Pil sapı","grip",2.8,12,2.8,null,"Başlığa enerji sağlar ve tutuşu destekler.","Simülatörde aydınlatmanın hazır olduğunu denetle."],
 ["Aydınlatma başlığı","lamp",4,4,3,"T 1","Işığı kulak yoluna yönlendirir.","Eğitim görüntüsünde karanlık alanla ışık kesilmesini ayırt et."],
 ["Kulak spekulumu","cone",2.4,2.4,3.5,"F 2","Görüş yolunun girişini biçimlendirir.","Maket için uygun boyda temiz bir uç belirle. Ağrı veya direnç varsa muayene durur."],
 ["Büyüteç","lens",3,3,.6,"B 2","Gözlemciye büyütülmüş görüntü verir.","Görüntü bulanıksa önce optik yüzeyin temizliğine bak."]],[3,"Tek kullanımlık uç daha önce kullanılmış. Ne seçersin?","Yeni uygun uç","Aynı ucu",0,"Tek kullanımlık uç başka bir kişide tekrar kullanılmaz."],
 ["Görüntü parlak ama ayrıntı bulanık. Neyi incelersin?","Pil kapağını","Büyüteci",1,"Kirli mercek ışığı saçar, ayrıntılar silikleşir."]),
device("oftalmoskop","Oftalmoskop",[["Göz","Göz dibini ve optik sinir başını incelemeyi sağlar."],["Poliklinik","Kırmızı refle değerlendirmesine yardım eder."]],[
 ["Güç sapı","grip",3,12,3,null,"Aydınlatmaya güç verir.","Eğitim ekranında güç ve ışık göstergelerini ayır."],
 ["Optik başlık","case",5,6,3,"T 1","Aydınlatma ve bakış yolunu bir araya getirir.","Göz maketinde ışıkla gözlem hattını bul."],
 ["Mercek çarkı","dial",4,4,1,"F 2","Farklı optik güçleri görüş hattına alır.","Sanal örnekte netliği değiştiren kontrolü seç."],
 ["Gözlem penceresi","lens",2,2,.6,"B 2 0 1.5","Geri dönen ışığı gözlemciye iletir.","Refle görüntüsünün iki tarafta benzer olup olmadığını karşılaştır."]],[3,"Görüntü aydınlık ama odak dışı. Ne değişmeli?","Işık şiddeti","Mercek seçimi",1,"Mercek çarkı odağı, ışık ayarı parlaklığı değiştirir."],
 ["Bir gözde refle farklı. Nasıl kaydedersin?","Bulguyu ve tarafı bildiririm","İki gözü aynı kabul ederim",0,"Asimetri uzman değerlendirmesi gerektirebilir."]),
device("reflekscekici","Refleks çekici",[["Nöroloji","Derin tendon reflekslerinin muayenesinde kullanılır."],["Rehabilitasyon","İki taraftaki motor yanıtı karşılaştırmaya yardım eder."]],[
 ["Sap","rod",2,21,2,null,"Salınımı başlığa aktarır.","Maket üzerindeki tutuş bölgesini bul."],
 ["Enine başlık","arm",4,2.5,2.5,"T 1","Darbeyi seçilen temas ucuna taşır.","Başlığın gevşek olup olmadığını kontrol et."],
 ["Geniş uç","hammer",2.8,3.6,3.6,"R 2","Daha geniş alanda esnek temas sağlar.","Örnek yanıtı sağ ve sol taraf için ayrı düşün."],
 ["Dar uç","hammer",2,2,2,"L 2","Daha küçük temas yüzeyi sunar.","Karşılaştırmada aynı uç ve benzer koşulları ara."]],[3,"Kauçukta sert bir çatlak var. Ne yaparsın?","Sağlam bir alet seçerim","Çatlağı yok sayarım",0,"Sertleşmiş yüzey temas özelliğini değiştirir."],
 ["Sağ ve sol yanıt farklı. Ne kaydedilmeli?","Sadece güçlü olan","Her iki tarafın yanıtı",1,"Asimetrinin yorumu için iki gözlem de gerekir."])),
ward(1,"olcum","Temel ölçüm",
device("glukometre","Glukometre",[["Diyabet izlemi","Kan glukozunun anlık ölçümünde kullanılır."],["Acil servis","Hızlı glukoz değerlendirmesine yardımcı olur."]],[
 ["Okuyucu","case",6,10,2,null,"Elektrokimyasal sinyali ölçüm sonucuna dönüştürür.","Eğitim cihazının kontrol durumunu incele. Yalnız örnek ekranlarla çalış."],
 ["Test şeridi","strip",1.25,3.5,.18,"T 1","Tek kullanımlık algılama bölgesini taşır.","Şerit türünü ve son kullanım tarihini cihaz bilgisiyle karşılaştır."],
 ["Sonuç ekranı","meter",5,4,.5,"F 1 0 1.6","Değeri ve ölçü birimini gösterir.","Kurgusal kayıttaki birimi ve zamanı doğrula."],
 ["Bellek tuşu","button",2,1,.45,"F 1 0 -2","Önceki sonuçları çağırır.","Geçmiş sonucu yeni ölçümden ayır."]],[2,"Şeridin son kullanım tarihi geçmiş. Hangi seçenek uygun?","Sonucu yuvarlamak","Uygun, geçerli şerit seçmek",1,"Şeridin kimyasal yanıtı zamanla değişebilir."],
 ["Ekran mmol/L, kayıt mg/dL. Ne yaparsın?","Birim uyumunu doğrularım","Sayıyı aynen aktarırım",0,"Aynı sayı farklı birimlerde farklı glukoz düzeylerini ifade eder."]),
device("medikaltarti","Medikal tartı",[["Poliklinik","Vücut kütlesini izler."],["Diyetetik","Zaman içindeki ağırlık değişimini karşılaştırmaya yardım eder."]],[
 ["Kaide","base",42,5,48,null,"Yükü zemine dağıtır.","Modelin düz ve kararlı bir yüzeyde olduğunu kontrol et."],
 ["Yük hücresi","load",28,2,26,"T 1 0 4","Kuvveti elektrik sinyaline dönüştürür.","Boş platformda sıfır göstergesini kontrol et."],
 ["Platform","base",39,3,36,"T 2","Yükü algılayıcıya iletir.","Sanal yükün dengeli olduğunu ve dış destek almadığını gözle."],
 ["Gösterge direği","column",5,90,4,"T 1 0 -19","Göstergeyi okunur yükseklikte tutar.","Tartı direğinin tutunma desteği olmadığını hatırla."],
 ["Ekran","meter",22,12,8,"T 4","Dengelenmiş kütleyi birimiyle gösterir.","Kararlı değer ve kg simgesini birlikte doğrula."]],[3,"Kişi yakındaki masadan destek alıyor. Sonuç güvenilir mi?","Aktarılan yük değişebilir","Her zaman güvenilir",0,"Yükün bir bölümü masaya aktarılır. Düşme riski varsa uygun destekli tartı gerekir."],
 ["Boş platform sıfır göstermiyor. Önce neye bakarsın?","Boy bilgisine","Sıfır ve doğrulama durumuna",1,"Başlangıç sapması sonucu etkileyebilir."])),
];

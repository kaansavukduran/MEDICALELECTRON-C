import { additions } from "../site/app/wards/index.js";
import { scenarios } from "./scenarios.mjs";
// Sıra aynı zamanda ders kataloğu ve “Sıradaki ders” rotasıdır.
// İki kullanım amacı, modelle eşleşen adımlar ile açıklamalı örnek ve özet.
function lesson(contexts, steps, summary) {
  return { contexts, steps, summary };
}
export const clinical = {
  numunekabi: lesson([
    ["Poliklinik", "Kapalı tüpler taşıma kutusuyla laboratuvara gider."],
    ["Laboratuvar kabulü", "Kutu kodu, sevk kaydı ve tüp kimliği kontrol edilir."]],
    [["govde","Kabı seç","Boş eğitim kutusunu incele. Gövdede çatlak ve deformasyon ara. Gerçek taşımada kurumun onaylı sistemi kullanılır."],
     ["kapak","Kapağı kontrol et","Boş modelde kapağın eğri durmadığını ve tam kapandığını doğrula. Hasarlı kabı ayır."],
     ["etiket","Kimliği eşleştir","Kurgusal taşıma kodunu sevk kaydıyla karşılaştır. Etiket gövdede okunaklı kalmalı."]],
    "Etiket gövdede kalır. Böylece kapak değişse bile taşıma kodu doğru kapla birlikte kalır."),
  atesolcer: lesson([
    ["Triyaj","Temassız alın ölçümüyle ilk değerlendirme için vücut sıcaklığı tahmin edilir."],
    ["Servis","Aynı bölge ve yöntemle yapılan tekrarlar zaman içindeki değişimi gösterir."]],
    [["mercek","Ölçüm alanını hazırla","Merceğin temiz, alnın kuru ve açık olduğunu kontrol et. Ortama uyum süresi için cihaz kılavuzuna bak."],
     ["tetik","Vücut modunda ölç","Ekranda vücut modunu doğrula. Sensörü alna dik tut, modelin belirttiği mesafede ölçüm tuşuna bas."],
     ["ekran","Sonucu doğrula","Birim, ölçüm bölgesi ve saati kaydet. Beklenmedik sonuçta ölçüm koşullarını kontrol et. Klinikte ekip kurumun doğrulama yöntemini kullanır."]],
    "Nesne modu yüzey sıcaklığını gösterir. Vücut modu farklı bir hesap kullanır."),
  oksimetre: lesson([
    ["Acil servis","SpO₂ tahmini ve nabız izlenir."],
    ["Derlenme","Satürasyon izlenir. Solunum ayrıca değerlendirilir."]],
    [["alt_yastik","Uygun sensörü seç","Parmağa uygun boyda, temiz bir sensör seç. Soğuk el, oje ve hareket sinyali bozabilir."],
     ["led","Parmağı hizala","Destekli parmak ışık kaynağıyla alıcı arasındadır."],
     ["ekran","Sinyali sayıdan önce kontrol et","SpO₂ yüzdesini nabız hızından ayır. Cilt pigmentasyonu ve zayıf dolaşım ölçümü etkileyebilir. Değer bulgularla uyuşmazsa klinikte ekip hastayı yeniden değerlendirir."]],
    "Hareket optik sinyali bozar. Klinikte ekip önce hastayı değerlendirir, sonra sensör temasını kontrol eder."),
  ekg: lesson([
    ["Acil servis","Belirti anındaki kalp elektrik etkinliği kayıt altına alınır."],
    ["Kardiyoloji","Kontrol kaydı önceki EKG ile karşılaştırılır. Aynı elektrot düzeni karşılaştırmayı kolaylaştırır."]],
    [["elektrot_kablolari","Kabloları eşleştir","Klinikte ekip önce kimliği doğrular ve işlemi açıklar. Eğitim mankeninde kablo işaretlerini standart elektrot şemasıyla eşleştir."],
     ["ekran","İzi incele","Hareketsiz kayıtta kopuk elektrot uyarısı ve temel çizgide oynama ara. Gevşek teması düzeltmeden kaydı onaylama."],
     ["yazici","Kaydı doğrula","Kayıt üstündeki kimlik, tarih, hız ve kazancı kontrol et. Yorumu yetkili klinisyene bırak."]],
    "Yanlış eşleştirilmiş bir kayıt başka kişinin değerlendirmesini etkileyebilir."),
  steteskop: lesson([
    ["Kalp sesleri","Kalbin farklı dinleme odaklarındaki sesleri karşılaştırmak için kullanılır."],
    ["Akciğer sesleri","Sağ ve sol akciğerin aynı seviyesindeki solunum seslerini karşılaştırmaya yarar."]],
    [["kulaklik","Dinlemeye hazırlan","Kulak uçlarını ve başlığı temizle. Uçlar kulak kanalına doğru hafifçe öne baksın. Elektronik modelde düşük sesle başla."],
     ["diyafram","Temas kur","Klinikte ekip önce izin alır ve mahremiyeti sağlar. Diyafram çıplak cilde düz oturur. Model üzerinde sürtünmeyi önle."],
     ["gogus_basligi","Bölgeleri karşılaştır","Modelde solunum sesleri için karşılıklı bölgeleri sırayla dinle. Bulguyu bölgesiyle kaydet ve başlığı temizle."]],
    "Kumaşın sürtünmesi vücut seslerini maskeleyebilir."),
  tansiyon: lesson([
    ["Poliklinik","Dinlenme sonrası üst koldan kan basıncı ölçülür."],
    ["Servis","Aynı kol ve koşullarda değişim izlenir."]],
    [["manset","Manşeti seç","Örnek kol çevresini manşetin aralığıyla eşleştir. Klinikte ekip çıplak kolu kalp hizasında destekler. Kişi oturur, ayakları yerde ve sırtı desteklidir."],
     ["dugme","Ölçümü başlat","İşaretlere göre tak. Hortum açık kalsın. Ölçümde konuşulmaz."],
     ["ekran","Sonucu kaydet","Büyük ve küçük tansiyonu mmHg cinsinden kaydet. Nabzı ayrı yaz. Kol, duruş, saat ve hata uyarılarını belirt."]],
    "Küçük manşet ölçümü olduğundan yüksek gösterebilir."),
  monitor: lesson([
    ["Yoğun bakım","Ritim, nabız ve oksijen satürasyonu birlikte izlenir."],
    ["Derlenme","Anestezi sonrası solunum, oksijenlenme ve tansiyon izlenir."]],
    [["olcum_modulleri","İzlemi hazırla","Klinikte ekip hasta kimliğini ve profili doğrular. Modelde plandaki modül ve sensörleri kontrol et."],
     ["hasta_kablolari","Sensörleri eşleştir","Sarı noktayı göğüsten monitöre kadar izle. EKG, SpO₂ ve manşet bağlantılarını giriş etiketlerinden ayırt et."],
     ["ekran","Dalgaları sayılarla karşılaştır","EKG kalbin elektriksel etkinliğini, SpO₂ dalgası çevresel nabız sinyalini gösterir. Manşet basıncının son ölçüm saatine bak."],
     ["alarm_isigi","Alarmı değerlendir","Modelde sesli ve görsel uyarı göstergelerini bul. Klinikte ekip kişiye özel sınırları planla doğrular. Alarmda ekip önce hastayı, sonra sinyali değerlendirir."]],
    "Aralıklı ölçüm iki çevrim arasında güncellenmez. Devirde değerle birlikte ölçüm saatini de aktar."),
  spirometre: lesson([
    ["Solunum laboratuvarı","Soluk verirken akım ve hacim kaydedilir."],
    ["Göğüs hastalıkları","Geçerli kayıtlar zamanla karşılaştırılır."]],
    [["agizlik_filtresi","Hazırlığı doğrula","Eğitimli uygulayıcı test uygunluğunu ve cihazın kalite kontrolünü doğrular. Kişiye özel ağızlık ve uygun filtre kullanılır."],
     ["akis_borusu","Akımı izle","Kaçak ve öksürük kaydı bozar. Klinikte kişi rahatsızlanırsa uygulayıcı testi durdurur."],
     ["ekran","Eğri kalitesini incele","Akım-hacim eğrisini, kabul koşullarını ve tekrarların tutarlılığını kontrol et. Kalite sorununu rapora ekle."]],
    "İlk saniyedeki öksürük özellikle ilk saniye hacmini etkileyebilir."),
  pompa: lesson([
    ["Yoğun bakım","Şırınga pompası, reçete edilmiş küçük sıvı hacimlerini kontrollü hızla iletir."],
    ["Ameliyathane","Anestezi ekibi sürekli infüzyonları ayrı kanallarda izler. Devirde her hat kendi istemiyle eşleşmelidir."]],
    [["siringa","İstemi ve şırıngayı doğrula","Eğitim ekranında kimlik, istem, sıvı etiketi, birim ve uyumlu şırınga tipini karşılaştır. Gerçek hastaya bağlantı yapma."],
     ["kelepce","Yerleşimi incele","Boş modelde gövdenin tutucuya ve pistonun iticiye oturduğunu doğrula. Tanınan boyut etiketten farklıysa ilerleme."],
     ["ekran","Güvenlik kontrolünü yap","Simülasyonda hız birimini, kanal adını ve hat etiketini istemle karşılaştır. Klinikte ekip kurumun bağımsız kontrol ve alarm prosedürlerini izler."]],
    "Pompa piston hareketini hacme şırınga geometrisiyle çevirir. Yanlış seçim iletimi etkiler."),
  ventilator: lesson([
    ["Yoğun bakım","Solunum yetersizliğinde ekip, solunumu desteklemek için basınç, hacim ve akım eğrilerini izler."],
    ["Ameliyathane","Anestezi sırasında solunumu desteklemek ve devre bütünlüğünü izlemek için kullanılır."]],
    [["hasta_devresi","Devreyi tanı","Eğitim devresinde gidiş ve dönüş kollarını işaretlerinden ayırt et. Bağlantıların bütünlüğünü cihaz şemasıyla karşılaştır."],
     ["test_akcigeri","Test sonucunu kontrol et","Eğitimli ekip kullanımdan önce üreticinin öngördüğü devre ve alarm kontrollerini test akciğeriyle doğrular. Başarısız cihazı ayır."],
     ["ekran","Eğrileri izle","Simülasyonda ayarlanan ve ölçülen değerleri ayırt et. Gerçek alarmda klinik ekip önce hastayı değerlendirir."]],
    "Açık bir ekran tek başına solunum devresinin sağlam olduğunu göstermez. Kontrolü yetkili ekip yapar."),
  defibrilator: lesson([
    ["Acil müdahale","Eğitimli ekip belirli kalp durması ritimlerinde defibrilasyon için kullanır."],
    ["Ritim izlemi","Monitörlü model EKG gösterir. Uygun modellerde senkronize kardiyoversiyon ayrı bir uzmanlık işlevidir."]],
    [["pil","Hazır olma durumunu incele","Eğitim cihazında durum göstergesini, öz test sonucunu, bataryayı ve aksesuarların son kullanma tarihini kontrol et."],
     ["ekran","Modu ayırt et","Eğitim ekranında izleme durumunu ve elektrot bağlantı uyarısını bul. Gerçek cihazda müdahale yalnız yetkili ekip ve resüsitasyon protokolü kapsamındadır."],
     ["govde","Devir kontrolünü yap","Simülasyon sonunda olay kaydının ve malzeme kontrolünün kime bildirileceğini belirle. Arızalı cihazı hazır olarak işaretleme."]],
    "Öz test, batarya düzeyinin ötesinde işlevleri denetler."),
  ultrason: lesson([
    ["Radyoloji","Karın organlarının yapısı gerçek zamanlı incelenir."],
    ["Damar incelemesi","Doppler modu kan akımının yönü ve hızı hakkında bilgi sağlar. Renk skalası seçilen ayara bağlıdır."]],
    [["prob","Probu seç","İncelenecek derinliğe uygun probu belirle. Yüzey ve kablo bütünlüğü ile uygulamaya uygun dezenfeksiyonu kontrol et."],
     ["kontrol_paneli","Görüntüyü yönlendir","Eğitim fantomunda prob işaretiyle ekran yönünü eşleştir. Derinlik görüş alanını, kazanç görüntü parlaklığını değiştirir."],
     ["ekran","Görüntüyü etiketle","Klinikte ekip görüntüyü kimlik, bölge, taraf ve yönle kaydeder. İnceleme sonunda prob üreticinin talimatına göre işlenir."]],
    "Derinlik görülen alanın sınırını değiştirir. Kazanç aynı alanın parlaklığını değiştirir."),
  bt: lesson([
    ["Acil görüntüleme","Travmada kesitsel görüntülerle iç yapıların hızlı değerlendirilmesine yardımcı olur."],
    ["Radyoloji","Göğüs veya karın incelemelerinde farklı düzlemlerde anatomik ayrıntı sağlar."]],
    [["masa","İstemi eşleştir","Klinikte yetkili ekip kimliği, bölgeyi ve tetkiki doğrular. Ekip gebelik olasılığını ve kontrast güvenliğini kurum protokolüne göre kontrol eder."],
     ["gantri_kapagi","Konumu doğrula","Modelde masa ve halka merkezini bul. Hareketin görüntüyü nasıl etkileyebileceğini ve hasta ile iletişim yöntemini açıkla."],
     ["dedektor_dizisi","Seriyi kontrol et","Simülasyonda kesitlerin doğru bölgeye ait olduğunu doğrula. İyonlaştırıcı ışın kullanıldığı için tekrar kararını yetkili ekibe bırak."]],
    "Doğru inceleme seçimi gereksiz ışınlanmayı önler."),
  mri: lesson([
    ["Nöroloji","Beyin ve omurilik gibi yumuşak dokular farklı görüntü dizileriyle incelenir."],
    ["Ortopedi","Eklem içindeki bağ ve kıkırdak yapılarının değerlendirilmesine yardımcı olur."]],
    [["superiletken_miknatis","Alan güvenliğini doğrula","MR alanına girişten önce herkes ve tüm ekipman taranır. İmplant modelini ve kullanım koşullarını MR güvenlik ekibi doğrular."],
     ["rf_bobini","Bölgeyi eşleştir","Modelde incelenecek bölgeyle alıcı bobini eşleştir. Klinikte ekip işitme korumasını ve çağrı sistemini doğrular."],
     ["masa","İletişimi sürdür","Hareketsizliğin nedenini açıkla. Klinikte ekip inceleme boyunca hastayla iletişimi sürdürür. Hasta ısınma veya rahatsızlık bildirirse ekip hemen değerlendirir."]],
    "MR koşulları implantın modeline ve incelemeye bağlıdır. Ana alan çekimler arasında da etkin olabilir."),
  gamaKamera: lesson([
    ["Kemik sintigrafisi","İşaretleyicinin iskelet boyunca dağılımı incelenir."],
    ["Böbrek sintigrafisi","Ardışık görüntülerle böbreklerin işlevi ve boşaltım değişimi değerlendirilir."]],
    [["masa","Hazırlığı doğrula","Klinikte nükleer tıp ekibi kimliği, tetkiki, zaman kaydını ve radyasyon güvenliği kontrollerini doğrular."],
     ["ust_bas_kasasi","Algılayıcıyı tanı","Modelde başlığın hareket alanını bul. Ekip konumu kontrol ederken hastayla iletişimi sürdürür."],
     ["kristal","Serileri ayır","Tek görüntü dağılımı, ardışık görüntüler zamana bağlı değişimi gösterir. Hareket ve zaman kayıtlarını incele."]],
    "Değişimi değerlendirmek için birden fazla zaman noktası gerekir."),
  pet: lesson([
    ["Onkoloji","Uygun işaretleyiciyle dokulardaki metabolik etkinliğin dağılımı ve zaman içindeki değişimi incelenir."],
    ["Nöroloji","Seçilen işaretleyiciye göre beyin metabolizması veya belirli moleküler hedefler değerlendirilir."]],
    [["masa","Tetkiki doğrula","Klinikte nükleer tıp ekibi kimlik, istem, hazırlık ve zaman kayıtlarını doğrular. Ekip kurumun radyasyon güvenliği kurallarını izler."],
     ["sintilator_halkasi","Hareketi önle","Modelde algılayıcı halkayı bul. PET ve BT görüntülerinin eşleşmesi için konumu korumanın önemini açıkla."],
     ["gantri_kapagi","Eşleşmeyi incele","Örnek PET/BT katmanlarında anatomik sınırları karşılaştır. Klinikte olası kaymayı yorum öncesi yetkili ekip değerlendirir."]],
    "Konum değişikliği, etkinliğin yanlış anatomik bölgede görünmesine neden olabilir."),
  anestezi: lesson([
    ["Genel anestezi","Anestezi uzmanı gaz sunumunu ve hastanın solunum desteğini yönetir."],
    ["Ameliyat sırasında izlem","Donanıma göre solunum gazlarının ve devre basıncının izlenmesine yardımcı olur."]],
    [["akis_olcerler","Kaynak göstergelerini bul","Eğitim ekranında kaynakları etiketlerinden ayır. Kullanım öncesi kontrol listesi ve yedek desteğin hazır olduğunu yetkili ekip doğrular."],
     ["korukler","Devre kontrolünü izle","Simülasyonda solunum çevrimini izle. Hareket görülmesi tek başına yeterli değildir. Kaçak ve alarm testlerinin sonucuna bak."],
     ["ekran","Uyarıyı paylaş","Ekranda ölçülen değerleri hedeflerden ayır. Klinikte uyumsuzluğu anestezi ekibi hemen değerlendirir."]],
    "Devre bütünlüğü üreticinin belirttiği testlerle doğrulanır."),
  elektrokoter: lesson([
    ["Cerrahi kesme","Modeldeki elektrocerrahi jeneratörü uygun modda doku kesisi için enerji sağlar."],
    ["Koagülasyon","Cerrahi ekip farklı bir modla küçük kanama odaklarının kontrolünü destekler."]],
    [["jenerator","Sistemi tanı","Eğitim modelindeki jeneratörü ve aksesuar işaretlerini bul. Operasyon öncesi uyumluluk ve yangın riski ekipçe değerlendirilir."],
     ["donus_elektrodu","Devreyi ayırt et","Monopolar düzende akım ayrı dönüş elektrodu üzerinden döner. Bipolar düzende iki uç arasında akar. Modelde monopolar yolu göster."],
     ["ekran","Uyarıyı tanı","Enerjisiz simülasyonda temas uyarısını bul. Klinikte uyarı çözülmeden cerrahi ekip işleme devam etmez."]],
    "Monopolar sistemde dönüş elektrodu akımın geniş bir alandan dönmesini sağlar."),
  endoskop: lesson([
    ["Gastroenteroloji","Esnek endoskop sindirim kanalının iç yüzeyini görüntüler."],
    ["Girişim odası","Uzman ekip uygun aksesuarla gerçekleştirilen işlemleri ekrandan takip eder."]],
    [["esnek_tup","İzlenebilirliği doğrula","Örnek kayıtta kimlik, işlem, cihaz kodu ve yeniden işleme kaydını karşılaştır. Klinikte hasarlı veya kaydı eksik cihaz ayrılır."],
     ["uc_kamera_isik","Görüntüyü denetle","Eğitim modelinde ışık ve kamera ucunu bul. Test hedefinde netliği ve görüntü sürekliliğini kontrol et."],
     ["ekran","Kaydı kapat","Örnek kayıtta görüntülerin doğru işleme ait olduğunu doğrula. Klinikte ekip cihazın yeniden işleme birimine teslimini kaydeder."]],
    "Görüntü kalitesi enfeksiyon kontrolü hakkında bilgi vermez."),
  santrifuj: lesson([
    ["Klinik biyokimya","Laboratuvarda farklı yoğunluktaki bileşenlerin ayrılmasında kullanılır."],
    ["Teknik eğitim","Boş ve enerjisiz makette rotor dengesinin titreşimle ilişkisi incelenir."]],
    [["rotor_ve_tupler","Dengeyi tanı","Enerjisiz makette karşılıklı yuvaları göster. Simetri ve kütle dengesi farklı kavramlardır."],
     ["kilit","Kapak uyarısını incele","Eğitim ekranında kilit uyarısını ara. Klinikte uyarı varken laboratuvar ekibi kullanımı durdurur."],
     ["kapak","Güvenli duruşu doğrula","Tam duruş doğrulanmadan kapağa müdahale etme. Olağandışı titreşimde laboratuvar ekibi kurumun güvenlik prosedürünü uygular."]],
    "Görsel benzerlik dengeli kütle dağılımını doğrulamaz."),
  inkubator: lesson([
    ["Laboratuvar","Bu kabin kontrollü ısıl ortam sağlar. Yenidoğan bakımında kullanılan küvöz farklı bir cihazdır."],
    ["Kalite kontrol","Boş kabinde gösterge ile bağımsız referansın tutarlılığı izlenir."]],
    [["kontrolcu","Göstergeyi oku","Boş eğitim kabininde hedef sıcaklık ve ölçülen sıcaklık alanlarını ayırt et."],
     ["sicaklik_sensoru","Okumaları karşılaştır","Aynı zamana ait gösterge ve referans kayıtlarını eşleştir. Farkı birimiyle kaydet."],
     ["cam_kapi","Sapmayı bildir","Kapı durumu ve alarm geçmişini kontrol et. Laboratuvarda açıklanamayan sapmayı cihaz sorumlusu inceler."]],
    "Hedef cihazın ulaşmaya çalıştığı değerdir. Gerçek ölçüm sensörden gelir."),
  otoklav: lesson([
    ["Merkezi sterilizasyon","Uygun, yeniden kullanılabilir tıbbi malzemelerin buharla sterilizasyonunda kullanılır."],
    ["Ameliyathane desteği","Yük kayıtları cerrahi setin hangi çevrimden geçtiğini izlemeye yarar."]],
    [["basinc_haznesi","Cihazı tanı","Boş modelde hazneyi bul. Malzeme uyumluluğunu ve kayıt sorumluluğunu sterilizasyon birimi doğrular."],
     ["kapak","Kapak durumunu kontrol et","Basınç ve sıcaklık tehlikesini belirle. Kilide müdahale etme. Kullanım yalnız yetkili birim personeline aittir."],
     ["basinc_gostergesi","Kayıtları karşılaştır","Örnek çevrim raporunda yük kimliğini ve kontrol sonuçlarını ara. Klinikte eksik kayıtlı yük kullanıma verilmez."]],
    "Serbest bırakma için tüm gerekli kontroller ve yetkili onayı gerekir.")
};
export const workshop = {
  breadboard: lesson([["Devre deneyi","Lehimsiz bağlantıları denemek için kullanılır."],["Hata bulma","Bağlantı sıraları devre şemasıyla karşılaştırılır."]],
    [["govde","Satırı bul","Enerjisiz kartta deliklerin harf ve numaralarını izle."],["orta_kanal","Grupları ayır","Orta kanalın iki tarafındaki klipslerin ayrı olduğunu modelde göster."],["guc_raylari","Rayları incele","Raylar ortada kesilebilir. Bağlantı şemasını kontrol et."]],
    "Karşılıklı klipsler birbirinden yalıtılmıştır."),
  esp32: lesson([["Sensör deneyi","Örnek ölçümleri işler."],["Gösterim","Yapay sinyali eğitim ekranına iletir."]],
    [["kart","Kartı tanı","Kart sürümünü örnek şemayla karşılaştır."],["pinler","Pinleri eşleştir","Enerjisiz kartta besleme ve veri uçlarını ayır. Eğitim devresini insana bağlama."],["usb_soketi","Veri yolunu bul","Bilgisayar bağlantısını modelde göster. Deney için yalnız yapay sinyaller kullan."]],
    "Pin yerleşimi sürüme göre değişebilir."),
  multimetre: lesson([["Pil kontrolü","Düşük gerilimli eğitim pilini incelemek için kullanılır."],["Süreklilik","Enerjisiz bağlantıların iletkenliğini sınar."]],
    [["problar","Uçları incele","Yalıtımı hasarlı probu ayır. Şebekede çalışma."],["doner_anahtar","İşlevi seç","Enerjisiz eğitim kablosu için süreklilik simgesini bul."],["ekran","Göstergeyi oku","Simülasyonda açık devre göstergesini düşük dirençten ayır."]],
    "Harici gerilim ölçümü bozabilir ve cihaza zarar verebilir."),
  havya: lesson([["Montaj","Eğitim kartında kalıcı elektriksel bağlantı yapılır."],["Atölye","Deneme kartındaki lehim birleşimleri yenilenir."]],
    [["istasyon","Çalışma alanını hazırla","Gözetmenle gözlük, duman emişi ve ısıya dayanıklı yüzeyi kontrol et."],["havya_kalemi","Tutuşu tanı","Soğuk makette yalıtılmış sapı ve sıcak ucu ayırt et."],["stand","Park yerini bul","Kalemi standına bırak. Enerjiyi kes ve soğumadan kaldırma."]],
    "Stand sıcak ucu çalışma yüzeyinden uzak tutar.")
};

for(const item of additions) {
  if (clinical[item.id] || workshop[item.id]) throw Error("Tekrarlı cihaz "+item.id);
  clinical[item.id]=item.lesson;
}
for (const [id, item] of Object.entries({...clinical, ...workshop})) {
  const example = item.example || scenarios[id];
  if (!example?.title || !example.text || !item.summary || !item.steps.some(([key])=>key===example.part))
    throw Error("Örnek, parça veya özet eksik: "+id);
  item.example = example;
}

import { additions } from "../site/app/wards/index.js";
import { scenarios } from "./scenarios.mjs";
// Sıra aynı zamanda ders kataloğu ve “Sıradaki ders” rotasıdır.
// İki kullanım amacı, modelle eşleşen adımlar ve iki geri bildirimli karar.
function lesson(contexts, steps, question, answers, correct, why) {
  return { contexts, steps, question, answers, correct, why };
}
export const clinical = {
  numunekabi: lesson([
    ["Poliklinik", "Kapalı örnek tüpleri uygun taşıma sistemiyle laboratuvara gider. Bu model taşıma kutusunu gösterir."],
    ["Laboratuvar kabulü", "Kutunun kodu ile sevk kaydı karşılaştırılır. Tüplerin kimlik ve istem kontrolü ayrıca yapılır."]],
    [["govde","Kabı seç","Boş eğitim kutusunu incele. Gövdede çatlak ve deformasyon ara. Gerçek taşıma için kurumun onaylı sistemini kullan."],
     ["kapak","Kapağı kontrol et","Boş modelde kapağın eğri durmadığını ve tam kapandığını doğrula. Hasarlı kabı ayır."],
     ["etiket","Kimliği eşleştir","Kurgusal taşıma kodunu sevk kaydıyla karşılaştır. Etiket gövdede okunaklı kalmalı."]],
    "Etiket yalnız kapakta. Neden sorun olabilir?",["Kapağın rengi görünmez.","Kapak değişince kimlik başka kaba taşınabilir."],1,"Taşıma kodu kutuyla birlikte kalmalı. Uyuşmazlığı tahminle düzeltme, kabul prosedürünü izle."),
  atesolcer: lesson([
    ["Triyaj","Temassız alın ölçümüyle ilk değerlendirme için vücut sıcaklığı tahmin edilir."],
    ["Servis","Aynı bölge ve yöntemle yapılan tekrarlar zaman içindeki değişimi gösterir."]],
    [["mercek","Ölçüm alanını hazırla","Merceğin temiz, alnın kuru ve açık olduğunu kontrol et. Ortama uyum süresi için cihaz kılavuzuna bak."],
     ["tetik","Vücut modunda ölç","Ekranda vücut modunu doğrula. Sensörü alna dik tut, modelin belirttiği mesafede ölçüm tuşuna bas."],
     ["ekran","Sonucu doğrula","Birim, ölçüm bölgesi ve saati kaydet. Beklenmedik sonuçta koşulları kontrol edip kurumun doğrulama yöntemini kullan."]],
    "Alın ölçümünde ekranda nesne simgesi var. Ne yaparsın?",["Vücut modunu seçip yeniden ölçerim.","İlk değeri vücut sıcaklığı olarak kaydederim."],0,"Nesne modu yüzey sıcaklığını gösterir. Vücut modu farklı bir hesap kullanır."),
  oksimetre: lesson([
    ["Acil servis","Parmak sensörü oksijen satürasyonunu tahmin eder ve nabzı gösterir."],
    ["Derlenme","İşlem sonrası satürasyon eğilimi izlenir. Solunumun yeterliliği ayrıca değerlendirilir."]],
    [["alt_yastik","Uygun sensörü seç","Parmağa uygun boyda, temiz bir sensör seç. Soğuk el, oje ve hareket sinyali bozabilir."],
     ["led","Parmağı hizala","Parmak ışık kaynağıyla algılayıcı arasına yerleşir. Eli destekle ve sabit bir nabız sinyali bekle."],
     ["ekran","Sinyali sayıdan önce kontrol et","SpO₂ yüzdesini nabız hızından ayır. Cilt pigmentasyonu ve zayıf dolaşım ölçümü etkileyebilir. Bulgularla uyuşmazsa ekibe bildir."]],
    "El hareket ederken nabız dalgası kayboldu. Hangi bilgi eksik?",["Ekranın parlaklık düzeyi","Ölçümü destekleyen güvenilir sinyal"],1,"Hareket optik sinyali bozar. Hastayı değerlendir ve sensör temasını kontrol et."),
  ekg: lesson([
    ["Acil servis","Belirti anındaki kalp elektrik etkinliği kayıt altına alınır."],
    ["Kardiyoloji","Kontrol kaydı önceki EKG ile karşılaştırılır. Aynı elektrot düzeni karşılaştırmayı kolaylaştırır."]],
    [["elektrot_kablolari","Kabloları eşleştir","Kimliği doğrula ve işlemi açıkla. Eğitim mankeninde kablo işaretlerini standart elektrot şemasıyla eşleştir."],
     ["ekran","İzi incele","Hareketsiz kayıtta kopuk elektrot uyarısı ve temel çizgide oynama ara. Gevşek teması düzeltmeden kaydı onaylama."],
     ["yazici","Kaydı doğrula","Kayıt üstündeki kimlik, tarih, hız ve kazancı kontrol et. Yorumu yetkili klinisyene bırak."]],
    "Çıktıdaki isim önceki hastaya ait. Ne yaparsın?",["Kaydı ayırır, kimlik doğrulama sürecini başlatırım.","Saat doğruysa çıktıyı dosyalarım."],0,"Yanlış eşleştirilmiş bir kayıt başka kişinin değerlendirmesini etkileyebilir."),
  steteskop: lesson([
    ["Kalp sesleri","Kalbin farklı dinleme odaklarındaki sesleri karşılaştırmak için kullanılır."],
    ["Akciğer sesleri","Sağ ve sol akciğerin aynı seviyesindeki solunum seslerini karşılaştırmaya yarar."]],
    [["kulaklik","Dinlemeye hazırlan","Kulak uçlarını ve başlığı temizle. Uçlar kulak kanalına doğru hafifçe öne baksın. Elektronik modelde düşük sesle başla."],
     ["diyafram","Temas kur","İzin ve mahremiyet sağlandıktan sonra diyafram çıplak cilde düz oturur. Model üzerinde sürtünmeyi önle."],
     ["gogus_basligi","Bölgeleri karşılaştır","Solunum sesleri için karşılıklı bölgeleri sırayla dinle. Bulguyu bölgesiyle kaydet ve başlığı temizle."]],
    "Başlık kumaşa sürtünürken ek ses var. Önce neyi kontrol edersin?",["Başlık temasını","Ekran parlaklığını"],0,"Kumaşın sürtünmesi vücut seslerini maskeleyebilir."),
  tansiyon: lesson([
    ["Poliklinik","Dinlenme sonrası üst koldan kan basıncı ölçülür."],
    ["Servis","Aynı kolda ve karşılaştırılabilir koşullarda tekrarlanan ölçümler değişimi gösterir."]],
    [["manset","Manşeti seç","Kol çevresini manşetin aralığıyla eşleştir. Uygun çıplak kolu kalp hizasında destekle. Otururken ayaklar yerde, sırt destekli olsun."],
     ["dugme","Ölçümü başlat","Dinlenme sonrası manşeti üzerindeki işaretlere göre yerleştir. Hortumun kıvrılmadığını kontrol et ve ölçüm boyunca konuşmamayı iste."],
     ["ekran","Sonucu kaydet","Büyük ve küçük tansiyonu mmHg cinsinden kaydet. Nabzı ayrı yaz. Kol, duruş, saat ve hata uyarılarını belirt."]],
    "Kol çevresi manşette yazan üst sınırı aşıyor. Ne seçersin?",["Aynı manşeti daha sıkı sararım.","Kol çevresini kapsayan manşeti seçerim."],1,"Küçük manşet ölçümü olduğundan yüksek gösterebilir."),
  monitor: lesson([
    ["Yoğun bakım","EKG ritmi, nabız ve oksijen satürasyonu birlikte izlenir. Geçmiş eğriler değişimin ne zaman başladığını gösterir."],
    ["Derlenme","Anestezi sonrası solunum, oksijenlenme ve aralıklı manşet basıncı takip edilir. Ekip devrinde son ölçüm saatleri önemlidir."]],
    [["olcum_modulleri","İzlemi hazırla","Hasta kimliğini ve profilini doğrula. İzlem planındaki her ölçüm için uygun modül ve sensörün hazır olduğunu kontrol et."],
     ["hasta_kablolari","Sensörleri eşleştir","Eğitim mankeninde EKG kablosunu, SpO₂ probunu ve manşet hortumunu etiketli girişleriyle eşleştir. Yalnız renge güvenme."],
     ["ekran","Dalgaları sayılarla karşılaştır","EKG kalbin elektriksel etkinliğini, SpO₂ dalgası çevresel nabız sinyalini gösterir. Manşet basıncının son ölçüm saatine bak."],
     ["alarm_isigi","Alarmı değerlendir","Sesli ve görsel uyarıların etkinliğini ve kişiye özel sınırları ekip planıyla doğrula. Alarmda önce hastayı değerlendir, gerektiğinde yardım çağır. Ardından sinyali kontrol et."]],
    "Ekranda basınç değeri var ama zaman damgası eski. Bu ne anlama gelir?",["Son manşet ölçümü ekranda kalmış olabilir.","Basınç her kalp atımında yenilenmiştir."],0,"Aralıklı ölçüm iki çevrim arasında güncellenmez. Devirde değerle birlikte ölçüm saatini de aktar."),
  spirometre: lesson([
    ["Solunum laboratuvarı","Zorlu soluk verme sırasında hacim ve akım kaydedilir."],
    ["Göğüs hastalıkları","Kalitesi doğrulanmış önceki ve güncel kayıtlar solunum işlevindeki değişimi gösterir."]],
    [["agizlik_filtresi","Hazırlığı doğrula","Eğitimli uygulayıcı test uygunluğunu ve cihazın kalite kontrolünü doğrular. Kişiye özel ağızlık ve uygun filtre kullanılır."],
     ["akis_borusu","Akımı izle","Modelde hava yolunun açık olduğunu kontrol et. Gözetimli manevrada ağızlık çevresinden kaçak ve öksürük kaydı bozabilir. Rahatsızlıkta testi durdur."],
     ["ekran","Eğri kalitesini incele","Akım-hacim eğrisini, kabul koşullarını ve tekrarların tutarlılığını kontrol et. Kalite sorununu rapora ekle."]],
    "Manevranın başında öksürük oldu. Kayıt nasıl ele alınır?",["Doğrudan en iyi sonuç seçilir.","Etkilenen ölçütün kabul edilebilirliği incelenir."],1,"İlk saniyedeki öksürük özellikle ilk saniye hacmini etkileyebilir."),
  pompa: lesson([
    ["Yoğun bakım","Şırınga pompası, reçete edilmiş küçük sıvı hacimlerini kontrollü hızla iletir."],
    ["Ameliyathane","Anestezi ekibi sürekli infüzyonları ayrı kanallarda izler. Devirde her hat kendi istemiyle eşleşmelidir."]],
    [["siringa","İstemi ve şırıngayı doğrula","Eğitim ekranında kimlik, istem, sıvı etiketi, birim ve uyumlu şırınga tipini karşılaştır. Gerçek hastaya bağlantı yapma."],
     ["kelepce","Yerleşimi incele","Boş modelde gövdenin tutucuya ve pistonun iticiye oturduğunu doğrula. Tanınan boyut etiketten farklıysa ilerleme."],
     ["ekran","Güvenlik kontrolünü yap","Simülasyonda hız birimini, kanal adını ve hat etiketini istemle karşılaştır. Kurumun bağımsız kontrol ve alarm prosedürlerini izle."]],
    "Pompa başka bir şırınga boyutu gösteriyor. Ne yaparsın?",["Başlatmadan uyumu ve yerleşimi doğrularım.","Yalnız hız değerini kontrol ederim."],0,"Pompa piston hareketini hacme şırınga geometrisiyle çevirir. Yanlış seçim iletimi etkiler."),
  ventilator: lesson([
    ["Yoğun bakım","Solunum yetersizliğinde ekip, solunumu desteklemek için basınç, hacim ve akım eğrilerini izler."],
    ["Ameliyathane","Anestezi sırasında solunumu desteklemek ve devre bütünlüğünü izlemek için kullanılır."]],
    [["hasta_devresi","Devreyi tanı","Eğitim devresinde gidiş ve dönüş kollarını işaretlerinden ayırt et. Bağlantıların bütünlüğünü cihaz şemasıyla karşılaştır."],
     ["test_akcigeri","Test sonucunu kontrol et","Eğitimli ekip kullanımdan önce üreticinin öngördüğü devre ve alarm kontrollerini test akciğeriyle doğrular. Başarısız cihazı ayır."],
     ["ekran","Eğrileri izle","Simülasyonda ayarlanan ve ölçülen değerleri ayırt et. Gerçek alarmda önce hastayı değerlendir ve yetkili ekibi hemen çağır."]],
    "Devre testi başarısızken ne yapılır?",["Ekran çalışıyorsa test geçerli sayılır.","Cihaz kullanımdan ayrılır ve sorumlu ekip bilgilendirilir."],1,"Ekranın çalışması devrenin bütünlüğünü kanıtlamaz."),
  defibrilator: lesson([
    ["Acil müdahale","Eğitimli ekip belirli kalp durması ritimlerinde defibrilasyon için kullanır."],
    ["Ritim izlemi","Monitörlü model EKG gösterir. Uygun modellerde senkronize kardiyoversiyon ayrı bir uzmanlık işlevidir."]],
    [["pil","Hazır olma durumunu incele","Eğitim cihazında durum göstergesini, öz test sonucunu, bataryayı ve aksesuarların son kullanma tarihini kontrol et."],
     ["ekran","Modu ayırt et","Eğitim ekranında izleme durumunu ve elektrot bağlantı uyarısını bul. Gerçek cihazda müdahale yalnız yetkili ekip ve resüsitasyon protokolü kapsamındadır."],
     ["govde","Devir kontrolünü yap","Simülasyon sonunda olay kaydının ve malzeme kontrolünün kime bildirileceğini belirle. Arızalı cihazı hazır olarak işaretleme."]],
    "Öz test uyarısı bulunan cihaz için ne yaparsın?",["Sorumluya bildirir, çalışır yedek sağlanmasını isterim.","Yalnız batarya simgesine bakarak hazır sayarım."],0,"Öz test, batarya düzeyinin ötesinde işlevleri denetler."),
  ultrason: lesson([
    ["Radyoloji","Karın organlarının yapısı gerçek zamanlı incelenir."],
    ["Damar incelemesi","Doppler modu kan akımının yönü ve hızı hakkında bilgi sağlar. Renk skalası seçilen ayara bağlıdır."]],
    [["prob","Probu seç","İncelenecek derinliğe uygun probu belirle. Yüzey ve kablo bütünlüğü ile uygulamaya uygun dezenfeksiyonu kontrol et."],
     ["kontrol_paneli","Görüntüyü yönlendir","Eğitim fantomunda prob işaretiyle ekran yönünü eşleştir. Derinlik görüş alanını, kazanç görüntü parlaklığını değiştirir."],
     ["ekran","Görüntüyü etiketle","Hasta kimliği, bölge, taraf ve yönü doğrulayarak kaydet. İnceleme sonunda probu üreticinin talimatına göre işle."]],
    "Fantomun derin bölümü ekranın altında kalıyor. Hangi kontrol ilgilidir?",["Ses düzeyi","Görüntü derinliği"],1,"Derinlik görülen alanın sınırını değiştirir. Kazanç aynı alanın parlaklığını değiştirir."),
  bt: lesson([
    ["Acil görüntüleme","Travmada kesitsel görüntülerle iç yapıların hızlı değerlendirilmesine yardımcı olur."],
    ["Radyoloji","Göğüs veya karın incelemelerinde farklı düzlemlerde anatomik ayrıntı sağlar."]],
    [["masa","İstemi eşleştir","Yetkili ekiple kimlik, bölge ve tetkiki doğrula. Gebelik olasılığı ve kontrast güvenliği kontrollerini kurum protokolüne göre tamamla."],
     ["gantri_kapagi","Konumu doğrula","Modelde masa ve halka merkezini bul. Hareketin görüntüyü nasıl etkileyebileceğini ve hasta ile iletişim yöntemini açıkla."],
     ["dedektor_dizisi","Seriyi kontrol et","Simülasyonda kesitlerin doğru bölgeye ait olduğunu doğrula. İyonlaştırıcı ışın kullanıldığı için tekrar kararını yetkili ekibe bırak."]],
    "İstemle seçili bölge uyuşmuyor. Ne yapılır?",["Çekim öncesi istem netleştirilir.","Çekim sonrası seri adı değiştirilir."],0,"Doğru inceleme seçimi gereksiz ışınlanmayı önler."),
  mri: lesson([
    ["Nöroloji","Beyin ve omurilik gibi yumuşak dokular farklı görüntü dizileriyle incelenir."],
    ["Ortopedi","Eklem içindeki bağ ve kıkırdak yapılarının değerlendirilmesine yardımcı olur."]],
    [["superiletken_miknatis","Alan güvenliğini doğrula","MR alanına girişten önce herkes ve tüm ekipman taranır. İmplant modelini ve kullanım koşullarını MR güvenlik ekibi doğrular."],
     ["rf_bobini","Bölgeyi eşleştir","Modelde incelenecek bölgeyle alıcı bobini eşleştir. İşitme korumasını ve çağrı sistemini yetkili ekiple doğrula."],
     ["masa","İletişimi sürdür","Hareketsizliğin nedenini anlat. İnceleme boyunca hastanın iletişim kurabildiğini doğrula. Isınma veya rahatsızlığı hemen ekibe bildir."]],
    "İmplantın modeli bilinmiyor. Ne yaparsın?",["Önceki çekimi yeterli sayarım.","Girişi bekletip MR güvenlik ekibine danışırım."],1,"MR koşulları implantın modeline ve incelemeye bağlıdır. Ana alan çekimler arasında da etkin olabilir."),
  gamaKamera: lesson([
    ["Kemik sintigrafisi","İşaretleyicinin iskelet boyunca dağılımı incelenir."],
    ["Böbrek sintigrafisi","Ardışık görüntülerle böbreklerin işlevi ve boşaltım değişimi değerlendirilir."]],
    [["masa","Hazırlığı doğrula","Nükleer tıp ekibiyle kimliği, tetkiki, zaman kaydını ve radyasyon güvenliği kontrollerini doğrula."],
     ["ust_bas_kasasi","Algılayıcıyı tanı","Modelde başlığın hareket alanını bul. Ekip konumu kontrol ederken hastayla iletişimi sürdür."],
     ["kristal","Serileri ayır","Tek görüntü dağılımı, ardışık görüntüler zamana bağlı değişimi gösterir. Hareket ve zaman kayıtlarını incele."]],
    "Zamana bağlı değişim için hangi kayıt uygundur?",["Saatleri bilinen ardışık görüntüler","Tek bir son görüntü"],0,"Değişimi değerlendirmek için birden fazla zaman noktası gerekir."),
  pet: lesson([
    ["Onkoloji","Uygun işaretleyiciyle dokulardaki metabolik etkinliğin dağılımı ve zaman içindeki değişimi incelenir."],
    ["Nöroloji","Seçilen işaretleyiciye göre beyin metabolizması veya belirli moleküler hedefler değerlendirilir."]],
    [["masa","Tetkiki doğrula","Kimlik, istem, hazırlık ve zaman kayıtlarını nükleer tıp ekibiyle doğrula. Kurumun radyasyon güvenliği kurallarını izle."],
     ["sintilator_halkasi","Hareketi önle","Modelde algılayıcı halkayı bul. PET ve BT görüntülerinin eşleşmesi için konumu korumanın önemini açıkla."],
     ["gantri_kapagi","Eşleşmeyi incele","Örnek PET/BT katmanlarında anatomik sınırları karşılaştır. Olası kaymayı yorum öncesi yetkili ekibe bildir."]],
    "PET ve BT katmanları kaymış. Neyi sorgularsın?",["Yazıcının kağıt boyutunu","Çekimler arasındaki hareketi"],1,"Konum değişikliği, etkinliğin yanlış anatomik bölgede görünmesine neden olabilir."),
  anestezi: lesson([
    ["Genel anestezi","Anestezi uzmanı gaz sunumunu ve hastanın solunum desteğini yönetir."],
    ["Ameliyat sırasında izlem","Donanıma göre solunum gazlarının ve devre basıncının izlenmesine yardımcı olur."]],
    [["akis_olcerler","Kaynak göstergelerini bul","Eğitim ekranında kaynakları etiketlerinden ayır. Kullanım öncesi kontrol listesi ve yedek desteğin hazır olduğunu yetkili ekip doğrular."],
     ["korukler","Devre kontrolünü izle","Simülasyonda solunum çevrimini izle. Hareket görülmesi tek başına yeterli değildir. Kaçak ve alarm testlerinin sonucuna bak."],
     ["ekran","Uyarıyı paylaş","Ekranda ölçülen değerleri hedeflerden ayır. Bir uyumsuzlukta anestezi ekibini hemen haberdar et."]],
    "Körük hareketi tek başına hangi bilgiyi vermez?",["Devrenin kaçak testini geçtiğini","Hareketin gözlendiğini"],0,"Devre bütünlüğü üreticinin belirttiği testlerle doğrulanır."),
  elektrokoter: lesson([
    ["Cerrahi kesme","Modeldeki elektrocerrahi jeneratörü uygun modda doku kesisi için enerji sağlar."],
    ["Koagülasyon","Cerrahi ekip farklı bir modla küçük kanama odaklarının kontrolünü destekler."]],
    [["jenerator","Sistemi tanı","Eğitim modelindeki jeneratörü ve aksesuar işaretlerini bul. Operasyon öncesi uyumluluk ve yangın riski ekipçe değerlendirilir."],
     ["donus_elektrodu","Devreyi ayırt et","Monopolar düzende akım ayrı dönüş elektrodu üzerinden döner. Bipolar düzende iki uç arasında akar. Modelde monopolar yolu göster."],
     ["ekran","Uyarıyı tanı","Enerjisiz simülasyonda temas uyarısını bul. Uyarı çözülmeden ilerleme ve sorumlu cerrahi ekibe bildir."]],
    "Bu modelde ayrı dönüş elektrodu hangi düzeni gösterir?",["Bipolar","Monopolar"],1,"Monopolar sistemde dönüş elektrodu akımın geniş bir alandan dönmesini sağlar."),
  endoskop: lesson([
    ["Gastroenteroloji","Esnek endoskop sindirim kanalının iç yüzeyini görüntüler."],
    ["Girişim odası","Uzman ekip uygun aksesuarla gerçekleştirilen işlemleri ekrandan takip eder."]],
    [["esnek_tup","İzlenebilirliği doğrula","Kimlik, işlem, cihaz kodu ve yeniden işleme kaydını karşılaştır. Hasarlı veya kaydı eksik cihazı ayır."],
     ["uc_kamera_isik","Görüntüyü denetle","Eğitim modelinde ışık ve kamera ucunu bul. Test hedefinde netliği ve görüntü sürekliliğini kontrol et."],
     ["ekran","Kaydı kapat","Görüntülerin doğru işleme ait olduğunu doğrula. Kullanılmış cihazın yeniden işleme birimine teslimini kaydet."]],
    "Görüntü net, yeniden işleme kaydı eksik. Ne yapılır?",["Kullanım bekletilir, kayıt doğrulanır.","Net görüntü yeterli sayılır."],0,"Görüntü kalitesi enfeksiyon kontrolü hakkında bilgi vermez."),
  santrifuj: lesson([
    ["Klinik biyokimya","Laboratuvarda farklı yoğunluktaki bileşenlerin ayrılmasında kullanılır."],
    ["Teknik eğitim","Boş ve enerjisiz makette rotor dengesinin titreşimle ilişkisi incelenir."]],
    [["rotor_ve_tupler","Dengeyi tanı","Enerjisiz makette karşılıklı yuvaları göster. Simetri ve kütle dengesi farklı kavramlardır."],
     ["kilit","Kapak uyarısını incele","Eğitim ekranında kilit uyarısını ara. Uyarı varken kullanımı durdur ve yetkiliye bildir."],
     ["kapak","Güvenli duruşu doğrula","Tam duruş doğrulanmadan kapağa müdahale etme. Olağandışı titreşim durumunda kurumun güvenlik prosedürünü izle."]],
    "Aynı görünen iki maket parçasının hangi özelliği farklı olabilir?",["Yuva sayısı","Kütlesi"],1,"Görsel benzerlik dengeli kütle dağılımını doğrulamaz."),
  inkubator: lesson([
    ["Laboratuvar","Bu kabin kontrollü ısıl ortam sağlar. Yenidoğan bakımında kullanılan küvöz farklı bir cihazdır."],
    ["Kalite kontrol","Boş kabinde gösterge ile bağımsız referansın tutarlılığı izlenir."]],
    [["kontrolcu","Göstergeyi oku","Boş eğitim kabininde hedef sıcaklık ve ölçülen sıcaklık alanlarını ayırt et."],
     ["sicaklik_sensoru","Okumaları karşılaştır","Aynı zamana ait gösterge ve referans kayıtlarını eşleştir. Farkı birimiyle kaydet."],
     ["cam_kapi","Sapmayı bildir","Kapı durumu ve alarm geçmişini kontrol et. Açıklanamayan sapmada cihazı sorumluya bildir."]],
    "Hedef değer hangi bilgiyi verir?",["İstenen sıcaklığı","Bağımsız olarak ölçülmüş sıcaklığı"],0,"Hedef cihazın ulaşmaya çalıştığı değerdir. Gerçek ölçüm sensörden gelir."),
  otoklav: lesson([
    ["Merkezi sterilizasyon","Uygun, yeniden kullanılabilir tıbbi malzemelerin buharla sterilizasyonunda kullanılır."],
    ["Ameliyathane desteği","Yük kayıtları cerrahi setin hangi çevrimden geçtiğini izlemeye yarar."]],
    [["basinc_haznesi","Cihazı tanı","Boş modelde hazneyi bul. Malzeme uyumluluğunu ve kayıt sorumluluğunu sterilizasyon birimi doğrular."],
     ["kapak","Kapak durumunu kontrol et","Basınç ve sıcaklık tehlikesini belirle. Kilide müdahale etme. Kullanım yalnız yetkili birim personeline aittir."],
     ["basinc_gostergesi","Kayıtları karşılaştır","Örnek çevrim raporunda yük kimliğini ve kontrol sonuçlarını ara. Eksik kayıtlı yükü kullanıma verme."]],
    "Tek bir basınç değeri yükü serbest bırakmak için yeterli mi?",["Evet","Hayır"],1,"Serbest bırakma için tüm gerekli kontroller ve yetkili onayı gerekir.")
};
export const workshop = {
  breadboard: lesson([["Devre deneyi","Lehimsiz bağlantıları denemek için kullanılır."],["Hata bulma","Bağlantı sıraları devre şemasıyla karşılaştırılır."]],
    [["govde","Satırı bul","Enerjisiz kartta deliklerin harf ve numaralarını izle."],["orta_kanal","Grupları ayır","Orta kanalın iki tarafındaki klipslerin ayrı olduğunu modelde göster."],["guc_raylari","Rayları incele","Raylar ortada kesilebilir. Bağlantı şemasını kontrol et."]],
    "Kanalın iki yanı kendiliğinden bağlı mı?",["Hayır","Evet"],0,"Karşılıklı klipsler birbirinden yalıtılmıştır."),
  esp32: lesson([["Sensör deneyi","Örnek ölçümleri işler."],["Gösterim","Yapay sinyali eğitim ekranına iletir."]],
    [["kart","Kartı tanı","Kart sürümünü örnek şemayla karşılaştır."],["pinler","Pinleri eşleştir","Enerjisiz kartta besleme ve veri uçlarını ayır. Eğitim devresini insana bağlama."],["usb_soketi","Veri yolunu bul","Bilgisayar bağlantısını modelde göster. Deney için yalnız yapay sinyaller kullan."]],
    "Kart sürümü değişti. Neyi doğrularsın?",["Kutu rengini","Pin şemasını"],1,"Pin yerleşimi sürüme göre değişebilir."),
  multimetre: lesson([["Pil kontrolü","Düşük gerilimli eğitim pilini incelemek için kullanılır."],["Süreklilik","Enerjisiz bağlantıların iletkenliğini sınar."]],
    [["problar","Uçları incele","Yalıtımı hasarlı probu ayır. Şebekede çalışma."],["doner_anahtar","İşlevi seç","Enerjisiz eğitim kablosu için süreklilik simgesini bul."],["ekran","Göstergeyi oku","Simülasyonda açık devre göstergesini düşük dirençten ayır."]],
    "Süreklilik için hangi devre uygundur?",["Enerjisi kesilmiş boş eğitim devresi","Çalışan cihaz"],0,"Harici gerilim ölçümü bozabilir ve cihaza zarar verebilir."),
  havya: lesson([["Montaj","Eğitim kartında kalıcı elektriksel bağlantı yapılır."],["Atölye","Deneme kartındaki lehim birleşimleri yenilenir."]],
    [["istasyon","Çalışma alanını hazırla","Gözetmenle gözlük, duman emişi ve ısıya dayanıklı yüzeyi kontrol et."],["havya_kalemi","Tutuşu tanı","Soğuk makette yalıtılmış sapı ve sıcak ucu ayırt et."],["stand","Park yerini bul","Kalemi standına bırak. Enerjiyi kes ve soğumadan kaldırma."]],
    "Kalem ara verildiğinde nereye bırakılır?",["Kart üstüne","Isıya dayanıklı standına"],1,"Stand sıcak ucu çalışma yüzeyinden uzak tutar.")
};

for(const item of additions) {
  if (clinical[item.id] || workshop[item.id]) throw Error("Tekrarlı cihaz "+item.id);
  clinical[item.id]=item.lesson;
}
for (const [id, item] of Object.entries({...clinical, ...workshop})) {
  const scenario = item.scenario || scenarios[id];
  if (!scenario || !item.steps.some(([key])=>key===scenario.part)) throw Error("Vaka parçası eksik: "+id);
  for (const q of [item,scenario]) {
    if (!q.question || !q.why || q.answers.length!==2 || new Set(q.answers).size!==2 || ![0,1].includes(q.correct)) throw Error("Soru hatalı: "+id);
  }
  item.scenario = scenario;
}

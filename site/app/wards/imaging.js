import {ward,instrument as device} from "./catalog.js";
export default [
ward(2,"rontgenodasi","Röntgen",
device("rontgen","Dijital röntgen",[["Radyoloji","X ışınlarının dokulardaki farklı zayıflamasını görüntüler."],["Ortopedi","Kemik yapıların ve dizilimin incelenmesine yardım eder."]],[
 ["Sabit kaide","base",110,14,140,null,"Taşıyıcı ve alıcı yüzeyi dengeler.","Sanal odada ekipman çevresindeki boşluğu incele."],
 ["Dikey taşıyıcı","column",24,192,24,"T 1 -39 -38","Kaynak grubunun konumunu taşır.","Taşıyıcıyla görüntü alanı arasındaki ilişkiyi bul."],
 ["Askı kolu","arm",76,18,22,"R 2 0 77","Kaynak başlığını alıcı üzerinde tutar.","Eğitim çiziminde kaynağın ve alıcının eksenlerini karşılaştır."],
 ["Tüp başlığı","tubehead",35,36,35,"F 3 3 0","X ışını kaynağını koruyucu gövdede taşır.","Hasta kimliği, istem, anatomik bölge ve taraf doğrulamasını değerlendir. Gerçek ışınlama yapılmaz."],
 ["Dijital alıcı","detector",45,4,50,"T 1 14 -9.5","Gelen ışını elektrik sinyaline dönüştürür.","Örnek görüntünün yön işaretini ve alan kapsamını kontrol et."]],[5,"İstem sağ, görüntü işareti sol. Ne yapılmalı?","Kaydı doğrulat","Görüntüyü ters çevir",0,"Taraf uyuşmazlığını ekip çözmelidir. Görüntü düzenlemek kimliği doğrulamaz."],
 ["Sayısal görüntünün sinyalini hangi bölüm üretir?","Tüp askısı","Alıcı",1,"Alıcıdan gelen sinyal görüntü işlemeye gider."]),
device("mobilrontgen","Mobil röntgen",[["Yoğun bakım","Nakli zor hastalarda yatak başı görüntüleme sağlar."],["Acil servis","Taşınabilir kaynakla gerekli bölgelerin değerlendirilmesini destekler."]],[
 ["Mobil şasi","cart",73,20,108,null,"Sistemi odalar arasında taşır.","Geçiş yolunu ve sabitleme durumunu sanal planda kontrol et."],
 ["Enerji ve kumanda birimi","console",67,65,62,"T 1 0 18","Pil ve sistem durumunu gösterir.","Sanal iş listesinde doğru yatak ve hasta eşleşmesini seç."],
 ["Direk","column",18,155,18,"T 1 0 -33","Uzanan kolun yükünü taşır.","Çevredeki hatların hareket alanı dışında olup olmadığını incele."],
 ["Uzatma kolu","arm",17,15,96,"F 3 0 60","Başlığın yatağa erişmesine yardım eder.","Örnekte kolun geçiş yoluna dikkat et."],
 ["Kaynak başlığı","tubehead",32,31,29,"F 4","Görüntüleme kaynağını taşır.","Işın güvenliğini yalnız yetkili radyoloji ekibi yönetir."]],[2,"İş listesinde önceki yatak seçili. Ne yapılır?","Oda numarası yeterli","Kimlik ve istem yeniden doğrulanır",1,"Yatak numarası tek başına hasta kimliği değildir."],
 ["Taşınabilir cihazın kullanım avantajı nedir?","Hasta naklini azaltabilmesi","İyonlaştırıcı ışın içermemesi",0,"Mobil röntgen de X ışınlarıyla çalışır."]),
device("mamografi","Mamografi",[["Tarama","Meme dokusunda erken bulguların araştırılmasına yardım eder."],["Tanısal görüntüleme","Belirli bir alanın ayrıntılı incelenmesini sağlar."]],[
 ["Kaide","base",72,10,78,null,"Dikey sistemi dengeler.","Maketin sabit zeminle ilişkisini kontrol et."],
 ["Taşıyıcı","column",23,181,23,"T 1 0 -22","Kaynak ile alıcıyı ortak düzlemde tutar.","İstemde belirtilen tarafı örnek dosyayla karşılaştır."],
 ["Görüntü alıcısı","detector",36,10,37,"F 2 0 0","Meme dokusundan geçen ışını ölçer.","Örnek kayıtta taraf ve görüntü yönünü kontrol et."],
 ["Bası plakası","paddle",31,2,31,"F 2 0 34","Doku kalınlığının ve hareketin azalmasına yardım eder.","Ağrı bildirimini hemen yetkili uygulayıcıya ilet."],
 ["Kaynak başlığı","tubehead",31,28,40,"F 2 0 68","Görüntüleme ışınını alıcıya yöneltir.","Örnek alanın tamamının görüldüğünü incele."]],[4,"Kişi belirgin ağrı bildiriyor. Ne yapılır?","Durum hemen değerlendirilir","İşlem bitene kadar beklenir",0,"İletişim ve kişinin güvenliği önceliklidir."],
 ["Bası plakası neyi azaltmaya yardım eder?","Dosya boyutunu","Hareketi ve doku kalınlığını",1,"Daha eşit kalınlık görüntüleme koşullarını etkiler."])),
ward(2,"girisim","Girişimsel görüntüleme",
device("anjiyo","Anjiyografi sistemi",[["Kardiyoloji","Koroner damarların görüntülenmesini destekler."],["Girişimsel radyoloji","Damar içindeki akımın görüntü dizisiyle incelenmesine yardım eder."]],[
 ["Zemin gövdesi","base",103,18,151,null,"Döner kolun ağırlığını zemine iletir.","Sanal odada hareket sınırını ve çevredeki ekipmanı incele."],
 ["Dönüş ekseni","column",30,136,30,"T 1 0 -56","C kolun farklı yönlerden bakmasını sağlar.","Hareket yolunda engel olup olmadığını değerlendir."],
 ["C kol","bow",36,146,109,"F 2 0 45","Kaynak ile alıcının karşılıklı kalmasını sağlar.","Modelin kavisini izleyerek görüntü eksenini tanı."],
 ["Üst alıcı","detector",41,14,34,"T 3 0 26","Zamana bağlı görüntüleri sayısallaştırır.","Sanal seride önceki ve sonraki kareleri karşılaştır."],
 ["Alt kaynak","source",31,26,26,"D 3 0 26","X ışını üreten grubu temsil eder.","Görüntüleme güvenliği ve işlem yetkili ekibe aittir."]],[4,"Tek kareye bakarak geçiş süresi ölçülebilir mi?","Hayır, zamanlı seri gerekir","Evet, parlaklık yeterli",0,"Hareket ve geçiş iki ya da daha fazla zaman noktasını gerektirir."],
 ["C biçimi hangi ilişkiyi korur?","Yatak yüksekliğini","Kaynak ve alıcı hizasını",1,"Karşılıklı uçlar ortak bir mekanik taşıyıcıdadır."]),
device("floroskopi","Mobil floroskopi",[["Ameliyathane","Hareketli X ışını görüntüsüyle konum değerlendirmesini destekler."],["Ortopedi","İşlem sırasında kemik hizasının görülmesine yardım eder."]],[
 ["Tekerlekli gövde","cart",72,19,110,null,"Cihazı cerrahi alana taşır.","Modelde park ve hareket alanlarını karşılaştır."],
 ["Kaldırma grubu","case",41,123,38,"T 1 0 -31","Görüntüleme grubunu taşır.","Hareket öncesinde çevre ve steril alan sınırını kontrol et."],
 ["C kol","bow",29,125,95,"F 2 0 34","İki karşılıklı ucu aynı eksende taşır.","Eğitimde kolun açıklığını ve hareket alanını gözle."],
 ["Görüntü alıcısı","detector",32,12,30,"T 3 0 23","Ardışık ışın sinyallerini toplar.","Son görüntüyü tutma simgesini canlı görüntüden ayır."],
 ["Kaynak ünitesi","source",25,23,21,"D 3 0 23","Kısa görüntü dizilerinin ışın kaynağıdır.","Sanal durum işaretini oku. Gerçek sistemde kurumun radyasyon güvenliği kuralları geçerlidir."]],[4,"Ekranda son görüntü tutuluyor. Bu neyi gösterir?","Önceki kareyi","Anlık hareketi",0,"Dondurulmuş görüntü sonradan oluşan hareketi göstermez."],
 ["Hareket değerlendirmesinde ne önemlidir?","Kasa genişliği","Karelerin zaman sırası",1,"Ardışık kareler konum değişimini görünür kılar."]))
];

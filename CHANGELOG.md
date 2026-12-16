# Sürüm geçmişi

## 3.1.0 · Baştan sona denetim ve ayrıntılı pompa rehberi

- MODÜL 8 rehberi ayrıntılandırıldı: adımdan hacme hesap, devre, kod ve su deneyi. Her sayı notebook ve firmware ile karşılaştırıldı. Kablo tablosu ve malzeme listesi parça seçim nedenlerini içerir.
- Rehberlerin h bölümü "DERS ÖZETİ" olarak kalır; soru yoktur (PLAN.md F9, kullanıcı kararı).
- Ders ve oda metinlerinde okuyucuya klinik talimat veren cümleler "Klinikte ekip … yapar" biçimine çevrildi (90 ders, 613 adım korunur).
- Cihaz ekranlarında tedavi ayarı gibi okunan değerler kaldırıldı ("SİMÜLASYON", "TEST BALONU"). Uyarı yazısı multimetre dahil her ekranda görünür.
- MODÜL 12 ve 15 firmware'leri "EĞİTİM MODELİ – TANI İÇİN DEĞİL" satırını yazar. config.h açıklamaları Türkçe ve birimlidir.
- MODÜL 15 dersleri tam YAP biçiminde ve uyarılı: rotor, besleme, sıcak yüzey.
- MODÜL 10 kullanım metni firmware'deki ŞARJ ve OLAY düğmeleriyle aynıdır. MODÜL 16 bağlantıları GitHub'da da çalışır.
- Doğrulanmamış standart sürümleri DOĞRULANMADI ile işaretlendi. VFDB kaynağı olarak PhysioNet gösterilir.
- Rehberlerde 3B kaydırıcının adı düzeltildi: "Parçalara ayır".

## 3.0.0 · Sanal hastanede kesintisiz öğrenme

- Hastanede her cihazın kullanım dersi ile etkileşimli montajı ayrı yerlerden sürdürülebiliyor. Katalogdaki bağlantılar da kaldığın adımı gösteriyor. Kayıtlar bu tarayıcıda kalıyor.
- Oksimetre, tansiyon cihazı, hasta başı monitörü ve spirometrenin toplam 25 adımı 320 × 568 ekranda adım başına tek sayfaya sığıyor. Uzun dersler ekran yüksekliğine göre sayfalanıyor.
- Blender aktarımına üç sahne ve dört gösterge görseli eklendi. Altı örnekte de hareketi kare kare incelemek mümkün.
- 36 oda ve 90 derste model, parça ve uygulama aynı eğitim akışında. Sahneler şematiktir. Klinik uzman incelemesi bekleniyor.

## 2.11.0 · Ölçüm örnekleri ve ders dayanakları

- Oksimetrede sinyal genliği, tansiyon manşetinde küçük basınç değişimleri ve spirometrede kaçak için üç etkileşimli şema eklendi.
- Sekiz özetten ilgili mühendislik dersine doğrudan gidilebiliyor. İç denetimin kapsamı ve bekleyen klinik incelemeler docs/klinik-inceleme.md içinde.

## 2.10.0 · 90 derste kesintisiz uygulama sahnesi

- Kullanım boyunca insan veya çalışma tezgâhı sahnede kalıyor. Konuya göre yaklaşan kamera ve parça önizlemeleri, gösterilen bölgeyi atölyedeki parçayla eşleştiriyor.
- 90 dersin 613 adımında ileri ve geri zaman konumlarını ve kamera verilerini denetleyen kontrol yayın akışına eklendi.

## 2.9.0 · Dokunarak montaj ve üretim örnekleri

- “Birlikte kur” adımında ilgili parçaya, + işaretine veya Yerleştir düğmesine dokunulabiliyor. Önceden takılan bağlantılı parçalar vurgulanıyor.
- Yerleştirmeden sonra görev ve üretim örneği geliyor. Bu moddan kullanım dersine geçince sıradaki cihaz da etkileşimli montajla açılıyor.

## 2.8.0 · Blender el modeli ve oturuş desteği

- Avuç içi ve parmaklar Blender’da yeniden modellendi. İşaret parmağı klips yaklaşmadan önce açılıyor. Hareketli parmağın üçgenleri her konumda yeniden denetleniyor.
- Tansiyon ve parmak örneklerinde masa desteği, tabure ve zemin hizalandı. 31 sahnede fizik denetimi geçti.

## 2.7.0 · Sensörden ekrana üç uygulama dersi

- Oksimetre, tansiyon aleti ve hasta başı monitöründe tanıtımdan özete kadar 19 sahne konumu var. Sinyali taşıyan hatlar, manşet hareketi ve optik yol adımla birlikte gösteriliyor.
- Kişi ve ekipman aynı sahnede kalıyor. Her adımın kendi tekrar ve geri sarma denetimi var.

## 2.6.0 · Telefonda sade ders akışı

- Kullanım dersinde ilerleme tek bir adım sayacında görünüyor. Özet ve tekrar düğmesi birlikte kalıyor. Klavye ile adım seçimi korunuyor.
- Hastaneden doğrudan “Birlikte kur” açılıyor. Üç başlangıç dersi kısaltıldı. Monitörde 320 × 568 boyutunda yedi adım, yedi ileri dokunuşu sürüyor.

## 2.5.1 · Parmak sensörlerinde temas ve açıklık

- Oksimetrede işaret parmağına yer açıldı. Klips açık yaklaşıp parmak üstünde kapanıyor. Glukometrede üst üste duran ikinci ölçüm şeridi kaldırıldı.
- İki modelin insan yüzeyleriyle kesişmesi 121 konumda denetleniyor.

## 2.5.0 · Blender mankeni ve hareketli kablo yolları

- Burun kanülü, maske, EKG ve diğer hatlar için bağlantılar ayrıldı. Hareket sırasında hortum ve kabloların serbest kıvrımı, uzunluğu koruyacak şekilde hesaplanıyor.
- Blender’da modellenen yüz, saç ve önlük tarayıcıda kullanılabiliyor. Üç örneğin Blender animasyonlarını üretme komutları README dosyasında.
- Yayın denetimine 20 kablolu sahne, 39 hat ve 9 ek ekipman eklendi. Her hareketin 121 konumu inceleniyor.

## 2.4.0 · 3B insan modeliyle kullanım örnekleri

- 86 cihaz ve dört atölye aracı için Kullanım sekmesinin ilk adımına hareketli bir 3B örnek eklendi. Manşet, parmak sensörü, maske veya probun konumu modelde görülebiliyor.
- Animasyonu durdur, çubukla geri sar, modeli sürükleyerek döndür veya tam ekranda incele. Hareket azaltma tercihi açıksa örnek son pozda açılır.
- Tezgâh araçlarında görevli ve cihazın konumu, ileri işlemlerde dış yerleşim gösteriliyor. Şematik sahneler klinik uygulama talimatı içermez.

## 2.3.0 · Dört eşit kat ve sınamasız dersler

- Her katta dokuz oda var. Efor testi, uyku laboratuvarı, ECMO ve mamografi kendi odalarına taşındı. Zemin renkleri tüm katlarda aynı, acil servis arabası turkuaz.
- 90 derste seçim sorularının yerini açıklamalı örnekler ve özetler aldı. Birlikte kur, sıradaki parçayı ve takılacağı yeri gösteriyor. Okunan dersler ve eski kayıtlar korunuyor.
- 31 rehber sayfasında soru ve cevap anahtarı bölümleri ders notlarına dönüştürüldü.

## 2.2.0 · Estetik ve plastik cerrahi, mikrocerrahi ve dermatoloji

- Üç oda ve on cihaz eklendi. Hastanede 86 cihaz ve dört elektronik atölye aracı için 90 ders bulunuyor.
- Üçüncü katta cerrahi lup, baş lambası, kumpas ve 3B yüz tarayıcıyı incele. Şemalarda çeneyi hareket ettir veya ikinci bakış açısının derinlik bilgisine katkısını gör.
- Dört katta aynı çapraz kamera yönünü ve parça turunda ilerlemeyi denetleyen testler eklendi. Modeller ve örnek veriler yalnızca eğitim içindir.

## 2.1.0 · Parçaları keşfet ve modelde bul

- Parça kartlarını tek konulu adımlara böldük. Parçayı yakından gör, bağlantıyı 3B modelde izle ve öğrendiğin parçayı modelde ya da seçeneklerde bul.
- Seçili cihazlarda ışık, mercek hizası, akış ve sinyal kaybı için dokunarak değiştirebileceğin örnek şemalar var. Montaj ve kullanım dersine kaldığın yerden dön.

## 2.0.1 · Kat görünümü ve atölye masası

- Giriş ve üst katlar artık aynı çapraz açıyla açılıyor.
- Hastanede kamerayı döndürürken veya uzaklaştırırken turkuaz matın içinden ahşap yüzeyin görünmesine yol açan derinlik hatası düzeltildi. Matın kalınlığı ve cihazların konumları korundu.

## 2.0.0 · Dört katta 80 etkileşimli ders

- 29 odada 76 hastane cihazını ve dört elektronik atölye aracını keşfet. Üç yeni katta 54 cihazın 224 parçasını sanal ortamda birleştir.
- Kullanım derslerini kata veya bölüme göre ara. Kat planından odaya, cihazdan o bölüme ait rehbere dön.
- Kapnograf, Holter, EEG, EMG, uyku testi ve NST ekranlarında ayrı şematik izleri karşılaştır. Bunlar klinik veri veya gerçek cihaz kurulum talimatı değildir.

## 1.9.0 · Diş, göz, KBB ve fizik tedavi

- On bir cihazla dört yeni oda açıldı. Diş üniti, biyomikroskop, odyometre, CPM ve diğer modelleri parçalarına ayırarak incele.
- Üçüncü katta diyaliz ve ameliyathane dahil sekiz oda bulunuyor. TENS içeriği yalnızca sanal model üzerinde işlev ve güvenlik tanıtımı sunar.

## 1.8.0 · Diyaliz ve cerrahi donanım

- Hemodiyaliz ve otomatik periton diyalizi sistemlerinin çalışma ilkelerini karşılaştır.
- Ameliyat masası, ameliyat lambası, laparoskopi kulesi ve cerrahi aspiratörde güvenlik işaretlerini tanı.

## 1.7.0 · Yenidoğan ve kadın doğum

- Bebek küvözü, fototerapi cihazı, radyant ısıtıcı, NST ve fetal Doppler üçüncü kata eklendi.
- Isı ve ışık aktarımını, izlem kanallarını ve sinyal kaybını kurgusal örneklerde karşılaştır.

## 1.6.0 · Laboratuvar ve sterilizasyon

- Işık mikroskobu, hemogram, biyokimya ve kan gazı analizörleri ile iki yıkama sistemi eklendi.
- Örnek raporlarda yöntem, ölçü birimi ve izlenebilirlik bilgilerini bul. Temizlik, dezenfeksiyon ve sterilizasyon amaçlarını karşılaştır.

## 1.5.0 · Dijital radyoloji ve girişimsel görüntüleme

- Sabit ve mobil röntgen, mamografi, anjiyografi ve mobil floroskopi modelleri eklendi.
- Kaynak ve alıcı geometrisini, yön işaretlerini ve tek kareyle görüntü dizisi arasındaki farkı sanal ortamda incele.

## 1.4.0 · Yoğun bakımda gösterge ve uyarılar

- Kapnograf, yüksek akışlı oksijen sistemi, volumetrik infüzyon pompası ve ECMO ikinci kata eklendi.
- Sanal göstergelerde hedef, ölçüm ve alarmı ayırt et. İleri destek sistemleri kavramsal maketlerle sınırlıdır.

## 1.3.0 · Kardiyoloji ve nöroloji

- Ritim Holteri, efor testi, ekokardiyografi, ambulatuvar basınç ölçümü, EEG, EMG ve polisomnografi eklendi.
- Kayıtların zamanı, kanallar arasındaki ilişki ve hareket parazitleri üzerine yedi vaka ve yedi pratik sorusu hazır.

## 1.2.0 · Acil servis ve solunum desteği

- Tıbbi aspiratör, laringoskop, manuel resüsitatör, nebulizatör ve oksijen konsantratörü eklendi.
- Acil ekipman hazırlığı, durum göstergeleri ve arıza bildirimini on kararla çalış.

## 1.1.0 · Muayene ve temel ölçüm

- Yeni birinci katta otoskop, oftalmoskop, refleks çekici, glukometre ve medikal tartı var.
- Parçaları sanal modelde yerleştir, kullanım amaçlarını karşılaştır ve iki kararı gerekçesiyle incele. Küçük araçlar oda görünümünde büyütülmüştür.

## 1.0.0 · Tıbbi Cihaz Atölyesi

- 26 cihaz ve araç, 14 kit, 17 modül. Rehberli montaj, Kendin kur, kullanım vakaları ve pratik soruları aynı akışta.
- Dört ölçüm örneğiyle sensör verisini, hesaplanan sonucu ve klinik sınırları karşılaştır. Üretim yöntemleri eğitim örnekleridir. Dış yayınların tam metinleri bu denetimde doğrulanamadı.
- Durağan model yeniden çizilmiyor. Harf kısayolları yalnızca model odaktayken çalışıyor. Küçük telefon testi ilk montajdan sonraki derse geçişi de denetliyor.
- Bu sürüm tıbbi cihaz, klinik uygulama kılavuzu veya yeterlilik belgesi değildir.

## 0.30.0 · Kaldığın yer ve tamamladığın dersler

- Kullanım listesinde vaka ve pratik sorularının ikisini de doğru yanıtladığın dersleri, montajda yerleştirdiğin parça sayısını görebilirsin.
- Kitler ayrı izlenir. İlerleme yalnız bu tarayıcıda tutulur. Yerel kayıt kapalıyken de çalışabilirsin.

## 0.29.0 · Hastane odalarını yakından incele

- Odalar zemin bordürleri, pencere çerçeveleri ve bölme detayları kazandı. Acil servis ve yoğun bakımda yatak korkulukları, çekmeceler ve servis paneli yer alıyor.
- Sabit inceleme tablasının kenarını turkuaz bir halkayla belirginleştirdim.

## 0.28.0 · Parçanın üretimini keşfet

- 383 parça kaydına işleviyle eşleşen üretim ve kalite kontrol örnekleri eklendi.
- 36 parça grubu için verilen yöntemler öğretici örneklerdir. Gerçek cihaz için üretici şartnamesi gerekir.

## 0.27.0 · Vaka çöz

- Her kullanım dersine 3B parçayla ilişkili bir karar ekledim. 22 klinik vaka ve 4 atölye durumunda seçiminin gerekçesini görebilirsin.
- Hatalı kararda yeniden dene, doğru kararda son pratik sorusuna geç.

## 0.26.0 · Kendin kur

- 26 cihaz ve 14 kitte işlevinden parçayı tanı, ardından model üzerinde işaretli yerine yerleştir.
- Klavye ile yerleştirme ve rehberli montaja dönüş aynı adımda çalışır.

## 0.25.0 · Ders içinde yönünü bul

- Uzun parça kartlarından tek dokunuşla geldiğin liste sayfasına dönebilirsin.
- İlk montaj adımındaki geri düğmesi cihazı veya ders listesini açar. Etkin sekmeye tekrar dokunmak adımı başa almaz.
- En az beş sayfalık metinlerde sayfa sürgüsüyle istediğin bölüme atlayabilirsin.

## 0.24.0 · Kaldığın yerden devam et

- Hastaneye dönünce son ders ve adım görünür. **Devam et** aynı tarayıcıda kaldığın bölümü açar. Doğru yanıtın ardından sıradaki ders önerilir.
- Cihazı, kullanım alanını veya kiti Türkçe karakter yazmadan da arayabilirsin. Geri oku geldiğin cihaza veya arama sonuçlarına götürür.
- Telefonda parçaları tek dokunuşla ayırıp birleştirebilirsin. Ayrıntılı 3B ayarlar tam ekranda kalır.
- Pratik sorularında yanıtlar daha kolay karşılaştırılır. Yanlış yanıtta **Tekrar dene**, doğru yanıtta **Sıradaki ders** görünür.

## 0.23.0 · Telefonda adım adım

- Hastanede oda ve cihaz adları doğrudan seçilir. Açılır menüler ve ayrıntı kutuları kaldırıldı.
- Telefonda model, adım ve geçiş düğmeleri aynı ekranda kalır. Uzun metinler, malzeme listeleri ve rehberler ekran boyuna göre sayfalara ayrılır.
- Parça kartından listeye ve derse kaldığın yerden dönebilirsin. Simülatör seçenekleri doğrudan görünür.

## 0.22.0 · Odadan cihaza

- Dokuz oda ve 26 cihazın adları haritada tıklanabilir. Seçilen odada yalnız o odanın cihaz etiketleri görünür.
- Cihaza veya adına dokununca aynı sabit 3B görünüm açılır. Model sürükleyerek döndürülebilir.
- İkincil araçlar menüye alındı. Ders sırası, parça listesi ve diğer çalışmalar isteğe bağlı açılır.

## 0.21.0 · Montajdan kullanıma

- 22 hastane cihazı ve 4 atölye aracı için ikişer kullanım alanı, parça odaklı adımlar ve gerekçeli pratik soruları eklendi.
- 14 eğitim kitinde montajı bitiren kişi ilgili kullanım dersine, ardından sıradaki kite geçebilir. Cihaz ve kullanım dersleri de kendi sırasını korur.
- 3B çalışma alanı, sabit ileri ve geri düğmeleri, malzeme listesinden dönüş ve mobil görünüm yenilendi. Monitör ekranına ölçüm etiketleri ve örnek zaman bilgisi eklendi.

## 0.20.2 · İleri dersler ve tezgâh kaydı

Su tankında A-mod, pusula-bobin ve düşük alan MR incelemeleri isteğe bağlı dersler olarak eklendi. Isı laboratuvarı bağımsız referans termometre CSV kaydını kontrol eder.

## 0.20.1 · ESP32 ve yayın doğrulaması

Ventilatör fanı ve sonar servosu hem eski hem yeni Arduino ESP32 zamanlayıcı arayüzleriyle çalışır. Her sürümde yayımlanan adresin beklenen kaynak revizyonunu sunduğu denetlenir.

## 0.20.0 · Müfredat yayını

Her sürüm kendi kaynak revizyonundan denetlenir. GitHub Pages, doğrulanan paketleri modül sırasıyla yayımlar. Ritim kiti gerçek VFDB örneğini TFT ekranda gösterir.

## 0.19.1 · Müfredat ve deney dosyaları

Modül rehberlerinden doğrudan bağlantı çizelgesi, malzeme CSV dosyası, firmware ve notebook erişimi. Kabul tablosu ve beş soruluk değerlendirmeler.

## 0.19.0 · MODÜL 16 · Kalite ve mevzuat

Nabız oksimetresi için örnek tasarım dosyası. 17 risk, yedi doğrulama görevi, yazılım, üretim, klinik değerlendirme ve mevzuat.

## 0.18.0 · MODÜL 15 · Ameliyathane ve laboratuvar

Kamera, karşı yük ve ısı kontrolü dersleri. Boş hazne için korumalı PID yazılımı ve bir saatlik değerlendirme.

## 0.17.0 · MODÜL 14 · Nükleer tıp

Gama kamera görüntüsü, PET çakışma penceresi, odak ve arka plan sayımı.

## 0.16.1 · MODÜL 10 · Kayıtlı ritimler

VFDB 1.0.0 üzerinden iki etiketli örnek ve sekiz kaydın sınıflandırma sonuçları.

## 0.16.0 · MODÜL 13 · MR

Bloch gevşemesi, faz kodlama, k-uzayı ve T1/T2 kontrast karşılaştırması.

## 0.15.0 · MODÜL 12 · Optik BT

Sekiz kanallı optik tabla, seri ölçüm içe aktarma, sinogram ve filtreli kesit yeniden oluşturma.

## 0.14.0 · MODÜL 11 · Havada ultrason

- İki nesneli yankı haritası, seri tarama içe aktarma, servo ve sonar firmware'i ile doğrulama notebook'u.

## 0.13.0 · MODÜL 10 · Ritim tanıma

- Ritim penceresi, hata tablosu, sanal iki fazlı eğri ve enerji hesabı. ESP32 yalnız LED'leri ve seri olay kaydını sürer.
- PhysioNet VFDB 1.0.0 için kayıt bazlı değerlendirme aracı eklendi. Gerçek veri raporu ayrı üretilir.

## 0.12.0 · 2026-12-11 · MODÜL 9 · Test balonu

- Tek bölmeli balon modeli, basınç ve hacim hedefli dolum, yönlü akış grafiği ve hacim dengesi alarmı eklendi.
- ESP32 projesi, iki basınç sensörü için bağlantı tablosu ve sentetik kaçak deneyi hazırlandı. Fiziksel ölçüm okuyucu doğrulaması bekliyor.

## 0.11.1 · 2026-12-11 · Pompa dersleri ve kabul deneyi

- Dört ders, kodlu malzeme listesi ve su deneyi kayıt şablonu eklendi.
- 10 mL/saat ayarında yarım saatin hedefi 5 mL. Fiziksel hata ölçümü okuyucu doğrulaması bekliyor.

## 0.11.0 · 2026-12-11 · Adım adım hastane atölyesi

- Sanal hastanede ilk montajdan sensör ve monitöre uzanan öğrenme yolu.
- Malzeme satırından parça seçimi, tek adımlı montaj ve cihaz üzerinde parça etiketi.
- Laboratuvar tezgâhında üç parçalı numune taşıma kabı. MODÜL 8 için su pompasının giriş dersi.

## 0.10.0 · 2026-12-11 · MODÜL 7 · Spirometre

- Rehber: `docs/m07-spirometre/` (a–h bölümleri ve dört ders: pnömotakograf, devre, kod, doğrulama).
- Firmware: `firmware/m07-spirometre/`. Sensirion SDP810-500Pa diferansiyel basınç sensörü (I2C 0x25, veri sayfası değerleri DOĞRULANMADI) 100 Hz okunur. TEST (D27) ve KALİBRASYON (D14) düğmeleri. Kazanç kalıcı belleğe kaydedilir. Ekran ölçüm sırasında yenilenmez.
- Düğmeler sadece basılma anını sayar (50 ms sıçrama süzgeci). Basılı tutmak ikinci basış sayılmaz.
- Hesap (Python, JS, C++ aynı): elek modeli dp = R1·Q + R2·Q·|Q|, sıfır ayarı, hacim toplamı, FVC, FEV1, oran, PEF, geri çıkarım hacmi (BEV), öksürük denetimi, BTPS düzeltmesi.
- Notebook: `notebooks/m07-spirometre.ipynb`. 3 L şırınga: doğrusal modelde hata iki uçta %5'i aşar; ikinci dereceden modelde %0,4'ün altında kalır. 1 Pa sıfır kayması FVC'yi 3,99 L'den 4,58 L'ye çıkarır. BTPS çarpanı 1,1055 (22 °C).
- Simülatör: `site/sim/spirometre.html`. Akış-hacim ve hacim-zaman eğrisi, kalibrasyon vuruşu. `check-models` 1654 karşılaştırma.
- 3B: yapım kiti `site/yap/m07.html` (15 parça, fizik 0 hata). Yeni parça kodları M07-P01–P06.
- Güvenlik: sadece pil; ağızlık ağızdayken USB takılı olmaz (B1 kural 1–2). Her kişi yeni filtre kullanır. Otururken üfle; başın dönerse dur.
- Açık sorun: basılabilir boru dosyası (STL) yok; ölçüler ÖNERİ olarak verildi. Kaydedilen kazancı 1'e döndüren bir komut yok; yeniden kalibrasyon yapılır.
- Kabul ölçütü: yazılım tarafı geçti. Donanım tarafı: OKUYUCU DOĞRULAMASI BEKLİYOR.

## 0.9.0 · 2026-12-11 · MODÜL 6 · Hasta başı monitörü

- Rehber: `docs/m06-hasta-basi-monitoru/` (a–h bölümleri ve dört ders: alarm tasarımı, devre, kod, doğrulama).
- Firmware: `firmware/m06-monitor/`. MODÜL 1–3 sensörleri tek kutuda: MLX90614 (ikinci I2C hattı D16/D17), MAX30102, AD8232. Buzzer, RGB LED ve onay düğmesi. Tansiyon değeri `NIBP sys dia` komutuyla gelir; manşon monitöre bağlanmaz (B1 kural 6).
- Alarm motoru (Python, JS, C++ aynı): 3 öncelik, gecikme, histerezis, yüksek önceliğin kilitlenmesi, 120 s ses durdurma, 180 s tırmanma. Eşikler ÖNERİ. Renk, yanıp sönme ve bip değerleri DOĞRULANMADI (IEC 60601-1-8 metni okunmadı).
- Notebook: `notebooks/m06-monitor.ipynb`. Alarm yorgunluğu: sınırda değerler senaryosunda saatte 37 alarm ham kipte, 0 alarm akıllı kipte. Kabul ölçütünün yazılım bölümü geçti.
- Simülatör: `site/sim/monitor.html`. Canlı eğriler, alarm çubuğu, onay düğmesi, ham ve akıllı kip karşılaştırması. `check-models` 1219 karşılaştırma.
- 3B: yapım kiti `site/yap/m06.html` (18 parça). Yeni parça kodları M06-P01–P03.
- Açık sorun: telefonda gerçek cihaz eğrisi için BLE gerekir (ÖNERİ). Firmware klasik Bluetooth seri hat kullanır.
- Kabul ölçütü: yazılım tarafı geçti. Donanım tarafı: OKUYUCU DOĞRULAMASI BEKLİYOR.

## 0.8.1 · 2026-12-11 · Arayüz tasarımı

- Tasarım arayuz-tasarim-sorgu skill'i ile yapıldı. Kararlar PLAN.md F9'da.
- Varsayılan tema karanlık. Üst menüdeki "Açık tema" düğmesi açık temayı açar; seçim tarayıcıda saklanır.
- Font: Atkinson Hyperlegible Next ve Mono (OFL 1.1). Dosyalar `site/assets/fonts/` içinde; dış font sunucusu kullanılmaz. Türkçe harflerin hepsi fontta var.
- Renk ve boyut tokenları tek kaynaktadır: `tools/tokens.mjs`. Bütün metin kontrastları en az 4.5:1 (WCAG AA).
- Sarı uyarı şeridi kaldırıldı. "EĞİTİM MODELİ – TANI İÇİN DEĞİL" yazısı her sayfanın üst menüsünde etiket olarak durur.
- 3B sayfalar ve hastane sahnesi tema rengini kullanır.
- Yeni: `CREDITS.md` (varlık ve lisans listesi).

## 0.8.0 · 2026-12-10 · MODÜL 5 · Otomatik tansiyon aleti

- Rehber: `docs/m05-tansiyon/` (a–h bölümleri ve dört ders: osilometri, devre, kod, doğrulama). Bütün YAP testleri önce manşon bir plastik şişeye sarılıyken yapılır.
- Firmware: `firmware/m05-tansiyon/`. MPS20N0040D + HX710B basınç sensörü 40 Hz okunur. Pompa ve normalde açık valf MOSFET kartıyla sürülür. Durum makinesi: sıfırlama, şişirme, kontrollü boşaltma, sonuç, iptal.
- Güvenlik (B1 kural 6): yazılım bekçisi 200 mmHg'de ve 60 saniyede valfi açar. Şişirme hedefi en çok 180 mmHg. Mekanik emniyet valfi 250 mmHg. Düğmeye basılınca valf hemen açılır.
- Hesap: 0,5–5 Hz süzgeç, atım bulma, 5 noktalı ortanca zarf, MAP zarfın tepesinde, SYS %55 ve DIA %85 sabit oranla (ÖNERİ). Hareket bozulması sonucu geçersiz yapar.
- Notebook: `notebooks/m05-tansiyon.ipynb`. 144 sentetik durumda hata 0, en büyük sapma 2,48 mmHg. Bekçi testleri: 200,10 mmHg (neden 1) ve 60,00 s (neden 2).
- Simülatör: `site/sim/tansiyon.html`. `check-models` MODÜL 5 hesabını Python, JS ve C++ arasında karşılaştırır.
- 3B: yapım kiti `site/yap/m05.html` kesinleşti (16 parça; MOSFET sürücü kartı eklendi). Parça kodları M05-P01–P09.
- Standart: ISO 81060-2 ve IEC 80601-2-30 ailesi anılır; sürümleri DOĞRULANMADI.
- Kabul ölçütü: yazılım tarafı geçti. Donanım tarafı: OKUYUCU DOĞRULAMASI BEKLİYOR.

## 0.7.0 · 2026-12-10 · MODÜL 4 · Elektronik steteskop + 3B standardı (exploded-3d-q)

- Rehber: `docs/m04-steteskop/` (a–h bölümleri ve dört ders: kalp sesleri, devre, kod, doğrulama).
- Firmware: `firmware/m04-steteskop/`. INMP441 I2S dijital mikrofon 8000 Hz okunur; hesap 2000 Hz ile yapılır. Bant geçiren süzgeç, zarf, S1/S2 bulma ve kalp hızı. Ses örnekleri sadece Bluetooth ile gider (115200 baud seri port 2000 satır/s taşıyamaz).
- Notebook: `notebooks/m04-steteskop.ipynb`. Sentetik kalp sesi (PCG), süzgeç yanıtı, S1/S2 bulma ve kabul sınaması.
- Simülatör: `site/sim/steteskop.html`. `check-models` MODÜL 4 hesabını da karşılaştırır.
- Standart: steteskoba özel standart numarası DOĞRULANMADI.
- 3B standardı (PLAN.md "3B STANDARDI"): bütün 3B işler exploded-3d-q skill ile yeniden kuruldu.
  - 13 yapım kiti: `site/yap/m<NN>.html`. Her parçada yapım ve temin bilgisi (`site/app/make.js`). Üç sekme: Parça, Malzeme listesi, Montaj sırası.
  - 25 hastane cihazı: `site/cihaz/<id>.html`. Model ve yapım verisi `site/app/dev/<id>.js` içindedir.
  - Denetim: `node tools/physics.mjs` skill'in kendi `scripts/check.mjs` betiğini her 3B sayfada çalıştırır. Kabul: fizik 0, içerik 0, konsol 0 hata, 7 görüntü.
  - Kaldırıldı: `site/app/yap.js`, `tools/physics-audit.js`.
- Kabul ölçütü: yazılım tarafı geçti. Donanım tarafı: OKUYUCU DOĞRULAMASI BEKLİYOR.

## 0.6.0 · 2026-12-10 · MODÜL 3 · EKG

- Rehber: `docs/m03-ekg/` (a–h bölümleri ve dört ders: kalbin elektriği, devre, kod ve elektrotlar, P-QRS-T ve kalp hızı doğrulaması).
- Firmware: `firmware/m03-ekg/`. AD8232 çıkışı 250 Hz okunur (ayrı FreeRTOS görevi). Çentik ve bant geçiren süzgeç, Pan-Tompkins QRS bulma, kalp hızı, elektrot çıktı uyarısı, OLED kayan dalga, Bluetooth CSV.
- Notebook: `notebooks/m03-ekg.ipynb`. Dalgalar, gürültü spektrumu, süzgeç yanıtı, Pan-Tompkins adımları, 98 kayıtlı kabul sınaması (Se %100, PPV %100), isteğe bağlı MIT-BIH kaydı.
- Simülatör: `site/sim/ekg.html`. Ritim, kalp hızı, 50 Hz gürültü, taban kayması, kas gürültüsü, çentik süzgeç ve elektrot çıkması.
- Güvenlik kararı: PLAN.md F8 K4. AD8232'nin RLD ve elektrot denetim akımı ölçümün parçasıdır; uyarım değildir. Kullanıcı bu yorumu seçti.
- Yapım atölyesi MODÜL 3 kiti kesinleşti; ekran OLED oldu. Parça kodları: M03-P01 … M03-P04.
- MIT-BIH lisansı: DOĞRULANMADI (physionet.org bu oturumdan erişilemedi). `data/m03-ekg/LICENSE.md`.

## 0.5.0 · 2026-12-10 · MODÜL 2 · Nabız oksimetre

- Rehber: `docs/m02-nabiz-oksimetre/` (a–h bölümleri ve dört ders: PPG fiziği, devre, kod, elle sayılan nabızla karşılaştırma).
- Firmware: `firmware/m02-nabiz-oksimetre/`. MAX30102 sensörü 100 Hz okunur (FIFO). Nabız, R oranı, SpO2 (eğitim) ve PI hesaplanır. OLED ekranda nabız dalgası çizilir. Seri port ve Bluetooth CSV çıkışı vardır.
- Atım bulma: zarf eşiği (%50), histerezis, en kısa aralık ve düzen kapısı. Aralıklar düzensizse ekran sayı göstermez, "ZAYIF SİNYAL" yazar.
- Notebook: `notebooks/m02-nabiz-oksimetre.ipynb`. Beer-Lambert, süzgeç, 36 durumlu kabul sınaması, R oranı hatası, okuyucunun kaydı.
- Simülatör: `site/sim/oksimetre.html`. Gerçek zamanlı PPG; parmak, nabız, SpO2, PI, gürültü ve hareket ayarı.
- Yapım atölyesi MODÜL 2 kiti kesinleşti. Parça kodları: M02-P01 … M02-P03.
- `check-models` MODÜL 2 hesabını da karşılaştırır (Python, JavaScript, C++).
- Kabul ölçütü: yazılım tarafı geçti (36 sentetik durumda yanlış sayı yok). Donanım tarafı: OKUYUCU DOĞRULAMASI BEKLİYOR.

## 0.4.0 · 2026-12-10 · MODÜL 1 · Dijital ateşölçer

- Rehber: `docs/m01-atesolcer/` (a–h bölümleri ve dört ders: kızılötesi fizik, devre, kod, su banyosu kalibrasyonu).
- Firmware: `firmware/m01-atesolcer/`. MLX90614 okuma (PEC denetimli), yayınım düzeltmesi, kalibrasyon, OLED ekran, seri port ve Bluetooth CSV çıkışı.
- Notebook: `notebooks/m01-atesolcer.ipynb`. Planck eğrileri, ε hatası, görüş alanı hatası, kalibrasyon doğrusu ve kabul ölçütü.
- Simülatör: `site/sim/atesolcer.html`. Hesap notebook ve firmware ile aynıdır.
- Yeni denetim: `node tools/check-models.mjs` (JS, C++ ve Python aynı referans tablosunu verir).
- CI: her firmware derlenir, her notebook çalışır.
- Site: "Rehber" ve "Simülatörler" sayfaları eklendi. 3B cihaz panelinde "Simülatörü aç" düğmesi var.
- Yapım atölyesi MODÜL 1 kiti kesinleşti (ÖNERİ etiketi kalktı). Parça kodları: M01-P01 … M01-P05.
- Kabul ölçütü: yazılım tarafı geçti (sentetik veriyle). Donanım tarafı: OKUYUCU DOĞRULAMASI BEKLİYOR.

## 0.3.1 · 2026-12-10

Hata: telefonda yapım atölyesi görünümü bozuluyordu. Kamera modelin içine giriyordu. Mavi sensör kartı titreşen desenle görünüyordu.

- Nedenler:
  1. En yakın kamera uzaklığı çok küçüktü (model yarıçapının 0,35 katı). Dar ve uzun ekranda kamera modelin içine giriyordu.
  2. Kaydırma, dönme merkezini sınırsız taşıyordu. Model ekrandan çıkıyordu.
  3. MLX90614 sensör kartı kutu duvarının içine gömülüydü. Kart ile duvar aynı düzlemdeydi. Bu durum titreşen desen (z-fighting) verir.
  4. Masaüstü görünümündeki telefon, üç sütunlu düzeni alıyordu. 3B alan çok dar ve uzun kalıyordu.
- Düzeltmeler:
  - En yakın kamera uzaklığı ekranın en/boy oranına göre hesaplanır.
  - Dönme merkezi modelin sınır kutusunda kalır. Kutu, ayırma oranıyla büyür. Sanal hastanede de aynı sınır vardır.
  - Sensör kartı duvarın iç yüzüne oturur. Metal göz duvardaki delikten dışarı çıkar.
  - Dikey dokunmatik ekran tek sütunlu düzeni alır.
  - Yeni test: `node tools/camera.mjs`. Test eski kodda 3 hata buldu, yeni kodda geçti.

## 0.3.0 · 2026-12-10

- Yapım atölyesi modelleri exploded-3d skill'in yeni sürümüne yükseltildi.
- Fizik denetimi eklendi: `node tools/physics.mjs`. Denetim beş kuralı ölçer: iç içe geçme, zemin, havada kalan parça, denge ve ayrılma yolu.
- 13 modelin ilk denetiminde 143 hata vardı. Şimdi hata sayısı 0.
- Düzeltmeler:
  - Pil, koruma kartı ve buck kutu tabanının üstüne oturdu.
  - Ekranlar kapağın altına düz vidalandı.
  - Kablolar esnek sayıldı.
  - Breadboard kutunun ortasına alındı.
  - Kapak üstündeki parçalar kapaktan önce sökülüyor.
  - Spirometre borusuna iki kelepçe ayağı eklendi.
  - Şırınga gövdesine iki yatak eklendi.
  - Sonar için servo tutucusu eklendi.
  - Test balonu masaya yatırıldı.
- Her parçaya tahmini kütle yazıldı. Denge payı her modelde 2,6 cm veya daha fazla.
- Yayın akışı fizik denetiminden geçmeyen modeli yayınlamaz.

## 0.2.0 · 2026-12-10

- 3B sanal hastane: 9 oda, 25 cihaz, parçalara ayırma.
- Yapım atölyesi: 13 eğitim modeli, renk kodu, adım adım birleştirme.
- GitHub Pages yayını.

## 0.1.0 · 2026-12-10

- Plan, MODÜL 0 (temel beceriler), sinyal laboratuvarı, ilk ESP32 programı.

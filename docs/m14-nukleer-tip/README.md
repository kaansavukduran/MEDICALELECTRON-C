# MODÜL 14 · Tek fotondan çakışma doğrusuna

EĞİTİM MODELİ – TANI İÇİN DEĞİL

## a. KLİNİKTE

Gama kamera ve PET, izleyicinin dağılımını görüntüler. Dersin sayısal kesitinde sağ üstteki bölge daha fazla olay üretir. Bu, tümör örneği için seçilmiş bir varsayımdır. Tutulumun tek başına klinik nedeni belirlenemez.

## b. FİZİK VE FİZYOLOJİ

Etkinlik A(t)=A₀×2^(−t/T½) ile azalır. Gama kamerada kolimatör doğrultu seçer, kristal enerjiyi ışığa dönüştürür. PET aynı yok oluşla ilişkili yaklaşık karşıt iki fotonu kısa bir zaman penceresinde eşleştirir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gama kamera başlığında kolimatör, sintilasyon kristali ve ışık algılayıcılar bulunur. PET halkasında iki dedektörün konumu bir yanıt doğrusu verir. Üretimde kanal kazancı ve zaman eşleme ayrı kalibre edilir.

## d. YAP

**GEREKENLER** Tarayıcı veya Python notebook ve sentetik aktivite haritası.

1. Başlangıç zamanında gama kamera haritasındaki odağı bul.
2. PET kesitindeki odağı aynı konumda ara.
3. Bir ve iki yarı ömür sonrasını seç. Sayım azalırken görüntüdeki dalgalanmayı gözle.
4. Çakışma penceresini genişlet. Gerçek ve rastlantısal çift sayısını karşılaştır.

**BAŞARI KONTROLÜ** Odak kesitte görünür ve geniş pencere daha fazla rastlantısal çift kabul eder.

**OLMAZSA** Başlangıç zamanını seç ve sayımları tekrar incele.

**NEDEN** Konum doğrudan ölçülmez. Farklı doğrulardaki olayların ortak bölgesi tahmin edilir.

## e. KOD

Her olay için bilinen aktivite dağılımından bir konum çekilir. Rastgele doğrultu, konumu sinogram kutusuna taşır. Eşleme gecikmesi seçilen pencereyi geçerse çift atılır. Notebook eşit büyüklükte iki bölgenin sayımını karşılaştırır.

## f. GERÇEK CİHAZLA FARK

İki boyutlu model eşlenik fotonların doğrultusunu ideal kabul eder. Klinik PET, zayıflama, saçılma, rastlantısal olay ve ölü zaman düzeltmeleri kullanır. Buradaki gama ve PET görselleri aynı sentetik dağılıma ait iki ayrı ölçüm senaryosudur.

## g. STANDART VE MEVZUAT

Etkinlik ve zamanlama bu derste yazılım parametreleridir. Klinik cihazda performans değerlendirmesi için PET tarafında NEMA NU 2, gama kamerada NEMA NU 1 serileri kullanılır.

## h. KENDİNİ SINA

1. İki foton bir noktayı belirler mi? Zaman uçuşu bilgisi olmadan bir doğru verir.
2. İki yarı ömür sonra beklenen etkinlik nedir? Başlangıcın dörtte biri.
3. Pencere neden sonsuz geniş seçilmez? İlişkisiz çiftler artar.
4. Bir yarı ömür geçince hangi büyüklük yarılanır? Beklenen etkinlik.
5. Kolimatörün görevi nedir? Gama kameraya gelen doğrultuları sınırlamak.

# MODÜL 12 · Işıkla kesit oluştur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

## a. KLİNİKTE

BT, vücudun bir kesitinde X-ışınının ne kadar zayıfladığını haritalar. Bu masada aynı geometrik soruyu ışık geçiren plastik bir diskle inceleyeceksin.

## b. FİZİK VE FİZYOLOJİ

Bir tek ışın bütün yol boyunca soğurulmayı toplar. Karanlık düzeltmesinden sonra p = −ln(I/I₀). Bir açıdaki yan yana kanallar projeksiyonu, bütün açılar sinogramı oluşturur.

## c. GERÇEK CİHAZIN ANATOMİSİ

Üretimde kaynak ve dedektörler aynı geometriye hizalanır. Eğitim düzeneğinde ışık sırası ve sekiz sensör sabitken numune döner. Ortadaki çizgi, mekanik dönüş ekseni ve dedektör dizisinin ortası çakışmalıdır.

## d. YAP

**GEREKENLER** Optik tabla, ışık dizisi, örnek ve bağlantı tablosu.

1. Laboratuvarda 8 açı seç ve kesitteki çizgileri bul.
2. 64 açıya geç. Ramp filtresini açıp kapat ve koyu bölgenin sınırını izle.
3. Kitin malzeme listesinden tabla ve sensör sırasını seç. Bağlantı tablosuyla kur.
4. Karanlık, boş ve numuneli ölçümleri al. CSV dosyasını laboratuvarda aç.
5. Ek parçayı merkezden sağa kaydır. Yeniden kurulan kesitteki yönünü kontrol et.

**BAŞARI KONTROLÜ** Merkez dışındaki ek bölüm kesitte aynı yönde görünür.

**OLMAZSA** Dizinin sırasını, boş referansı ve tabla merkezini kontrol et.

**NEDEN** Farklı açılarda aynı iç bölge farklı kanallara gölge düşürür.

## e. KOD

Notebook aynı işlemi on elipsten oluşan değiştirilmiş Shepp–Logan fantomuna uygular. Tarayıcıda her dedektör satırına Ram-Lak filtresi uygulanır. Her piksel, izdüşümündeki iki komşu kanalın ağırlıklı toplamını alır.

## f. GERÇEK CİHAZLA FARK

Hounsfield ölçeği, X-ışını zayıflamasını su referansına bağlar. Masadaki optik değerlerin birimi HU değildir. Saçılma, kırılma, ışık sızıntısı ve az sayıda kanal sınırları bulanıklaştırır.

## g. STANDART VE MEVZUAT

IEC 60601-2-44 klinik BT donanımının güvenliğini ve temel performansını kapsar. Masa deneyinin kabulü, bilinen bir numunedeki eksantrik bölgenin yeniden bulunmasıdır. Fiziksel deney sonucu tezgâhta kaydedilir.

## h. KENDİNİ SINA

1. Hangi eksen açıyı gösteriyor? Sinogramın satırları.
2. Tek bir projeksiyon iç yapıyı belirler mi? Aynı gölgeyi farklı yapılar verebilir.
3. Karanlık referansı neden gerekli? Elektronik taban düzeyini çıkarmak için.
4. Filtre neyi iyileştirir? Basit geri izdüşümün bulanıklığını azaltır.
5. Neden boş referans alınır? Her kanalın açık yol şiddetini ölçmek için.

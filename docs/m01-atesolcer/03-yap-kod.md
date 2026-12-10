# 1.3 · Programı yükle ve ilk ölçümü al

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Program yüklerken model kimsenin yüzüne yöneltilmez. USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2, F8 K3)

## YAP 1: programı yükle

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 1.2'de kurduğun model
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Pil anahtarını kapat.
2. VS Code'da "File > Open Folder" seç.
3. `firmware/m01-atesolcer` klasörünü aç.
4. Alttaki çubukta onay işaretine (Build) tıkla. İlk derleme ekran kütüphanesini (U8g2) indirir.
5. USB kablosunu önce karta, sonra bilgisayara tak.
6. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
7. "SUCCESS" yazısını bekle.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar.
- Ekranda büyük bir sıcaklık değeri, "Ortam" satırı ve "EĞİTİM MODELİ / TANI İÇİN DEĞİL" yazısı görünür.

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Ekran boşsa ekranın `VCC` ve `GND` kablolarını kontrol et.
3. Ekran kayık veya karlı görünürse ekranın denetleyicisi SSD1306 olabilir. `src/main.cpp` dosyasındaki açıklamaya göre ekran satırını değiştir.
4. Ekranda "SENSÖR OKUNMUYOR" yazarsa sensörün `SDA` ve `SCL` kablolarını kontrol et. İki kablo yer değiştirmiş olabilir.

NEDEN
- Program her 250 ms'de sensörü okur. Her okumada sensör bir PEC sayısı (paket hata denetimi) gönderir. Program bu sayıyı kendisi de hesaplar. İki sayı tutmazsa okumayı atar.

## YAP 2: seri monitörde CSV satırlarını oku

GEREKENLER
- YAP 1'deki bağlantı (USB takılı, pil anahtarı kapalı)
- süre: 10 dakika

1. Alttaki çubukta fiş işaretine (Serial Monitor) tıkla.
2. Satırların akışını izle.
3. Elini sensörün 2 cm önüne getir. Ele dokunma.
4. Elini çek.

BAŞARI KONTROLÜ
- İlk satırlar `#` ile başlar ve ayarları yazar.
- Sonraki satırlar şu biçimdedir: `zaman_ms,ortam_C,ham_C,eps_C,kalibre_C,ortalama_C,sabit`.
- El yaklaşınca `ham_C` sütunu artar. El çekilince azalır.
- Değer 2 saniye oynamazsa son sütun `1` olur ve ekranda "SABİT" yazar.

OLMAZSA
1. Anlamsız karakterler görürsen seri monitör hızını 115200 yap.
2. Değer hiç değişmezse sensörün metal gözü kutu içinde kalmış olabilir (ders 1.2, YAP 3).

NEDEN
- Sütunlar ölçüm zincirini adım adım gösterir: sensörün ham değeri → ε düzeltmesi → kalibrasyon → 2 saniyelik ortalama. Hata ararken hangi adımda bozulduğunu görürsün.

## YAP 3: pil ile çalıştır ve Bluetooth ile oku

> UYARI: Önce USB kablosunu çıkar. Sonra pil anahtarını aç.

GEREKENLER
- Android telefon ve ücretsiz bir "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 15 dakika

1. USB kablosunu bilgisayardan ve karttan çıkar.
2. Pil anahtarını aç.
3. Telefonun Bluetooth ayarlarında `Atesolcer-Egitim` adlı cihazı eşleştir.
4. Terminal uygulamasında bu cihaza bağlan.

BAŞARI KONTROLÜ
- Ekran pil ile çalışır.
- Terminalde her 250 ms'de bir CSV satırı görünür.

OLMAZSA
1. Cihaz listede görünmezse ESP32'nin kırmızı güç ışığı yanıyor mu bak. Yanmıyorsa buck çıkışını ölç.
2. iPhone klasik Bluetooth seri bağlantıyı desteklemez. Android telefon veya dizüstü bilgisayar kullan.

NEDEN
- Model ileride insana yakın kullanılır. O zaman USB kablosu bilgisayara bağlı olmaz (B1 kural 2). Veri Bluetooth ile gider.

## YAP 4 (isteğe bağlı): yüzeyleri karşılaştır

> UYARI: Model pil ile çalışır ve USB kablosu takılı değildir. Sonuç sadece yüzey sıcaklığıdır. Sonuçla kendine veya başkasına ateş tanısı koyma. (B1 kural 7)

GEREKENLER
- YAP 3'teki pille çalışan model
- bir bardak ılık su, bir kâğıt, bir metal kaşık
- süre: 15 dakika

1. Modeli odada 30 dakika beklet. Ortam değeri oynamasın.
2. Sensörü kâğıda 1 cm uzaktan yönelt. "SABİT" yazınca değeri yaz.
3. Metal kaşığın parlak yüzüne aynı uzaklıktan yönelt. Değeri yaz.
4. Kendi elinin üst yüzüne 1 cm uzaktan yönelt. Değeri yaz.
5. Sonuçları simülatördeki "Yüzey türü" seçenekleriyle karşılaştır.

BAŞARI KONTROLÜ
- Kâğıt ve kaşık aynı oda sıcaklığındadır. Kaşık yine de farklı bir değer gösterir.
- El değeri, vücut iç sıcaklığından (yaklaşık 37 °C) düşüktür.

OLMAZSA
1. Değer sürekli kayarsa modeli bir süre daha beklet. Sensör kendi sıcaklığına oturmamıştır.

NEDEN
- Parlak metalin ε değeri küçüktür. Kaşık kendi ışınımını az yayar ve odayı yansıtır.
- Deri sıcaklığı iç sıcaklıktan farklıdır. Gerçek alın termometresi bu farkı bir algoritmayla tahmin eder. Bu modelde bu algoritma yoktur.

Sonraki ders: [1.4 Su banyosu kalibrasyonu](04-kalibrasyon.md).

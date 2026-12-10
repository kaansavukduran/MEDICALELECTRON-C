# 2.3 · Programı yükle ve sinyali gör

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Program yüklerken parmağını sensöre koyma. USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2)

## YAP 1: programı yükle

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 2.2'de kurduğun model
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Pil anahtarını kapat.
2. VS Code'da "File > Open Folder" seç.
3. `firmware/m02-nabiz-oksimetre` klasörünü aç.
4. Alttaki çubukta onay işaretine (Build) tıkla.
5. USB kablosunu önce karta, sonra bilgisayara tak.
6. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
7. "SUCCESS" yazısını bekle.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar.
- Ekranda "Parmağını koy" ve "EĞİTİM MODELİ / TANI İÇİN DEĞİL" yazısı görünür.
- Sensörün içinde kırmızı ışık yanar. IR ışık göze görünmez.

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Ekranda "SENSÖR OKUNMUYOR" yazarsa `SDA` ve `SCL` kablolarını kontrol et.
3. Kablolar doğruysa sensör kartının I2C çekme dirençleri 1,8 V'a bağlı olabilir. Seri monitörde `# sensor bulunamadi` satırını ara. C-P12 setinden iki adet 4,7 kΩ direnç al. Birini `SDA` ile `3V3` arasına, birini `SCL` ile `3V3` arasına tak.
4. Seri monitörde `# uyari: PART_ID` satırı görünürse kart MAX30102 olmayabilir. Kartın üstündeki çip yazısını oku.

NEDEN
- Program sensörü 100 Hz'de okur. Sensör kırmızı ve IR LED'i sırayla yakar. Her örnekte iki sayı verir: kırmızı ve IR.
- Sensör sayıları kendi belleğinde (FIFO: ilk giren ilk çıkar sırası) biriktirir. Program her döngüde biriken örneklerin hepsini okur. Böylece örnek kaybolmaz.

## YAP 2: seri monitörde LED akımını ayarla

> UYARI: Bu adımda parmağın sensörde değildir. USB takılıyken sensöre dokunma.

GEREKENLER
- YAP 1'deki bağlantı (USB takılı, pil anahtarı kapalı)
- süre: 10 dakika

1. Alttaki çubukta fiş işaretine (Serial Monitor) tıkla.
2. İlk satırları oku.
3. Sensörün penceresini beyaz bir kâğıtla kapat.
4. `ir` sütununun değerini oku.
5. Kâğıdı kaldır.

BAŞARI KONTROLÜ
- İlk satırlar `#` ile başlar. Bir satır `# sensor hazir` yazar.
- Veri satırları şu biçimdedir: `zaman_ms,kirmizi,ir,nabiz,spo2_egitim,pi,atim`.
- Kâğıt varken `ir` değeri 30 000'den büyüktür. Kâğıt yokken küçüktür.

OLMAZSA
1. Kâğıtla da `ir` 30 000'den küçükse `include/config.h` dosyasında `LED_IR_MA` ve `LED_RED_MA` değerlerini 10.0 yap. Programı yeniden yükle.
2. `ir` 250 000'den büyükse aynı değerleri 4.0 yap.

NEDEN
- Model `ir` değeri 30 000'in altındaysa "parmak yok" kabul eder (`FINGER_MIN`).
- Sensörün sayısı 18 bittir: en büyük değer 262 143. Bu sınıra ulaşan sinyal kesilir ve nabız dalgası kaybolur.

## YAP 3: pil ile çalıştır ve parmağını koy

> UYARI: Önce USB kablosunu bilgisayardan ve karttan çıkar. Sonra pil anahtarını aç. Parmak sensördeyken USB kablosu takılı olmaz (B1 kural 2).

> UYARI: Parmak ucu morarırsa, uyuşursa veya ağrırsa klipsi hemen çıkar.

GEREKENLER
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 20 dakika

1. USB kablosunu bilgisayardan ve karttan çıkar.
2. Pil anahtarını aç.
3. Masaya otur. Elini masaya koy.
4. Klipsi işaret parmağına tak.
5. 15 saniye kıpırdama ve konuşma.
6. Ekranı oku.
7. Telefonda `Oksimetre-Egitim` cihazını eşleştir.
8. Terminal uygulamasında bu cihaza bağlan.

BAŞARI KONTROLÜ
- Ekran önce "Ölçülüyor..." yazar. 5–10 saniye sonra "NABIZ" ve "SpO2*" satırları gelir.
- Ekranın ortasında nabız dalgası akar.
- Terminalde her atımda son sütun `1` olur.

OLMAZSA
1. Ekran "Parmağını koy" yazmaya devam ederse parmak pencerenin tam üstünde değildir. Klipsi yeniden tak.
2. Ekran "ZAYIF SİNYAL" yazarsa elini kalp hizasına getir. Elin soğuksa ellerini ısıt ve tekrar dene.
3. SpO2* değeri 70'in altında çıkarsa kartın LED sırası ters olabilir. `config.h` içinde `SWAP_RED_IR` değerini 1 yap. Programı yeniden yükle (önce parmağını çıkar, sonra USB tak).
4. iPhone klasik Bluetooth seri bağlantıyı desteklemez. Android telefon veya dizüstü bilgisayar kullan.

NEDEN
- Süzgecin oturması 2 s sürer. Model ilk sayıyı göstermeden önce en az 3 düzenli atım aralığı bekler.
- "SpO2*" yıldızı eğitim değeri demektir. Bu değer klinik olarak kalibre edilmemiştir.

## YAP 4: hareketin etkisini gör

> UYARI: Model pil ile çalışır ve USB kablosu takılı değildir. Sonuçla kendine veya başkasına tanı koyma. (B1 kural 7)

GEREKENLER
- YAP 3'teki çalışan model
- süre: 10 dakika

1. Parmağını sensörde tut. Ekranda değer görünene kadar bekle.
2. Parmağını 5 saniye boyunca hafifçe salla.
3. Ekranı oku.
4. Parmağını sabit tut. Değerin geri gelme süresini say.
5. Klipsin üst çenesini aç. Oda ışığının sensöre girmesine izin ver.
6. Ekranı oku.

BAŞARI KONTROLÜ
- Adım 3'te ekran "ZAYIF SİNYAL" yazar veya değer kısa süre kaybolur.
- Adım 4'te değer birkaç saniye içinde geri gelir.

OLMAZSA
1. Sallamada ekran hep aynı sayıyı gösterirse sallama çok hafiftir. Biraz daha belirgin salla.

NEDEN
- Hareket, nabız dalgasından büyük bir ışık değişimi yaratır. Model düzensiz aralıkları görünce sayı göstermez. Yanlış sayı göstermek, sayı göstermemekten tehlikelidir.
- Gerçek cihazlar da bu durumda "sinyal kalitesi düşük" uyarısı verir.

# 2.2 · Devreyi kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste nabız oksimetre modelinin devresini kurarsın. Devre MODÜL 1 ile aynı iskelettir: ESP32, OLED ekran ve pil. Sadece sensör değişir.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Bu model parmağa dokunur. Model sadece pil ile çalışır (B1 kural 1). Parmak sensördeyken USB kablosu bilgisayara takılı olmaz (B1 kural 2).

3B görünüm: yapım atölyesi, MODÜL 2. Her parçaya tıkla; birleştirme adımı ve uyarısı görünür.

## Parçalar

Tam liste: `hardware/m02-nabiz-oksimetre/bom.csv`.

| Kod | Parça | Görev |
|---|---|---|
| M02-P01 | MAX30102 sensör kartı | kırmızı ve IR ışık verir, dönen ışığı ölçer |
| M02-P02 | parmak klipsi | parmağı sensörün üstünde sabit tutar |
| M02-P03 | siyah elektrik bandı | dış ışığı keser |
| C-P01 | ESP32 DevKit V1 | sensörü okur, hesaplar, ekrana yazar |
| C-P14 | 1,3" OLED ekran (I2C) | sonucu ve uyarı yazısını gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı (MODÜL 1 ile aynı) |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

MODÜL 1'i yaptıysan ESP32, ekran ve güç devresini yeniden kullan. Sadece MLX90614 kartını çıkar.

## YAP 1: güç devresini hazırla

> UYARI: Hücreleri yuvaya + işaretine göre tak. Hücre uçlarını birbirine değdirme.

GEREKENLER
- MODÜL 1 ders 1.2, YAP 1'deki güç devresi, veya aynı parçalar
- C-P08 multimetre
- süre: 10 dakika (MODÜL 1 hazırsa), 30 dakika (yeni kurulumda)

1. MODÜL 1'in güç devresi hazırsa anahtarı aç.
2. Buck çıkışını multimetreyle ölç.
3. Anahtarı kapat.
4. Güç devresi yoksa MODÜL 1 ders 1.2, YAP 1'i uygula.

BAŞARI KONTROLÜ
- Buck çıkışı 4,9–5,1 V arasındadır.

OLMAZSA
1. Çıkış 0 V ise hücreleri çıkar ve yeniden tak.
2. Hücre voltajı 3,3 V altındaysa hücreyi şarj et.

NEDEN
- Parmağa dokunan devre sadece pil ile çalışır. Pil, şebeke elektriğiyle bağlantıyı tamamen keser.

## YAP 2: sensörü klipse yerleştir

> UYARI: Klips parmağı sıkmaz. Parmak ucu morarırsa, uyuşursa veya ağrırsa klipsi hemen çıkar.

GEREKENLER
- M02-P01 sensör kartı, M02-P02 klips, M02-P03 siyah bant
- 4 adet 20 cm erkek-dişi jumper kablo
- makas
- süre: 20 dakika

1. Sensör kartının pin başlığına 4 kablo tak: `VIN`, `GND`, `SDA`, `SCL`.
2. Kabloların renklerini kablo tablosuna göre seç.
3. Klipsin alt çenesine siyah bant yapıştır.
4. Sensör kartını alt çenenin ortasına bantla sabitle. Sensörün pencereli yüzü yukarı baksın.
5. Pencerenin üstünü açık bırak. Pencereye bant gelmesin.
6. Klipsin üst çenesinin iç yüzünü siyah bantla kapla.
7. Klipsi parmağına tak. Kartın yerinden oynayıp oynamadığına bak.

BAŞARI KONTROLÜ
- Parmak ucu pencerenin tam üstündedir.
- Klips parmağı hafifçe tutar. Parmak ucunda renk değişimi yoktur.
- Klips kapalıyken içeriye oda ışığı girmez.

OLMAZSA
1. Mandal çok sıkıyorsa yayı biraz aç veya çenelerin arasına ince sünger koy.
2. Kart kayıyorsa kartın altına çift taraflı bant koy.

NEDEN
- Hareket artefaktı oksimetrenin en büyük hata kaynağıdır. Klips parmağı sabit tutar.
- Çok sıkı baskı kan akımını azaltır. AC küçülür ve ölçüm zorlaşır.
- Oda ışığı da fotodiyoda ulaşır. Floresan lamba 100 Hz titreşir ve nabız dalgasını bozar.

## YAP 3: sensör ve ekranı bağla

GEREKENLER
- YAP 2'deki klips, C-P01 ESP32, C-P14 ekran, C-P05 breadboard, kısa jumper kablolar
- kablo tablosu: `hardware/m02-nabiz-oksimetre/wiring.md`
- süre: 20 dakika

1. ESP32'yi breadboard'a bas. Kart breadboard'un ortasındaki oluğun iki yanında dursun.
2. Ekranı kablo tablosuna göre bağla.
3. Sensörün `VIN` kablosunu ESP32 `3V3` sırasına tak.
4. Sensörün `GND` kablosunu ESP32 `GND` sırasına tak.
5. Sensörün `SDA` kablosunu ESP32 `D21` sırasına tak.
6. Sensörün `SCL` kablosunu ESP32 `D22` sırasına tak.
7. Sensörün `INT` pinini boş bırak.
8. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
9. Bütün kabloları tabloyla tek tek karşılaştır.

BAŞARI KONTROLÜ
- Her satır tabloda işaretlidir.
- `3V3` ve `GND` arasında kısa devre yoktur: multimetre süreklilik modunda bu iki sırada ses vermez.

OLMAZSA
1. Multimetre `3V3` ile `GND` arasında ses verirse bütün kabloları çıkar ve yeniden tak.
2. Sensörde `VIN` yerine `VCC` yazıyorsa aynı pindir.

NEDEN
- Sensör ve ekran aynı I2C hattını paylaşır. Adresleri farklıdır: sensör 0x57, ekran 0x3C.
- Sensör kartının üstünde kendi regülatörü vardır. LED'ler ve iç devre buradan beslenir.
- Bazı ucuz MAX30102 kartlarında I2C çekme dirençleri 1,8 V'a bağlıdır. Bu kartlarda ESP32 sensörü okuyamayabilir (DOĞRULANMADI: karta göre değişir). Ders 2.3, YAP 1, OLMAZSA bölümüne bak.

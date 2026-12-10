# 3.2 · Devreyi kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste EKG modelinin devresini kurarsın. İskelet MODÜL 1 ve MODÜL 2 ile aynıdır: ESP32, OLED ekran ve pil. Sensör yerine AD8232 EKG kartı gelir.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın. Elektrotlar vücutta olmasın.

> UYARI: Bu model elektrotla vücuda bağlanır. Model sadece pil ile çalışır (B1 kural 1). Elektrotlar vücuttayken USB kablosu bilgisayara takılı olmaz (B1 kural 2).

3B görünüm: yapım atölyesi, MODÜL 3. Her parçaya tıkla; birleştirme adımı ve uyarısı görünür.

## Parçalar

Tam liste: `hardware/m03-ekg/bom.csv`.

| Kod | Parça | Görev |
|---|---|---|
| M03-P01 | AD8232 EKG kartı | EKG'yi yükseltir ve süzer |
| M03-P02 | 3 uçlu elektrot kablosu | elektrotları karta bağlar |
| M03-P03 | tek kullanımlık jelli elektrot | cilde yapışır |
| C-P01 | ESP32 DevKit V1 | okur, hesaplar, ekrana yazar |
| C-P14 | 1,3" OLED ekran (I2C) | kalp hızını, dalgayı ve uyarı yazısını gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

AD8232 kartının pinlerinde lehimli başlık yoksa önce başlığı lehimle (MODÜL 0, lehim dersi).

## YAP 1: güç devresini hazırla

> UYARI: Hücreleri yuvaya + işaretine göre tak. Hücre uçlarını birbirine değdirme.

GEREKENLER
- MODÜL 1 ders 1.2, YAP 1'deki güç devresi, veya aynı parçalar
- C-P08 multimetre
- süre: 10 dakika (güç devresi hazırsa)

1. Güç devresinin anahtarını aç.
2. Buck çıkışını multimetreyle ölç.
3. Anahtarı kapat.
4. Güç devresi yoksa MODÜL 1 ders 1.2, YAP 1'i uygula.

BAŞARI KONTROLÜ
- Buck çıkışı 4,9–5,1 V arasındadır.

OLMAZSA
1. Çıkış 0 V ise hücreleri çıkar ve yeniden tak.
2. Hücre voltajı 3,3 V altındaysa hücreyi şarj et.

NEDEN
- Elektrotlu devre sadece pil ile çalışır. Pil, şebeke elektriğiyle her bağlantıyı keser.

## YAP 2: EKG kartını ve ekranı bağla

GEREKENLER
- M03-P01 kart, C-P01 ESP32, C-P14 ekran, C-P05 breadboard, jumper kablolar
- kablo tablosu: `hardware/m03-ekg/wiring.md`
- süre: 25 dakika

1. ESP32'yi breadboard'a bas. Kart oluğun iki yanında dursun.
2. AD8232 kartını breadboard'un sağ ucuna bas. Elektrot soketi dışarı baksın.
3. Kartın `3.3V` pinini ESP32 `3V3` sırasına bağla.
4. Kartın `GND` pinini ESP32 `GND` sırasına bağla.
5. Kartın `OUTPUT` pinini ESP32 `D34` sırasına bağla.
6. Kartın `LO+` pinini ESP32 `D32` sırasına bağla.
7. Kartın `LO-` pinini ESP32 `D33` sırasına bağla.
8. Kartın `SDN` pinini boş bırak.
9. Ekranı kablo tablosuna göre bağla.
10. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
11. Bütün kabloları tabloyla tek tek karşılaştır.

BAŞARI KONTROLÜ
- Her satır tabloda işaretlidir.
- `3V3` ile `GND` arasında kısa devre yoktur: multimetre süreklilik modunda bu iki sırada ses vermez.

OLMAZSA
1. Kartta `3.3V` yerine `+3.3V` veya `VCC` yazıyorsa aynı pindir.
2. Multimetre `3V3` ile `GND` arasında ses verirse kabloları çıkar ve yeniden tak.

NEDEN
- AD8232 kartı 3,3 V ile çalışır. 5 V kartı bozabilir.
- `OUTPUT` pini analog voltaj verir. ESP32'nin D34 pini ADC1'e bağlıdır. Bluetooth açıkken ADC2 pinleri çalışmaz.
- `LO+` ve `LO-` pinleri bir elektrot çıkınca 1 olur. Program bu durumda "ELEKTROT ÇIKTI" yazar.

## YAP 3: elektrot kablosunu tak ve kutuyu kapat

GEREKENLER
- M03-P02 elektrot kablosu
- süre: 10 dakika

1. Elektrot kablosunun 3,5 mm fişini kartın soketine tak.
2. Kablonun üç ucundaki etiketleri oku: RA, LA, RL.
3. Her ucun rengini kablo tablosundaki "Elektrot kablosu" bölümüne yaz.
4. Devreyi kutuya yerleştir. Kablo kutudan dışarı çıksın.

BAŞARI KONTROLÜ
- Fiş sokete sonuna kadar girer.
- Üç ucun hangi elektrot yerine gideceğini biliyorsun.

OLMAZSA
1. Uçlarda etiket yoksa satıcının ürün sayfasına veya kartın şemasına bak. Renk düzeni satıcıya göre değişir (DOĞRULANMADI).

NEDEN
- Yanlış uç yanlış yere takılırsa dalga ters döner. Bu tehlikeli değildir, ama ders 3.4'te dalgayı tanımak zorlaşır.

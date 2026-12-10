# 4.2 · Devreyi kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste elektronik steteskop modelinin devresini kurarsın. İskelet MODÜL 1–3 ile aynıdır: ESP32, OLED ekran ve pil. Sensör yerine INMP441 MEMS mikrofon ve steteskop başlığı gelir.

MEMS (mikro elektromekanik sistem): bir çipin içine yapılmış çok küçük mekanik parça. Bu mikrofonda titreşen zar çipin içindedir.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Steteskop başlığı göğse değer. Model sadece pil ile çalışır (B1 kural 1). Başlık göğüsteyken USB kablosu bilgisayara takılı olmaz (B1 kural 2).

3B görünüm: yapım atölyesi, MODÜL 4. Her parçaya tıkla; birleştirme adımı ve uyarısı görünür.

## Parçalar

Tam liste: `hardware/m04-steteskop/bom.csv`.

| Kod | Parça | Görev |
|---|---|---|
| M04-P01 | INMP441 MEMS mikrofon kartı | sesi sayıya çevirir; I2S ile gönderir |
| M04-P02 | steteskop göğüs başlığı | göğüs titreşimini toplar |
| M04-P03 | silikon hortum parçası | başlığı mikrofona bağlar |
| M04-P04 | sıcak silikon veya hamur yapıştırıcı | hava kaçağını kapatır |
| C-P01 | ESP32 DevKit V1 | okur, hesaplar, ekrana yazar |
| C-P14 | 1,3" OLED ekran (I2C) | kalp hızını, son sesin adını ve zarfı gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

INMP441 kartında lehimli başlık yoksa önce başlığı lehimle (MODÜL 0, lehim dersi).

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
- Göğse değen devre sadece pil ile çalışır. Pil, şebeke elektriğiyle her bağlantıyı keser.

## YAP 2: mikrofonu ve ekranı bağla

GEREKENLER
- M04-P01 mikrofon, C-P01 ESP32, C-P14 ekran, C-P05 breadboard, jumper kablolar
- kablo tablosu: `hardware/m04-steteskop/wiring.md`
- süre: 25 dakika

1. ESP32'yi breadboard'a bas. Kart oluğun iki yanında dursun.
2. Mikrofon kartının pinlerine erkek-dişi jumper kabloları tak. Mikrofon breadboard'a basılmaz.
3. Mikrofonun `VDD` kablosunu ESP32 `3V3` sırasına bağla.
4. Mikrofonun `GND` kablosunu ESP32 `GND` sırasına bağla.
5. Mikrofonun `L/R` kablosunu ESP32 `GND` sırasına bağla.
6. Mikrofonun `SCK` kablosunu ESP32 `D26` sırasına bağla.
7. Mikrofonun `WS` kablosunu ESP32 `D25` sırasına bağla.
8. Mikrofonun `SD` kablosunu ESP32 `D32` sırasına bağla.
9. Ekranı kablo tablosuna göre bağla.
10. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
11. Bütün kabloları tabloyla tek tek karşılaştır.

BAŞARI KONTROLÜ
- Her satır tabloda işaretlidir.
- `3V3` ile `GND` arasında kısa devre yoktur: multimetre süreklilik modunda bu iki sırada ses vermez.

OLMAZSA
1. Kartta `VDD` yerine `VCC` yazıyorsa aynı pindir.
2. Kartta `SCK` yerine `BCLK`, `WS` yerine `LRCL` yazabilir. Bunlar aynı pinlerdir.
3. Multimetre `3V3` ile `GND` arasında ses verirse kabloları çıkar ve yeniden tak.

NEDEN
- INMP441 3,3 V ile çalışır. 5 V kartı bozabilir.
- I2S (sayısal ses hattı) üç sinyal kullanır. `SCK` her biti, `WS` her örneği zamanlar. `SD` veriyi taşır.
- `L/R` pini GND'ye bağlıysa mikrofon sol kanalda konuşur. Program sol kanalı okur.
- Ses mikrofon içinde sayıya çevrilir. Bu yüzden uzun kabloda analog gürültü sese karışmaz.

## YAP 3: mikrofonu başlığa bağla

GEREKENLER
- M04-P01 mikrofon, M04-P02 başlık, M04-P03 hortum, M04-P04 yapıştırıcı
- makas
- süre: 20 dakika (yapıştırıcının kuruma süresi hariç)

1. Steteskobun hortumunu başlıktan yaklaşık 5 cm uzakta makasla kes.
2. Mikrofon kartında ses deliğini bul. Delik kartın altında veya üstünde olabilir.
3. Hortumun kesik ucunu ses deliğinin tam üstüne getir.
4. Hortumun kenarını yapıştırıcıyla karta yapıştır.
5. Hortumun çevresinde boşluk kalmayacak şekilde yapıştırıcıyı sür.
6. Yapıştırıcının kurumasını bekle.
7. Kabloları başlığın sapına bantla. Kablolar çekilince mikrofona güç binmesin.

BAŞARI KONTROLÜ
- Hortum ucu ses deliğini tam örter.
- Hortumun çevresinde ışık geçen boşluk yoktur.
- Yapıştırıcı ses deliğini kapatmamıştır.

OLMAZSA
1. Yapıştırıcı deliğe girdiyse kurumadan sil. Kuruduysa yeni mikrofon kartı kullan.
2. Hortum karta oturmuyorsa arada bir parça hamur kullan.

NEDEN
- Başlık ve hortum kapalı bir hava odası oluşturur. Diyaframın titreşimi bu havayı sıkıştırır. Ses mikrofona ulaşır.
- Kaçak olursa kalp sesinin gücü düşer ve ortam sesi içeri girer.
- Akustik steteskopta da aynı ilke vardır: ses hortumdan kulağa gider.

## YAP 4: kutuyu kapat

GEREKENLER
- YAP 2 ve YAP 3'teki devre, MODÜL 1'deki kutu veya benzer bir kutu
- süre: 10 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. Devreyi kutuya yerleştir.
3. Ekranı kutunun kapağındaki pencereye getir.
4. Mikrofon kablolarını kutunun deliğinden dışarı çıkar.
5. Kapağı kapat.

BAŞARI KONTROLÜ
- Başlık kutudan en az 30 cm uzağa gider. Kablo gerilmez.
- Ekran kapağın penceresinden okunur.

OLMAZSA
1. Kablo kısaysa iki jumper kabloyu uç uca ekle. Bağlantıyı bantla.

NEDEN
- Kutu pili ve devreyi korur. Göğse sadece başlık değer.

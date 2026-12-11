# 6.2 · Devreyi tek kutuda kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste MODÜL 1, 2 ve 3'ün sensörlerini tek kutuya ve tek ESP32 kartına bağlarsın. Kutuya üç alarm işareti eklersin: RGB LED, onay düğmesi ve piezo buzzer. İskelet önceki modüllerle aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Bu derste hiçbir sensör vücuda değmez. Elektrotları yapıştırma. Parmağını klipse koyma.

> UYARI: Model vücuda dokunacağı için sadece pil ile çalışır: en çok 2 adet 18650 hücre veya 4 adet AA pil (B1 kural 1).

3B görünüm: yapım atölyesi, MODÜL 6 (`site/yap/m06.html`). Her parçaya tıkla; birleştirme adımı ve uyarısı görünür. Bu dersteki YAP adımları atölyenin "Montaj sırası" sekmesiyle aynı sıradadır.

## Parçalar

Tam liste: `hardware/m06-hasta-basi-monitoru/bom.csv`. Kablo tablosu: `hardware/m06-hasta-basi-monitoru/wiring.md`.

MODÜL 1–3 modellerini yaptıysan sensörleri o kutulardan çıkar ve burada kullan. Pin numaraları önceki modüllerden farklı olabilir. Her zaman bu modülün kablo tablosunu kullan.

| Kod | Parça | Görev |
|---|---|---|
| M03-P01 | AD8232 EKG ön uç kartı | kalp elektriğini yükseltir; kalp hızı buradan hesaplanır |
| M03-P02 | 3 uçlu EKG elektrot kablosu | elektrotları karta bağlar |
| M03-P03 | tek kullanımlık jelli EKG elektrodu | cilde yapışır (sadece ders 6.4, isteğe bağlı adımda) |
| M02-P01 | MAX30102 sensör kartı | SpO2 ve nabız dalgasını ölçer |
| M02-P02 | parmak klipsi | parmağı sensörün üstünde tutar |
| M02-P03 | siyah elektrik bandı | dış ışığı keser |
| M01-P01 | MLX90614 kızılötesi sıcaklık sensörü kartı | ısıyı ölçer |
| M06-P02 | RGB LED ve 3 adet 220 Ω direnç | alarm önceliğini renk ve yanıp sönmeyle gösterir |
| M06-P03 | basmalı düğme | alarm sesini 120 s durdurur (onay) |
| M06-P01 | pasif piezo buzzer ve 100 Ω direnç | alarm önceliğini darbe sayısıyla duyurur |
| C-P01 | ESP32 DevKit V1 | okur, hesaplar, alarmı yönetir, Bluetooth ile gönderir |
| C-P14 | 1,3" OLED ekran (I2C) | değerleri ve alarm yazısını gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

Yeni terimler:

- RGB LED: tek gövdede kırmızı (R, red), yeşil (G, green) ve mavi (B, blue) üç LED. İki rengi birlikte yakınca yeni bir renk çıkar: kırmızı + yeşil = sarı, yeşil + mavi = camgöbeği.
- Ortak katot: RGB LED'in üç LED'inin eksi ucunun tek bir bacakta birleşmesi. Bu bacak GND'ye gider. Genelde en uzun bacaktır.
- Piezo buzzer: elektrik voltajıyla titreşen ince bir seramik diskten ses çıkaran parça.
- Pasif buzzer: kendi ses üreteci olmayan buzzer. Sesin frekansını ESP32 verir. Aktif buzzer tek bir ses çalar. Bu model pasif buzzer ister.
- Tact switch: basılınca iki bacağını birbirine bağlayan küçük düğme. Bırakınca bağlantı açılır.
- I2C hattı: iki kabloyla (SDA veri, SCL saat) birden çok kartın aynı ESP32'ye bağlandığı yol. Her kartın adresi farklıdır.

## Kutunun planı

```
             arka
   ┌──────────────────────────────┐
   │ pil   BMS   buck             [anahtar]
 klips  ┌──────────────────────┐   [MLX gözü]  sağ duvar
 (sol)  │ buzzer  ESP32  RGB düğme EKG kartı ──> elektrot kablosu
   │    └──────── breadboard ──┘    │
   └──────────────────────────────┘
             ön (kapakta ekran)
```

İki I2C hattı vardır:

- Hat 1 (400 kHz): MAX30102 ve OLED ekran. `D21` (SDA) ve `D22` (SCL).
- Hat 2 (100 kHz): sadece MLX90614. `D16` (SDA) ve `D17` (SCL).

kHz (kilohertz): saniyede bin tekrar. I2C saat frekansı, hattın veri hızını belirler.

## YAP 1: güç devresini hazırla

> UYARI: Hücreleri yuvaya + işaretine göre tak. Hücre uçlarını birbirine değdirme.

GEREKENLER
- kutu tabanı, C-P03 pil ve yuvası, C-P04 koruma kartı, C-P15 buck, açma-kapama anahtarı
- C-P08 multimetre, küçük düz tornavida
- süre: 10 dakika (güç devresi hazırsa), 30 dakika (değilse)

1. Kutu tabanını masaya koy. Delikli yüz yukarı baksın.
2. Pil yuvasını tabanın sol arkasına yapıştır.
3. Koruma kartını pil yuvasının yanına koy.
4. Buck kartını koruma kartının yanına koy.
5. Anahtarı kutunun sağ duvarındaki deliğe tak.
6. Kabloları MODÜL 1 ders 1.2, YAP 1'deki gibi bağla.
7. Hücreleri yuvaya tak.
8. Anahtarı aç ve buck çıkışını multimetreyle ölç.
9. Anahtarı kapat.

BAŞARI KONTROLÜ
- Buck çıkışı 4,9–5,1 V arasındadır.
- Anahtar kapalıyken çıkış 0 V'tur.

OLMAZSA
1. Çıkış 0 V ise hücreleri çıkar ve yeniden tak.
2. Hücre voltajı 3,3 V altındaysa hücreyi şarj et.
3. Çıkış 5 V değilse buck kartının ayar vidasını çevir ve yeniden ölç.
4. 18650 hücre yoksa C-P19 4'lü AA pil yuvasını kullan. Bu durumda koruma kartı gerekmez.

NEDEN
- Elektrotlar, klips ve ısı sensörü vücuda yakın çalışır. Bu yüzden model sadece pil ile çalışır (B1 kural 1).
- Buck kartı pilin yaklaşık 8,4 V'unu ESP32'nin istediği 5 V'a indirir.

## YAP 2: breadboard'u ve ESP32'yi yerleştir

> UYARI: Kartı takarken pil anahtarı kapalı olsun.

GEREKENLER
- C-P05 breadboard, C-P01 ESP32
- süre: 5 dakika

1. Breadboard'un arkasındaki bandı soy.
2. Breadboard'u tabanın önüne yapıştır.
3. ESP32'yi breadboard'un ortasına, oluğun iki yanına bas.
4. USB soketi sola baksın.

BAŞARI KONTROLÜ
- ESP32'nin iki pin sırası oluğun iki ayrı yanındadır.
- Kart sallanmaz.
- ESP32'nin iki yanında başka kartlar için boş sıra kalır.

OLMAZSA
1. Pinler deliğe girmiyorsa kartı çıkar. Eğik pini düzelt ve yeniden bas.
2. Breadboard'da yer kalmıyorsa EKG kartını tabana yapıştır. Bağlantıyı erkek-dişi jumper kabloyla yap.

NEDEN
- Oluğun iki yanı birbirine bağlı değildir. Kart oluğu aşmazsa iki pin sırası kısa devre olur.

## YAP 3: EKG kartını yerleştir

GEREKENLER
- M03-P01 AD8232 kartı
- süre: 5 dakika

1. EKG kartını breadboard'un sağ ucuna bas.
2. Elektrot soketi sağa baksın.
3. Kartın `SDN` bacağını boş bırak.

BAŞARI KONTROLÜ
- Kartın pinleri ESP32'nin pinleriyle aynı sırada değildir.
- Elektrot soketine sağ taraftan fiş takılabilir.

OLMAZSA
1. Kartta pin başlığı lehimli değilse önce başlığı lehimle (MODÜL 0, lehim dersi).

NEDEN
- Soket kutunun sağına bakar. Elektrot kablosu kutudan kısa yoldan çıkar ve kablo gerilmez.
- Kartın kablolarını YAP 8'de bağlarsın.

## YAP 4: alarm işaretlerini yerleştir

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- M06-P02 RGB LED ve 3 adet 220 Ω direnç
- M06-P03 basmalı düğme (tact switch)
- M06-P01 pasif piezo buzzer ve 100 Ω direnç
- C-P06 jumper kablolar, C-P08 multimetre
- süre: 30 dakika

1. RGB LED'in bacak sırasını satıcının resminden bul. Sırayı kâğıda yaz.
2. RGB LED'i breadboard'un sağ yarısına bas. Her bacak ayrı bir sıraya girsin.
3. En uzun bacağın sırasını ESP32 `GND` sırasına bağla.
4. Kırmızı bacağın sırasını 220 Ω dirençle ESP32 `D26` sırasına bağla.
5. Yeşil bacağın sırasını 220 Ω dirençle ESP32 `D27` sırasına bağla.
6. Mavi bacağın sırasını 220 Ω dirençle ESP32 `D14` sırasına bağla.
7. Multimetreyi süreklilik (bip) konumuna getir.
8. Düğmenin hangi bacaklarının her zaman bağlı olduğunu multimetreyle bul.
9. Düğmeyi breadboard'un oluğunun üstüne, LED'in yanına bas.
10. Düğmenin bir bacağını ESP32 `D13` sırasına bağla.
11. Bu bacağın çaprazındaki bacağı ESP32 `GND` sırasına bağla.
12. Buzzer'ı breadboard'un sol ucuna bas.
13. Buzzer'ın artı (`+`) bacağını 100 Ω dirençle ESP32 `D25` sırasına bağla.
14. Buzzer'ın eksi bacağını ESP32 `GND` sırasına bağla.

BAŞARI KONTROLÜ
- LED'in her renk bacağı ile ESP32 pini arasında bir direnç vardır.
- Düğmeye basınca `D13` sırası ile `GND` sırası arasında multimetre bip sesi verir. Düğmeyi bırakınca ses kesilir.
- Buzzer'ın artı bacağı ile `D25` arasında 100 Ω direnç vardır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR. Renkleri ve sesi ders 6.3'te sınarsın.

OLMAZSA
1. Bacak sırasını bulamıyorsan satıcıya sor. RGB LED bacak sırası ürüne göre değişir (DOĞRULANMADI).
2. LED ortak anotlu ise en uzun bacak `3V3` sırasına gider. Ders 6.3'te `config.h` içinde `LED_COMMON_ANODE` değerini `1` yap.
3. Düğmeye basmadan da bip geliyorsa düğmeyi 90 derece çevir ve yeniden bas.
4. Buzzer'da artı işareti yoksa uzun bacak artıdır. Bu kural her üründe geçerli değildir (DOĞRULANMADI).

NEDEN
- Direnç LED'in akımını sınırlar. Dirençsiz LED ve ESP32 pini bozulabilir.
- Dört bacaklı düğmede karşılıklı iki bacak her zaman bağlıdır. Çapraz bacaklar sadece basınca bağlanır. Bu yüzden çapraz bacakları kullanırsın.
- Program düğme pininin iç çekme direncini kullanır. Basınca pin LOW olur. LOW, pinin 0 V'a yakın olmasıdır.
- Buzzer pasif tiptedir. Program `D25` pininde 2000 Hz'lik bir kare dalga üretir (`BUZZER_HZ`). Darbe sayısı önceliğe göre değişir.

## YAP 5: ısı sensörünü sağ duvara tak

> UYARI: Matkapla delik açarken koruyucu gözlük (C-P17) tak. Kutuyu mengeneye veya masaya sabitle.

GEREKENLER
- M01-P01 MLX90614 sensör kartı
- 4 adet 20 cm erkek-dişi jumper kablo
- 10 mm matkap ucu veya yuvarlak eğe
- süre: 20 dakika

1. Kutunun sağ duvarına, anahtarın önüne 10 mm çaplı bir delik aç.
2. Sensör kartının pin başlığına 4 kablo tak: `VIN`, `GND`, `SDA`, `SCL`.
3. Sensör kartını duvarın iç yüzüne yasla.
4. Metal gözü delikten dışarı çıkar.
5. Kartı iki küçük vidayla duvara bağla.

BAŞARI KONTROLÜ
- Sensörün metal gözü duvardan dışarı bakar. Gözün önünde engel yoktur.
- Kart sallanmaz.

OLMAZSA
1. Delik küçükse yuvarlak eğe ile genişlet. Sensör gözüne dokunma.
2. Vida deliği yoksa kartı sıcak silikonla kenarlarından yapıştır. Silikon göze değmesin.

NEDEN
- Sensör gözü kutunun içinde kalırsa duvarın ışınımını ölçer. Bu durumda okuma 30 °C altında kalır ve "ISI SENSÖRÜ OKUNMUYOR" alarmı çalar.
- Bu sensör ikinci I2C hattına bağlanır (YAP 8). MLX90614 400 kHz ile çalışmaz (MODÜL 1). Diğer iki kart 400 kHz kullanır. Ayrı hat bu sorunu çözer (ÖNERİ).

## YAP 6: SpO2 sensörünü klipse yerleştir

> UYARI: Klips parmağı sıkmaz. Parmak ucu morarırsa, uyuşursa veya ağrırsa klipsi hemen çıkar.

GEREKENLER
- M02-P01 sensör kartı, M02-P02 klips, M02-P03 siyah bant
- 4 adet 20 cm erkek-dişi jumper kablo
- süre: 20 dakika

1. Sensör kartının pin başlığına 4 kablo tak: `VIN`, `GND`, `SDA`, `SCL`.
2. Klipsin alt çenesine siyah bant yapıştır.
3. Sensör kartını alt çenenin ortasına yapıştır. Pencereli yüz yukarı baksın.
4. Pencereye bant gelmesin.
5. Klipsin üst çenesinin iç yüzünü siyah bantla kapla.
6. Kutunun sol duvarına kablolar için 8 mm çaplı bir delik aç.
7. Klipsi kutunun soluna koy.
8. Sensörün kablolarını sol duvardaki delikten içeri geçir.

BAŞARI KONTROLÜ
- Sensör penceresi alt çenenin ortasındadır ve açıktır.
- Klips kapalıyken içeriye oda ışığı girmez.
- Kablolar delikten geçer ve gerilmez.

OLMAZSA
1. Mandal çok sıkıysa yayı biraz aç veya çenelerin arasına ince sünger koy.
2. Kart kayıyorsa kartın altına çift taraflı bant koy.
3. Kablolar kısaysa 30 cm kablo kullan. I2C kablosu çok uzun olursa iletişim bozulabilir (uzunluk sınırı DOĞRULANMADI).

NEDEN
- Hareket, yanlış SpO2 alarmının sık bir nedenidir. Klips parmağı sabit tutar. Alarm gecikmesi kalan kısa hareketleri süzer (ders 6.1).
- Oda ışığı fotodiyoda ulaşır ve nabız dalgasını bozar (MODÜL 2).

## YAP 7: EKG elektrot kablosunu tak

> UYARI: Bu adımda elektrotları vücuda yapıştırma. Elektrotlar sadece ders 6.4'teki isteğe bağlı adımda, pil ile ve USB kablosu takılı değilken kullanılır (B1 kural 1 ve 2).

GEREKENLER
- M03-P02 elektrot kablosu
- süre: 5 dakika

1. Elektrot kablosunun 3,5 mm fişini EKG kartının soketine tak.
2. Kablonun üç ucundaki etiketleri oku: RA, LA, RL.
3. Her ucun rengini kablo tablosuna yaz.
4. Elektrotları paketinde bırak.

BAŞARI KONTROLÜ
- Fiş sokete sonuna kadar girer.
- Üç ucun etiketi ve rengi kablo tablosunda yazılıdır.

OLMAZSA
1. Uçlarda etiket yoksa satıcının ürün sayfasına bak. Renk düzeni satıcıya göre değişir (DOĞRULANMADI).

NEDEN
- Elektrotlar en son, model açılmadan hemen önce yapıştırılır. Jel havada kurur ve sinyal bozulur.
- Elektrotlar takılı değilken model "EKG ELEKTRODU ÇIKTI" teknik alarmı verir. Ders 6.4'te bu alarmı sınarsın.

## YAP 8: ekranı ve kabloları bağla

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- C-P14 ekran, C-P06 jumper kablolar
- kablo tablosu: `hardware/m06-hasta-basi-monitoru/wiring.md` (yazdır ve yanına koy)
- C-P08 multimetre
- süre: 40 dakika

1. Ekranı kapağın alt yüzüne, pencerenin altına vidala.
2. EKG kartının `3.3V` ucunu ESP32 `3V3` sırasına bağla.
3. EKG kartının `GND` ucunu ESP32 `GND` sırasına bağla.
4. EKG kartının `OUTPUT` ucunu ESP32 `D34` sırasına bağla.
5. EKG kartının `LO+` ucunu ESP32 `D32` sırasına bağla.
6. EKG kartının `LO-` ucunu ESP32 `D33` sırasına bağla.
7. SpO2 sensörünün `VIN` ve `GND` kablolarını ESP32 `3V3` ve `GND` sıralarına bağla.
8. SpO2 sensörünün `SDA` kablosunu ESP32 `D21` sırasına bağla.
9. SpO2 sensörünün `SCL` kablosunu ESP32 `D22` sırasına bağla.
10. Ekranın dört ucunu bağla: `VCC` → `3V3`, `GND` → `GND`, `SDA` → `D21`, `SCL` → `D22`.
11. Isı sensörünün `VIN` ve `GND` kablolarını ESP32 `3V3` ve `GND` sıralarına bağla.
12. Isı sensörünün `SDA` kablosunu ESP32 `D16` (`RX2`) sırasına bağla.
13. Isı sensörünün `SCL` kablosunu ESP32 `D17` (`TX2`) sırasına bağla.
14. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
15. Bütün kabloları tabloyla tek tek karşılaştır. Her satırı işaretle.

BAŞARI KONTROLÜ
- Tablodaki her satır işaretlidir.
- `3V3` ile `GND` arasında kısa devre yoktur: multimetre süreklilik modunda bu iki sırada bip sesi vermez.
- Buck `OUT+` ile `GND` arasında kısa devre yoktur.
- Isı sensörünün `SDA` kablosu `D21`'e değil, `D16`'ya gider.

OLMAZSA
1. Ekranın etiketinde `GND` ve `VCC` sırası farklı olabilir. Etikete göre bağla.
2. Multimetre bip sesi verirse kırmızı ve siyah kabloları tek tek çıkar. Her çıkarmada yeniden ölç.
3. 30 pinli ESP32 kartında pin sırası farklıdır. Pin adlarına göre bağla.

NEDEN
- SpO2 sensörü (adres 0x57) ve ekran aynı hattı paylaşır. Adresleri farklıdır.
- EKG çıkışı `D34`'e gider. Bu pin ADC1 kanalındadır. Bluetooth açıkken ADC2 pinleri çalışmaz (MODÜL 3). ADC (analog-sayısal çevirici), voltajı sayıya çevirir.
- `LO+` ve `LO-` uçları elektrot çıkınca HIGH olur. Program bu uçlardan "EKG ELEKTRODU ÇIKTI" alarmını üretir.

## YAP 9: kutuyu kapat

> UYARI: Kapağa delik açarken koruyucu gözlük (C-P17) tak.

GEREKENLER
- YAP 1–8'deki model
- 6 mm matkap ucu
- süre: 15 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. Kapağı kutunun üstüne koy. Onay düğmesinin kapakta denk geldiği yeri kalemle işaretle.
3. Kapağı kaldır. İşaretli yere 6 mm çaplı bir delik aç (ÖNERİ).
4. Kapağı kapat ve dört vidayı tak.
5. Anahtarı aç.
6. ESP32'nin güç ışığını kapağın penceresinden gör.
7. Anahtarı kapat.

BAŞARI KONTROLÜ
- Anahtar açıkken ESP32'nin güç ışığı yanar.
- RGB LED ve buzzer kapağın altından görünür ve duyulur.
- Onay düğmesine kapaktaki delikten bir kalemin arka ucuyla basılır. Düğme basınca geri gelir.
- Ekrandaki "EĞİTİM MODELİ" ve "TANI İÇİN DEĞİL" satırları program yüklenince görünür (ders 6.3).

OLMAZSA
1. Kapak kapanmazsa kabloları breadboard'a daha yakın kıvır.
2. Delik düğmeye denk gelmiyorsa onayı Bluetooth ile ver: `ACK` komutu düğmeyle aynı işi yapar (ders 6.3).
3. Buzzer sesi kapak kapanınca çok kısılırsa kapağa buzzer'ın üstünde küçük delikler aç (ÖNERİ).

NEDEN
- Kutu pili ve devreyi korur. Vücuda sadece sensörler değer.
- Işık ve ses kapaktan geçmelidir. Görülmeyen veya duyulmayan alarm işe yaramaz.

## YAP adımı ve montaj sırası

Yapım atölyesinin "Montaj sırası" sekmesi parçaların `order` numarasına göre dizilir. Bu tablo YAP adımlarını o numaralarla eşler.

| YAP adımı | Montaj sırası (`order`) | Parçalar |
|---|---|---|
| YAP 1 | 1, 2, 3, 4, 5 | kutu tabanı, 18650 pil ve yuvası (C-P03), koruma kartı (C-P04), buck (C-P15), anahtar |
| YAP 2 | 6, 7 | breadboard (C-P05), ESP32 (C-P01) |
| YAP 3 | 8 | AD8232 EKG kartı (M03-P01) |
| YAP 4 | 9, 10, 11 | RGB LED (M06-P02), onay düğmesi (M06-P03), piezo buzzer (M06-P01) |
| YAP 5 | 12 | MLX90614 ısı sensörü (M01-P01), sağ duvar, ikinci I2C hattı |
| YAP 6 | 13, 14 | MAX30102 sensörü (M02-P01) klipsin alt çenesine, klips (M02-P02) kutunun soluna |
| YAP 7 | 15 | elektrot kablosu (M03-P02); elektrotlar (M03-P03) en son |
| YAP 8 | 20, 21 | OLED ekran (C-P14), jumper kablolar (C-P06) |
| YAP 9 | 22 | şeffaf kapak |

Sonraki ders: [6.3 Programı yükle ve alarm motorunu tanı](03-yap-kod.md).

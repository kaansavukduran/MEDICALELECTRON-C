# 8.2 · Pompayı ve devreyi kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste şırınga pompası modelini kurarsın. Kutunun içine pil, ESP32, motor sürücüsü, kuvvet sensörü kartı, üç düğme ve buzzer girer. Kutunun arkasına pompa gövdesi gelir. Gövdede step motor, vidalı mil, itici blok, yük hücresi ve şırınga vardır.

> UYARI: Şırıngada sadece su olur. Hortum hiçbir zaman bir insana bağlanmaz. Hortumun ucuna iğne takılmaz. Hortumun ucu bir bardağa akar (B1 kural 5).

> UYARI: Kablo takarken ve çıkarırken pil anahtarı kapalı olsun. USB kablosu takılı olmasın. Pil anahtarını sadece ölçüm adımlarında aç.

> UYARI: Motor çalışırken parmağını mile, kaplin bölgesine ve iticinin önüne sokma. Saçını ve bol giysini hareketli parçalardan uzak tut.

> UYARI: Elektronik parçaları suyun altına koyma. Su dolu şırıngayı kutunun üstüne değil, arkasındaki gövdeye koy.

Model vücuda dokunmaz. Yine de pil ile çalışır. Pil, modeli prizden yalıtır ve taşınabilir yapar.

3B görünüm: yapım atölyesi, MODÜL 8 (`site/yap/m08.html`). Her parçaya tıkla; birleştirme adımı ve uyarısı görünür. Bu dersteki YAP adımları atölyenin "Montaj sırası" sekmesiyle aynı sıradadır. Eşleme tablosu dersin sonundadır.

## Parçalar

Tam liste: `hardware/m08-siringa-pompasi/bom.csv`. Kablo tablosu: `hardware/m08-siringa-pompasi/wiring.md`.

| Kod | Parça | Görev |
|---|---|---|
| M08-P01 | pompa gövdesi (3B baskı): motor yatağı, mil yatağı, şırınga yatağı | motoru, mili ve şırıngayı aynı eksende tutar |
| M08-P02 | NEMA 17 step motor (1,8°, turda 200 adım) | mili küçük ve eşit adımlarla döndürür |
| M08-P03 | M6 vidalı mil (1,0 mm adım), M6 somun, esnek kaplin, 2 kılavuz çubuk | dönmeyi düz itmeye çevirir |
| M08-P04 | itici blok (3B baskı) | mil üstünde kayar; yük hücresi üstünden pistonu iter |
| M08-P05 | 20 mL iğnesiz Luer kilitli şırınga ve uzatma hortumu | suyu bardağa iletir |
| M08-P06 | TMC2209 step motor sürücü kartı ve 100 µF kondansatör | adım sinyalini motor akımına çevirir |
| M08-P07 | çubuk tipi yük hücresi, 5 kg | piston kuvvetini ölçer; tıkanmayı algılar |
| M08-P08 | HX711 yük hücresi yükselteç kartı | yük hücresi sinyalini yükseltir ve sayıya çevirir |
| M08-P09 | kollu mikro anahtar (2 adet: ARKA ve ÖN) | iticinin başlangıç yerini ve şırınganın boşaldığını bildirir |
| M08-P10 | basmalı düğme (3 adet: BAŞLAT/DUR, HIZ +, HIZ −) | pompayı başlatır, durdurur ve hızı ayarlar |
| M08-P11 | pasif piezo buzzer ve 100 Ω direnç | alarm sesi verir |
| M08-P12 | hassas terazi (0,01 g okumalı) ve su bardağı | verilen suyu tartar (ders 8.4) |
| C-P01 | ESP32 DevKit V1 | adımları üretir, kuvveti okur, alarmı verir, Bluetooth ile gönderir |
| C-P14 | 1,3" OLED ekran (I2C) | hızı, durumu, hacmi ve uyarı yazısını gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

Yeni terimler:

- Step motor sürücüsü: ESP32'nin küçük STEP ve DIR sinyallerini motor sargılarının akımına çeviren kart. STEP: her darbe bir adım. DIR: dönme yönü. EN: motoru açar veya kapatır.
- Sargı: motorun içindeki tel bobini. Bu motorda iki sargı (A ve B) ve dört kablo vardır.
- Vref: sürücünün motor akımını ayarlayan voltaj. Kart üstündeki küçük ayar vidasıyla (trimpot) değişir.
- Kondansatör: elektrik yükünü kısa süre depolayan parça. Burada pil hattının ani düşüşlerini söndürür. Elektrolitik kondansatörün artı ve eksi bacağı vardır.
- Yük hücresi: kuvvetle çok az bükülen metal çubuk. Üstündeki gerinim ölçerler bu bükülmeyi küçük bir voltaj farkına çevirir.
- HX711: yük hücresinin çok küçük voltajını yükselten ve 24 bitlik sayıya çeviren kart. Saniyede 10 örnek verir (DOĞRULANMADI; `RATE` ucuna bağlıdır).
- Mikro anahtar: kolu bastırılınca kontağı kapanan küçük düğme. `COM` ortak uçtur. `NO` (normally open) normalde açık uçtur.
- Luer kilit: şırınga ile hortumu birbirine vidalayan bağlantı. Basınçta kolay ayrılmaz.

## Planın görünüşü

```
   arka (pompa gövdesi, kutunun arkasında)
   [motor]=kaplin=======mil===========[itici|yük hücresi]  [ şırınga (su) ]──hortum──> bardak
        ARKA anahtar ^                               ÖN anahtar ^
   ┌──────────────────────────────────────────────┐
   │ pil   BMS   buck                   [anahtar] │  uzatma kabloları arka duvardaki
   │   ┌──────────────── breadboard ────────────┐ │  delikten gövdeye gider
   │   │ buzzer  ESP32  BAŞ  H+  H−  TMC2209 HX711│ │
   │   └────────────────────────────────────────┘ │
   └──────────────────────────────────────────────┘
             ön (kapakta ekran ve üç düğme deliği)
```

Hortumun ucu ve bardak kutunun sağındadır. Su kutudan uzakta kalır.

## YAP 0: hareket yolunu 3B modelde izle (parça gerekmez)

Bu adımı parça satın almadan yapabilirsin. Gerçek montaja başlamadan önce yap.

GEREKENLER
- tarayıcı
- yapım atölyesi, MODÜL 8 (`site/yap/m08.html`)
- süre: 15 dakika

1. Yapım atölyesinde MODÜL 8 sayfasını aç.
2. Malzeme listesi sekmesinde motor sürücüsünü (M08-P06) seç. Kartın görevini motorun göreviyle karşılaştır.
3. Montaj sırası sekmesinde pompa gövdesini (M08-P01) bul.
4. Sınır anahtarlarının itici bloğun yoluna göre yerini incele.
5. Motor adımına ilerle. Motorun gövdenin sol duvarına bağlandığını gör.
6. Mil adımına ilerle. Kaplinin motor milinin dönüşünü vidalı mile aktardığını gör.
7. İtici blok adımına ilerle. Kılavuz çubukların bloğun dönmesini önlediğini gör.
8. Yük hücresi adımına ilerle. İtici ile piston arasındaki yerini bul.
9. Şırınga adımına ilerle. Şırınganın yatağa oturduğunu gör.

BAŞARI KONTROLÜ
- Motor, kaplin, vidalı mil, itici blok, yük hücresi ve piston yolunu modelde sırayla gösterebilirsin.
- Yük hücresinin neden bu yol üzerinde olduğunu açıklayabilirsin.

OLMAZSA
1. Montaj sekmesindeki adım seçicisinden motoru seç.
2. Her ileri adımda eklenen tek parçanın adını oku.
3. Bağlantı yerini görmek için modeli sürükleyerek döndür.

NEDEN
- Mil dönünce blok doğrusal ilerler. Kılavuz çubuklar olmasa blok milde dönerdi.
- İtici ile piston arasındaki kuvvet yük hücresinden geçer. Tıkanmada bu kuvvet artar.
- Motor adımı hareket komutunu bildirir. Yük hücresi kuvveti algılar. İki bilgi de hortumdan çıkan suyun doğrudan ölçümü değildir.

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
7. Koruma kartının `P+` ucundan (anahtardan sonra) sürücü için ayrı bir kalın kırmızı kablo çıkar.
8. Koruma kartının `P−` ucundan ayrı bir kalın siyah kablo çıkar.
9. Hücreleri yuvaya tak.
10. Anahtarı aç.
11. Buck çıkışını multimetreyle ölç.
12. Anahtarı kapat.

BAŞARI KONTROLÜ
- Buck çıkışı 4,9–5,1 V arasındadır.
- Anahtar açıkken kalın kırmızı ile kalın siyah kablo arasında 6,0–8,4 V vardır.
- Anahtar kapalıyken iki çıkış da 0 V'tur.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Çıkış 0 V ise hücreleri çıkar. Hücreleri yeniden tak.
2. Hücre voltajı 3,3 V altındaysa hücreyi şarj et.
3. Çıkış 5 V değilse buck kartının ayar vidasını çevir. Çıkışı yeniden ölç.
4. Kalın kabloların uçlarını bantla yalıt. Uçlar birbirine değmesin.

NEDEN
- Motor sürücüsü pil voltajıyla doğrudan çalışır. Buck sadece ESP32'yi besler.
- Motor akımı ESP32 akımından büyüktür. Kalın kablo voltaj düşüşünü azaltır.
- 4 AA pil (6 V) motor için zayıf kalabilir (DOĞRULANMADI). Bu modülde 2 × 18650 kullan (ÖNERİ).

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
- ESP32'nin sağında sürücü, HX711 ve üç düğme için boş sıra kalır.

OLMAZSA
1. Pinler deliğe girmiyorsa kartı çıkar. Eğik pini düzelt. Kartı yeniden bas.

NEDEN
- Oluğun iki yanı birbirine bağlı değildir. Kart oluğu aşmazsa iki pin sırası kısa devre olur.
- USB soketi sola bakar. Program yüklerken kablo kutunun sol duvarından girer (ders 8.3).

## YAP 3: motor sürücüsünü (TMC2209) yerleştir

> UYARI: Pil anahtarı kapalı olsun. Kondansatörün eksi bacağı GND'ye gider. Ters takılan elektrolitik kondansatör ısınır ve patlayabilir.

> UYARI: Motor kablosunu bu adımda bağlama. Motor YAP 11'de, pil anahtarı kapalıyken bağlanır.

GEREKENLER
- M08-P06 TMC2209 kartı ve 100 µF elektrolitik kondansatör (en az 16 V)
- C-P06 jumper kablolar
- süre: 20 dakika

1. Kartın üstündeki uç adlarını oku. `VM`, `GND`, `VIO` (bazı kartlarda `VDD`), `EN`, `STEP`, `DIR`, `MS1`, `MS2` uçlarını bul.
2. Sürücüyü breadboard'un sağına, oluğun iki yanına bas.
3. `STEP` ucunu ESP32 `D25` sırasına bağla.
4. `DIR` ucunu ESP32 `D26` sırasına bağla.
5. `EN` ucunu ESP32 `D33` sırasına bağla.
6. `VIO` ucunu ESP32 `3V3` sırasına bağla.
7. Mantık tarafındaki `GND` ucunu ESP32 `GND` sırasına bağla.
8. `MS1` ve `MS2` uçlarını ESP32 `3V3` sırasına bağla.
9. YAP 1'deki kalın kırmızı kabloyu `VM` sırasına bağla.
10. YAP 1'deki kalın siyah kabloyu güç tarafındaki `GND` sırasına bağla.
11. Kondansatörün uzun (artı) bacağını `VM` sırasına, kısa (eksi) bacağını `GND` sırasına bas. Kondansatör karta en yakın deliklerde olsun.
12. `PDN_UART` ucunu boş bırak.

BAŞARI KONTROLÜ
- Multimetre süreklilik konumunda `VM` ile `GND` arasında bip sesi vermez.
- Kondansatörün gövdesindeki eksi şeridi `GND` tarafındadır.
- `MS1` ve `MS2` ikisi de `3V3` sırasına gider.

OLMAZSA
1. Kartta `VIO` yoksa `VDD` ucunu kullan. Uç adları karta göre değişir (DOĞRULANMADI). Kartın belgesine bak.
2. `VM` ile `GND` arasında bip sesi varsa kalın kabloları çıkar. Kısa devreyi bul.

NEDEN
- TMC2209 yaklaşık 4,75–29 V ile çalışır (DOĞRULANMADI). Pil 6,0–8,4 V verir. A4988 ve DRV8825 yaklaşık 8 V ister (DOĞRULANMADI). Pil boşaldıkça o sınırın altına iner.
- `MS1` ve `MS2` ikisi de HIGH iken TMC2209 1/16 mikro adım kullanır (DOĞRULANMADI; kartın belgesine bak). Program `MICROSTEP 16` değerini kullanır. Bu iki sayı aynı olmalıdır.
- Kondansatör, motorun ani akım çekişinde pil hattını söndürür. Uzun kablolarda bu dalgalanma sürücüyü bozabilir.
- Program açılışta `EN` ucunu HIGH yapar. Motor kapalı başlar.

## YAP 4: kuvvet sensörü kartını (HX711) yerleştir

> UYARI: Pil anahtarı kapalı olsun.

GEREKENLER
- M08-P08 HX711 kartı
- C-P06 jumper kablolar
- süre: 10 dakika

1. HX711 kartını sürücünün sağına bas.
2. `VCC` ucunu ESP32 `3V3` sırasına bağla.
3. `GND` ucunu ESP32 `GND` sırasına bağla.
4. `DT` (bazı kartlarda `DOUT`) ucunu ESP32 `D32` sırasına bağla.
5. `SCK` ucunu ESP32 `D4` sırasına bağla.
6. Kartın `E+`, `E−`, `A−`, `A+` uçlarını boş bırak. Yük hücresi YAP 14'te bağlanır.

BAŞARI KONTROLÜ
- `VCC` 3V3'e, `GND` GND'ye gider. `VCC` 5 V'a gitmez.
- `DT` `D32`'ye, `SCK` `D4`'e gider.

OLMAZSA
1. Kartın `RATE` ucu dışarıdaysa ve boşta ise kartın belgesine bak. Model 10 örnek/s için yazıldı. 80 örnek/s kipinde alarm zamanları değişir (DOĞRULANMADI).

NEDEN
- HX711 3,3 V ile çalışır (DOĞRULANMADI; kartın belgesine bak). ESP32'nin pinleri 3,3 V'tur. 5 V besleme `DT` ucunu ESP32 için yüksek yapabilir.
- Program kartı saniyede 10 kez okur. Her örnek tıkanma bulucusuna gider (ders 8.3).

## YAP 5: üç düğmeyi yerleştir

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- M08-P10 üç düğme (üç farklı renk başlık; ÖNERİ)
- C-P06 jumper kablolar, C-P08 multimetre
- süre: 20 dakika

1. Multimetreyi süreklilik (bip) konumuna getir.
2. Bir düğmenin hangi bacaklarının her zaman bağlı olduğunu multimetreyle bul.
3. Üç düğmeyi breadboard'un oluğunun üstüne, ESP32'nin sağına yan yana bas. Sıra soldan sağa: BAŞLAT/DUR, HIZ +, HIZ −.
4. BAŞLAT/DUR düğmesinin bir bacağını ESP32 `D13` sırasına bağla.
5. HIZ + düğmesinin bir bacağını ESP32 `D14` sırasına bağla.
6. HIZ − düğmesinin bir bacağını ESP32 `D27` sırasına bağla.
7. Her düğmenin çapraz bacağını ESP32 `GND` sırasına bağla.

BAŞARI KONTROLÜ
- BAŞLAT/DUR düğmesine basınca `D13` ile `GND` arasında bip sesi gelir. Bırakınca ses kesilir.
- HIZ + için `D14`, HIZ − için `D27` aynı sınamayı geçer.

OLMAZSA
1. Düğmeye basmadan da bip geliyorsa düğmeyi çıkar. Düğmeyi 90 derece çevir ve yerine bas.
2. Bip hiç gelmiyorsa düğmenin oluğun iki yanına bastığını denetle.

NEDEN
- Dört bacaklı düğmede karşılıklı iki bacak her zaman bağlıdır. Çapraz bacaklar sadece basınca bağlanır.
- Program pinlerin iç çekme direncini kullanır. Basınca pin LOW olur. LOW, pinin 0 V'a yakın olmasıdır.
- HIZ − düğmesinin ikinci bir görevi vardır. 2 s basılı tutunca itici ARKA anahtara geri gider (ders 8.3).

## YAP 6: buzzer'ı yerleştir

> UYARI: Pil anahtarı kapalı olsun.

GEREKENLER
- M08-P11 pasif piezo buzzer ve 100 Ω direnç
- süre: 5 dakika

1. Buzzer'ı breadboard'un sol ucuna bas.
2. 100 Ω direncin bir bacağını buzzer'ın `+` bacağıyla aynı sıraya bas.
3. Direncin öbür bacağını ESP32 `D23` sırasına bağla.
4. Buzzer'ın `−` bacağını ESP32 `GND` sırasına bağla.

BAŞARI KONTROLÜ
- Direnç buzzer ile `D23` arasındadır.
- Buzzer'ın `−` bacağı GND'ye gider.
- Sesi ders 8.3'te duyarsın. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Buzzer'da `+` işareti yoksa uzun bacak artıdır (DOĞRULANMADI). Satıcının sayfasına bak.

NEDEN
- Pasif buzzer kendi sesini üretmez. ESP32 ona 2000 Hz kare dalga verir (`BUZZER_HZ`). Hz (hertz): saniyedeki tekrar sayısı.
- Direnç pinden çekilen akımı sınırlar.

## YAP 7: ekranı, kabloları ve uzatma kablolarını bağla; motor akımını ayarla

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Vref ölçerken motor bağlı olmasın. Ayar vidasını plastik veya seramik uçlu küçük tornavidayla çevir. Metal ucu kartın öbür uçlarına değdirme.

GEREKENLER
- C-P14 ekran, C-P06 jumper kablolar (erkek-dişi ve erkek-erkek)
- uzatma için 11 adet yaklaşık 30 cm kablo (motor 4, yük hücresi 4, sınır anahtarları 3), kâğıt bant ve kalem (etiket)
- kablo tablosu: `hardware/m08-siringa-pompasi/wiring.md` (yazdır ve yanına koy)
- C-P08 multimetre, plastik uçlu küçük tornavida
- süre: 45 dakika

1. Ekranı kapağın alt yüzüne, pencerenin altına vidala.
2. Ekranın dört ucunu bağla: `VCC` → `3V3`, `GND` → `GND`, `SDA` → `D21`, `SCL` → `D22`.
3. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
4. Sürücünün `A1`, `A2`, `B1`, `B2` uçlarına birer uzatma kablosu tak. Uçlarına "A1", "A2", "B1", "B2" etiketi yapıştır.
5. HX711'in `E+`, `E−`, `A−`, `A+` uçlarına birer uzatma kablosu tak. Etiketle.
6. `D18`, `D19` ve `GND` sıralarına birer uzatma kablosu tak. "ARKA", "ÖN", "GND" diye etiketle.
7. Bütün kabloları tabloyla tek tek karşılaştır. Her satırı işaretle.
8. A1–B2 uzatma kablolarının açık uçlarını birbirinden ayır.
9. Pil anahtarını aç.
10. Multimetreyi DC voltaj konumuna getir.
11. Siyah ucu GND'ye değdir. Kırmızı ucu sürücünün ayar vidasının üstüne değdir. Değeri oku.
12. Değeri kartın belgesindeki formülle akıma çevir. Hedef akım, motor etiketindeki akımın yaklaşık %70'idir (ÖNERİ, DOĞRULANMADI).
13. Gerekirse vidayı çok az çevir. Değeri yeniden ölç.
14. Pil anahtarını kapat.

BAŞARI KONTROLÜ
- Tablodaki her satır işaretlidir.
- `3V3` ile `GND` arasında kısa devre yoktur: multimetre süreklilik konumunda bip sesi vermez.
- Buck `OUT+` ile `GND` arasında kısa devre yoktur.
- Vref değeri hedef akıma karşılık gelir. Değeri yaz: ____ V. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.
- On bir uzatma kablosunun hepsinde etiket vardır.

OLMAZSA
1. Ekranın etiketinde `GND` ve `VCC` sırası farklı olabilir. Etikete göre bağla.
2. Multimetre bip sesi verirse kırmızı ve siyah kabloları tek tek çıkar. Her çıkarmada yeniden ölç.
3. 30 pinli ESP32 kartında pin sırası farklıdır. Pin adlarına göre bağla.
4. Vref 0 V okunursa kartın `VIO` beslemesini denetle. Bazı kartlarda Vref, `VM` gelmeden oluşmaz (DOĞRULANMADI).
5. Kartın belgesinde formül yoksa küçük bir değerle başla. Motor ders 8.3'te adım kaçırırsa akımı biraz artır.

NEDEN
- Bütün topraklar birleşir: pil `−`, buck `OUT−`, ESP32 `GND`, sürücü `GND`. Ortak toprak olmazsa STEP sinyali motor tarafında anlam kazanmaz.
- Kapak YAP 8'de kapanır. Sürücü ve HX711 sonra elle ulaşılmaz. Bu yüzden uzatma kabloları şimdi takılır ve Vref şimdi ayarlanır.
- Büyük akım motoru ve sürücüyü ısıtır, pili hızlı boşaltır. Küçük akım motorun adım kaçırmasına yol açar. Adım kaçıran pompa az su verir.
- Sürücü çalışırken motor kablosu takılır veya çıkarılırsa sürücü bozulabilir (DOĞRULANMADI; çoğu sürücü kartının belgesinde yazar).

## YAP 8: kapağa delik aç ve kutuyu kapat

> UYARI: Matkapla delik açarken koruyucu gözlük (C-P17) tak. Kapağı ve kutuyu mengeneye veya masaya sabitle.

GEREKENLER
- YAP 1–7'deki model, şeffaf kapak
- 6 mm ve 8 mm matkap ucu, kalem
- süre: 20 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. Kapağı kutunun üstüne koy.
3. Üç düğmenin kapakta denk geldiği yerleri kalemle işaretle.
4. Kapağı kaldır.
5. Düğme işaretlerine birer 6 mm çaplı delik aç (ÖNERİ).
6. Kutunun arka duvarına, breadboard'un arkasına denk gelen yere bir 8 mm delik aç (ÖNERİ).
7. On bir uzatma kablosunu içeriden bu delikten dışarı geçir.
8. Kapağı kapat. Dört vidayı tak.
9. Anahtarı aç.
10. ESP32'nin güç ışığını kapağın penceresinden gör.
11. Anahtarı kapat.

BAŞARI KONTROLÜ
- Anahtar açıkken ESP32'nin güç ışığı yanar.
- Üç düğmeye kapaktaki deliklerden bir kalemin arka ucuyla basılır. Düğmeler basınca geri gelir.
- On bir uzatma kablosu arka delikten dışarı çıkar. Etiketler dışarıda okunur.
- Ekrandaki "EĞİTİM MODELİ" ve "TANI İÇİN DEĞİL" satırları program yüklenince görünür (ders 8.3).

OLMAZSA
1. Kapak kapanmazsa kabloları breadboard'a daha yakın kıvır.
2. Delik düğmeye denk gelmiyorsa deliği yuvarlak eğeyle genişlet.
3. Kablolar arka delikte sıkışıyorsa deliği biraz genişlet. Kabloyu kesme.

NEDEN
- Kutu pili ve devreyi korur. Su sıçrarsa kapak devreye ulaşmasını azaltır.
- Delik ölçüleri bu modelin önerisidir. Düğme başlığının çapını kumpasla ölç.

## YAP 9: pompa gövdesini bağla

> UYARI: 3B yazıcı tablası ve sıcak uç yakar. Baskı bitince parçanın soğumasını bekle.

GEREKENLER
- M08-P01 pompa gövdesi (3B baskı; PETG veya PLA, yaklaşık 120 g), gerekirse 2 adet 608 rulman
- M3 vidalar ve somunlar, tornavida, kumpas
- süre: 6–8 saat (baskı dahil)

1. Gövdeyi bas. Bu depoda hazır baskı dosyası yok (ÖNERİ: kendi çizimin).
2. Motor yatağındaki dört deliğin aralığını motorun vida aralığıyla kumpasla karşılaştır.
3. Rulman kullanıyorsan rulmanları mil yataklarına bastır.
4. Gövdeyi kutunun arkasına iki vidayla bağla. Şırınga yatağı sağda kalsın.

BAŞARI KONTROLÜ
- Gövde kutuya sıkı bağlıdır. Elle itince oynamaz.
- Motor yatağı ile sağ mil yatağı aynı yükseklikte ve aynı eksendedir.
- Şırınga yatağı kutudan uzakta, sağdadır.

OLMAZSA
1. 3B yazıcın yoksa 3B baskı hizmeti kullan.
2. Motor delikleri tutmuyorsa delikleri matkapla 3 mm'ye genişlet.

NEDEN
- Motor, mil ve şırınga aynı eksende olmazsa mil eğilir. Eğik mil itmeyi düzensiz yapar ve somunu sıkıştırır.
- Şırınga sağda, kutudan uzaktadır. Sızan su elektroniğe ulaşmaz.

## YAP 10: sınır anahtarlarını bağla

> UYARI: Pil anahtarı kapalı olsun.

GEREKENLER
- M08-P09 iki kollu mikro anahtar, M3 vidalar
- YAP 7'deki "ARKA", "ÖN" ve "GND" uzatma kabloları
- C-P08 multimetre
- süre: 20 dakika

1. ARKA anahtarı motor yatağının önüne vidala. Kolu itici bloğa doğru baksın.
2. ÖN anahtarı şırınga yatağının arkasına vidala. Kolu itici bloğa doğru baksın.
3. Vidaları tam sıkma. ÖN anahtarın yeri ders 8.3'te ayarlanır.
4. "ARKA" kablosunu ARKA anahtarın `COM` ucuna bağla.
5. "ÖN" kablosunu ÖN anahtarın `COM` ucuna bağla.
6. İki anahtarın `NO` uçlarını "GND" kablosuna bağla.

BAŞARI KONTROLÜ
- ARKA anahtarın koluna basınca `COM` ile `NO` arasında bip sesi gelir. Bırakınca kesilir.
- ÖN anahtar aynı sınamayı geçer.
- İki anahtarın `NC` ucu boştur.

OLMAZSA
1. Uç adları yoksa multimetreyle bul: kola basmadan açık, basınca kapalı olan çift `COM` ve `NO`'dur.

NEDEN
- Program anahtarları adım kesmesinin içinde okur. Anahtar basılınca o yöne bir adım bile atılmaz.
- `NO` ucu kullanılır. Kablo koparsa anahtar hiç basılmamış görünür. Program bu durumu sınırlı bir yolla yakalar: ARKA anahtar `EMPTY_MM + 20` mm içinde basılmazsa motor durur (ders 8.3).

## YAP 11: step motoru bağla

> UYARI: Motor kablolarını sadece pil anahtarı kapalıyken tak veya çıkar. Sürücü çalışırken motor kablosunu çıkarma.

GEREKENLER
- M08-P02 NEMA 17 step motor, 4 adet M3 vida
- YAP 7'deki "A1", "A2", "B1", "B2" uzatma kabloları
- C-P08 multimetre
- süre: 20 dakika

1. Motoru gövdenin sol duvarına dört vidayla bağla. Mil sağa baksın.
2. Multimetreyi direnç (Ω) konumuna getir.
3. Motorun dört kablosundan ikisini seç. Aralarındaki direnci ölç.
4. Düşük direnç (birkaç ohm) gösteren iki çifti bul. Her çift bir sargıdır.
5. Birinci sargının iki kablosunu "A1" ve "A2" uzatma kablolarına bağla.
6. İkinci sargının iki kablosunu "B1" ve "B2" uzatma kablolarına bağla.
7. Bağlantıları bantla yalıt.

BAŞARI KONTROLÜ
- Aynı sargının iki ucu arasında birkaç ohm vardır. Farklı sargıların uçları arasında devre yoktur.
- A çifti A1–A2'ye, B çifti B1–B2'ye gider.
- Motor gövdeye sıkı bağlıdır.

OLMAZSA
1. Motor ders 8.3'te titreyip dönmüyorsa bir sargının kablolarını öbür sargıyla karıştırmışsındır. Pil anahtarını kapat. Çiftleri yeniden ölç.
2. Motor ters dönerse kablo değiştirme. `config.h` içinde `DIR_FORWARD` değerini 0 yap (ders 8.3).

NEDEN
- Sürücü iki sargıya sırayla akım verir. Sargılar karışırsa motor dönmez, sadece titrer.
- Motor kutunun dışındadır. Bu yüzden kablosu uzatma kablolarıyla bağlanır.

## YAP 12: mili, kaplini ve kılavuz çubukları tak

> UYARI: Kaplinin vidalarını sıkarken pil anahtarı kapalı olsun. Motor çalışırken kaplin bölgesine parmak sokma.

GEREKENLER
- M08-P03 M6 vidalı mil, M6 somun, 5 mm – 6 mm esnek kaplin, 2 düz kılavuz çubuk
- küçük alyan anahtarı
- süre: 20 dakika

1. Mili masada yuvarla. Mil sallanmıyorsa düzdür.
2. Kaplinin 5 mm ucunu motor miline geçir. Kaplinin vidasını sık.
3. Mili sağ yataktan geçirip kaplinin 6 mm ucuna it.
4. Kaplinin öbür vidasını sık.
5. İki kılavuz çubuğu gövdedeki deliklere tak. Çubuklar mile paralel olsun.
6. Mili elle birkaç tur çevir.

BAŞARI KONTROLÜ
- Mil elle rahat döner. Bir noktada sıkışmaz.
- Mil dönerken kaplin gözle görülür biçimde yalpalamaz.
- Kılavuz çubuklar oynamaz.

OLMAZSA
1. Mil sıkışıyorsa motor ile sağ yatağın eksenini denetle. Gövde vidalarını biraz gevşet. Gövdeyi yeniden hizala.
2. Mil eğikse yenisini al. Eğik mil akışı her turda dalgalandırır.

NEDEN
- Esnek kaplin motor mili ile çubuk arasındaki küçük eksen kaymasını tolere eder.
- M6 dişli çubuğun adımı 1,0 mm'dir. Program `LEAD_MM 1.0` değerini kullanır. T8 vidalı mil kullanırsan etiketteki adımı yaz (ÖNERİ).

## YAP 13: itici bloğu tak

GEREKENLER
- M08-P04 itici blok (3B baskı; PLA, yaklaşık 20 g), M6 somun (M08-P03 setinden)
- süre: 2 saat (baskı dahil)

1. Bloğu bas.
2. M6 somunu bloğun altıgen yuvasına bastır.
3. Bloğu kılavuz çubuklara geçir.
4. Mili somuna değdir. Mili elle çevir; somun mile vidalansın.
5. Mili elle çevirerek bloğu ARKA anahtara kadar getir.

BAŞARI KONTROLÜ
- Mil dönünce blok takılmadan ileri ve geri gider.
- Blok dönmez ve sallanmaz.
- Blok ARKA anahtarın koluna değince anahtar tık sesi verir.

OLMAZSA
1. Blok sıkışıyorsa çubuk deliklerini 0,2 mm büyüterek yeniden bas (ÖNERİ).
2. Somun yuvada dönüyorsa yuvaya iki damla yapıştırıcı koy.

NEDEN
- Kılavuz çubuklar bloğun dönmesini önler. Blok dönerse mil onu ilerletmez.
- Somun boşluğu başlangıçta su vermeyen bir yoldur. YAKLAŞ kipi bu boşluğu kuvvetle alır (ders 8.1).

## YAP 14: yük hücresini bağla

> UYARI: Yük hücresini elle bükme. Kapasitesinin (5 kg) üstünde yükleme. Kalıcı bükülür.

> UYARI: Pil anahtarı kapalı olsun.

GEREKENLER
- M08-P07 5 kg çubuk yük hücresi, 2 adet M4 veya M5 vida (hücrenin deliğine göre), ince ara pul
- YAP 7'deki "E+", "E−", "A−", "A+" uzatma kabloları
- süre: 20 dakika

1. Yük hücresinin üstündeki ok işaretini bul.
2. Hücrenin bir ucunu itici bloğun ön yüzüne iki vidayla bağla. Hücre ile blok arasına ince ara pul koy.
3. Ok işareti pistona, yani sağa baksın.
4. Kırmızı kabloyu "E+" kablosuna bağla.
5. Siyah kabloyu "E−" kablosuna bağla.
6. Beyaz kabloyu "A−" kablosuna bağla.
7. Yeşil kabloyu "A+" kablosuna bağla.
8. Bağlantıları bantla yalıt.

BAŞARI KONTROLÜ
- Hücrenin bir ucu bloğa vidalıdır. Öbür ucu boştadır ve hiçbir yere değmez.
- Ok işareti pistona bakar.
- Dört kablo doğru etikete gider.

OLMAZSA
1. Kablo renkleri farklıysa satıcının sayfasına bak. Renkler üreticiye göre değişir (DOĞRULANMADI).
2. Ders 8.3'te iterken kuvvet eksi görünürse `LOAD_SIGN` değerini -1 yap. Kabloyu değiştirmen gerekmez.

NEDEN
- Hücre, boştaki ucu bükülünce ölçer. Ara pul, hücrenin bloğa yaslanmadan bükülmesine yer açar.
- Piston tablası hücrenin boştaki ucuna basar. Tıkanmada piston kuvveti artar. Hücre bu artışı ölçer.

## YAP 15: şırıngayı ve hortumu tak (sadece su)

> UYARI: Şırıngaya sadece musluk veya şişe suyu koy. Başka sıvı kullanma. Hortumun ucuna iğne takma. Hortumu hiçbir zaman bir insana bağlama (B1 kural 5).

> UYARI: Şırıngayı ve hortumu kutunun üstünde doldurma. Doldurmayı lavabonun başında yap.

GEREKENLER
- M08-P05 20 mL iğnesiz Luer kilitli şırınga ve uzatma hortumu (yaklaşık 150 cm)
- bir bardak su, bir boş bardak, kâğıt havlu
- süre: 15 dakika

1. Şırıngayı bardaktaki sudan 20 mL'ye kadar doldur.
2. Şırıngayı ucu yukarı bakacak biçimde tut. Şırıngaya hafifçe vur. Havayı dışarı it.
3. Hortumu şırınganın Luer ucuna vidala.
4. Pistonu yavaşça it. Hortumun ucundan su gelince dur.
5. Hortumu kâğıt havluyla kurula.
6. Şırınganın gövdesini sağdaki şırınga yatağına oturt.
7. Pistonun tablasını yük hücresinin boştaki ucuna doğru yerleştir. Arada birkaç milimetre boşluk kalabilir.
8. Hortumun ucunu kutudan uzaktaki boş bardağa koy.

BAŞARI KONTROLÜ
- Hortumda büyük hava kabarcığı yoktur.
- Luer bağlantısı sıkıdır. Pistonu hafifçe itince bağlantıdan su sızmaz.
- Şırınga yatakta sallanmaz. Piston tablası yük hücresinin karşısındadır.
- Hortumun ucu bardaktadır. Bardak kutudan uzaktadır.

OLMAZSA
1. Şırınga yatağa oturmuyorsa şırınganın dış çapını kumpasla ölç. Yatağı bu ölçüye göre yeniden çiz.
2. Luer bağlantısı sızdırıyorsa bağlantıyı söküp yeniden vidala. Sızıntı sürerse yeni hortum kullan.

NEDEN
- Hava sıkışır; su sıkışmaz. Hattaki hava kompliyansı artırır ve tıkanma alarmını geciktirir.
- Luer kilit, tıkanma basıncında bağlantının ayrılmasını önler.
- Pompa ilk çalışmada itici YAKLAŞ kipiyle pistona kendisi yaklaşır (ders 8.3).

## YAP adımı ve montaj sırası

Yapım atölyesinin "Montaj sırası" sekmesi parçaların `order` numarasına göre dizilir. Bu tablo YAP adımlarını o numaralarla eşler.

| YAP adımı | Montaj sırası (`order`) | Kit parça kimliği (`id`) | Parçalar |
|---|---|---|---|
| YAP 1 | 1, 2, 3, 4, 5 | `tray`, `cells`, `bms`, `buck`, `sw` | kutu tabanı, 18650 pil ve yuvası (C-P03), koruma kartı (C-P04), buck (C-P15), anahtar |
| YAP 2 | 6, 7 | `bb`, `esp32` | breadboard (C-P05), ESP32 (C-P01) |
| YAP 3 | 8 | `driver` | TMC2209 sürücü ve 100 µF kondansatör (M08-P06) |
| YAP 4 | 9 | `hx711` | HX711 kartı (M08-P08) |
| YAP 5 | 10 | `buttons` | BAŞLAT/DUR, HIZ +, HIZ − düğmeleri (M08-P10) |
| YAP 6 | 11 | `buzzer` | piezo buzzer ve 100 Ω direnç (M08-P11) |
| YAP 7 | 20, 21 | `oled`, `wires` | OLED ekran (C-P14), jumper ve uzatma kabloları (C-P06) |
| YAP 8 | 22 | `lid` | şeffaf kapak; üç düğme için 6 mm, kablolar için 8 mm delik (ÖNERİ) |
| YAP 9 | 23 | `frame` | pompa gövdesi (M08-P01) |
| YAP 10 | 24 | `limits` | ARKA ve ÖN sınır anahtarı (M08-P09) |
| YAP 11 | 25 | `motor` | NEMA 17 step motor (M08-P02) |
| YAP 12 | 26 | `screw` | M6 mil, kaplin, kılavuz çubuklar (M08-P03) |
| YAP 13 | 27 | `pusher` | itici blok (M08-P04) |
| YAP 14 | 28 | `load` | yük hücresi (M08-P07) |
| YAP 15 | 29 | `syringe` | şırınga ve hortum (M08-P05) |

YAP 0 parça takmaz. Bu yüzden montaj sırasında yeri yoktur.

Terazi ve bardak (M08-P12) kitin parçası değildir. Ders 8.4'te kullanılır.

Sonraki ders: [8.3 Programı yükle ve hareketi sına](03-yap-kod.md).

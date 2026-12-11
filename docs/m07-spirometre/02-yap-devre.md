# 7.2 · Devreyi ve akış borusunu kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste spirometre modelini kurarsın. Kutunun içine pil, ESP32, basınç sensörü ve iki düğme girer. Kapağın üstüne elekli akış borusu ve ağızlık filtresi gelir. İskelet önceki modüllerle aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Bu derste boruya ağzınla üfleme. İlk üfleme ders 7.3'tedir.

> UYARI: Ağızlık ağza değeceği için model sadece pil ile çalışır: en çok 2 adet 18650 hücre veya 4 adet AA pil (B1 kural 1).

3B görünüm: yapım atölyesi, MODÜL 7 (`site/yap/m07.html`). Her parçaya tıkla; birleştirme adımı ve uyarısı görünür. Bu dersteki YAP adımları atölyenin "Montaj sırası" sekmesiyle aynı sıradadır.

## Parçalar

Tam liste: `hardware/m07-spirometre/bom.csv`. Kablo tablosu: `hardware/m07-spirometre/wiring.md`.

| Kod | Parça | Görev |
|---|---|---|
| M07-P01 | akış borusu (3B baskı), ortası paslanmaz elekli, iki ölçüm ağızlı | akışı küçük bir basınç farkına çevirir |
| M07-P02 | SDP810-500Pa diferansiyel basınç sensörü ve 2 ince silikon hortum | eleğin iki yanındaki basınç farkını ölçer |
| M07-P03 | tek kullanımlık spirometre filtresi ve ağızlık | kişiler arası bulaşmayı önler |
| M07-P04 | basmalı düğme (TEST) | sıfırı alır ve testi başlatır |
| M07-P05 | basmalı düğme (KALİBRASYON) | şırınga kalibrasyonunu başlatır ve kazancı kaydeder |
| M07-P06 | 3 L kalibrasyon şırıngası | bilinen hacmi boruya iter (ders 7.4) |
| C-P01 | ESP32 DevKit V1 | okur, hesaplar, Bluetooth ile gönderir |
| C-P14 | 1,3" OLED ekran (I2C) | sonucu ve uyarı yazısını gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

Yeni terimler:

- Diferansiyel basınç sensörü: iki ağzı arasındaki basınç farkını ölçen sensör. Bu sensörün ağızları ince hortumla borunun iki ölçüm ağzına bağlanır.
- Ölçüm ağzı: akış borusunun yanındaki küçük çıkıntılı delik. Biri eleğin önünde, öbürü arkasındadır.
- Silikon hortum: esnek, ince plastik boru. Havayı ölçüm ağzından sensöre taşır.
- I2C hattı: iki kabloyla (SDA veri, SCL saat) birden çok kartın aynı ESP32'ye bağlandığı yol. Her kartın adresi farklıdır. Bu modelde sensör (adres 0x25) ve ekran (adres 0x3C) aynı hattı kullanır (adresler DOĞRULANMADI).
- Tact switch: basılınca iki bacağını birbirine bağlayan küçük düğme. Bırakınca bağlantı açılır.

## Kutunun planı

```
        ağızlık filtresi ── akış borusu (elek) ── açık uç      <- kapağın üstünde
                              ağız 1   ağız 2
                                │        │   iki hortum kapaktaki deliklerden iner
             arka               │        │
   ┌────────────────────────────┼────────┼──┐
   │ pil   BMS   buck           │        │ [anahtar]   sağ duvar
   │    ┌────────── breadboard ─┼────────┼─┐ │
   │    │  ESP32   TEST  KAL   SDP810 (+ −)│ │
   │    └────────────────────────────────┘ │
   └────────────────────────────────────────┘
             ön (kapakta ekran)
```

Hava hattı: ağız 1 (filtre tarafı, eleğin önü) sensörün `+` ağzına gider. Ağız 2 (eleğin arkası) sensörün `−` ağzına gider.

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
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Çıkış 0 V ise hücreleri çıkar ve yeniden tak.
2. Hücre voltajı 3,3 V altındaysa hücreyi şarj et.
3. Çıkış 5 V değilse buck kartının ayar vidasını çevir ve yeniden ölç.
4. 18650 hücre yoksa C-P19 4'lü AA pil yuvasını kullan. Bu durumda koruma kartı gerekmez.

NEDEN
- Ağızlık ağza değer. Bu yüzden model sadece pil ile çalışır (B1 kural 1).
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
- ESP32'nin sağında sensör ve iki düğme için boş sıra kalır.

OLMAZSA
1. Pinler deliğe girmiyorsa kartı çıkar. Eğik pini düzelt ve yeniden bas.

NEDEN
- Oluğun iki yanı birbirine bağlı değildir. Kart oluğu aşmazsa iki pin sırası kısa devre olur.
- USB soketi sola bakar. Program yüklerken kablo kutunun sol duvarından girer (ders 7.3).

## YAP 3: basınç sensörünü yerleştir

> UYARI: Sensörün iki ağzına üfleme ve sivri bir şey sokma. Sensörün içindeki ölçüm parçası incedir.

GEREKENLER
- M07-P02 SDP810-500Pa sensör ve 2 ince silikon hortum (her biri yaklaşık 15 cm, aynı boyda)
- 4 adet jumper kablo
- süre: 15 dakika

1. Sensörün üstündeki yazıyı oku. Yazıda "SDP810" ve "500Pa" olduğunu denetle.
2. Sensörün `+` ve `−` ağızlarını bul. İşaretleri kâğıda yaz.
3. Sensör kartını breadboard'un sağına bas.
4. Birinci hortumu sensörün `+` ağzına tak.
5. Hortumun öbür ucuna bir parça bant sar ve "1" yaz.
6. İkinci hortumu sensörün `−` ağzına tak.
7. Hortumun öbür ucuna bir parça bant sar ve "2" yaz.

BAŞARI KONTROLÜ
- Sensörün türü SDP810-500Pa'dır.
- İki hortum sensörün ağızlarına sıkı oturur. Hafifçe çekince çıkmaz.
- Hortumların uçlarında "1" ve "2" etiketi vardır.

OLMAZSA
1. Sensörde pin başlığı yoksa ve sadece kablolu bir soket varsa uyumlu kabloyu kullan. Kablonun uçlarını jumper kabloyla breadboard'a bağla. Soket tipi ürüne göre değişir (DOĞRULANMADI).
2. Yazıda "125Pa" varsa bu sensör büyük akışta doyar. 500 Pa sürümünü al.
3. Ağızlarda `+` ve `−` işareti yoksa satıcının veri sayfasına bak. Yön yanlışsa ders 7.3'te akış eksi çıkar. O zaman hortumları yer değiştirirsin.
4. Hortum gevşekse daha dar iç çaplı hortum kullan. Hortum çapı DOĞRULANMADI; sensörün ağız çapını kumpasla ölç.

NEDEN
- Güçlü bir üflemede elek yaklaşık 372 Pa fark verir (12 L/s). 500 Pa sürümü bu değeri ölçer. 125 Pa sürümü doyar ve hacmi küçük ölçer.
- Sensörün aralığı, I2C adresi ve ölçeği veri sayfasına göredir: ±500 Pa, 0x25, 60 sayı/Pa (DOĞRULANMADI). Program adresi ders 7.3'te denetler.
- Hortum etiketi YAP 7'de yanlış bağlantıyı önler.

## YAP 4: TEST ve KALİBRASYON düğmelerini yerleştir

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- M07-P04 TEST düğmesi, M07-P05 KALİBRASYON düğmesi (iki farklı renk başlık; ÖNERİ)
- C-P06 jumper kablolar, C-P08 multimetre
- süre: 20 dakika

1. Multimetreyi süreklilik (bip) konumuna getir.
2. TEST düğmesinin hangi bacaklarının her zaman bağlı olduğunu multimetreyle bul.
3. TEST düğmesini breadboard'un oluğunun üstüne, ESP32'nin sağına bas.
4. TEST düğmesinin bir bacağını ESP32 `D27` sırasına bağla.
5. Bu bacağın çaprazındaki bacağı ESP32 `GND` sırasına bağla.
6. KALİBRASYON düğmesini TEST düğmesinin sağına bas.
7. KALİBRASYON düğmesinin bir bacağını ESP32 `D14` sırasına bağla.
8. Bu bacağın çaprazındaki bacağı ESP32 `GND` sırasına bağla.

BAŞARI KONTROLÜ
- TEST düğmesine basınca `D27` sırası ile `GND` sırası arasında multimetre bip sesi verir. Düğmeyi bırakınca ses kesilir.
- KALİBRASYON düğmesine basınca `D14` ile `GND` arasında bip sesi gelir. Bırakınca ses kesilir.
- TEST düğmesi solda, KALİBRASYON düğmesi sağdadır.

OLMAZSA
1. Düğmeye basmadan da bip geliyorsa düğmeyi 90 derece çevir ve yeniden bas.
2. Bip hiç gelmiyorsa düğmenin oluğun iki yanına bastığını denetle.

NEDEN
- Dört bacaklı düğmede karşılıklı iki bacak her zaman bağlıdır. Çapraz bacaklar sadece basınca bağlanır.
- Program düğme pinlerinin iç çekme direncini kullanır. Basınca pin LOW olur. LOW, pinin 0 V'a yakın olmasıdır. Dış direnç gerekmez.
- Ekran "TEST: sol düğme" ve "KALİBRASYON: sağ" yazar. Düğmelerin yeri bu yazıyla aynı olmalıdır.

## YAP 5: ekranı ve kabloları bağla

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- C-P14 ekran, C-P06 jumper kablolar
- kablo tablosu: `hardware/m07-spirometre/wiring.md` (yazdır ve yanına koy)
- C-P08 multimetre
- süre: 30 dakika

1. Ekranı kapağın alt yüzüne, pencerenin altına vidala.
2. Sensörün `VDD` ucunu ESP32 `3V3` sırasına bağla.
3. Sensörün `GND` ucunu ESP32 `GND` sırasına bağla.
4. Sensörün `SDA` ucunu ESP32 `D21` sırasına bağla.
5. Sensörün `SCL` ucunu ESP32 `D22` sırasına bağla.
6. Ekranın dört ucunu bağla: `VCC` → `3V3`, `GND` → `GND`, `SDA` → `D21`, `SCL` → `D22`.
7. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
8. Bütün kabloları tabloyla tek tek karşılaştır. Her satırı işaretle.

BAŞARI KONTROLÜ
- Tablodaki her satır işaretlidir.
- `3V3` ile `GND` arasında kısa devre yoktur: multimetre süreklilik konumunda bu iki sırada bip sesi vermez.
- Buck `OUT+` ile `GND` arasında kısa devre yoktur.
- Sensörün ve ekranın `SDA` kabloları aynı sıraya (`D21`) gider.

OLMAZSA
1. Ekranın etiketinde `GND` ve `VCC` sırası farklı olabilir. Etikete göre bağla.
2. Multimetre bip sesi verirse kırmızı ve siyah kabloları tek tek çıkar. Her çıkarmada yeniden ölç.
3. 30 pinli ESP32 kartında pin sırası farklıdır. Pin adlarına göre bağla.
4. Sensör kartında I2C çekme dirençleri yoksa `SDA` ve `SCL` sıralarından `3V3` sırasına birer 4,7 kΩ direnç (C-P12) bağla (ÖNERİ). Kartın şemasına bak (DOĞRULANMADI).

NEDEN
- Sensör ve ekran aynı I2C hattını paylaşır. Adresleri farklıdır. Bu yüzden iki kablo yeter.
- Program hattı 400 kHz hızında kullanır (`I2C_HZ`). kHz (kilohertz), saniyede bin tekrardır.
- Ölçüm sürerken program ekranı yenilemez. Böylece hat sadece sensöre ayrılır ve örnekler kaçmaz.

## YAP 6: kapağa delik aç ve kutuyu kapat

> UYARI: Matkapla delik açarken koruyucu gözlük (C-P17) tak. Kapağı mengeneye veya masaya sabitle.

GEREKENLER
- YAP 1–5'teki model, şeffaf kapak
- 6 mm ve 5 mm matkap ucu
- kalem
- süre: 20 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. Kapağı kutunun üstüne koy.
3. İki düğmenin kapakta denk geldiği yerleri kalemle işaretle.
4. Sensörün üstüne denk gelen yerde iki hortum için iki nokta işaretle.
5. Kapağı kaldır.
6. Düğme işaretlerine birer 6 mm çaplı delik aç (ÖNERİ).
7. Hortum işaretlerine birer 5 mm çaplı delik aç (ÖNERİ).
8. İki hortumu alttan deliklerden yukarı geçir.
9. Kapağı kapat ve dört vidayı tak.
10. Anahtarı aç.
11. ESP32'nin güç ışığını kapağın penceresinden gör.
12. Anahtarı kapat.

BAŞARI KONTROLÜ
- Anahtar açıkken ESP32'nin güç ışığı yanar.
- İki düğmeye kapaktaki deliklerden bir kalemin arka ucuyla basılır. Düğmeler basınca geri gelir.
- İki hortum kapağın üstünde serbest durur. Hortumlar kıvrılmaz ve ezilmez.
- Ekrandaki "EĞİTİM MODELİ" ve "TANI İÇİN DEĞİL" satırları program yüklenince görünür (ders 7.3).

OLMAZSA
1. Kapak kapanmazsa kabloları breadboard'a daha yakın kıvır.
2. Delik düğmeye denk gelmiyorsa deliği yuvarlak eğeyle genişlet.
3. Hortum delikte eziliyorsa deliği biraz genişlet. Hortumu kıvırma.

NEDEN
- Kutu pili ve devreyi korur. Kişi sadece ağızlık filtresine dokunur.
- Ezilen veya kıvrılan hortum basıncı sensöre tam iletmez. Akış küçük ölçülür.
- Delik ölçüleri bu modelin önerisidir. Düğme başlığının ve hortumun çapını kumpasla ölç.

## YAP 7: akış borusunu kapağa bağla

> UYARI: Sıcak silikon tabancası ve 3B yazıcı tablası yakar. Sıcak yüzeye dokunma. Elek telinin kenarı keskindir; eldiven tak.

GEREKENLER
- M07-P01 akış borusu: iki yarım 3B baskı parça ve iki kelepçe ayağı, yaklaşık 30 g PLA
- ince paslanmaz elek teli (borunun iç çapında bir daire)
- YAP 3'teki iki hortum, YAP 6'daki kapalı kutu
- makas, eldiven, sıcak silikon tabancası, kumpas, küçük vidalar
- süre: 3 saat (baskı dahil)

1. Kumpasla ağızlık filtresinin boruya takılan ucunun çapını ölç.
2. Borunun iç çapını bu ölçüye göre çiz (ÖNERİ). Borunun boyu yaklaşık 16 cm olsun (ÖNERİ).
3. Eleğin iki yanına, elekten yaklaşık 1 cm uzağa birer ölçüm ağzı çiz (ÖNERİ).
4. Boruyu ortadan iki yarım olarak bas.
5. Elek telinden borunun iç çapında bir daire kes.
6. Eleği iki yarımın arasına koy.
7. İki yarımı birbirine yapıştır. Elek kenarından hava kaçmasın.
8. Kelepçe ayaklarını kapağın üstüne koy ve vidala.
9. Boruyu kelepçelere oturt. Filtre ucu sola baksın.
10. "1" etiketli hortumu soldaki ölçüm ağzına (ağız 1, filtre tarafı) geçir.
11. "2" etiketli hortumu sağdaki ölçüm ağzına (ağız 2) geçir.

BAŞARI KONTROLÜ
- Elek düz durur ve borunun bütün kesitini kaplar.
- Boru kelepçelerde sallanmaz.
- Ağız 1 sensörün `+` ağzına, ağız 2 `−` ağzına gider.
- İki hortum aynı boydadır. Hortumlar ağızlara sıkı oturur.
- Akışın basınç farkı yaptığını ders 7.3, YAP 3'te sınarsın. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. 3B yazıcın yoksa 3B baskı hizmeti kullan. Bu depoda borunun hazır baskı dosyası yok (ÖNERİ: kendi çizimin).
2. Baskı yerine akrilik veya plastik boru kullanabilirsin. Boruyu ortadan kes. Eleği iki parçanın arasına koy ve birleşimi sızdırmaz yapıştır.
3. Ölçüm ağzı yerine boruya 3 mm delik açabilirsin. Hortumun ucunu deliğe silikonla yapıştır. Hortum borunun içine taşmasın.
4. Hortum ağza gevşek oturuyorsa ağzın çevresine bant sar.

NEDEN
- Elek akışa küçük bir direnç verir. Bu direnç eleğin iki yanında basınç farkı yapar (ders 7.1). Elek olmazsa fark oluşmaz.
- Elek kenarından kaçan hava eleğe uğramaz. Akış küçük ölçülür.
- Senin eleğin tasarım değerinden (R1 = 25 Pa·s/L, R2 = 0,5 Pa·s²/L²) farklı olabilir. Ders 7.4'teki şırınga kalibrasyonu bu farkı düzeltir.
- Ağız 1 eleğin önündedir. Üfleyince basıncı büyük olur. Sensörün `+` ağzına gider. Böylece akış artı çıkar.

## YAP 8: ağızlık filtresini tak

> UYARI: Her kişi yeni, tek kullanımlık ağızlık filtresi kullanır. Filtreyi başka biriyle paylaşma. Filtre olmadan üfleme.

> UYARI: Ağızlık ağızdayken USB kablosu bilgisayara takılı olmaz (B1 kural 2).

GEREKENLER
- M07-P03 tek kullanımlık filtre ve ağızlık (paketi açılmamış)
- süre: 5 dakika

1. Ellerini yıka.
2. Filtrenin paketini sadece kullanmadan hemen önce aç.
3. Filtreyi borunun sol ucuna, sonuna kadar it.
4. Filtrenin ağızlık ucuna dokunma.
5. Paketi kullanacak kişinin adıyla birlikte bir kenara koy.

BAŞARI KONTROLÜ
- Filtre boruya sıkı oturur. Birleşim yerinden hava kaçmaz.
- Filtrenin ağızlık ucu sola, borudan dışarı bakar.

OLMAZSA
1. Filtre boruya oturmuyorsa borunun filtre ucunu YAP 7'deki gibi filtreye göre yeniden ölçülendir.
2. Filtre gevşekse birleşime bant sar. Bant ağızlık ucuna değmesin.

NEDEN
- Filtre bakteri ve virüslerin boruya ve sonraki kişiye geçişini azaltır.
- Birleşimden kaçan hava eleğe uğramaz. Hacim küçük ölçülür.
- Kullanımdan sonra filtreyi at. Boruyu hortumlardan ayır, yıka ve tamamen kurut. Sensöre su girmesin.

## YAP adımı ve montaj sırası

Yapım atölyesinin "Montaj sırası" sekmesi parçaların `order` numarasına göre dizilir. Bu tablo YAP adımlarını o numaralarla eşler.

| YAP adımı | Montaj sırası (`order`) | Kit parça kimliği (`id`) | Parçalar |
|---|---|---|---|
| YAP 1 | 1, 2, 3, 4, 5 | `tray`, `cells`, `bms`, `buck`, `sw` | kutu tabanı, 18650 pil ve yuvası (C-P03), koruma kartı (C-P04), buck (C-P15), anahtar |
| YAP 2 | 6, 7 | `bb`, `esp32` | breadboard (C-P05), ESP32 (C-P01) |
| YAP 3 | 8 | `dp` | SDP810 diferansiyel basınç sensörü ve iki hortum (M07-P02) |
| YAP 4 | 9, 10 | `btest`, `bcal` | TEST düğmesi (M07-P04), KALİBRASYON düğmesi (M07-P05) |
| YAP 5 | 20, 21 | `oled`, `wires` | OLED ekran (C-P14), jumper kablolar (C-P06) |
| YAP 6 | 22 | `lid` | şeffaf kapak; iki düğme için 6 mm delik (ÖNERİ) |
| YAP 7 | 23 | `tube` | akış borusu (M07-P01) |
| YAP 8 | 24 | `filter` | ağızlık filtresi (M07-P03) |

3 L kalibrasyon şırıngası (M07-P06) kitin parçası değildir. Ders 7.4'te kullanılır.

Sonraki ders: [7.3 Programı yükle ve hesabı tanı](03-yap-kod.md).

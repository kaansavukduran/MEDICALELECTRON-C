# 5.2 · Devreyi ve hava hattını kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste tansiyon modelinin devresini ve hava hattını kurarsın. İskelet MODÜL 1–4 ile aynıdır: ESP32, OLED ekran ve pil. Yeni parçalar basınç sensörü, pompa, valf, emniyet valfi ve manşondur.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Bu derste manşon hiçbir kola sarılmaz. Manşonu sadece plastik bir şişeye sar (PLAN.md MODÜL 5).

> UYARI: Mekanik emniyet valfi takılmadan ve sınanmadan manşonu hiçbir kola sarma (B1 kural 6).

3B görünüm: yapım atölyesi, MODÜL 5 (`site/yap/m05.html`). Her parçaya tıkla; birleştirme adımı ve uyarısı görünür. Bu dersteki YAP adımları atölyenin "Montaj sırası" sekmesiyle aynı sıradadır.

## Parçalar

Tam liste: `hardware/m05-tansiyon/bom.csv`. Kablo tablosu: `hardware/m05-tansiyon/wiring.md`.

| Kod | Parça | Görev |
|---|---|---|
| M05-P03 | basınç sensörü kartı (MPS20N0040D + HX710B) | hortumdaki hava basıncını sayıya çevirir |
| M05-P06 | 2 kanallı MOSFET sürücü kartı (flyback diyotlu) | ESP32'nin küçük sinyaliyle pompayı ve valfi açar ve kapatır |
| M05-P01 | mini diyafram hava pompası | manşonu şişirir |
| M05-P02 | mini solenoid valf, normalde açık (NO) | havayı yavaşça boşaltır; elektrik kesilince açılır |
| M05-P04 | mekanik emniyet valfi (250 mmHg) | yazılımdan bağımsız ikinci koruma |
| M05-P05 | yedek manşon (hortumlu) | basıncı kola (bu derste şişeye) uygular |
| M05-P07 | T bağlantı parçası ve silikon hortum seti | hava hattının parçalarını birleştirir |
| M05-P08 | başlat/durdur düğmesi | ölçümü başlatır; ölçüm sırasında basınca ölçümü durdurur ve valfi açar |
| C-P01 | ESP32 DevKit V1 | okur, hesaplar, pompayı ve valfi sürer |
| C-P14 | 1,3" OLED ekran (I2C) | manşon basıncını ve sonucu gösterir |
| C-P03, C-P04, C-P15 | pil, koruma kartı, buck | tek güç kaynağı |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

Yeni terimler:

- MOSFET: küçük bir voltajla büyük bir akımı açıp kapatan yarı iletken anahtar. ESP32'nin pini pompayı doğrudan çalıştıracak akımı veremez.
- Flyback diyot: bobinli bir yük (pompa motoru, valf bobini) kapanınca oluşan ters voltajı söndüren diyot. Bu diyot MOSFET'i ve ESP32'yi korur.
- Solenoid valf: bobine akım verilince bir pimi çeken ve hava yolunu açan veya kapatan valf.
- Normalde açık (NO, normally open): bobinde akım yokken açık olan valf. Elektrik kesilirse manşon kendiliğinden boşalır.
- HX710B: köprü tipi sensörün çok küçük voltajını 24 bitlik sayıya çeviren çip. 24 bit, yaklaşık 16,7 milyon farklı değer demektir.
- Rakor: kutunun duvarından geçen hortum bağlantı parçası. İç ucu hava hattına, dış ucu manşon hortumuna bağlanır.
- MPS20N0040D: 0–40 kPa aralığında basınç ölçen sensör. 40 kPa yaklaşık 300 mmHg'dir. Bu aralık 250 mmHg emniyet sınırını kapsar.

## Hava hattı

Bütün hava parçaları bir hatta bağlıdır. Hattın her noktasında basınç aynıdır (Pascal ilkesi, ders 5.1).

```
pompa ──> T1 ──> T2 ──> T3 ──> rakor ──> manşon (şişe üstünde)
          │      │      │
        valf  emniyet  sensör
              valfi
```

## YAP 1: güç devresini hazırla

> UYARI: Hücreleri yuvaya + işaretine göre tak. Hücre uçlarını birbirine değdirme.

GEREKENLER
- MODÜL 1 ders 1.2, YAP 1'deki güç devresi, veya aynı parçalar: kutu tabanı, C-P03, C-P04, C-P15, anahtar
- C-P08 multimetre
- süre: 10 dakika (güç devresi hazırsa)

1. Kutu tabanını masaya koy.
2. Güç devresi yoksa MODÜL 1 ders 1.2, YAP 1'i uygula.
3. Güç devresinin anahtarını aç.
4. Buck çıkışını multimetreyle ölç.
5. Anahtarı kapat.

BAŞARI KONTROLÜ
- Buck çıkışı 4,9–5,1 V arasındadır.

OLMAZSA
1. Çıkış 0 V ise hücreleri çıkar ve yeniden tak.
2. Hücre voltajı 3,3 V altındaysa hücreyi şarj et.
3. Çıkış 5 V değilse buck kartının ayar vidasını çevir ve yeniden ölç.

NEDEN
- Manşon kola sarılınca model vücuda dokunur. Bu yüzden model sadece pil ile çalışır (B1 kural 1).
- Pompa ve valf da 5 V ile çalışır. Buck çıkışı hem ESP32'yi hem bu yükleri besler.

## YAP 2: breadboard'u ve ESP32'yi yerleştir

> UYARI: Kartı takarken pil anahtarı kapalı olsun.

GEREKENLER
- C-P05 breadboard, C-P01 ESP32
- süre: 5 dakika

1. Breadboard'un arkasındaki bandı soy.
2. Breadboard'u kutu tabanının önüne yapıştır.
3. ESP32'yi breadboard'un ortasına, oluğun iki yanına bas.
4. USB soketi sola baksın.

BAŞARI KONTROLÜ
- ESP32'nin iki pin sırası oluğun iki ayrı yanındadır.
- Kart sallanmaz.

OLMAZSA
1. Pinler deliğe girmiyorsa kartı çıkar. Eğik pini düzelt ve yeniden bas.

NEDEN
- Oluğun iki yanı birbirine bağlı değildir. Kart oluğu aşmazsa iki pin sırası kısa devre olur.

## YAP 3: basınç sensörünü yerleştir

GEREKENLER
- M05-P03 basınç sensörü kartı
- M05-P07 setinden ince silikon hortum (yaklaşık 20 cm)
- süre: 10 dakika

1. Kartta lehimli pin başlığı yoksa önce başlığı lehimle (MODÜL 0, lehim dersi).
2. Sensör kartını breadboard'un sağ ucuna bas.
3. İnce hortumun bir ucunu sensörün ağzına tak.
4. Hortumun öbür ucunu şimdilik boş bırak.

BAŞARI KONTROLÜ
- Hortum sensör ağzına sıkı oturur. Hortumu hafifçe çekince çıkmaz.
- Sensör kartının pinleri ESP32'nin pinleriyle aynı sırada değildir.

OLMAZSA
1. Hortum gevşekse daha dar bir hortum kullan. Hortumu sensöre yapıştırma.
2. Kartta iki ağız varsa veri sayfasına bak. Hangi ağzın ölçüm ağzı olduğu: DOĞRULANMADI. Ders 5.3'te basınç artınca sayının arttığını denetle.

NEDEN
- Sensörün içinde ince bir silikon zar vardır. Basınç zarı büker. Zarın üstündeki dirençler değişir. HX710B bu değişimi sayıya çevirir.
- Sensör manşona değmez. Sensör hortumdaki havanın basıncını ölçer.

## YAP 4: MOSFET sürücü kartını yerleştir

> UYARI: Kartı bağlarken pil anahtarı kapalı olsun.

GEREKENLER
- M05-P06 2 kanallı MOSFET sürücü kartı
- C-P06 jumper kablolar
- süre: 10 dakika

1. Sürücü kartının uç adlarını satıcının resmiyle karşılaştır.
2. Her kanalın sinyal girişini, yük çıkışını ve besleme uçlarını kâğıda yaz.
3. Sürücü kartını breadboard'un sol ucuna bas.
4. Kanal 1 sinyal girişini ESP32 `D25` sırasına bağla.
5. Kanal 2 sinyal girişini ESP32 `D26` sırasına bağla.

BAŞARI KONTROLÜ
- Kanal 1 ve kanal 2'nin sinyal girişi, yük çıkışı ve beslemesi kâğıtta yazılıdır.
- Kartta her kanal için bir diyot görünür.
- Kanal 1 girişi `D25`'e, kanal 2 girişi `D26`'ya bağlıdır.

OLMAZSA
1. Uç adlarını bulamıyorsan satıcıya sor. Uç adları karta göre değişir (DOĞRULANMADI).
2. Kartta diyot yoksa başka bir kart kullan.
3. Kartın pinleri breadboard'a uymuyorsa kartı tabana yapıştır. Bağlantıyı erkek-dişi jumper kabloyla yap.

NEDEN
- ESP32 pini 3,3 V ve birkaç miliamper (mA) verir. Pompa yüzlerce mA ister (değer pompaya göre değişir; DOĞRULANMADI). MOSFET bu akımı taşır.
- Kanal 1 pompayı (`PUMP_PIN`, `D25`), kanal 2 valfi (`VALVE_PIN`, `D26`) sürer.

## YAP 5: pompayı yerleştir

> UYARI: Pompa sadece pil hattından beslenir. Pompayı bu adımda çalıştırma.

GEREKENLER
- M05-P01 mini diyafram hava pompası
- M05-P07 setinden bir T parçası (T1) ve silikon hortum
- kablo bağı (kelepçe)
- süre: 10 dakika

1. Pompayı kutunun sağ arkasına koy.
2. Pompayı kablo bağıyla tabana bağla.
3. Pompanın hava çıkışına 5 cm hortum tak.
4. Hortumun öbür ucunu T1'in bir ağzına tak.
5. Pompanın iki kablosunu sürücü kartının yanına getir. Kabloları şimdi bağlama.

BAŞARI KONTROLÜ
- Pompa sallanmaz.
- Hortum pompa çıkışından ve T1'den çekince çıkmaz.

OLMAZSA
1. Pompada hangi ağzın çıkış olduğunu bilmiyorsan ağzın önüne parmağını tut. Pompayı ders 5.3'te kısa çalıştır. Hava üfleyen ağız çıkıştır.
2. Hortum gevşekse ucunu 5 mm kes ve yeniden tak.

NEDEN
- Diyafram pompa, bir motorun bir zarı ileri geri itmesiyle çalışır. Zar her itişte havayı tek yönlü supaplardan geçirir.
- Pompa titreşir. Bağlı olmazsa hortum zamanla gevşer.

## YAP 6: valfi yerleştir

GEREKENLER
- M05-P02 mini solenoid valf, normalde açık (NO)
- M05-P07 setinden ikinci T parçası (T2) ve silikon hortum
- süre: 10 dakika

1. Valfi pompanın yanına koy.
2. T1'in ikinci ağzına 5 cm hortum tak.
3. Bu hortumun öbür ucunu valfin giriş ağzına tak.
4. T1'in üçüncü ağzını 5 cm hortumla T2'ye bağla.
5. Valfin iki kablosunu sürücü kartının yanına getir. Kabloları şimdi bağlama.

BAŞARI KONTROLÜ
- Valfin giriş ağzına üflediğinde hava valften dışarı çıkar. (Valf elektriksizken açıktır.)

OLMAZSA
1. Üflediğinde hava geçmiyorsa valf "normalde kapalı" (NC) tip olabilir. NC valf bu modelde kullanılmaz. NO valf al.
2. Valfte iki ağız varsa hangisinin giriş olduğunu satıcının resminden bul.

NEDEN
- Normalde açık valf bir güvenlik seçimidir. Pil biterse, kablo kopar veya program durursa valf açılır. Manşon kendiliğinden boşalır.
- Programda `VALVE_PIN` HIGH olunca valf kapanır. LOW olunca açılır.

## YAP 7: emniyet valfini sına ve tak

> UYARI: Bu adımda manşon sadece şişeye sarılıdır. Kola sarma.

> UYARI: Emniyet valfi 250 mmHg'den önce açılmazsa valfi kullanma (B1 kural 6).

GEREKENLER
- M05-P04 mekanik emniyet valfi
- M05-P05 manşon, 1,5 L veya 2 L boş plastik şişe (kapağı kapalı)
- M05-P07 setinden üçüncü T parçası (T3) ve hortum
- referans manometre: puarlı (elle şişirilen lastik toplu), aneroid (ibreli) tansiyon aleti; ölçeği en az 300 mmHg olsun
- süre: 20 dakika

1. Manşonu şişeye sar.
2. Manşon hortumunu T3'ün bir ağzına tak.
3. T3'ün ikinci ağzına referans manometrenin hortumunu tak.
4. T3'ün üçüncü ağzına emniyet valfini tak.
5. Referans manometrenin puarının vidasını kapat.
6. Puarı yavaşça sık ve bırak. Her sıkıştan sonra ibreyi oku.
7. İbre yükselmeyi bırakınca değeri yaz. Bu, valfin açılma basıncıdır.
8. Puarın vidasını aç ve manşonu boşalt.
9. Adım 5–8'i iki kez daha yap.
10. Emniyet valfini ve manometreyi T3'ten çıkar.
11. Emniyet valfini T2'nin boş ağzına tak.

| Deneme | Açılma basıncı (mmHg) | 250 mmHg veya altında mı |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |

BAŞARI KONTROLÜ
- Üç denemede de ibre 250 mmHg'yi geçmez. Valf havayı duyulur biçimde boşaltır.
- Açılma basıncı 200 mmHg'nin üstündedir (ÖNERİ: 210–250 mmHg).
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR. Değerleri `docs/m05-tansiyon/README.md` kabul tablosuna yaz.

OLMAZSA
1. İbre 250 mmHg'yi geçerse puarı sıkmayı hemen bırak. Vidayı aç. Bu valfi kullanma.
2. Valf ayarlıysa ayar vidasını açılma basıncını düşürecek yönde çevir. Yönü satıcının belgesine göre bul (DOĞRULANMADI).
3. Valf 200 mmHg altında açılırsa model hedef basınca (170 mmHg) ulaşamayabilir. Valfi biraz yukarı ayarla ve yeniden sına.
4. Basınç hiç yükselmiyorsa hortum bağlantılarında kaçak vardır. Bağlantıları yeniden tak.

NEDEN
- Yazılım 200 mmHg'de pompayı durdurur. Yazılım hata yapabilir. Emniyet valfi yazılımdan bağımsız ikinci korumadır.
- Valfi kola takmadan önce bilinen bir manometreyle sınarsın. Satıcının yazdığı değer bir sınama değildir.
- Şişe katıdır. Manşon şişeyi sıkar ama şişe ezilmez. Bu yüzden ilk sınamalar şişede yapılır.

## YAP 8: manşonu şişeye sar ve hatta bağla

> UYARI: Manşon sadece şişeye sarılıdır. Kola sarma.

GEREKENLER
- YAP 7'deki şişe ve manşon
- T3 ve YAP 3'teki sensör hortumu
- rakor (M05-P07 setinden veya ayrı; bkz. `bom.csv`)
- süre: 10 dakika

1. Manşonun şişeye sarılı olduğundan emin ol.
2. T2'nin çıkışını 5 cm hortumla T3'e bağla.
3. Sensör hortumunun boş ucunu T3'ün bir ağzına tak.
4. Kutunun sağ duvarındaki rakorun iç ucunu kısa bir hortumla T3'ün son ağzına bağla.
5. Manşon hortumunu rakorun dış ucuna tak.
6. Bütün hortum bağlantılarını parmaklarınla bir kez daha bastır.

BAŞARI KONTROLÜ
- Hava hattı bu dersin başındaki çizimle aynıdır.
- Her T parçasının üç ağzı da doludur.

OLMAZSA
1. Bir T ağzı boşsa çizimle karşılaştır. Boş ağız büyük bir kaçaktır.

NEDEN
- Sensör, emniyet valfi ve valf aynı hattadır. Bu yüzden üçü de manşondaki basıncı görür.

## YAP 9: ekranı, düğmeyi ve kabloları bağla

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- C-P14 ekran, M05-P08 düğme, C-P06 jumper kablolar
- kablo tablosu: `hardware/m05-tansiyon/wiring.md`
- süre: 30 dakika

1. Ekranı kapağın alt yüzüne, pencerenin altına vidala.
2. Düğmeyi kapağın deliğine tak.
3. Sensör kartının `VCC` ucunu ESP32 `3V3` sırasına bağla.
4. Sensör kartının `GND` ucunu ESP32 `GND` sırasına bağla.
5. Sensör kartının `OUT` ucunu ESP32 `D19` sırasına bağla.
6. Sensör kartının `SCK` ucunu ESP32 `D18` sırasına bağla.
7. Sürücü kartının toprak ucunu ESP32 `GND` sırasına bağla.
8. Sürücü kartının yük beslemesini buck çıkışına (5 V) bağla.
9. Pompanın kablolarını kanal 1 yük çıkışına bağla. Kırmızı kablo artı uca gitsin.
10. Valfin kablolarını kanal 2 yük çıkışına bağla.
11. Düğmenin bir ucunu ESP32 `D27` sırasına bağla.
12. Düğmenin öbür ucunu ESP32 `GND` sırasına bağla.
13. Ekranı kablo tablosuna göre bağla.
14. Buck çıkışını ESP32 `VIN` ve `GND` uçlarına bağla.
15. Bütün kabloları tabloyla tek tek karşılaştır.

BAŞARI KONTROLÜ
- Her satır tabloda işaretlidir.
- `3V3` ile `GND` arasında kısa devre yoktur: multimetre süreklilik modunda bu iki sırada ses vermez.
- Buck `OUT+` ile `GND` arasında kısa devre yoktur.

OLMAZSA
1. Sensör kartında `OUT` yerine `DT` veya `DOUT` yazabilir. Bunlar aynı uçtur.
2. Sürücü kartının uç adları farklıysa YAP 4'te yazdığın kâğıda bak.
3. Multimetre ses verirse kabloları çıkar ve yeniden tak.

NEDEN
- Sensör kartını 3,3 V ile beslersin. Böylece `OUT` ucundaki sinyal ESP32 için güvenli olur.
- Pompa ve valf 5 V hattından beslenir. ESP32 sadece MOSFET'e "aç" veya "kapat" sinyali verir.
- Düğme `D27` ile `GND` arasındadır. Program pinin iç çekme direncini kullanır. Düğmeye basınca pin LOW olur.

## YAP 10: kutuyu kapat

GEREKENLER
- YAP 1–9'daki model
- süre: 10 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. Kapağı kapat ve dört vidayı tak.
3. Anahtarı aç.
4. ESP32'nin güç ışığını kapağın penceresinden gör.
5. Anahtarı kapat.

BAŞARI KONTROLÜ
- Anahtar açıkken ESP32'nin güç ışığı yanar.
- Ekrandaki "EĞİTİM MODELİ" ve "TANI İÇİN DEĞİL" yazısı program yüklenince görünür (ders 5.3).
- Manşon hortumu kutudan en az 50 cm uzağa gider. Hortum bükülmez.
- Düğme kapağın üstünden basılır.

OLMAZSA
1. Hortum bükülüyorsa manşon hortumunu daha uzun bir hortumla değiştir.

NEDEN
- Kutu pili, pompayı ve devreyi korur. Kola sadece manşon değer.

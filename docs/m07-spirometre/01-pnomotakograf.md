# 7.1 · Pnömotakograf: akış, hacim ve spirometri değerleri

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste spirometrenin çalışma ilkesini öğrenirsin. Akış borusunun basınç farkından akışı nasıl bulduğunu görürsün. Akıştan hacmi, hacimden FEV1 ve FVC değerlerini hesaplarsın. Bu derste donanım gerekmez.

> UYARI: Bu dersteki eğriler ve sayılar sentetiktir. Sentetik veri, bilgisayarın bir formülle ürettiği veridir. Kimsenin akciğer ölçümü değildir. Eğrinin biçimine bakarak kendine veya başkasına tanı koyma (B1 kural 7).

> UYARI: Bu dersteki kalite sınırları bu modelin eğitim seçimidir. ATS/ERS 2019 sınırlarına benzer, ama sayılar DOĞRULANMADI.

## a. KLİNİKTE

Spirometre, kişinin üflediği havanın akışını ve hacmini ölçen cihazdır. Spirometri bu cihazla yapılan testtir. Spirometri en sık yapılan solunum fonksiyon testidir.

Nerede kullanılır:

- Göğüs hastalıkları polikliniği ve solunum laboratuvarı.
- Aile hekimliği ve iş sağlığı birimi. Örnek: tozlu ortamda çalışanların düzenli kontrolü.
- Ameliyat öncesi değerlendirme.
- İlaç tedavisinin etkisini izleme.

Kim kullanır: testi eğitimli bir teknisyen veya hemşire yaptırır. Sonucu hekim yorumlar. Hekim sonucu referans değerlerle karşılaştırır. Referans değer, aynı yaş, boy, cinsiyet ve kökendeki sağlıklı kişilerden beklenen değerdir.

### Akciğer hacimleri

Akciğer hiçbir zaman tamamen boşalmaz. Spirometre sadece kişinin içeri alıp dışarı verebildiği havayı ölçer.

| Terim | Anlamı | Spirometre ölçer mi |
|---|---|---|
| Total akciğer kapasitesi | en derin nefesten sonra akciğerdeki bütün hava | hayır |
| Vital kapasite | en derin nefesten sonra verilebilen en büyük hacim | evet |
| Rezidüel hacim | en sonuna kadar soluk verdikten sonra akciğerde kalan hava | hayır |
| FVC | vital kapasitenin hızlı ve güçlü verilen biçimi | evet |

### Testin akışı

1. Kişi sandalyeye oturur. Burnuna burun klipsi takılır.
2. Kişi ağızlığı dudaklarıyla sıkıca kavrar. Hava dudak kenarından kaçmaz.
3. Kişi olabildiği kadar derin nefes alır.
4. Kişi beklemeden, olabildiği kadar hızlı ve güçlü üfler.
5. Kişi havası bitene kadar üflemeyi sürdürür.
6. Test en az üç kez yapılır. Teknisyen en iyi ve birbirine yakın testleri seçer.

Bu harekete zorlu soluk verme denir. Test kişinin çabasına bağlıdır. Yavaş başlayan, öksürükle kesilen veya erken biten test yanlış sonuç verir. Bu yüzden cihaz her testin kalitesini denetler.

### Sonuçlar

| Değer | Tam adı | Birim | Anlamı |
|---|---|---|---|
| FVC | zorlu vital kapasite | L | derin nefesten sonra hızlı ve sonuna kadar verilen havanın hacmi |
| FEV1 | birinci saniyedeki zorlu ekspirasyon hacmi | L | zorlu soluk vermenin ilk 1 saniyesinde verilen hacim |
| FEV1/FVC | FEV1'in FVC'ye oranı | oran (0–1) | havanın ne kadarının ilk saniyede çıktığı |
| PEF | tepe ekspirasyon akışı | L/s | üflemedeki en büyük akış |
| FET | zorlu ekspirasyon süresi | s | üflemenin süresi |

Ekspirasyon soluk vermedir. İnspirasyon soluk almadır.

Spirometre iki eğri çizer:

- **Hacim-zaman eğrisi**: yatay eksen zaman, dikey eksen verilen hacim. Eğri hızla yükselir, sonra düzleşir.
- **Akış-hacim eğrisi**: yatay eksen verilen hacim, dikey eksen akış. Tepe (PEF) başta olur. Sonra akış hacimle azalır.

## b. FİZİK VE FİZYOLOJİ

### Akış neden hacimle azalır

Akciğer boşaldıkça hava yolları daralır. Dar yoldan geçen havanın akışı azalır. Zorlu soluk vermenin ilk kısmında akış kişinin çabasına bağlıdır. Sonraki kısımda daha güçlü üflemek akışı pek artırmaz. Bu yüzden eğrinin son kısmı hava yollarının durumunu yansıtır.

Eğrinin biçimi bu yüzden önemlidir. Örnek: hava yolları daralınca akış-hacim eğrisi içe çöker ve uzun bir kuyruk yapar. Bu biçimi notebook'taki sentetik B kişisinde görürsün. Biçimi yorumlamak hekimin işidir.

### Pnömotakograf

Pnömotakograf, akışı ölçen borudur. Bu modelde borunun ortasında ince bir elek vardır. Elek havaya küçük bir direnç verir. Hava akınca eleğin önündeki basınç arkasındakinden biraz büyük olur. Bu farka basınç farkı (dp) denir. Birimi Pa'dır (pascal). 1 Pa çok küçük bir basınçtır: oda havasının basıncı yaklaşık 101 325 Pa'dır.

Diferansiyel basınç sensörü, iki ağzı arasındaki basınç farkını ölçen sensördür. Sensörün bir ağzı eleğin önüne, öbür ağzı eleğin arkasına ince hortumla bağlanır.

Elekli pnömotakografa Lilly tipi denir. Fleisch tipinde elek yerine ince kılcal borulardan oluşan bir demet vardır. İkisinin ilkesi aynıdır.

### Elek denklemi

```
dp = R1 · Q + R2 · Q · |Q|
```

- Q: akış (L/s). |Q|: akışın işaretsiz değeri. Bu yazım, ters yöndeki akışta dp'nin eksi çıkmasını sağlar.
- R1: doğrusal terim. Katmanlı akıştan gelir. Katmanlı (laminer) akışta hava düzgün tabakalar hâlinde akar. Basınç farkı akışla orantılıdır.
- R2: karesel terim. Girdaplı akıştan gelir. Girdaplı (türbülanslı) akışta hava düzensiz döner. Basınç farkı akışın karesiyle artar.

Bu modelde R1 = 25 Pa·s/L ve R2 = 0,5 Pa·s²/L²'dir. Bunlar tasarım değerleridir (ÖNERİ). Senin borun farklı olabilir. Fark kalibrasyonla düzelir (ders 7.4).

Model dp'den Q'yu geri hesaplar. Denklemin çözümü:

```
|Q| = 2 · |dp| / (R1 + kök(R1² + 4 · R2 · |dp|))
```

Q'nun işareti dp'nin işaretiyle aynıdır. R2 = 0 ise çözüm `Q = dp / R1` olur. Buna doğrusal model denir.

Notebook bölüm 1'in sayıları:

| Gerçek akış | dp | Direnç | Doğrusal model ne okur |
|---|---|---|---|
| 1 L/s | 25,5 Pa | 0,0255 kPa/(L/s) | 1,02 L/s |
| 5 L/s | 137,5 Pa | 0,0275 kPa/(L/s) | 5,50 L/s |
| 10 L/s | 300,0 Pa | 0,0300 kPa/(L/s) | 12,00 L/s |
| 12 L/s | 372,0 Pa | 0,0310 kPa/(L/s) | 14,88 L/s |

kPa (kilopascal) 1000 Pa'dır. Direnç, basınç farkının akışa bölümüdür.

Bu tablodan iki sonuç çıkar:

1. Doğrusal model büyük akışta akışı büyük okur. Hata 10 L/s'de %20'dir.
2. 12 L/s'de dp 372 Pa'dır. Sensörün aralığı ±500 Pa'dır (SDP810-500Pa; DOĞRULANMADI). Bu yüzden 125 Pa'lık sensör yetmez.

Direnç küçük olmalıdır. Büyük direnç üfleyeni zorlar ve sonucu değiştirir. ATS/ERS önerisi: toplam direnç 0,15 kPa/(L/s) altında olur (DOĞRULANMADI). Bu tasarımda 12 L/s'de direnç yaklaşık 0,031 kPa/(L/s)'dir.

### Hacim: akışın toplamı

Hacim, akışın zamanla toplamıdır. Matematikte buna integral denir:

```
V = ∫ Q dt
```

Model saniyede 100 örnek alır (100 Hz). İki örnek arasında 0,01 s vardır. Model her adımda iki örneğin ortalamasını 0,01 s ile çarpar ve toplama ekler:

```
V[k] = V[k−1] + (Q[k] + Q[k−1]) / 2 · 0,01 s
```

Bu yönteme yamuk (trapez) kuralı denir. Hz (hertz), saniyedeki tekrar sayısıdır.

### Sıfır kayması

Sensör akış yokken bile küçük bir değer okur. Bu değere sıfır kayması (ofset) denir. Sıfır kayması ısıyla ve zamanla değişir.

Hacim akışın toplamı olduğu için küçük bir kayma zamanla büyür. 1 Pa kayma, 1/25 = 0,04 L/s yanlış akıştır. 6 saniyelik üflemede bu yaklaşık 0,24 L'dir. Ayrıca akış hiç sıfıra inmez. Test düzlük bulamaz ve 15 s sınırında biter.

Model bu yüzden her testten hemen önce 0,5 s sıfır ölçer. Bu sürede kimse üflemez. Ortalama değer sonraki her örnekten çıkarılır.

Notebook bölüm 7: sıfır ayarından sonra kayma değişirse (sentetik FVC 4,0 L):

| Sıfırdan sonra kayma | FVC | Üfleme süresi | Bitiş |
|---|---|---|---|
| 0,0 Pa | 3,988 L | 4,3 s | düzlük |
| 0,5 Pa | 4,102 L | 5,5 s | düzlük |
| 1,0 Pa | 4,584 L | 15,0 s | 15 s süre sınırı |
| 2,0 Pa | 5,216 L | 15,0 s | 15 s süre sınırı |

### Testin başlangıcı ve bitişi

1. Akış 0,2 L/s'yi geçince test başlar.
2. Model bu andan geri gider. Akışın 0,05 L/s veya daha küçük olduğu ilk örneği bulur. Bu örnek taban noktasıdır. Hacim buradan sayılır. Model en çok 0,5 s geri gider.
3. Hacim son 1 s içinde 25 mL'den az arttıysa test biter. Bu duruma düzlük (plato) denir.
4. Düzlük olmazsa test 15 s sonunda biter.
5. TEST düğmesinden sonra 10 s içinde üfleme başlamazsa test "ÜFLEME YOK" ile biter.

mL (mililitre) litrenin binde biridir. Bu sayılar bu modelin seçimidir (ÖNERİ). Düzlük ölçütü ATS/ERS önerisine benzer (DOĞRULANMADI).

### PEF

PEF, 80 ms pencereli akışın en büyük değeridir. ms (milisaniye) saniyenin binde biridir. Pencereli akış, 80 ms'lik aralıktaki hacim artışının 0,08 s'ye bölümüdür:

```
Q_pencere[k] = (V[k+4] − V[k−4]) / 0,08 s
```

Pencere gürültüyü azaltır. Bedeli: çok kısa bir tepe biraz düşük okunur.

### Geri ekstrapolasyon: sıfır zamanı t0

Kişi üflemeye bir anda başlamaz. Akış birkaç on milisaniyede yükselir. FEV1 hangi andan sayılır? Cevap: geri ekstrapolasyonla bulunan t0 anından.

Ekstrapolasyon, bir çizgiyi ölçülen bölgenin dışına uzatmaktır. Yöntem:

1. Hacim-zaman eğrisine PEF noktasında bir teğet çiz. Teğet, eğriye o noktada değen düz çizgidir. Eğimi PEF'tir.
2. Teğeti geriye, hacim = 0 çizgisine kadar uzat.
3. Teğetin hacim = 0 çizgisini kestiği an t0'dır.

```
t0 = t_PEF − V_PEF / PEF
```

- FEV1 = t0 + 1 s anındaki hacim.
- FVC = testteki en büyük hacim.
- BEV (geri ekstrapolasyon hacmi) = t0 anında zaten verilmiş hacim.

ATS/ERS yöntemi teğeti eğrinin en dik yerine çizer (DOĞRULANMADI). Bu model teğeti PEF noktasına çizer (ÖNERİ). İki nokta çoğu testte birbirine çok yakındır.

### Kalite denetimi

Model üç hatayı arar. Biri varsa test geçersizdir.

| Hata | Nasıl bulunur | Neden önemli |
|---|---|---|
| Yavaş başlangıç | BEV > en büyük(0,05 · FVC, 0,100 L) | t0 geç bulunur; FEV1 yanlış büyük çıkar |
| Öksürük | ilk 1 s içinde, PEF'ten sonra akış en düşük değerinden 0,5 L/s yeniden yükselir | FEV1 güvenilmez |
| Çok küçük hacim | FVC < 0,5 L | üfleme yok veya çok az |

Yavaş başlangıç sınırı ATS/ERS 2019 önerisine benzer (DOĞRULANMADI). Öksürük ve küçük hacim sınırları bu modelin seçimidir (ÖNERİ).

Notebook bölüm 8:

| Sentetik test | FEV1 | FVC | FEV1/FVC | BEV (sınır) | Sonuç |
|---|---|---|---|---|---|
| iyi başlangıç | 3,75 L | 4,49 L | 0,834 | 79 mL (225 mL) | geçerli |
| yavaş başlangıç (0,6 s) | 4,48 L | 4,50 L | 0,996 | 490 mL (225 mL) | YAVAŞ BAŞLANGIÇ |
| öksürük | 3,25 L | 3,99 L | 0,815 | 71 mL (200 mL) | ÖKSÜRÜK |

Yavaş başlangıçta FEV1/FVC neredeyse 1'e çıkar. Bu, akciğerin özelliği değildir. Ölçümün hatasıdır. Kalite denetimi bu yüzden vardır.

### BTPS düzeltmesi

Akciğerdeki hava 37 °C'dir ve su buharına doymuştur. Hava sensöre gelince soğur. Su buharının bir kısmı yoğunlaşır. Aynı hava sensörde daha az yer kaplar.

İki kısaltma:

- **BTPS** (body temperature, pressure, saturated): vücut ısısı (37 °C), ortam basıncı, su buharına doymuş.
- **ATPS** (ambient temperature, pressure, saturated): ortam ısısı ve ortam basıncı. Bu modelde sensördeki hava ATPS kabul edilir.

Spirometri sonucu BTPS olarak yazılır. Model hacmi bir çarpanla büyütür:

```
BTPS = (Pb − PH2O) / (Pb − PH2O_37) · (310,15 / (273,15 + T))
```

- Pb: hava basıncı (hPa). hPa (hektopascal) 100 Pa'dır.
- T: oda ısısı (°C). 273,15 eklenince sıcaklık kelvin (K) olur. 310,15 K = 37 °C.
- PH2O: odadaki su buharı basıncı. PH2O = bağıl nem / 100 · Psat(T).
- PH2O_37: 37 °C'de doymuş su buharı basıncı, yaklaşık 47 mmHg (62,6 hPa). mmHg, milimetre cıva basıncıdır.
- Psat(T): suyun T sıcaklığında doymuş buhar basıncı. Antoine denklemiyle hesaplanır: `log10(Psat mmHg) = 8,07131 − 1730,63 / (233,426 + T)`. Sabitler su için 1–100 °C aralığında yaygın kullanılan değerlerdir (DOĞRULANMADI).

Notebook bölüm 5:

| Oda ısısı | Hava basıncı | Bağıl nem | BTPS çarpanı |
|---|---|---|---|
| 22 °C | 1013,25 hPa | %50 | 1,1055 |
| 20 °C | 1000 hPa | %30 | 1,1208 |
| 25 °C | 1013,25 hPa | %80 | 1,0811 |
| 30 °C | 950 hPa | %60 | 1,0660 |
| 37 °C | 1013,25 hPa | %100 | 1,0000 |

Örnek: akciğerdeki FVC 4,0 L'dir. Düzeltmesiz model 3,606 L ölçer. BTPS ile 3,988 L ölçer. Fark %10,6'dır.

Basitleştirme: model havanın sensörde tam oda ısısına indiğini kabul eder. Gerçek cihaz sensördeki havanın ısısını ölçer veya üreticinin düzeltmesini kullanır (ISO 26782; DOĞRULANMADI).

Kalibrasyon şırıngasındaki hava oda havasıdır. Bu yüzden kalibrasyonda BTPS = 1 kullanılır.

### Kalibrasyon: 3 L şırınga

Kalibrasyon şırıngası, hacmi bilinen büyük bir pistondur. Pistonu bir kez sonuna kadar itince boruya tam 3 L hava gider. Model ölçtüğü hacmi 3 L ile karşılaştırır.

```
hata (%) = 100 · (ölçülen − 3 L) / 3 L
yeni kazanç = eski kazanç · 3 L / ölçülen hacim
```

Kazanç, modelin akışı çarptığı düzeltme sayısıdır. Kalibrasyon yapılmadıysa kazanç 1'dir.

Notebook bölüm 6'da sentetik elek, tasarım değerinden %8 dirençlidir. Kalibrasyon itişi 1 s sürer. Sonra şırınga dört hızda itilir:

Doğrusal model (R2 = 0), kalibrasyon kazancı 0,8623:

| İtiş süresi | Tepe akış | Önce hata | Sonra hacim | Sonra hata | ±%5 |
|---|---|---|---|---|---|
| 0,5 s | 9,42 L/s | %23,95 | 3,207 L | %6,88 | KALDI |
| 1,0 s | 4,71 L/s | %15,96 | 3,000 L | %0,00 | GEÇTİ |
| 3,0 s | 1,57 L/s | %10,56 | 2,860 L | %-4,67 | GEÇTİ |
| 6,0 s | 0,79 L/s | %9,10 | 2,822 L | %-5,92 | KALDI |

Karesel model (R2 = 0,5), kalibrasyon kazancı 0,9309:

| İtiş süresi | Tepe akış | Önce hata | Sonra hacim | Sonra hata | ±%5 |
|---|---|---|---|---|---|
| 0,5 s | 9,42 L/s | %7,00 | 2,988 L | %-0,39 | GEÇTİ |
| 1,0 s | 4,71 L/s | %7,43 | 3,000 L | %0,00 | GEÇTİ |
| 3,0 s | 1,57 L/s | %7,70 | 3,008 L | %0,26 | GEÇTİ |
| 6,0 s | 0,79 L/s | %7,66 | 3,007 L | %0,22 | GEÇTİ |

Sonuç:

- Kalibrasyon öncesi iki modelde de hata %5'ten büyüktür. Kalibrasyon şarttır.
- Doğrusal model kalibrasyondan sonra sadece kalibrasyon hızında doğrudur. Hızlı itişte hacim büyük, yavaş itişte küçük çıkar. Buna doğrusallık hatası denir.
- Karesel model dört hızda da ±%5 içindedir. Bu yüzden firmware karesel modeli kullanır (`TUBE_R2`).

### Sentetik eğriler

Notebook ve simülatör sentetik üfleme üretir. Akış önce yumuşak bir eğriyle tepeye çıkar. Tepede 50 ms sabit kalır (`HOLD`). Bu yüzden tepe sivri değil, yuvarlaktır. Sonra akış hacimle azalır. Sentetik veri sadece soluk vermeyi içerir.

Notebook bölüm 4'teki üç sentetik kişi:

| Kişi | Sentetik ayar | FVC | FEV1 | FEV1/FVC | PEF | BEV | Süre | Geçerli |
|---|---|---|---|---|---|---|---|---|
| A | FVC 4,0, oran 0,80, PEF 8,0 | 3,99 L | 3,25 L | 0,815 | 7,91 L/s | 71 mL | 4,3 s | evet |
| B | FVC 3,0, oran 0,55, PEF 4,5 | 2,96 L | 1,68 L | 0,568 | 4,44 L/s | 40 mL | 8,4 s | evet |
| C | FVC 2,4, oran 0,92, PEF 6,0 | 2,40 L | 2,23 L | 0,930 | 5,93 L/s | 53 mL | 2,8 s | evet |

Ölçülen değer sentetik ayardan biraz farklıdır:

- PEF 80 ms pencereli akıştır. Kısa tepe biraz düşük okunur.
- FEV1 t0'dan sayılır. t0 üflemenin gerçek başından biraz sonradır.
- B kişisinin kuyruğu uzundur. Düzlük ölçütü kuyruğun sonunu keser. FVC biraz küçük çıkar.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek el tipi spirometrenin 3B modeli sanal hastanede, solunum laboratuvarındadır (`site/cihaz/spirometre.html`). Modeli döndür ve "Parçala" kaydırıcısını kullan.

| Parça | Görev | Bu modeldeki karşılığı |
|---|---|---|
| Gövde | kartı ve pili taşır; akış borusu üstünde yatar | kutu tabanı |
| Ön kapak | iç parçaları korur; ekran penceresi vardır | şeffaf kapak |
| Ekran | sonucu gösterir | C-P14 OLED ekran |
| Kart | basınç farkını akışa ve hacme çevirir | C-P01 ESP32 |
| Pil | cihazı besler | C-P03 pil, C-P04 koruma kartı, C-P15 buck |
| Basınç sensörü | eleğin iki yanındaki basınç farkını ölçer | M07-P02 SDP810-500Pa ve iki hortum |
| Akış borusu | havayı ölçüm noktasından geçirir | M07-P01 akış borusu |
| Elek | akışa küçük bir direnç verir | M07-P01'in ortasındaki paslanmaz elek |
| Ağızlık filtresi | bakterinin ve virüsün geçişini azaltır | M07-P03 tek kullanımlık filtre |

Gerçek spirometrelerde başka akış ölçerler de kullanılır:

| Akış ölçer | İlke |
|---|---|
| Elekli veya kılcal borulu pnömotakograf | akış basınç farkı yapar (bu model) |
| Türbin | hava küçük bir pervaneyi döndürür; dönme hızı akışı verir |
| Ultrason | ses dalgası akış yönünde hızlı, akışa karşı yavaş gider; süre farkı akışı verir |
| Sıcak tel | akış ısıtılmış bir teli soğutur; teli sıcak tutmak için gereken akım akışı verir |

Hangi spirometrenin hangi ölçeri kullandığı üreticiye göre değişir (DOĞRULANMADI).

## YAP: simülatörle yedi deney

GEREKENLER
- tarayıcı (telefon veya bilgisayar)
- sitedeki "Spirometre simülatörü" sayfası (`site/sim/spirometre.html`)
- süre: 30 dakika

1. Simülatör sayfasını aç.
2. "Hasta testi (sentetik kişi)" kipinde "Ölçümü başlat" düğmesine bas.
3. Ekrandaki FEV1, FVC ve FEV1/FVC değerlerini yaz.
4. "Başlangıç süresi" kaydırıcısını 0,60 s yap ve ölçümü yeniden başlat.
5. BEV satırını ve ekrandaki yazıyı oku.
6. Başlangıç süresini 0,10 s yap. "İlk saniyede öksürük" kutusunu işaretle ve ölçümü başlat.
7. Öksürük kutusunun işaretini kaldır. FEV1/FVC kaydırıcısını 0,50 yap ve ölçümü başlat.
8. "Kip" listesinden "3 L şırınga ile kalibrasyon" seç.
9. "Kazancı 1 yap" düğmesine bas. Şırınga itiş süresini 1,0 s yap ve ölçümü başlat.
10. "Kazancı ayarla" düğmesine bas. Ölçümü yeniden başlat.
11. İtiş süresini 0,5 s, sonra 6,0 s yap. Her birinde ölçümü başlat.
12. "Karesel düzeltme (R2)" kutusunun işaretini kaldır. Adım 9, 10 ve 11'i tekrarla.

BAŞARI KONTROLÜ
- Adım 3: FEV1/FVC yaklaşık 0,8'dir. Ekranda "Test kabul edildi" yazar.
- Adım 5: BEV, sınırdan büyüktür. Ekranda "YAVAŞ BAŞLANGIÇ – TEKRARLA" yazar. FEV1/FVC 1'e yakındır.
- Adım 6: ekranda "ÖKSÜRÜK – TEKRARLA" yazar. Akış-hacim eğrisinin başında bir çukur görünür.
- Adım 7: akış-hacim eğrisi içe çöker. Üfleme süresi uzar.
- Adım 9: hata yaklaşık %7'dir ve "KALDI" yazar.
- Adım 10 ve 11: karesel modelde üç itiş hızında da "GEÇTİ" yazar.
- Adım 12: doğrusal modelde 0,5 s ve 6,0 s itişte "KALDI" yazar.

OLMAZSA
1. Eğriler boşsa sayfayı yenile.
2. "Kazancı ayarla" düğmesi soluk görünüyorsa önce kalibrasyon kipinde bir itiş yap.
3. Sayılar bu dersteki tablodan biraz farklıysa bu normaldir. Simülatör her ölçümde gürültüyü yeniden üretir.

NEDEN
- Simülatör, notebook ve firmware aynı hesabı kullanır. Simülatörde gördüğün davranışı donanımda da görürsün.
- Simülatörün eleği tasarım değerinden %8 dirençlidir ("Eleğin tasarımdan farkı"). Bu yüzden kalibrasyon öncesi hata vardır.

## YAP: notebook'u çalıştır

GEREKENLER
- MODÜL 0 ders 0.5'te kurduğun Python ve Jupyter
- `notebooks/m07-spirometre.ipynb`
- süre: 15 dakika

1. Notebook'u aç.
2. "Run > Run All Cells" seç.
3. Bölüm 1'deki dp tablosunu bu dersteki tabloyla karşılaştır.
4. Bölüm 6'daki iki kalibrasyon tablosunu oku.
5. Bölüm 7'deki sıfır kayması tablosunu oku.

BAŞARI KONTROLÜ
- Bölüm 1 şunu yazar: `Q = 12.0 L/s  dp =  372.0 Pa  direnç = 0.0310 kPa/(L/s)  doğrusal hesap  14.88 L/s`.
- Bölüm 6 şunu yazar: `Yazılım bölümü geçti: sentetik 3 L şırınga, 0,5–6 s itiş, hata ±%5 içinde.`
- Bölüm 7 şunu yazar: `sıfırdan sonra kayma 1.0 Pa  FVC 4.584 L  süre  15.0 s  bitiş: 15 s süre sınırı`.
- Bölüm 10 şunu yazar: `Python hesabı referans tablosuyla aynı: 6 durum, kalibrasyon tablosu ve akış`.

OLMAZSA
1. `ModuleNotFoundError` hatası çıkarsa Jupyter'i depo klasöründen veya `notebooks` klasöründen başlat.
2. Grafik çıkmazsa matplotlib kurulumunu denetle (MODÜL 0 ders 0.5).

NEDEN
- Sentetik veri tohumlu bir rastgele sayı üreteciyle üretilir. Tohum, üretecin başlangıç sayısıdır. Bu yüzden notebook her çalıştırmada aynı sayıları verir.

## Kendini sına

1. Pnömotakograf akışı nasıl ölçer?
2. Hacim akıştan nasıl bulunur? Model iki örnek arasında kaç saniye kullanır?
3. t0 nasıl bulunur? BEV nedir?
4. Yavaş başlangıçta FEV1/FVC neden yanlış büyür? Notebook'tan sayı ver.
5. Doğrusal model neden hızlı itişte hacmi büyük ölçer?

Cevap anahtarı
1. Borunun ortasındaki elek havaya direnç verir. Hava akınca eleğin iki yanında basınç farkı oluşur. Sensör bu farkı ölçer. Model elek denklemini çözer ve akışı bulur.
2. Akışın zamanla toplamıyla (integral). Model yamuk kuralını kullanır. İki örnek arasında 0,01 s vardır (100 Hz).
3. Hacim-zaman eğrisine PEF noktasında teğet çizilir. Teğetin hacim = 0 çizgisini kestiği an t0'dır. BEV, t0 anında zaten verilmiş hacimdir.
4. t0 geç bulunur. FEV1 penceresi üflemenin daha büyük kısmını kapsar. Yavaş başlangıçta BEV 490 mL'dir (sınır 225 mL). FEV1/FVC 0,996 çıkar.
5. Gerçek elekte basınç farkı büyük akışta akışın karesiyle de artar. Doğrusal model bu farkı da akış sayar. Kalibrasyondan sonra 0,5 s itişte hata %6,88'dir.

Sonraki ders: [7.2 Devreyi ve akış borusunu kur](02-yap-devre.md).

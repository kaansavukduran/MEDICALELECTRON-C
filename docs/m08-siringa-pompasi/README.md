# MODÜL 8 · Şırınga (infüzyon) pompası

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde bir şırınga pompası modeli yaparsın. Şırınga pompası, bir şırıngadaki sıvıyı küçük ve sabit bir hızla iten cihazdır. Model bir step motor, bir vidalı mil, bir itici blok ve 3B baskı bir gövde kullanır. Akış hızını mL/sa olarak ayarlarsın. Model tıkanmayı bir kuvvet sensörüyle bulur ve alarm verir. Doğruluğu bir terazi ile ölçersin.

Hastanedeki yeri: yoğun bakım (sanal hastane haritasında yoğun bakım odası).

Önkoşul: MODÜL 0 (elektrik, multimetre, ESP32'ye program yükleme, Python). Devre iskeleti önceki modüllerle aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Model sadece su ile çalışır. Hortum hiçbir zaman bir insana bağlanmaz. Hortumun ucuna iğne takılmaz. Hortumun ucu bir bardağa akar (B1 kural 5).

> UYARI: Motor çalışırken parmağını mile, kaplin bölgesine ve iticinin önüne sokma.

> UYARI: Motor sürücüsü çalışırken motor kablosunu takma veya çıkarma. Motor akımını (Vref) ayarlamadan motoru çalıştırma (ders 8.2, YAP 7).

> UYARI: Modelin sayıları ile bir ilaç dozu veya hız seçme. Model tıbbi cihaz değildir (B1 kural 7).

Bu model vücuda dokunmaz ve vücuda akım veya enerji vermez. Yine de pil ile çalışır.

## Dersler

1. [8.1 Dozaj ve hareket: mL/sa, adım hızı, tıkanma](01-hacim.md) · donanım gerekmez
2. [8.2 Pompayı ve devreyi kur](02-yap-devre.md) · donanım gerekir
3. [8.3 Programı yükle ve hareketi sına](03-yap-kod.md) · donanım gerekir
4. [8.4 Terazi ile doğrula (kabul ölçütü)](04-dogrulama.md) · donanım gerekir

Dersleri bu sırayla yap.

Donanım almadan da öğrenebilirsin. Ders 8.1'i oku. Sitedeki "Şırınga pompası simülatörü" sayfasını (`site/sim/pompa.html`) kullan. Notebook'u (`notebooks/m08-siringa-pompasi.ipynb`) çalıştır. Ders 8.2'deki YAP 0 da parça gerektirmez: hareket yolunu 3B modelde izlersin.

Su deneyi (ders 8.4) okuyucuya aittir. Claude Code donanımı ölçemez. Simülatör ve notebook hesabı doğrular; hortumdan çıkan suyu ölçmez. Fiziksel düzeneğin sonucu ayrı bir su deneyiyle ölçülür.

Alışveriş listesi: `hardware/m08-siringa-pompasi/bom.csv`. Kablo tablosu: `hardware/m08-siringa-pompasi/wiring.md`. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 8 (`site/yap/m08.html`).

## a. KLİNİKTE

İnfüzyon pompası, sıvıyı damar yoluna ayarlanan hızla veren cihazların genel adıdır. Şırınga pompası bunların bir türüdür. Küçük hacimleri, saatte birkaç mililitre gibi küçük hızlarla ve düzgün verir.

Nerede kullanılır: yoğun bakım, ameliyathane ve anestezi, yenidoğan yoğun bakımı, ağrı tedavisi. Kan basıncını değiştiren ilaçlar, uyutma ilaçları ve insülin sık örneklerdir.

Kim kullanır: hekim ilacı, dozu ve derişimi yazar. Derişim, 1 mL sıvıdaki ilaç miktarıdır. Hemşire şırıngayı hazırlar, pompaya takar ve hızı girer. Pompa çalışırken hemşire hattı ve alarmları izler.

Akış hızının birimi mL/sa'dir (saatte mililitre). Hekimin yazdığı doz başka bir birimde olabilir (örnek: µg/kg/dk). Doz hıza çevrilir (ders 8.1). Bu çevirideki bir birim hatası 10 veya 1000 kat yanlış doz verir. Bu yüzden gerçek pompalarda ilaç kütüphanesi ve doz sınırları vardır.

Pompanın üç ana görevi:

1. Doğru hız: ayarlanan hacmi ayarlanan sürede vermek.
2. Düzgün akış: kısa sürelerde de hızdan çok sapmamak.
3. Güvenlik: tıkanmada, şırınga biterken ve boşalınca alarm vermek.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 8.1'dedir. Özet:

- **Şırınga bir silindirdir**: piston x mm ilerleyince çıkan hacim `V = A · x`'tir. A = π · D² / 4. D iç çaptır. 20 mL şırınga için D = 19,1 mm kabul edilir (markaya göre değişir; DOĞRULANMADI).
- **Mikro adım**: sürücü motorun bir tam adımını (1,8°) 16 eşit adıma böler. Turda 3200 adım vardır. 1,0 mm adımlı milde bir mikro adım 0,3125 µm ilerler. 20 mL şırıngada bu 89,5 nL'dir.
- **mL/sa'den adım hızına**: adım/s = hız · 1000 / 3600 / V_adım (µL). 10 mL/sa için 31,02 adım/s'dir.
- **DDA**: zamanlayıcı saniyede 20 000 kesme üretir. Her kesmede bir toplayıcıya artım eklenir. Toplayıcı taşınca bir adım atılır. Adım hızı ekran ve Bluetooth işlerinden etkilenmez.
- **Çap hatası**: hacim çapın karesiyle değişir. Çap %1,5 yanlışsa hacim %3,01 yanlıştır.
- **Trompet eğrisi**: kısa pencerelerde akış hatası geniştir, uzun pencerelerde daralır. 10 mL/sa'de 2 dakikalık pencerede −0,8 … +2,2 %, 30 dakikalık pencerede −0,2 … +0,2 %'dir.
- **Tıkanma**: kapalı hatta basınç `dP/dt = Q / C` hızıyla yükselir. C kompliyanstır (hattın esnekliği, µL/mmHg). Alarma süre `t = C · P_alarm / Q`. C = 1,70 µL/mmHg ve 300 mmHg ile notebook benzetimi şunu verir: 100 mL/sa'de 0,3 dk, 10 mL/sa'de 3,1 dk, 1 mL/sa'de 30,3 dk, 0,5 mL/sa'de 60,7 dk.
- **Bolus**: bolus, kısa sürede çıkan fazla hacimdir. Klemp açılınca hatta sıkışan su (`C · P`, yaklaşık 0,5 mL) bir anda çıkar. Geri çekme bolusu 512 µL'den 226 µL'ye indirir (notebook bölüm 5).
- **Neden kuvvet sensörü**: vidalı mil motorun kuvvetini çok büyütür. Motor yaklaşık 377 N itebilir. Motorun takılmasını beklemek, alarm eşiğinin en az 15 katı basınç demektir. Bu yüzden model kuvveti bir yük hücresiyle ölçer.
- **Şırınga bitiyor**: kalan hacim en büyük(0,5 mL, hız · 5 dk) değerine inince uyarı gelir. 2 mL su ve 10 mL/sa'de uyarı 7,0 dakikada, boş alarmı 12,0 dakikada gelir (notebook bölüm 7).

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek şırınga pompasının 3B modeli sanal hastanede, yoğun bakım odasındadır (`site/cihaz/pompa.html`). Modeli döndür ve "Parçaları ayır" kaydırıcısını kullan. Her parçaya tıkla: adı ve görevi görünür.

| Parça | Görev | Bu modeldeki karşılığı |
|---|---|---|
| Gövde ve üst kapak | motoru ve kartı taşır; şırınga üstünde yatar | M08-P01 pompa gövdesi ve kutu |
| Ekran | hızı, verilen hacmi ve alarmı gösterir | C-P14 OLED ekran |
| Kart | adımları üretir, kuvveti okur, alarm verir | C-P01 ESP32 |
| Pil | cihazı besler | C-P03 pil, C-P04 koruma kartı, C-P15 buck |
| Step motor | küçük ve sayılabilir adımlarla döner | M08-P02 NEMA 17 ve M08-P06 TMC2209 sürücü |
| Vidalı mil | dönmeyi düz itmeye çevirir | M08-P03 M6 mil, kaplin, kılavuz çubuklar |
| İtici blok | pistonu iter | M08-P04 itici blok |
| Kuvvet sensörü | itme kuvveti artınca tıkanma alarmı verir | M08-P07 yük hücresi ve M08-P08 HX711 |
| Şırınga, piston ve kelepçe | ilacı taşır; şırınga yerinde durur | M08-P05 20 mL şırınga (sadece su), şırınga yatağı |
| Tuşlar ve alarm sesi | hızı girer, başlatır, alarmı duyurur | M08-P10 üç düğme, M08-P11 buzzer |
| Sınır algılama | başlangıç konumunu ve boş şırıngayı bulur | M08-P09 ARKA ve ÖN anahtar |

Gerçek pompada bu modelde olmayan özellikler de vardır: ilaç kütüphanesi ve DERS (doz hatası azaltma yazılımı), şırınga boyu ve markası algılama, serbest akış önleme, hava algılama, piston ayrılma alarmı. Ayrıntı ders 8.1'dedir.

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 8.1 → 8.4. Ders 8.2'deki YAP adımları yapım atölyesinin "Montaj sırası" sekmesiyle aynı sıradadır. Eşleme tablosu ders 8.2'nin sonundadır.

Sınama sırası:

1. Simülatörde ve notebook'ta doz hesabını, trompet eğrisini ve tıkanmayı öğren (ders 8.1).
2. Parça almadan önce 3B modelde motordan pistona kadar hareket yolunu izle (ders 8.2, YAP 0).
3. Devreyi, pompa gövdesini, motoru, mili ve şırıngayı kur. Motor akımını ayarla (ders 8.2).
4. Programı yükle. Şırınganın iç çapını, motor yönünü, kuvvetin işaretini ve boş konumu ayarla (ders 8.3).
5. Yük hücresini kalibre et. 10 mL/sa'de 30 dakika terazi ile ölç. Kabul ölçütü: hata %5'ten az (ders 8.4, YAP 1–4).
6. Tıkanmayı klemple sına, bolusu ölç, şırınga bitiyor ve boş uyarılarını gör (ders 8.4, YAP 5–7).

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m08-siringa-pompasi/` | ESP32: zamanlayıcı kesmesiyle adım üretir (DDA). Sınır anahtarlarını kesmede okur. Kuvveti saniyede 10 kez okur. Tıkanmayı, şırınga bitiyor ve boş durumlarını bulur. Alarm sesi verir. Ekrana ve Bluetooth'a yazar. |
| `firmware/m08-siringa-pompasi/include/config.h` | Değiştireceğin tek dosya: pinler, mikro adım, mil adımı, şırınga iç çapı, boş konum (`EMPTY_MM`), hız sınırları, kuvvet kalibrasyonu, alarm eşiği, Bluetooth adı. |
| `firmware/m08-siringa-pompasi/include/pump_math.h` | Hesap: alan, adım hacmi, adım hızı, DDA artımı, kompliyans, alarm kuvveti ve süresi, kalan hacim, tıkanma bulucu. |
| `notebooks/m08-siringa-pompasi.ipynb` | Python: doz hesabı, DDA ve tamsayı periyot karşılaştırması, 30 dakikalık terazi sınaması, başlangıç ve trompet eğrisi, tıkanma, bolus, kuvvet sensörü gerekçesi, şırınga bitiyor, senin kaydın. |
| `notebooks/lib/pump_model.py` | Python hesabı ve benzetim (motor, mil, boşluk, kompliyans, sürtünme, terazi). Adımların açıklaması bu dosyanın başındadır. |
| `site/sim/pompa.html` | Tarayıcı simülatörü: hız, şırınga, çap hatası, klemp, alarm, bolus, trompet eğrisi ve alarm süresi tablosu. Hesap `site/sim/pump.js` dosyasındadır. |

Hesap kısaca:

1. HIZ − düğmesini 2 s basılı tut: itici ARKA anahtara döner. Konum sıfırlanır.
2. BAŞLAT: kuvvet sensörünün darası alınır. İtici 0,2 mm/s ile pistona yaklaşır (YAKLAŞ).
3. Kuvvet 0,5 N'u geçince akış başlar. Adım hızı mL/sa'den hesaplanır. Verilen hacim adımlardan sayılır.
4. Temastan 10 s sonra kuvvet tabanı bulunur. Kuvvet tabandan `P_alarm · A` kadar artarsa TIKANMA: motor durur, itici geri çekilir.
5. Kalan hacim azalınca ŞIRINGA BİTİYOR; ÖN anahtar basılınca ŞIRINGA BOŞ.

Hesap üç dilde aynıdır: Python, JavaScript ve C++. `node tools/check-models.mjs` üçünü `site/sim/pump-ref.json` tablosuyla karşılaştırır.

## f. GERÇEK CİHAZLA FARK

Ayrıntılı tablo ders 8.4'tedir. Bu eğitim modeliyle ilaç verilmez. Kısaca:

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Sadece su; hortum bardağa akar | ilaç, steril set ve hastanın damar yolu |
| Hız serbest; ilaç bilgisi yok | ilaç kütüphanesi, DERS, sert ve yumuşak doz sınırları |
| Tek kişi hızı girer | çift kontrol |
| Hava algılama yok | bazı pompalarda hortumda hava sensörü (DOĞRULANMADI) |
| İç çap elle yazılır | şırınga boyu ve markası seçilir veya algılanır |
| Piston sadece yük hücresine dayanır | piston kıskacı serbest akışı önler; piston ayrılınca alarm |
| Tek alarm eşiği (300 mmHg) | seçilebilir basınç düzeyleri (DOĞRULANMADI) |

## g. STANDART VE MEVZUAT

Ayrıntı ders 8.4'tedir. Özet:

- **IEC 60601-2-24**: infüzyon pompaları ve denetleyicilerinin özel gereklilikleri. Akış doğruluğu (trompet eğrisi), tıkanma alarmı ve bolus sınamaları (içerik ayrıntısı DOĞRULANMADI). Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. **IEC 60601-1-8**: alarm sistemleri. Güncel sürümler: DOĞRULANMADI.
- **AB MDR** ve Türkiye'de **TİTCK**: infüzyon pompası bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. DERS ÖZETİ

**Akış hızı ve doz** · Akış hızının birimi mL/sa'dir. Doz başka birimde yazılır ve hıza çevrilir. Çevirideki bir birim hatası 10 veya 1000 kat yanlış doz verir.

**Adım hızı** · 20 mL şırıngada 10 mL/sa için 31,02 adım/s gerekir. Bu sayı üç değerden hesaplanır: iç çap (19,1 mm), mil adımı (1,0 mm) ve turdaki mikro adım (200 · 16 = 3200).

**İç çap** · Hacim çapın karesiyle değişir. Çap %1,5 yanlışsa hacim %3,01 yanlıştır. Ekran sadece adımları sayar; gerçek çapı bilmez.

**Düşük hızda tıkanma** · Alarm süresi `t = C · P_alarm / Q` ile hesaplanır. Akış küçükse hattın esnekliğini doldurmak uzun sürer. 0,5 mL/sa'de alarm 60,7 dakikada gelir (notebook benzetimi).

**Kuvvet sensörü** · Vidalı mil motorun kuvvetini büyütür. Motor yaklaşık 377 N itebilir. 20 mL şırıngada bu, 300 mmHg alarm kuvvetinin (11,5 N) yaklaşık 33 katıdır. Bu yüzden model kuvveti yük hücresiyle ölçer.

**Modelin kabul ölçütü** · 10 mL/sa ayarında 30 dakikada hacim hatası %5'ten azdır. Çıkan su 0,01 g okumalı teraziyle (M08-P12) tartılır.

**Okuyucu doğrulaması bekleyen ölçütler** · Aşağıdaki donanım ölçütlerini sadece okuyucu ölçer. Durumları OKUYUCU DOĞRULAMASI BEKLİYOR olarak kalır:

- terazi ile 30 dakikalık hacim hatası (ders 8.4, YAP 3),
- klemple tıkanma alarmı (ders 8.4, YAP 5),
- şırınga bitiyor uyarısı ve şırınga boş alarmı (ders 8.4, YAP 7),
- durum ve kuvvet satırlarının Bluetooth ile gelmesi (ders 8.3, YAP 3).

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| 10 mL/sa, 30 dakika, hacim hatası < %5 (yazılım, benzetimdeki terazi) | GEÇTİ (Claude Code çalıştırdı, 2026-12-15): YAKLAŞ açık +0,00 %, kapalı −0,80 %; çap ±%1,5 iken ±3,01 % | `notebooks/m08-siringa-pompasi.ipynb` bölüm 3: `Yazılım bölümü GEÇTİ: 30 dk hacim hatası YAKLAŞ açık +0.00 %, kapalı -0.80 % (sınır ±5 %).` |
| 10 mL/sa, 30 dakika, hacim hatası < %5 (donanım, gerçek terazi) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 8.4, YAP 3; kayıt şablonu `data/m08-siringa-pompasi/su-deneyi.csv` |
| Tıkanma alarmı gelir ve motor durur; düşük hızda süre uzar (yazılım; ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-15): 10 mL/sa'de 184,0 s, 301 mmHg; 1 mL/sa'de 30,3 dk | `notebooks/m08-siringa-pompasi.ipynb` bölüm 5 |
| Tıkanma alarmı klemple gelir (donanım) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 8.4, YAP 5 |
| Şırınga bitiyor ve boş uyarıları gelir (donanım) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 8.4, YAP 7 |
| Model durumları ve kuvveti Bluetooth ile gönderir | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 8.3, YAP 3 |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-15): RAM %13,8, Flash %36,1 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-15): `node tools/check-models.mjs` → "model denetimi geçti (2340 karşılaştırma)" (bütün modüller); notebook bölüm 9 | `site/sim/pump-ref.json` |

Bilgisayar benzetimi fiziksel ölçüm yerine geçmez. Yazılım satırları hesabın doğruluğunu gösterir. Donanım satırlarını sen ölçersin (ders 8.4, YAP 9).

# 8.3 · Programı yükle ve hareketi sına

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste programı yüklersin. Programın adımları nasıl ürettiğini, sınır anahtarlarını ve kuvvet sensörünü nasıl okuduğunu ve alarmları nasıl verdiğini öğrenirsin. Motorun yönünü, kuvvetin işaretini ve şırınganın boş konumunu ayarlarsın.

> UYARI: Şırıngada sadece su olur. Hortum hiçbir zaman bir insana bağlanmaz. Hortumun ucu bardağa akar (B1 kural 5).

> UYARI: Motor çalışırken parmağını mile, kaplin bölgesine ve iticinin önüne sokma. İlk hareket sınamalarında elin pil anahtarının yanında olsun.

> UYARI: Program yüklerken USB kablosu takılıyken pil anahtarı kapalı olsun. Böylece iki kaynak aynı anda ESP32'yi beslemez (ÖNERİ). Bu model vücuda dokunmaz; USB ile çalışmak elektrik açısından tehlikeli değildir.

## Program nasıl çalışır

Program dosyaları:

| Dosya | Ne yapar |
|---|---|
| `firmware/m08-siringa-pompasi/include/config.h` | değiştireceğin tek dosya: pinler, motor ve mil, şırınga çapı, boş konum, hız sınırları, kuvvet kalibrasyonu, alarm eşiği, Bluetooth |
| `firmware/m08-siringa-pompasi/include/pump_math.h` | hesap: alan, adım hacmi, adım hızı, DDA artımı, kompliyans, alarm kuvveti, kalan hacim, tıkanma bulucu |
| `firmware/m08-siringa-pompasi/src/main.cpp` | zamanlayıcı kesmesi, motor, sınır anahtarları, HX711, düğmeler, durumlar, alarm sesi, ekran ve Bluetooth |

Aynı hesap Python'da (`notebooks/lib/pump_model.py`) ve JavaScript'te (`site/sim/pump.js`) vardır. Adımların uzun açıklaması Python dosyasının başındadır.

### `config.h` içindeki sayılar

| Ad | Değer | Anlamı |
|---|---|---|
| `STEP_PIN`, `DIR_PIN`, `EN_PIN` | 25, 26, 33 | sürücünün STEP, DIR ve EN uçları |
| `HX_DT_PIN`, `HX_SCK_PIN` | 32, 4 | HX711'in DT ve SCK uçları |
| `HOME_SW_PIN`, `END_SW_PIN` | 18, 19 | ARKA ve ÖN sınır anahtarı |
| `BTN_START_PIN`, `BTN_UP_PIN`, `BTN_DOWN_PIN` | 13, 14, 27 | BAŞLAT/DUR, HIZ +, HIZ − |
| `BUZZER_PIN` | 23 | buzzer (100 Ω üstünden) |
| `SDA_PIN`, `SCL_PIN` | 21, 22 | ekranın I2C hattı |
| `DIR_FORWARD` | 1 | motor ters dönerse 0 yap |
| `STEPS_REV` | 200 | motorun turdaki tam adımı (1,8° motor) |
| `MICROSTEP` | 16 | sürücünün mikro adımı; `MS1` ve `MS2` ile aynı olmalı |
| `LEAD_MM` | 1.0 | mil adımı (mm/tur). M6 dişli çubuk 1,0 mm |
| `TICK_HZ` | 20000 | zamanlayıcının saniyedeki kesme sayısı. Değiştirme. |
| `SYRINGE_ML` | 20 | şırınganın adı (mL); sadece ekranda görünür |
| `SYRINGE_ID_MM` | 19.1 | şırınganın iç çapı (mm). Hesabın en önemli sayısıdır (YAP 1). |
| `EMPTY_MM` | 75.0 | ARKA anahtardan, boş şırınganın pistonuna kadar itici yolu (mm; YAP 6) |
| `RATE_START` | 10.0 | açılıştaki hız (mL/sa) |
| `RATE_MIN`, `RATE_MAX` | 0.1, 100.0 | ayarlanabilir en küçük ve en büyük hız (mL/sa) |
| `APPROACH_MM_S` | 0.2 | YAKLAŞ hızı (mm/s) |
| `APPROACH_MAX_MM` | 40.0 | YAKLAŞ en çok yol (mm); temas yoksa `ŞIRINGA YOK` |
| `HOME_MM_S` | 2.0 | ARKA anahtara dönüş hızı (mm/s) |
| `BACKOFF_ON` | 1 | 1: tıkanma alarmından sonra itici geri çekilir |
| `BACKOFF_MM_S`, `BACKOFF_MAX_MM` | 0.1, 1.0 | geri çekme hızı (mm/s) ve en çok yolu (mm) |
| `LOAD_COUNTS_PER_N` | 21000.0 | HX711 sayısının newton başına değişimi; örnek sayıdır (DOĞRULANMADI). Ders 8.4'te kalibre edilir. |
| `LOAD_SIGN` | 1 | iterken kuvvet eksi görünürse -1 yap (YAP 5) |
| `TARE_N` | 8 | BAŞLAT'ta dara için ortalanan örnek sayısı |
| `SENSOR_TIMEOUT_MS` | 1000 | HX711 bu süre örnek vermezse motor durur: `SENSÖR YOK` |
| `P_ALARM_MMHG` | 300.0 | tıkanma basınç eşiği (mmHg) |
| `BUZZER_HZ` | 2000 | alarm sesinin frekansı (Hz) |
| `BT_NAME` | `Pompa-Egitim` | Bluetooth adı |
| `BT_ON` | 1 | 1: Bluetooth açık |
| `SERIAL_BAUD` | 115200 | seri port hızı |
| `SEND_MODE` | 0 | 0: saniyede bir satır; 1: her kuvvet örneği (10 satır/s) |

Dara: kuvvet sensörünün yük yokken okuduğu değer. Program bu değeri sonraki okumalardan çıkarır.

### Durumlar

Durumun numarası veri satırının `durum` sütunundadır.

| No | Durum | Ne olur |
|---|---|---|
| 0 | HAZIR | motor durur; hız ayarlanır |
| 1 | YAKLAŞ | itici 0,2 mm/s ile pistona yaklaşır; kuvvet 0,5 N'u geçince ÇALIŞIYOR olur |
| 2 | ÇALIŞIYOR | itici ayarlanan hızla iter; verilen hacim sayılır |
| 3 | ALARM | motor durur; alarm sesi çalar |
| 4 | GERİ ÇEKME | tıkanmadan sonra itici 0,1 mm/s ile geri gelir |
| 5 | BOŞ | ÖN anahtar basıldı; motor durdu |
| 9 | GERİ GİDİYOR | itici 2 mm/s ile ARKA anahtara döner |

### Düğmeler

| Ne zaman | BAŞLAT/DUR (`D13`) | HIZ + (`D14`) | HIZ − (`D27`) |
|---|---|---|---|
| HAZIR | dara alır ve YAKLAŞ'ı başlatır | hızı artırır | hızı azaltır; 2 s basılı tut: itici geri gider |
| YAKLAŞ | pompayı durdurur (HAZIR) | etkisiz | etkisiz |
| ÇALIŞIYOR | pompayı durdurur (HAZIR) | hızı artırır; motor yeni hıza hemen geçer | hızı azaltır; motor yeni hıza hemen geçer |
| GERİ GİDİYOR, GERİ ÇEKME | motoru durdurur (HAZIR) | etkisiz | etkisiz |
| alarm sesi çalarken | alarmı onaylar ve sesi keser | etkisiz | etkisiz |
| ALARM (onaylanmış) | pompayı yeniden başlatır | etkisiz | etkisiz |
| BOŞ | pompayı yeniden başlatır | etkisiz | 2 s basılı tut: itici geri gider |

Hız 10 mL/sa'in altında 0,1 adımla, üstünde 1 adımla değişir. Hız düğmeye basınca değil, düğmeyi bırakınca değişir. Kontak sıçraması 50 ms süzgeçle yok sayılır. Kontak sıçraması, düğme kapanırken metalin birkaç kez açılıp kapanmasıdır.

Tıkanma alarmından sonra itici geri çekilmek istersen şu sırayı izle: BAŞLAT ile onayla. Klempi aç. BAŞLAT'a bas: pompa yeniden başlar. BAŞLAT'a bir daha bas: pompa durur (HAZIR). Sonra HIZ −'yi 2 s basılı tut.

### Adım üretici: zamanlayıcı kesmesi ve DDA

Program açılışta bir donanım zamanlayıcısı kurar. Zamanlayıcı her 50 µs'de bir (saniyede 20 000 kez) `onTick` kesmesini çağırır. Kesmenin işi kısadır:

1. Önceki kesmede STEP ucu HIGH yapıldıysa ucu LOW yapar. Böylece adım darbesi 50 µs sürer.
2. Yön 0 ise (motor durur) çıkar.
3. Sınır anahtarlarını okur. İleri giderken ÖN anahtar basılıysa motoru durdurur ve "boş" işaretini koyar. Geri giderken ARKA anahtar basılıysa motoru durdurur.
4. DDA toplayıcısına artımı ekler. Toplayıcı taşarsa STEP ucunu HIGH yapar ve adım sayaçlarını artırır.

Artım `yuvarla(adım hızı · 2³² / 20 000)` ile bulunur. 20 mL ve 10 mL/sa için 6 662 247'dir (ders 8.1). Ana döngü ekran çizse veya Bluetooth satırı gönderse bile kesme zamanında çalışır. Bu yüzden adım hızı sabit kalır.

Sınır anahtarları kesmenin içinde okunur. Anahtar basıldığı anda o yöne bir adım bile atılmaz. Ana döngüde okunsaydı motor birkaç milisaniye daha ilerleyebilirdi.

En büyük adım hızı saniyede 10 000 adımdır (kesme hızının yarısı). 100 mL/sa ve 20 mL şırınga 310 adım/s ister. Bu sınırın çok altındadır.

Program yön değişince sürücüye 5 µs bekler. EN ucu açılışta HIGH'tır (motor kapalı). İlk harekette LOW olur ve öyle kalır. Böylece motor durunca da mili tutar.

### Kuvvet sensörü: HX711

HX711 bir ölçüm hazır olunca `DT` ucunu LOW yapar. Program sonra 24 saat darbesi verir ve 24 bitlik sayıyı okur. 25. darbe, sonraki ölçümü A kanalı ve 128 kazançla seçer. Kazanç, sinyalin kaç kat büyütüldüğüdür.

Kuvvet şöyle hesaplanır:

`kuvvet (N) = LOAD_SIGN · (ham − dara) / LOAD_COUNTS_PER_N`

Dara, BAŞLAT'a basınca 8 örneğin ortalamasıdır (yaklaşık 0,8 s). Bu sürede pistona dokunma.

HX711 1 s içinde örnek vermezse motor durur ve `SENSÖR YOK` alarmı gelir. Kuvvet sensörü olmadan pompa çalışmaz. Çünkü sensörsüz pompa tıkanmayı görmez.

### Tıkanma bulucu

Her kuvvet örneği bulucuya gider (ders 8.1):

1. Son 5 örneğin ortalaması alınır.
2. Ortalama 0,5 N'u geçince temas kabul edilir.
3. 50 örnek (5 s) beklenir.
4. Sonraki 50 örneğin ortalaması taban olur.
5. Ortalama − taban, 3 örnek üst üste alarm kuvvetinden büyükse: TIKANMA.
6. Her zaman: ortalama 35 N'u geçerse KUVVET SINIRI.

Alarm kuvveti `P_ALARM_MMHG · alan` ile bulunur. 20 mL ve 300 mmHg için 11,5 N'dur. Ekrandaki basınç tahmini `(ortalama − taban) / alan` hesabıdır. Taban bulunmadan önce tahmin 0'dır.

Tıkanma bulucu temastan 10 s sonra izlemeye başlar. Bu sürede tıkanma alarmı gelmez. Sadece 35 N sınırı çalışır.

### Alarmlar

| Kod | Ekran yazısı | Neden | Motor | Ses |
|---|---|---|---|---|
| 1 | `TIKANMA` | kuvvet tabandan alarm kuvveti kadar arttı | durur; `BACKOFF_ON 1` ise geri çekilir | 0,5 s açık, 0,5 s kapalı, onaylanana kadar |
| 2 | `KUVVET SINIRI` | kuvvet 35 N'u geçti | durur | aynı |
| 3 | `ŞIRINGA BİTİYOR` | kalan ≤ en büyük(0,5 mL, hız · 5 dk) | çalışmaya devam eder | 10 s'de bir kısa ses |
| 4 | `ŞIRINGA BOŞ` | ÖN anahtar basıldı | durur | 0,5 s açık, 0,5 s kapalı |
| 5 | `ŞIRINGA YOK` | YAKLAŞ 40 mm içinde temas bulmadı | durur | aynı |
| 6 | `SENSÖR YOK` | HX711 örnek vermiyor | durur | aynı |

"Şırınga bitiyor" uyarısı için itici önce ARKA anahtara dönmüş olmalıdır. Dönmediyse program konumu bilmez. Ekranda `Kalan ? (geri al)` yazar.

### Ekran

| Satır | Ne yazar |
|---|---|
| 1 | hız ve şırınga: `10.0 mL/sa  20 mL` |
| 2 | durum: `HAZIR`, `YAKLAŞ`, `ÇALIŞIYOR`, `ALARM`, `GERİ ÇEKME`, `BOŞ` veya `GERİ GİDİYOR`; alarm varsa `!! TIKANMA` gibi |
| 3 | verilen hacim: `Verilen 0.000 mL` |
| 4 | ÇALIŞIYOR, ALARM ve GERİ ÇEKME'de basınç ve kuvvet: `P 0 mmHg F 0.6N`; öbür durumlarda `Kalan 21.49 mL` veya `Kalan ? (geri al)` |
| 5, 6 | `EĞİTİM MODELİ`, `TANI İÇİN DEĞİL` |

Ekran saniyede 4 kez yenilenir. Bir satıra 21 harf sığar. Bu yüzden uyarı iki satırdadır (B1 kural 7). Tablodaki sayılar örnektir.

"Kalan" hacim, iticinin boş konuma kadar yolundan hesaplanır. İtici pistona değmeden önce bu sayı şırıngadaki sudan büyüktür. Temastan sonra gerçeğe yaklaşır.

"Verilen" hacim sadece ÇALIŞIYOR durumunda atılan adımlardan hesaplanır. Sayaç açılıştan beri toplanır. BAŞLAT onu sıfırlamaz. Yeni bir ölçümden önce pil anahtarını kapat ve aç.

### Veri satırları

Program Bluetooth'a ve seri porta aynı satırları gönderir. CSV (comma separated values), değerleri virgülle ayıran düz metin biçimidir.

| Satır | Ne zaman | Biçim |
|---|---|---|
| başlık | açılışta bir kez | `# MODÜL 8 şırınga pompası modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sadece su.`, `# siringa,20,mL,ic_cap,19.10,mm,adim_hacmi,89.538,nL`, `t_s,durum,hiz_mLsa,verilen_mL,kuvvet_N,basinc_mmHg,kalan_mL,alarm,ham` |
| örnek | her saniye (`SEND_MODE 0`); çalışırken her kuvvet örneği (`SEND_MODE 1`) | `t_s,durum,hiz_mLsa,verilen_mL,kuvvet_N,basinc_mmHg,kalan_mL,alarm,ham` |
| olay | olay anında | `#` ile başlar (aşağıdaki tablo) |

Örnek satırının sütunları:

| Sütun | Anlamı |
|---|---|
| `t_s` | son BAŞLAT'tan bu yana süre (s); ilk BAŞLAT'tan önce açılıştan bu yana |
| `durum` | durum numarası (yukarıdaki tablo) |
| `hiz_mLsa` | ayarlı hız (mL/sa) |
| `verilen_mL` | ekrandaki verilen hacim (mL) |
| `kuvvet_N` | daradan sonraki kuvvet (N); ilk BAŞLAT'tan önce anlamsızdır |
| `basinc_mmHg` | basınç tahmini (mmHg); taban yoksa 0 |
| `kalan_mL` | kalan hacim (mL); itici geri dönmediyse -1 |
| `alarm` | alarm kodu (yukarıdaki tablo); 0 alarm yok |
| `ham` | HX711'in ham sayısı |

Olay satırları:

| Satır | Anlamı |
|---|---|
| `# BASLAT,10.00,mL/sa,89.54,nL/adim,31.024,adim/s` | BAŞLAT: hız, adım hacmi ve adım hızı |
| `# TEMAS` | YAKLAŞ temas buldu; akış başladı |
| `# HIZ,<hız>` | çalışırken hız değişti |
| `# UYARI,ŞIRINGA BİTİYOR` | kalan hacim sınırın altında |
| `# ALARM,<yazı>,<t_s>,<verilen_mL>,<basınç>` | alarm geldi |
| `# GERI_CEKME_BITTI,<yol>,mm` | geri çekme durdu |
| `# ONAY` | alarm onaylandı |
| `# DUR` | BAŞLAT/DUR ile durduruldu |
| `# ARKA_ANAHTAR,konum=0` | itici ARKA anahtara döndü; konum sıfırlandı |
| `# HATA,ARKA_ANAHTAR_YOK` | ARKA anahtar `EMPTY_MM + 20` mm içinde basılmadı; motor durdu |

Başlık satırları program açılırken bir kez gönderilir. Bluetooth bağlantısı daha sonra kurulur. Bu yüzden telefonda başlık satırları görünmez.

### Bluetooth

Program klasik Bluetooth seri bağlantısını kullanır. Bu bağlantının adı SPP'dir (Serial Port Profile, seri port profili). Android telefondaki bir "Bluetooth seri terminal" uygulaması satırları metin olarak gösterir ve dosyaya kaydeder. iPhone'da klasik Bluetooth seri bağlantısı genel uygulamalara açık değildir (DOĞRULANMADI).

## YAP 1: şırınganın iç çapını ölç ve yaz

GEREKENLER
- M08-P05 ile aynı marka ve boyda boş bir şırınga (ölçüm için)
- kumpas, VS Code ve `firmware/m08-siringa-pompasi` klasörü
- süre: 15 dakika

1. Şırınganın pistonunu tamamen çıkar.
2. Kumpasın iç ölçüm çeneleriyle şırınganın ağzını ölç. Üç farklı yönde ölç.
3. Üç ölçümün ortalamasını al.
4. Şırınganın üstündeki etikette "20 mL" çizgisi ile "0" çizgisi arasındaki uzaklığı kumpasla ölç.
5. İç çapı bu uzaklıktan da hesapla: `D = kök(4 · 20 000 / (π · uzaklık_mm))`.
6. İki çapı karşılaştır.
7. `config.h` dosyasını aç. `SYRINGE_ID_MM` değerini ölçtüğün çapla değiştir.
8. `MICROSTEP` değerinin 16, `LEAD_MM` değerinin milinin adımı olduğunu denetle.
9. Dosyayı kaydet.

BAŞARI KONTROLÜ
- Ölçtüğün çap yazılıdır. Ondalık ayırıcı noktadır: `19.1`, virgül değildir.
- İki yöntemin farkı %1'den küçüktür. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. İki çap çok farklıysa ölçümü tekrarla. Hâlâ farklıysa çizgi yöntemini kullan (ÖNERİ). Şırınganın ağzı genelde biraz geniştir (DOĞRULANMADI).
2. Kumpasın iç çeneleri yoksa sadece çizgi yöntemini kullan.

NEDEN
- Çaptaki %1 hata hacimde yaklaşık %2 hata yapar (ders 8.1). Çap hesabın en önemli sayısıdır.
- Çizgi yöntemi şırınganın kendi ölçeğini kullanır. Ölçek çizgilerinin doğruluğu üreticiye bağlıdır (DOĞRULANMADI). Ders 8.4'teki terazi sınaması çapı son kez düzeltir.

## YAP 2: programı yükle

> UYARI: USB kablosu takılıyken pil anahtarı kapalı olsun.

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 8.2'de kurduğun model (şırınga takılı değil)
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Pil anahtarını kapat.
2. Şırıngayı yatağından çıkar.
3. VS Code'da "File > Open Folder" seç.
4. `firmware/m08-siringa-pompasi` klasörünü aç.
5. Alttaki çubukta onay işaretine (Build) tıkla.
6. USB kablosunu önce karta, sonra bilgisayara tak.
7. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
8. "SUCCESS" yazısını bekle.
9. Seri monitörü aç. Kartın `EN` (reset) düğmesine bas. İlk satırları oku.
10. Ekrana bak.
11. USB kablosunu önce bilgisayardan, sonra karttan çıkar.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar. Claude Code derledi (2026-12-15): RAM %13,8, Flash %36,1.
- Seri monitörde `# MODÜL 8 şırınga pompası modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sadece su.` satırı görünür.
- Seri monitörde `# siringa,20,mL,ic_cap,19.10,mm,adim_hacmi,89.538,nL` satırı görünür (çap 19,1 mm iken).
- Seri monitörde her saniye bir örnek satırı gelir. `durum` 0, `kalan_mL` -1'dir.
- Ekranda `10.0 mL/sa  20 mL`, `HAZIR`, `Verilen 0.000 mL` ve `Kalan ? (geri al)` satırları görünür.
- Ekranın altında `EĞİTİM MODELİ` ve `TANI İÇİN DEĞİL` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Ekran boşsa ekranın `VCC`, `GND`, `SDA` ve `SCL` kablolarını denetle.
3. Seri monitörde anlamsız karakterler varsa hızı 115200 yap.
4. `ham` sütunu hep aynı sayıysa veya 0 ise HX711'in `DT`, `SCK`, `VCC` ve `GND` kablolarını denetle.

NEDEN
- Bluetooth kütüphanesi büyüktür. Bu yüzden `platformio.ini` dosyası büyük program bölümü (`huge_app.csv`) seçer.
- USB ile sadece ESP32 çalışır. Motor pil anahtarı açık değilse dönmez. Bu yüzden hareket sınamaları Bluetooth ile yapılır.

## YAP 3: Bluetooth bağlantısını kur

GEREKENLER
- YAP 2'deki model (USB kablosu çıkarılmış)
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu bir bilgisayar
- süre: 15 dakika

1. Pil anahtarını aç.
2. Telefonda `Pompa-Egitim` cihazını eşleştir.
3. Terminal uygulamasında bu cihaza bağlan.
4. Gelen satırları 10 saniye izle.
5. HIZ + düğmesine bir kez basıp bırak.
6. HIZ − düğmesine bir kez basıp bırak.

BAŞARI KONTROLÜ
- Terminal "bağlandı" yazar.
- Her saniye bir satır gelir. Satırın ilk sütunu artar.
- Adım 5'ten sonra ekranda `11.0 mL/sa` yazar. Adım 6'dan sonra yeniden `10.0 mL/sa` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Cihaz listede yoksa pil anahtarını kapat. Anahtarı yeniden aç. Cihazı yeniden ara.
2. Satırlar bozuk karakterle geliyorsa terminalin satır sonu ayarını "CR+LF" yap.
3. Hız değişmiyorsa düğmenin pinini ve GND bağlantısını denetle (ders 8.2, YAP 5).

NEDEN
- Uzun sınamalarda (ders 8.4) pompa 30 dakika çalışır. Bluetooth kaydı, terazi okumalarını pompanın sayılarıyla karşılaştırmanı sağlar.
- Hız 10 mL/sa'in üstünde 1 mL/sa adımla, altında 0,1 mL/sa adımla değişir.

## YAP 4: motorun yönünü ve ARKA anahtarı sına

> UYARI: Bu adımda şırınga takılı olmasın. Elin pil anahtarının yanında olsun. İtici yanlış yöne gidip gövdeye dayanırsa pil anahtarını hemen kapat.

GEREKENLER
- YAP 3'teki model ve Bluetooth terminali
- süre: 15 dakika

1. Pil anahtarını kapat.
2. Mili elle çevirerek iticiyi gövdenin ortasına getir.
3. Pil anahtarını aç. Terminale yeniden bağlan.
4. HIZ − düğmesini 2 s basılı tut.
5. İticinin hangi yöne gittiğine bak.
6. İtici ARKA anahtara değince durmasını bekle.
7. Ekranın dördüncü satırını oku.

BAŞARI KONTROLÜ
- İtici motora doğru (geriye) gider. Ekranda `GERİ GİDİYOR` yazar.
- İtici ARKA anahtara değince durur. Terminalde `# ARKA_ANAHTAR,konum=0` satırı gelir.
- Ekranda `HAZIR` ve `Kalan 21.49 mL` yazar (`EMPTY_MM 75.0`, çap 19,1 mm iken).
- Motor düzgün döner. Titreme, tıklama veya adım kaçırma sesi yoktur.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. İtici ileri (şırınga yatağına doğru) giderse pil anahtarını kapat. `config.h` içinde `DIR_FORWARD` değerini 0 yap. Programı YAP 2'deki gibi yeniden yükle.
2. Motor titreyip dönmüyorsa pil anahtarını kapat. Sargı çiftlerini yeniden ölç (ders 8.2, YAP 11).
3. Motor adım kaçırıyorsa veya çok zayıfsa Vref'i biraz artır (ders 8.2, YAP 7). Bunun için kapağı açman gerekir. Önce pil anahtarını kapat.
4. İtici anahtara değdiği halde durmazsa pil anahtarını kapat. ARKA anahtarın `COM` ve `NO` kablolarını denetle.
5. Terminalde `# HATA,ARKA_ANAHTAR_YOK` gelirse anahtar basılmadı demektir. Kabloyu ve anahtarın yerini denetle.

NEDEN
- Program geri giderken sadece ARKA anahtarı denetler. Yön ters ise itici ileri gider ve ÖN anahtar bu yönde denetlenmez. Bu yüzden ilk sınama şırıngasız yapılır.
- ARKA anahtar konumun sıfırıdır. Program kalan hacmi bu sıfırdan sayar.
- Program ARKA anahtarı `EMPTY_MM + 20` mm (95 mm) içinde bulamazsa motoru durdurur. Bu, kopuk anahtar kablosuna karşı bir sınırdır.

## YAP 5: kuvvet sensörünün yönünü sına

> UYARI: Yük hücresine elle sadece hafifçe bas. 5 kg'dan büyük kuvvet uygulama.

GEREKENLER
- YAP 4'teki model ve Bluetooth terminali
- süre: 10 dakika

1. Yük hücresine dokunma. `ham` sütununu 5 saniye izle. Bir değer yaz.
2. Yük hücresinin boştaki ucuna parmağınla, pistonun iteceği yönde hafifçe bas.
3. Basılıyken `ham` sütununu oku.
4. Parmağını çek.

BAŞARI KONTROLÜ
- Dokunmadan `ham` değeri az değişir. Değişimin ne kadar olduğunu yaz.
- Basınca `ham` belirgin biçimde değişir. Parmağını çekince eski değere döner.
- Basınca `ham` artıyorsa `LOAD_SIGN 1` doğrudur.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Basınca `ham` azalıyorsa `config.h` içinde `LOAD_SIGN` değerini -1 yap. Programı YAP 6'dan sonra yüklersin.
2. `ham` hiç değişmiyorsa yük hücresinin dört kablosunu denetle (ders 8.2, YAP 14).
3. Dokunmadan `ham` çok oynuyorsa kabloları birbirine sar. Kabloları motor kablolarından uzak tut (ÖNERİ).

NEDEN
- Program kuvvetin artmasını tıkanma sayar. Kuvvet eksi görünürse tıkanma hiç bulunmaz.
- `ham` sütunu dara ve kalibrasyondan bağımsızdır. Bu yüzden yön sınaması için en temiz sayıdır.

## YAP 6: boş konumu (`EMPTY_MM`) ölç ve ÖN anahtarı ayarla

> UYARI: Mili elle çevirmeden önce pil anahtarını kapat.

GEREKENLER
- YAP 5'teki model
- boş bir şırınga (pistonu sonuna kadar itilmiş), kumpas, küçük tornavida
- süre: 20 dakika

1. Pil anahtarını aç. HIZ − düğmesini 2 s basılı tut. İticinin ARKA anahtarda durmasını bekle.
2. Pil anahtarını kapat.
3. Boş şırıngayı yatağına oturt. Pistonu sonuna kadar itilmiş olsun.
4. Kumpasla yük hücresinin boştaki ucu ile piston tablası arasındaki uzaklığı ölç. Bu sayı `EMPTY_MM` değeridir.
5. Mili elle çevir. Yük hücresi piston tablasına değene kadar iticiyi ilerlet.
6. ÖN anahtarın vidalarını gevşet. Anahtarı itici bloğa doğru kaydır. Kolu tık sesi verince dur.
7. Anahtarı yaklaşık 0,5 mm geri al (ÖNERİ). Vidaları sık.
8. Mili elle çevirerek iticiyi biraz geri al. Şırıngayı çıkar.
9. `config.h` içinde `EMPTY_MM` değerini ölçtüğün sayıyla değiştir.
10. Programı YAP 2'deki gibi yeniden yükle.

BAŞARI KONTROLÜ
- `EMPTY_MM` değeri yazılıdır. Ondalık ayırıcı noktadır.
- İtici boş şırınganın pistonuna değmeden hemen önce ÖN anahtar tık sesi verir.
- Yeni programla YAP 4'ün sonunda `Kalan` değeri `EMPTY_MM · alan / 1000` mL'dir.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Mil elle dönmüyorsa pil anahtarının kapalı olduğunu denetle. Motor açıkken mili tutar.
2. ÖN anahtar iticiye değmiyorsa anahtarın yatağını veya kolunu ayarla.

NEDEN
- ÖN anahtar şırınga boşalmadan hemen önce basılır. Motor aynı kesmede durur. Piston şırınganın dibine çarpmaz.
- Anahtar geç basılırsa piston dibe dayanır ve kuvvet hızla artar. O zaman 35 N sınırı motoru durdurur (`KUVVET SINIRI`). Bu ikinci bir korumadır.
- "Şırınga bitiyor" uyarısı `EMPTY_MM` ile hesaplanır. Yanlış değer uyarıyı erken veya geç verir.

## YAP 7: ilk su çalışması

> UYARI: Şırıngada sadece su olur. Hortum hiçbir zaman bir insana bağlanmaz. Hortumun ucu bardağa akar (B1 kural 5).

> UYARI: Motor çalışırken parmağını mile ve iticinin önüne sokma.

GEREKENLER
- YAP 6'daki model ve Bluetooth terminali (kayıt açık)
- ders 8.2, YAP 15'teki gibi doldurulmuş şırınga ve hortum, boş bardak
- süre: 20 dakika

1. Pil anahtarını aç. HIZ − düğmesini 2 s basılı tut. İticinin ARKA anahtarda durmasını bekle.
2. Su dolu şırıngayı yatağına oturt. Hortumun ucunu bardağa koy.
3. Ekranda hızın `10.0 mL/sa` olduğunu denetle.
4. BAŞLAT/DUR düğmesine bas. Bu sırada pistona ve yük hücresine dokunma.
5. İticinin pistona yaklaşmasını izle.
6. Temastan sonra hortumun ucundan su gelmesini izle.
7. Temastan 3 dakika sonra BAŞLAT/DUR düğmesine bas.

BAŞARI KONTROLÜ
- Adım 4'ten sonra ekranda `YAKLAŞ` yazar. Terminalde `# BASLAT,10.00,mL/sa,89.54,nL/adim,31.024,adim/s` satırı gelir.
- İtici pistona değince terminalde `# TEMAS` gelir. Ekranda `ÇALIŞIYOR` yazar.
- Hortumun ucundan su damlar.
- 3 dakikada `Verilen` yaklaşık 0,50 mL olur.
- Temastan 10 s sonra `P` değeri 0'a yakındır. Alarm gelmez.
- Adım 7'den sonra terminalde `# DUR` gelir. Ekranda `HAZIR` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. YAKLAŞ çok uzun sürerse bu normaldir. İtici 0,2 mm/s ile gider. 20 mm boşluk 100 s sürer. Bir dahaki sefere pistonu iticiye daha yakın yerleştir.
2. `ŞIRINGA YOK` alarmı gelirse itici 40 mm içinde temas bulmadı. BAŞLAT ile onayla. Pistonu yük hücresine yaklaştır. Pompayı yeniden başlat.
3. `SENSÖR YOK` alarmı gelirse HX711 kablolarını denetle.
4. Temas olmadan `ÇALIŞIYOR` yazıyorsa BAŞLAT anında pistona dokunmuş olabilirsin. Pompayı durdur. Pompayı yeniden başlat.
5. Hemen `KUVVET SINIRI` alarmı gelirse `LOAD_COUNTS_PER_N` değeri gerçek değerden çok küçük olabilir. Ders 8.4, YAP 1'deki kalibrasyonu önce yap.
6. Su gelmiyorsa hortumun klempinin açık olduğunu denetle.

NEDEN
- Dara BAŞLAT anında alınır. O anda pistona dokunursan dara yanlış olur.
- Bu çalışma, kalibrasyondan önce bütün zincirin çalıştığını gösterir: düğme, motor, mil, kuvvet sensörü, ekran ve Bluetooth.
- 10 mL/sa'de 3 dakikada 0,50 mL çıkar. Bu kısa bir sınamadır. Kabul ölçütü 30 dakikada sınanır (ders 8.4).
- Ekranda `ÇALIŞIYOR` yazması akış doğruluğunu kanıtlamaz. Ekran adımları sayar. Çıkan suyun hacmini ders 8.4'te terazi ile ölçersin.

## Ders özeti

**Zamanlayıcı kesmesi** · Ana döngü ekranı çizer ve Bluetooth satırı gönderir. Bu işler milisaniyelerce sürer. Kesme bu işlerden bağımsız olarak her 50 µs'de bir çalışır. Bu yüzden adım hızı sabit kalır.

**Sınır anahtarları** · Anahtarlar kesmenin içinde okunur. Anahtar basıldığı anda motor durur; o yöne bir adım bile atılmaz.

**Tıkanma bulucunun beklemesi** · İlk 5 s'de lastik ve hortum oturur ve kuvvet değişir. Sonraki 5 s'nin ortalaması taban olur. Bulucu kuvvetin tabandan artışına bakar. Böylece her şırınganın farklı sürtünmesi silinir.

**`Kalan ? (geri al)`** · Program iticinin konumunu bilmiyor demektir. HIZ − düğmesi 2 s basılı tutulunca itici ARKA anahtara döner. Program kalan hacmi ve "şırınga bitiyor" uyarısını ancak bundan sonra hesaplar.

**Dara** · Dara BAŞLAT anında alınır. O anda pistona dokunulursa dara yanlış olur. Kuvvet eksi görünür veya temas hemen kabul edilir.

Sonraki ders: [8.4 Terazi ile doğrula (kabul ölçütü)](04-dogrulama.md).

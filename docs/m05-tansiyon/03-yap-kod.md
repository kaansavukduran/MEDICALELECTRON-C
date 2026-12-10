# 5.3 · Programı yükle ve şişede ilk ölçümü yap

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste programı yüklersin. Programın nasıl çalıştığını öğrenirsin. Basınç ölçeğini bir referans manometreyle ayarlarsın. Sonra manşon şişeye sarılıyken ilk ölçümü yaparsın.

> UYARI: Bu dersin bütün adımlarında manşon sadece şişeye sarılıdır. Kola sarma.

> UYARI: Program yüklerken USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2, F8 K3)

> UYARI: Ölçek ayarlanmadan önce modelin gösterdiği basınç yanlış olabilir. Bu yüzden ilk şişirmeleri referans manometreyi izleyerek yap.

## Program nasıl çalışır

Program dosyaları:

| Dosya | Ne yapar |
|---|---|
| `firmware/m05-tansiyon/include/config.h` | değiştireceğin tek dosya: pinler, ölçek, hedef basınç, boşaltma hızı, Bluetooth adı |
| `firmware/m05-tansiyon/include/bp_math.h` | süzgeç, atım bulma, zarf, SYS/MAP/DIA hesabı ve güvenlik bekçisi |
| `firmware/m05-tansiyon/src/main.cpp` | sensörü okur, pompayı ve valfi sürer, ekrana ve Bluetooth'a yazar |

### Durum makinesi

Durum makinesi, programın her an bir "durumda" olduğu ve belirli olaylarla durumdan duruma geçtiği yapıdır. Bu programın altı durumu vardır. Numara, veri satırının `durum` sütununda görünür.

| No | Durum | Ekran yazısı | Pompa | Valf | Ne olur |
|---|---|---|---|---|---|
| 0 | IDLE (boşta) | Başlat: düğmeye bas | kapalı | açık | düğmeyi bekler |
| 1 | ZERO (sıfır ayarı) | Sıfır ayarı... | kapalı | açık | 1 s boyunca 40 örneğin ortalamasını alır; bu değer 0 mmHg olur |
| 2 | INFLATE (şişirme) | Şişiriliyor | açık | kapalı | hedef basınca kadar şişirir |
| 3 | DEFLATE (ölçüm) | Ölçülüyor: kıpırdama | kapalı | kısa açılır | basıncı `DEFLATE_RATE` hızıyla düşürür; atımları bulur |
| 4 | DONE (bitti) | SYS/DIA ve OAB, veya TEKRARLA | kapalı | açık | `END_MMHG` altında sonucu yazar |
| 5 | ABORT (durdu) | GÜVENLİK: BASINÇ, GÜVENLİK: SÜRE veya DURDURULDU | kapalı | açık | bekçi tetiklendi veya düğmeye basıldı |

OAB, ortalama arter basıncıdır (MAP). Ekranda "120/ 80  OAB  93" biçiminde görünür.

Düğme: boşta, bitti veya durdu durumunda ölçümü başlatır. Ölçüm sırasında ölçümü durdurur ve valfi açar.

### Güvenlik bekçisi

Bekçi, şişirme ve ölçüm durumlarında her örnekte (saniyede 40 kez) çalışır.

- Manşon basıncı 200 mmHg'ye ulaşırsa: pompa durur, valf açılır. Ekranda "GÜVENLİK: BASINÇ" yazar.
- Ölçüm 60 saniyeye ulaşırsa: pompa durur, valf açılır. Ekranda "GÜVENLİK: SÜRE" yazar.

Bu iki sınır `bp_math.h` içinde sabittir: `P_LIMIT = 200.0`, `T_LIMIT = 60.0`. `config.h` ile büyütülemez (B1 kural 6).

Ek sınır: `TARGET_MMHG` 180'den büyük yazılsa da program şişirmeyi 180 mmHg'de keser.

Süre, düğmeye basıldığı andan başlar. Sıfır ayarı da süreye dahildir.

### Kontrollü boşaltma

Ölçüm başında program bir hedef doğru çizer: `pStart − DEFLATE_RATE × geçen süre`. Her örnekte basıncı bu doğruyla karşılaştırır.

- Basınç doğrunun üstündeyse valf bir örnek süresince (25 ms) açılır.
- Basınç doğrunun altındaysa valf kapalı kalır.

Böylece basınç ortalama 3 mmHg/s hızla düşer. Valf çok kısa açıldığı için düşüş küçük basamaklarla olur.

### Salınım ve atım bulma

Bu adımlar `bp_math.h` içindedir. Ayrıntılı açıklama `notebooks/lib/bp_model.py` dosyasının başındadır.

1. Süzgeç: basınç önce 0,5 Hz yüksek geçiren, sonra 5 Hz alçak geçiren süzgeçten geçer (`HP_HZ`, `LP_HZ`). Her biri ikinci dereceden bir süzgeçtir (biquad). Sonuç salınımdır.
2. Öğrenme: ilk 1 s sayılmaz (`LEARN_S`). Süzgeç bu sürede oturur.
3. İzleyici: program salınımın yakın zamandaki en büyük değerini izler. Bu değer her örnekte 0,995 ile çarpılarak azalır (`TRACK_DECAY`). Yeni büyük bir değer gelince yükselir.
4. Atım: salınımda bir tepe, izleyicinin %35'inden büyükse (`THRESHOLD`) ve son atımdan en az 0,33 s sonra geldiyse (`REFRACTORY_S`) atımdır. 0,33 s, 180 atım/dk demektir.
5. Genlik: tepe ile önceki tepeden bu yana görülen en düşük değer arasındaki farktır. Program her atım için (manşon basıncı, genlik) çiftini saklar. En çok 160 atım saklanır (`MAX_BEATS`).
6. Zarf: genlikler beş noktalı kayan ortancayla yumuşatılır.
7. Hareket denetimi: bir genlik zarfın 2 katından ve en büyük zarfın yarısından büyükse sonuç "HAREKET - TEKRARLA" olur.
8. MAP: zarfın en büyük olduğu basınç. SYS: zarfın en büyüğün %55'ine indiği basınç. DIA: %85'ine indiği basınç (ders 5.1).
9. Geçerlilik: en az 8 atım, hareket yok, SYS ve DIA bulundu ve SYS > MAP > DIA. Değilse sonuç "GEÇERSİZ - TEKRARLA" olur.

### Veri satırları

`SEND_MODE 1` iken program her örnekte bir satır gönderir: saniyede 40 satır.

```
t_s,basinc_mmHg,salinim_mmHg,durum
12.475,168.92,0.004,3
```

Ölçüm bitince bir sonuç satırı gelir:

```
# SONUC,gecerli,120.1,95.2,79.1,51
```

Sıra: geçerlilik, SYS, MAP, DIA, atım sayısı. Geçerlilik `gecerli`, `hareket` veya `gecersiz` olur.

## YAP 1: programı yükle

> UYARI: USB kablosu takılıyken pil anahtarı kapalı olsun.

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 5.2'de kurduğun model (manşon şişede)
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Pil anahtarını kapat.
2. VS Code'da "File > Open Folder" seç.
3. `firmware/m05-tansiyon` klasörünü aç.
4. Alttaki çubukta onay işaretine (Build) tıkla.
5. USB kablosunu önce karta, sonra bilgisayara tak.
6. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
7. "SUCCESS" yazısını bekle.
8. Seri monitörü aç ve ilk satırları oku.
9. USB kablosunu bilgisayardan ve karttan çıkar.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar.
- Ekranda "Başlat: düğmeye bas" ve "EĞİTİM MODELİ / TANI İÇİN DEĞİL" yazısı görünür.
- Seri monitörde `t_s,basinc_mmHg,salinim_mmHg,durum` başlık satırı görünür.
- Pompa çalışmaz. (Pompa pil hattından beslenir ve pil anahtarı kapalıdır.)

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Ekran boşsa ekranın `VCC` ve `GND` kablolarını kontrol et.
3. Başlık satırını göremediysen kart üstündeki `EN` düğmesine bas. Program yeniden başlar.

NEDEN
- Bluetooth kütüphanesi büyüktür. Bu yüzden `platformio.ini` dosyası büyük program bölümü (`huge_app.csv`) seçer.
- Pompa ve valf sadece pil açıkken çalışır. Bu yüzden şişirme sınamaları pil ile ve Bluetooth ile yapılır.

## YAP 2: Bluetooth bağlantısını kur

GEREKENLER
- YAP 1'deki model
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 10 dakika

1. USB kablosunun takılı olmadığından emin ol.
2. Pil anahtarını aç.
3. Telefonda `Tansiyon-Egitim` cihazını eşleştir.
4. Terminal uygulamasında bu cihaza bağlan.

BAŞARI KONTROLÜ
- Terminal "bağlandı" yazar.
- Boşta iken satır gelmez. Satırlar ölçüm başlayınca gelir.

OLMAZSA
1. Cihaz listede yoksa pil anahtarını kapat, aç ve yeniden ara.
2. Adı değiştirmek istersen `config.h` içinde `BT_NAME` değerini değiştir.

NEDEN
- Manşon kola sarılınca USB kablosu takılı olmaz (B1 kural 2). Bu yüzden veriyi baştan Bluetooth ile almayı öğrenirsin.

## YAP 3: basınç ölçeğini ayarla

> UYARI: Manşon sadece şişeye sarılıdır. Referans manometre 200 mmHg'yi geçerse hemen düğmeye bas.

> UYARI: Programı yeniden yüklemeden önce pil anahtarını kapat. Sonra USB kablosunu tak.

GEREKENLER
- YAP 2'deki model, şişeye sarılı manşon
- referans manometre (ders 5.2, YAP 7'deki puarlı aneroid tansiyon aleti)
- M05-P07 setinden bir T parçası daha (T4)
- süre: 30 dakika

1. Pil anahtarını kapat.
2. Manşon hortumunu kutunun rakorundan çıkar.
3. T4'ü rakor ile manşon hortumunun arasına tak.
4. Referans manometrenin hortumunu T4'ün boş ağzına tak.
5. Puarın vidasını kapat.
6. `config.h` içinde `TARGET_MMHG` değerini `150.0` yap.
7. `config.h` içinde `DEFLATE_RATE` değerini `0.0` yap.
8. Programı YAP 1'deki gibi yükle.
9. USB kablosunu çıkar.
10. Pil anahtarını aç.
11. Düğmeye bas.
12. Şişirme sırasında referans manometreyi izle.
13. Ekranda "Ölçülüyor" yazısını bekle.
14. 5 saniye bekle.
15. Modelin ekranındaki basıncı ve referans manometreyi aynı anda oku.
16. İki değeri tabloya yaz.
17. Ekranda "GÜVENLİK: SÜRE" yazısını bekle.
18. Yeni ölçeği hesapla: `yeni COUNTS_PER_MMHG = eski değer × model değeri / referans değeri`.
19. Pil anahtarını kapat.
20. `config.h` içinde `COUNTS_PER_MMHG` değerini yeni değerle değiştir.
21. Adım 8–17'yi bir kez daha yap.

| Deneme | `COUNTS_PER_MMHG` | Model (mmHg) | Referans (mmHg) | Fark |
|---|---|---|---|---|
| 1 | 2600.0 | | | |
| 2 | | | | |

BAŞARI KONTROLÜ
- Deneme 2'de model ile referans arasındaki fark ±3 mmHg içindedir (ÖNERİ).
- Bekleme sırasında basınç sabit kalır. Yaklaşık 60. saniyede ekranda "GÜVENLİK: SÜRE" yazar ve manşon boşalır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Pompa çalışıyor ama ekrandaki basınç artmıyor veya eksiye gidiyorsa düğmeye bas. Sensör hortumu yanlış ağızda olabilir (ders 5.2, YAP 3).
2. Pompa hiç çalışmıyorsa sürücü kartının kanal 1 kablolarını ve 5 V beslemesini kontrol et.
3. Pompa çalışıyor ama basınç artmıyorsa valf kapanmıyordur. Kanal 2 kablolarını kontrol et.
4. Referans 200 mmHg'yi geçtiyse düğmeye bas. `COUNTS_PER_MMHG` çok büyüktür. Değeri yarıya indir ve yeniden dene.
5. Basınç bekleme sırasında hızla düşüyorsa hava kaçağı vardır. Ders 5.4, YAP 1'i önce yap.

NEDEN
- `COUNTS_PER_MMHG`, 1 mmHg basıncın kaç ham sayı yaptığını söyler. İlk değer 2600 bir tahmindir (DOĞRULANMADI). Sensör ve kart her parçada biraz farklıdır.
- İki nokta kullanılır. Birinci nokta sıfırdır: program her ölçümün başında sıfırı kendisi ölçer. İkinci nokta referans manometreyle okunan 150 mmHg civarıdır.
- Ölçek çok büyükse model basıncı düşük gösterir. Bu durumda pompa manşonu gerçekte daha yüksek basınca şişirir. Bu yüzden ölçek ayarı şişede ve referans manometreyle yapılır. Emniyet valfi de bu hataya karşı korur.
- `DEFLATE_RATE 0.0` iken hedef doğru düz kalır. Valf kapalı kalır ve basınç sabit durur. 60 s bekçisi ölçümü kendisi bitirir. Böylece süre bekçisini de donanımda görürsün.

## YAP 4: şişede tam bir ölçüm yap

> UYARI: Manşon sadece şişeye sarılıdır.

> UYARI: Programı yeniden yüklemeden önce pil anahtarını kapat. Sonra USB kablosunu tak.

GEREKENLER
- YAP 3'teki model ve Bluetooth terminali
- süre: 15 dakika

1. Pil anahtarını kapat.
2. Referans manometreyi ve T4'ü çıkar. Manşon hortumunu yeniden rakora tak.
3. `config.h` içinde `TARGET_MMHG` değerini `170.0` yap.
4. `config.h` içinde `DEFLATE_RATE` değerini `3.0` yap.
5. Programı YAP 1'deki gibi yükle.
6. USB kablosunu çıkar.
7. Pil anahtarını aç.
8. Telefonla `Tansiyon-Egitim` cihazına bağlan.
9. Düğmeye bas.
10. Ekrandaki durum yazılarını sırayla izle.
11. Ölçüm bitince ekrandaki sonucu ve terminaldeki `# SONUC` satırını oku.

BAŞARI KONTROLÜ
- Ekranda sırayla "Sıfır ayarı...", "Şişiriliyor", "Ölçülüyor: kıpırdama" yazar.
- Basınç yaklaşık 170 mmHg'ye çıkar ve yavaşça iner.
- Terminalde `durum` sütunu 1, 2, 3 ve sonra 4 olur.
- Ölçüm 60 s dolmadan biter.
- Sonuç büyük olasılıkla "GEÇERSİZ - TEKRARLA" olur. Şişenin nabzı yoktur.

OLMAZSA
1. Ekranda "GÜVENLİK: SÜRE" yazarsa şişirme süresini terminalden bul (`durum` 2 olan satırlar). Şişirme 15 s'den uzunsa hava kaçağını ders 5.4, YAP 1 ile denetle.
2. Kaçak yoksa ve şişirme yine uzunsa `TARGET_MMHG` değerini `160.0` yap (ÖNERİ). 170 mmHg'den 40 mmHg'ye 3 mmHg/s ile inmek tek başına yaklaşık 43 s sürer.
3. Basınç basamaklı değil de birden düşüyorsa valf çok hızlı boşaltıyor olabilir. Valfin hortumuna daha ince bir hortum parçası ekle (ÖNERİ).
4. Ekranda "GÜVENLİK: BASINÇ" yazarsa pil anahtarını kapat. Ölçeği YAP 3 ile yeniden ayarla.

NEDEN
- Şişede kalp atımı yoksa salınım da yoktur. Program çoğunlukla 8 atım bulamaz. Sonuç geçersiz olur.
- Şişede bir sayı çıkarsa bu sayı bir kan basıncı değildir. Pompa, valf ve masa titreşimi küçük salınımlar üretebilir. Program bunları atım sanmış olabilir. Bu, gerçek cihazların neden hareket ve gürültü denetimi yaptığını gösterir.
- Bu sınama, kola geçmeden önce durum makinesinin ve valf denetiminin doğru çalıştığını gösterir.

## Kendini sına

1. Programın altı durumunun adı nedir?
2. Güvenlik bekçisi hangi iki sınırı denetler?
3. `TARGET_MMHG` 250 yazılırsa pompa nerede durur?
4. Basınç hedef doğrunun üstündeyse program ne yapar?
5. Şişede yapılan ölçüm neden çoğunlukla geçersiz çıkar?

Cevap anahtarı
1. IDLE, ZERO, INFLATE, DEFLATE, DONE, ABORT.
2. 200 mmHg basınç ve 60 s süre.
3. 180 mmHg'de. Program hedefi 180'de keser. 200 mmHg bekçisi ve 250 mmHg emniyet valfi ayrıca korur.
4. Valfi bir örnek süresince (25 ms) açar.
5. Şişenin nabzı yoktur. Program en az 8 atım bulamaz.

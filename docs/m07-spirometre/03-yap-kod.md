# 7.3 · Programı yükle ve hesabı tanı

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste programı yüklersin. Programın sensörü nasıl okuduğunu, testi nasıl başlatıp bitirdiğini ve sonucu nasıl hesapladığını öğrenirsin. Veriyi Bluetooth ile alırsın. Sıfır ayarını ve akışın yönünü sınarsın.

> UYARI: Bu dersin hiçbir adımında ağızlık ağzına girmez. Boruya sadece ağzını değdirmeden, uzaktan üflersin.

> UYARI: Program yüklerken USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2, F8 K3)

> UYARI: Modelin sonucu ile kendine veya başkasına tanı koyma. Model tıbbi cihaz değildir (B1 kural 7).

## Program nasıl çalışır

Program dosyaları:

| Dosya | Ne yapar |
|---|---|
| `firmware/m07-spirometre/include/config.h` | değiştireceğin tek dosya: pinler, elek direnci, şırınga hacmi, oda değerleri, Bluetooth adı, gönderme kipi |
| `firmware/m07-spirometre/include/spiro_math.h` | hesap: akış, sıfır, hacim, başlangıç ve bitiş, PEF, t0, BEV, FEV1, FVC, kalite, BTPS, kalibrasyon |
| `firmware/m07-spirometre/src/main.cpp` | sensörü okur, düğmeleri izler, hesabı çalıştırır, ekrana ve Bluetooth'a yazar, kazancı kalıcı belleğe yazar |

Aynı hesap Python'da (`notebooks/lib/spiro_model.py`) ve JavaScript'te (`site/sim/spiro.js`) vardır. Adımların uzun açıklaması Python dosyasının başındadır.

### `config.h` içindeki sayılar

| Ad | Değer | Anlamı |
|---|---|---|
| `SDA_PIN`, `SCL_PIN` | 21, 22 | sensörün ve ekranın I2C hattı |
| `BUTTON_PIN` | 27 | TEST düğmesi (`D27`) |
| `CAL_PIN` | 14 | KALİBRASYON düğmesi (`D14`) |
| `SDP_ADDR` | 0x25 | sensörün I2C adresi (DOĞRULANMADI) |
| `I2C_HZ` | 400000 | I2C hattının hızı (400 kHz) |
| `SAMPLE_HZ` | 100 | saniyedeki örnek sayısı |
| `TUBE_R1` | 25.0 | elek direncinin doğrusal terimi (Pa·s/L; ÖNERİ) |
| `TUBE_R2` | 0.5 | elek direncinin karesel terimi (Pa·s²/L²; ÖNERİ); 0 yazarsan model doğrusal olur |
| `GAIN_START` | 1.0 | kalibrasyon yapılmadıysa kullanılan kazanç |
| `CAL_SYRINGE_L` | 3.0 | kalibrasyon şırıngasının hacmi (L) |
| `AMB_T_C` | 22.0 | oda ısısı (°C) |
| `AMB_HPA` | 1013.25 | hava basıncı (hPa) |
| `AMB_RH` | 50.0 | bağıl nem (%) |
| `BT_NAME` | `Spirometre-Egitim` | Bluetooth adı |
| `BT_ON` | 1 | 1: Bluetooth açık |
| `SEND_MODE` | 1 | 1: her örneği gönderir (100 satır/s); 0: sadece sonucu gönderir |

### Durumlar

Bir ölçüm dört durumdan geçer. Durumun numarası veri satırının son sütunundadır.

| No | Durum | Ne olur | Ne kadar sürer |
|---|---|---|---|
| 0 | SIFIR | sensörün sıfır kayması ölçülür; kimse üflemez | 0,5 s |
| 1 | BEKLE | model üflemenin başlamasını bekler | akış 0,2 L/s'yi geçene kadar, en çok 10 s |
| 2 | ÜFLE | akış ve hacim hesaplanır | düzlüğe kadar (1 s'de 25 mL'den az artış), en çok 15 s |
| 3 | BİTTİ | sonuçlar hesaplanır ve gösterilir | bir sonraki düğmeye kadar |

### Düğmeler

| Ne zaman | TEST (sol, `D27`) | KALİBRASYON (sağ, `D14`) |
|---|---|---|
| bekleme ekranında | test başlar | kalibrasyon başlar |
| ölçüm sürerken | ölçümü iptal eder | ölçümü iptal eder |
| test sonucu ekranında | yeni test başlar | kalibrasyon başlar |
| kalibrasyon sonucu ekranında | test başlar | yeni kazancı hesaplar ve kalıcı belleğe yazar; kazanç yazıldıktan sonra basarsan yeni kalibrasyon başlar |

Düğmeye kısa bas ve hemen bırak. Program bir basıştan sonra 0,4 s başka basış saymaz. Düğmeyi 0,4 s'den uzun basılı tutarsan program ikinci bir basış sayar. Bu ikinci basış yeni başlayan ölçümü iptal eder.

### Bir örnek nasıl işlenir

Program her 10 ms'de bir sensörü okur:

1. Sensör 9 bayt gönderir: basınç, sıcaklık ve ölçek. Her ikili bir denetim baytıyla gelir. Denetim baytı CRC-8 yöntemiyle hesaplanır (çokterim 0x31, başlangıç 0xFF; DOĞRULANMADI).
2. Basınç farkı = ham basınç / ölçek (Pa). Ölçek 500 Pa sürümünde 60'tır (DOĞRULANMADI).
3. Okuma başarısız olursa program önceki değeri kullanır.
4. SIFIR durumunda değer ortalamaya eklenir.
5. Sonraki durumlarda program sıfır kaymasını çıkarır ve elek denklemini çözer.
6. Akış = kazanç × elek denkleminin çözümü × BTPS.
7. Hacim = önceki hacim + iki akışın ortalaması × 0,01 s.

CRC (cyclic redundancy check): gelen baytlardan hesaplanan bir denetim sayısıdır. Sayı tutmazsa okuma bozuktur.

Ölçüm sürerken ekran yenilenmez. Ekran ve sensör aynı I2C hattını kullanır. Ekranı çizmek hattı birkaç milisaniye meşgul eder. Bu sırada örnek kaçabilir.

### BTPS ve kazanç

- BTPS çarpanı açılışta `AMB_T_C`, `AMB_HPA` ve `AMB_RH` değerlerinden bir kez hesaplanır. 22 °C, 1013,25 hPa ve %50 nemde 1,1055'tir. Ekranda `BTPS 1.105` yazar.
- Kalibrasyonda BTPS her zaman 1'dir. Şırıngadaki hava oda havasıdır.
- Kazanç kalıcı bellekte saklanır. Kalıcı bellek, güç kesilince silinmeyen bellek alanıdır. Program `Preferences` kütüphanesini kullanır (ad alanı `spiro`, anahtar `gain`).
- Kalıcı bellekte kazanç yoksa `GAIN_START` (1,0) kullanılır.
- Kazancı değiştirmek için kalibrasyonu yeniden yap (ders 7.4). Program kazancı 1'e döndüren bir düğme içermez.

### Ekran

| Ekran | Satırlar |
|---|---|
| bekleme | `TEST: sol düğme`, `KALİBRASYON: sağ`, `Kazanç 1.0000`, `BTPS 1.105` |
| test, SIFIR | `TEST`, `Sıfır ayarı...`, `Üfleme, bekle` |
| test, BEKLE ve ÜFLE | `TEST`, `Derin nefes al.`, `Hızlı ve güçlü üfle`, `Sonuna kadar üfle` |
| test sonucu | `FVC 3.99 FEV1 3.25`, `Oran 0.82 PEF 7.9`, `Test kabul edildi`, `L, L/s  süre 4.3 s` |
| geçersiz test | üçüncü satırda `YAVAŞ BAŞLANGIÇ` veya `ÖKSÜRÜK - TEKRARLA` |
| üfleme yok | `ÜFLEME YOK/ÇOK AZ`, `Tekrarla` |
| kalibrasyon, BEKLE ve ÜFLE | `KALİBRASYON 3 L`, `Şırıngayı bir kez`, `düzgün it` |
| kalibrasyon sonucu | `Hacim 3.012 L`, `Hata +0.4 % GEÇTİ`, `Ayar: sağ düğme`, `Kazanç 1.0000` |
| sensör bulunamadı | `SENSÖR YOK`, `Kabloları denetle` |

Her ekranın son iki satırı `EĞİTİM MODELİ` ve `TANI İÇİN DEĞİL`'dir (B1 kural 7). Bir satıra 21 harf sığar. Bu yüzden uyarı iki satırdadır.

Tablodaki sayılar örnektir.

### Veri satırları

Program Bluetooth'a ve seri porta aynı satırları gönderir.

| Satır | Ne zaman | Biçim |
|---|---|---|
| başlık | açılışta bir kez | `# MODÜL 7 spirometre modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL`, `# kazanc,<kazanç>,btps,<çarpan>`, `t_s,dp_Pa,akis_Ls,hacim_L,durum` |
| örnek | ölçüm sürerken, 100 satır/s (`SEND_MODE 1`) | `t_s,dp_Pa,akis_Ls,hacim_L,durum` |
| test sonucu | test bitince | `# SONUC,durum,fvc,fev1,oran,pef,bev,fet,bitis` |
| kalibrasyon sonucu | kalibrasyon bitince | `# KALIBRASYON,hacim,hata_yuzde,gecti/kaldi,kazanc` |
| yeni kazanç | kazanç yazılınca | `# YENI_KAZANC,<kazanç>` |

CSV (comma separated values): değerleri virgülle ayıran düz metin biçimi. Hesap tablosu programları bu biçimi açar.

Örnek satırının sütunları:

| Sütun | Anlamı |
|---|---|
| `t_s` | düğmeye basıştan bu yana geçen süre (s) |
| `dp_Pa` | sensörün okuduğu basınç farkı (Pa); sıfır kayması çıkarılmamıştır |
| `akis_Ls` | hesaplanan akış (L/s); kazanç ve BTPS uygulanmıştır |
| `hacim_L` | sıfırdan sonraki toplam hacim (L) |
| `durum` | 0 SIFIR, 1 BEKLE, 2 ÜFLE, 3 BİTTİ |

`# SONUC` satırının alanları:

| Alan | Anlamı |
|---|---|
| `durum` | `gecerli`, `yavas_baslangic`, `oksuruk` veya `az` (üfleme yok veya FVC 0,5 L'den küçük) |
| `fvc`, `fev1` | litre |
| `oran` | FEV1/FVC |
| `pef` | L/s |
| `bev` | litre |
| `fet` | t0'dan testin sonuna kadar geçen süre (s) |
| `bitis` | 1 düzlük, 2 süre sınırı (15 s), 3 üfleme başlamadı (10 s) |

Örnek (notebook'taki sentetik A kişisinin değerleri):

```
# SONUC,gecerli,3.988,3.251,0.815,7.91,0.071,4.29,1
```

Başlık satırları program açılırken bir kez gönderilir. Bluetooth bağlantısı daha sonra kurulur. Bu yüzden telefonda başlık satırları görünmez.

### Bluetooth

Program klasik Bluetooth seri bağlantısını kullanır. Bu bağlantının adı SPP'dir (Serial Port Profile, seri port profili). Android telefondaki bir "Bluetooth seri terminal" uygulaması satırları metin olarak gösterir ve dosyaya kaydeder. iPhone'da klasik Bluetooth seri bağlantısı genel uygulamalara açık değildir (DOĞRULANMADI). Android telefon veya prizden çıkarılmış bir dizüstü bilgisayar kullan.

## YAP 1: oda değerlerini yaz

GEREKENLER
- oda termometresi; varsa barometre ve nem ölçer (veya hava durumu uygulaması)
- VS Code ve `firmware/m07-spirometre` klasörü
- süre: 10 dakika

1. Modeli kullanacağın odanın ısısını ölç.
2. Odanın bağıl nemini ölç.
3. Hava basıncını öğren. Bilmiyorsan 1013.25 bırak.
4. VS Code'da `firmware/m07-spirometre/include/config.h` dosyasını aç.
5. `AMB_T_C` değerini oda ısısıyla değiştir.
6. `AMB_RH` değerini bağıl nemle değiştir.
7. `AMB_HPA` değerini hava basıncıyla değiştir.
8. Dosyayı kaydet.

BAŞARI KONTROLÜ
- Üç değer odanın değerleridir. Ondalık ayırıcı noktadır: `22.0`, virgül değildir.

OLMAZSA
1. Barometre yoksa basıncı 1013.25 bırak. Yüksek bir yerde yaşıyorsan hava basıncı daha düşüktür. Bu durumda hava durumu uygulamasındaki "yer basıncı" değerini kullan (ÖNERİ).

NEDEN
- BTPS çarpanı bu üç değerden hesaplanır (ders 7.1). %50 nemde çarpan 15 °C'de 1,138, 35 °C'de 1,043'tür. Fark yaklaşık %9'dur. Bu fark kabul sınırından (%5) büyüktür.
- Hava durumu uygulamaları basıncı çoğunlukla deniz seviyesine indirgenmiş olarak verir (DOĞRULANMADI). Yüksek yerde bu değer gerçek basınçtan büyüktür.

## YAP 2: programı yükle

> UYARI: USB kablosu takılıyken pil anahtarı kapalı olsun. Ağızlık ağzında olmasın.

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 7.2'de kurduğun model
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Pil anahtarını kapat.
2. VS Code'da "File > Open Folder" seç.
3. `firmware/m07-spirometre` klasörünü aç.
4. Alttaki çubukta onay işaretine (Build) tıkla.
5. USB kablosunu önce karta, sonra bilgisayara tak.
6. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
7. "SUCCESS" yazısını bekle.
8. Seri monitörü aç. Kartın `EN` (reset) düğmesine bas ve ilk satırları oku.
9. Ekrana bak.
10. USB kablosunu önce bilgisayardan, sonra karttan çıkar.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar. Claude Code derledi (2026-12-11): RAM %26,4, Flash %35,6.
- Seri monitörde `# MODÜL 7 spirometre modeli. EĞİTİM MODELİ – TANI İÇİN DEĞİL` satırı görünür.
- Seri monitörde `# kazanc,1.00000,btps,1.1055` satırı görünür (oda değerleri 22 °C, 1013,25 hPa, %50 iken).
- Ekranda `TEST: sol düğme`, `KALİBRASYON: sağ`, `Kazanç 1.0000` ve `BTPS` satırları görünür.
- Ekranın altında `EĞİTİM MODELİ` ve `TANI İÇİN DEĞİL` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Ekranda `SENSÖR YOK` yazıyorsa sensörün `SDA`, `SCL`, `VDD` ve `GND` kablolarını denetle. Sonra TEST düğmesine bas. Program sensörü yeniden arar.
3. `SENSÖR YOK` sürüyorsa sensörün adresini veri sayfasından denetle. Adres 0x25 değilse `config.h` içinde `SDP_ADDR` değerini değiştir.
4. Ekran boşsa ekranın `VCC`, `GND`, `SDA` ve `SCL` kablolarını denetle.
5. Seri monitörde anlamsız karakterler varsa hızı 115200 yap.

NEDEN
- Program açılışta sensöre sürekli ölçüm komutunu (0x3615) gönderir. Sensör yanıt vermezse ekranda `SENSÖR YOK` yazar. Bu, sensörün adresini ve kablosunu denetlemenin yoludur.
- Bluetooth kütüphanesi büyüktür. Bu yüzden `platformio.ini` dosyası büyük program bölümü (`huge_app.csv`) seçer.

## YAP 3: Bluetooth bağlantısını kur

> UYARI: Bu adımdan sonra USB kablosu takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

GEREKENLER
- YAP 2'deki model
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 15 dakika

1. USB kablosunun takılı olmadığından emin ol.
2. Pil anahtarını aç.
3. Telefonda `Spirometre-Egitim` cihazını eşleştir.
4. Terminal uygulamasında bu cihaza bağlan.
5. TEST düğmesine bas. Boruya üfleme.
6. Gelen satırları 12 saniye izle.

BAŞARI KONTROLÜ
- Terminal "bağlandı" yazar.
- TEST düğmesinden sonra saniyede 100 satır gelir. Satırın son sütunu önce `0`, sonra `1` olur.
- Yaklaşık 10,5 s sonra satırlar durur. `# SONUC,az,...,3` satırı gelir.
- Ekranda `ÜFLEME YOK/ÇOK AZ` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Cihaz listede yoksa pil anahtarını kapat, aç ve yeniden ara.
2. Satırlar çok hızlı akıyorsa ve telefon donuyorsa `config.h` içinde `SEND_MODE` değerini `0` yap. Pil anahtarını kapat ve programı YAP 2'deki gibi yeniden yükle. Bu kipte sadece `#` satırları gelir.
3. Satırlar bozuk karakterle geliyorsa terminalin satır sonu ayarını "CR+LF" yap.

NEDEN
- Ağızlık ağızdayken USB kablosu takılı olmaz (B1 kural 2). Bu yüzden veriyi baştan Bluetooth ile almayı öğrenirsin.
- Üfleme 10 s içinde başlamazsa test kendiliğinden biter. Sonuç `az`, bitiş nedeni `3`'tür.

## YAP 4: sıfırı ve akışın yönünü sına

> UYARI: Ağzını boruya veya filtreye değdirme. Boruya 10 cm uzaktan, hafifçe üfle.

GEREKENLER
- YAP 3'teki model ve Bluetooth terminali (kayıt açık)
- süre: 15 dakika

1. Boruyu masada kıpırdatmadan bırak.
2. TEST düğmesine bas. `durum` sütunu `0` iken boruya üfleme.
3. `durum` sütunu `1` olunca `dp_Pa` sütununu 3 saniye izle.
4. Filtre ucuna 10 cm uzaktan, hafifçe ve uzun üfle.
5. `akis_Ls` sütununun işaretine bak.
6. Test bitince ekrandaki sonucu oku.
7. Terminalin kaydını durdur.

BAŞARI KONTROLÜ
- Adım 3'te `dp_Pa` değeri sıfıra yakındır ve az değişir. Değerin ne kadar değiştiğini yaz.
- Adım 4'te `durum` sütunu `2` olur. `akis_Ls` artıdır. `hacim_L` artar.
- Test bitince ekranda bir sonuç veya `ÜFLEME YOK/ÇOK AZ` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Üfleyince `akis_Ls` eksi çıkıyorsa pil anahtarını kapat. İki hortumu sensörde yer değiştir.
2. Üfleyince `dp_Pa` hiç değişmiyorsa hortumların ezilmediğini ve ağızlara sıkı oturduğunu denetle.
3. `dp_Pa` boruya dokunmadan sürekli değişiyorsa kutunun bir pencere veya fan önünde olmadığını denetle.
4. `durum` sütunu `2` olmuyorsa daha güçlü üfle. Akış 0,2 L/s'yi geçmelidir.

NEDEN
- Sıfır ayarı sadece 0,5 s sürer. Bu sürede hava hareket ederse sıfır yanlış olur. 1 Pa'lık kayma FVC'yi 3,99 L yerine 4,58 L gösterir (ders 7.1).
- Model sadece artı akışı soluk verme sayar. Ters bağlı hortumlarda üfleme eksi akış olur ve test başlamaz.
- Uzaktan üfleme vücuda değmez. Bu yüzden bu sınama güvenlidir. Gerçek üfleme ders 7.4, YAP 5'tedir.

## Kendini sına

1. Bir ölçüm hangi dört durumdan geçer? Hangisinde üflememelisin?
2. Ölçüm sürerken ekran neden yenilenmez?
3. BTPS çarpanı ne zaman ve hangi değerlerden hesaplanır? Kalibrasyonda kaçtır?
4. `# SONUC` satırında bitiş nedeni 3 ise ne anlarsın?
5. Üfleyince `akis_Ls` eksi çıkarsa ne yaparsın? Neden?

Cevap anahtarı
1. SIFIR, BEKLE, ÜFLE, BİTTİ. SIFIR durumunda (ilk 0,5 s) üflememelisin.
2. Ekran ve sensör aynı I2C hattını kullanır. Ekranı çizmek hattı meşgul eder ve örnek kaçabilir.
3. Açılışta bir kez, `config.h` içindeki oda ısısı, hava basıncı ve bağıl nemden hesaplanır. Kalibrasyonda 1'dir.
4. TEST düğmesinden sonra 10 s içinde üfleme başlamadı.
5. Pil anahtarını kapatır ve iki hortumu sensörde yer değiştiririm. Ağız 1 (eleğin önü) sensörün `+` ağzına gitmelidir.

Sonraki ders: [7.4 Şırınga ile doğrula](04-dogrulama.md).

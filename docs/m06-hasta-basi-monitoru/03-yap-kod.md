# 6.3 · Programı yükle ve alarm motorunu tanı

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste programı yüklersin. Programın sensörleri nasıl okuduğunu ve alarm motorunun nasıl çalıştığını öğrenirsin. Veriyi Bluetooth ile telefona alırsın. Tansiyon değerini komutla yazarsın.

> UYARI: Bu dersin bütün adımlarında hiçbir sensör vücuda değmez. Elektrotları yapıştırma. Parmağını klipse koyma.

> UYARI: Program yüklerken USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2, F8 K3)

> UYARI: Bu modelin alarmına güvenerek hiç kimse izlenmez. Model tıbbi cihaz değildir (B1 kural 7).

## Program nasıl çalışır

Program dosyaları:

| Dosya | Ne yapar |
|---|---|
| `firmware/m06-monitor/include/config.h` | değiştireceğin tek dosya: pinler, ölçüm ayarları, akıllı kip, buzzer frekansı, Bluetooth adı, dalga gönderme |
| `firmware/m06-monitor/include/alarm_math.h` | alarm motoru: kurallar, eşikler, gecikme, histerezis, kilitleme, onay, yükseltme, ışık ve ses tablosu |
| `firmware/m06-monitor/src/main.cpp` | sensörleri okur, alarm motorunu saniyede bir çalıştırır, LED'i ve buzzer'ı sürer, ekrana ve Bluetooth'a yazar |
| `firmware/m01-atesolcer/include/ir_math.h` | ısı hesabı (MODÜL 1) |
| `firmware/m02-nabiz-oksimetre/include/ppg_math.h` | SpO2 ve nabız dalgası hesabı (MODÜL 2) |
| `firmware/m03-ekg/include/ecg_math.h` | EKG süzgeci ve kalp hızı hesabı (MODÜL 3) |

Program MODÜL 1, 2 ve 3'ün hesap dosyalarını kendi klasörlerinden okur. Bu yüzden `firmware/` klasörünü bütün olarak tut. Bir klasörü silersen program derlenmez.

### Kim ne sıklıkla çalışır

| İş | Sıklık | Not |
|---|---|---|
| EKG okuma | 250 Hz (`ECG_HZ`) | ayrı bir görevde çalışır; kalp hızı Pan-Tompkins yöntemiyle bulunur (MODÜL 3) |
| SpO2 sensörü okuma | 100 Hz (`PPG_HZ`) | sensörün kendi belleğinden toplu okunur (MODÜL 2) |
| Isı okuma | saniyede bir | dört okumanın ortalaması; ikinci I2C hattında |
| Alarm motoru (tık) | saniyede bir | `alarm_math.h` |
| LED ve buzzer | her döngüde | önceliğe göre yanıp söner ve bip verir |
| Ekran | yaklaşık 7 kez/s | 150 ms'de bir yeniden çizilir |

Görev: ESP32'nin iki işlemci çekirdeğinden birinde ayrı çalışan küçük programdır. EKG örnekleri bu yüzden kaçmaz.

### Değerler alarm motoruna nasıl girer

Her tıkta program sekiz sayı hazırlar. Sayı 0 ise "henüz değer yok" demektir. Değeri olmayan parametre için fizyolojik kural çalışmaz.

| Sayı | Nereden | 0 olduğu durum |
|---|---|---|
| kalp hızı | EKG, tam sayıya yuvarlanır | elektrot çıktı |
| SpO2 | MAX30102, tam sayıya yuvarlanır | parmak yok veya sensör okunmuyor |
| ısı | MLX90614, bir ondalığa yuvarlanır | sensör okunmuyor veya okuma 30 °C altında (`TEMP_MIN_VALID`) |
| SYS, DIA | `NIBP` komutu | komut yok, `NIBP 0 0` yazıldı veya değer 30 dakikadan eski (`NIBP_MAX_AGE_MIN`) |
| elektrot çıktı | AD8232 `LO+` veya `LO-` ucu HIGH | elektrotlar yerinde |
| prob çıktı | parmak yok veya MAX30102 okunmuyor | parmak yerinde |
| ısı okunmuyor | ısı 0 | ısı okunuyor |

Isı 30 °C altındaysa sensör deriye bakmıyor sayılır (ÖNERİ). Oda havası ve kutu duvarı bu değerin altındadır.

### Alarm motorunun bir tıkı

Motor her kural için dört bilgi saklar: koşulun art arda kaç tık sürdüğü, alarm durumu, kilit ve onay. Bir tıkta şunlar olur:

1. Onay istendiyse (düğme veya `ACK` komutu) bütün etkin alarmlar onaylanır. Kilitler açılır. Ses 120 s durur.
2. Her kural için koşul denetlenir. Alarm etkinse temizleme eşiği, değilse alarm eşiği kullanılır (histerezis).
3. Koşul art arda gecikme süresinden uzun sürerse alarm başlar.
4. YÜKSEK öncelikli alarm başlayınca kilitlenir.
5. Koşul biterse alarm biter. Kilitli alarm onaya kadar ekranda kalır.
6. ORTA öncelikli fizyolojik alarm 180 s onaylanmazsa YÜKSEK gösterilir (yükseltme).
7. Her gruptan en yüksek öncelikli alarm seçilir. Liste önceliğe göre dizilir.
8. Bu tıkta yeni bir alarm başladıysa ses duraklaması biter (ÖNERİ).

Gecikme sayımı: koşul gecikme + 1 tık sürünce alarm başlar. Örnek: gecikme 5 s ise prob 120. saniyede çıkınca alarm 125. saniyede başlar.

`config.h` içinde `SMART_ALARMS 0` yazarsan ham kip çalışır: gecikme 0, temizleme eşiği = alarm eşiği. Bu kip sadece alarm yorgunluğunu görmek içindir.

### Işık, ses ve ekran

| En yüksek öncelik | RGB LED | Buzzer | Ekrandaki alarm kutusu |
|---|---|---|---|
| YÜKSEK | kırmızı, 2,0 Hz yanıp söner | 8 s'de bir 10 darbe | yanıp söner |
| ORTA | sarı (kırmızı + yeşil), 0,6 Hz yanıp söner | 15 s'de bir 3 darbe | yanıp söner |
| DÜŞÜK | camgöbeği (yeşil + mavi), sürekli | 30 s'de bir 1 darbe | sürekli |
| alarm yok | sönük | sessiz | "Alarm yok" |

Bir darbe 150 ms sürer. İki darbe arasında 100 ms sessizlik vardır. Ses frekansı 2000 Hz'dir (`BUZZER_HZ`). Değerler DOĞRULANMADI (IEC 60601-1-8 metni okunmadı); tekrar aralıkları ÖNERİ'dir.

Öncelik yükselince yeni öncelik ses grubunu hemen başlatır. Ses durdurulmuşsa buzzer susar. LED ve ekran sürer.

Ekran düzeni:

```
NABIZ  78    SpO2  97
ISI 36.8     TA 122/78
[SpO2 ÇOK DÜŞÜK          ]   <- en yüksek öncelikli alarm
YÜKSEK +diğer   SES KAPALI
EĞİTİM MODELİ
TANI İÇİN DEĞİL
```

Değer yoksa `--` yazar. "+diğer", başka grupların da alarm verdiğini söyler. Bir satıra 21 harf sığar. Bu yüzden "EĞİTİM MODELİ – TANI İÇİN DEĞİL" uyarısı iki satırdadır (B1 kural 7).

### Veri satırları

Program Bluetooth'a ve seri porta aynı satırları gönderir. Satır türü ilk harften anlaşılır.

| Satır | Sıklık | Biçim |
|---|---|---|
| `V` | saniyede bir | `V,t_s,nabiz,spo2,isi,sys,dia,elektrot_cikti,prob_cikti,isi_cikti,oncelik,ses_durdu,alarmlar` |
| `W` | saniyede 50 (`SEND_WAVE 1` iken) | `W,ekg_mV,pleth` |
| `#` | olay olunca | açıklama ve komut yanıtı |

CSV (comma separated values): değerleri virgülle ayıran düz metin biçimi. Hesap tablosu programları bu biçimi açar.

`V` satırının sütunları:

| Sütun | Anlamı |
|---|---|
| `t_s` | açılıştan bu yana geçen tık (saniye) |
| `nabiz`, `spo2`, `isi`, `sys`, `dia` | alarm motoruna giren değerler; 0 = değer yok |
| `elektrot_cikti`, `prob_cikti`, `isi_cikti` | teknik bayrak: 1 = çıktı veya okunmuyor |
| `oncelik` | en yüksek öncelik: 0 yok, 1 DÜŞÜK, 2 ORTA, 3 YÜKSEK |
| `ses_durdu` | 1 = onaydan sonra ses duraklatıldı |
| `alarmlar` | ekrandaki alarmların kimlikleri, öncelik sırasıyla; kimlikler dik çizgi karakteriyle ayrılır |

Örnek (simülatörün "karışık" senaryosu, 349. saniye):

```
V,349,79,81,38.6,188,104,0,0,0,3,0,SPO2_COK_DUSUK|SYS_YUKSEK|ISI_YUKSEK
```

`W` satırında `ekg_mV` süzülmüş EKG'dir (milivolt). `pleth` nabız oksimetrenin dalgasıdır (pletismogram, birimsiz). Bu iki sütun canlı eğri çizmek içindir. Alarm hesabı bu sütunları kullanmaz.

Başlık satırları program açılırken bir kez gönderilir. Bluetooth bağlantısı daha sonra kurulur. Bu yüzden telefonda başlık satırları görünmez.

### Komutlar

Bluetooth terminalinden veya seri monitörden bir satır yazıp gönderirsin. Büyük veya küçük harf fark etmez.

| Komut | Ne yapar | Yanıt |
|---|---|---|
| `NIBP 122 78` | SYS 122, DIA 78 mmHg değerini yazar | `# NIBP alindi 122/78` |
| `NIBP 0 0` | tansiyon değerini siler | `# NIBP silindi` |
| `ACK` | onay düğmesiyle aynı işi yapar | yanıt yok; `ses_durdu` 1 olur |

Geçerli aralık: SYS 40–260 mmHg, DIA 20 mmHg ile SYS arasında. Aralık dışı değerde yanıt `# NIBP gecersiz: ornek NIBP 122 78` olur.

Neden komut: MODÜL 5 manşonu bu kutuya bağlanmaz. Manşonun pompası ve valfi ayrı güç ve ayrı güvenlik koruması ister (B1 kural 6). İki cihazı ayrı tutmak daha güvenlidir. Gerçek monitörde NIBP modülü monitörün içindedir.

### Bluetooth ve telefon: açık sorun

Program klasik Bluetooth seri bağlantısını kullanır. Bu bağlantının adı SPP'dir (Serial Port Profile, seri port profili). Telefon bu bağlantıyı bir "Bluetooth seri terminal" uygulamasıyla açar. Uygulama `V`, `W` ve `#` satırlarını metin olarak gösterir.

PLAN.md kabul ölçütü "telefon sayfasında canlı eğriler görünür" der. Bugünkü durum şöyledir:

- Simülatör sayfası (`site/sim/monitor.html`) telefonun tarayıcısında canlı EKG ve pletismogram eğrisi çizer. Bu eğriler sentetiktir. Modelden gelmez.
- Model `W` satırlarıyla gerçek dalgayı gönderir. Bir terminal uygulaması bu satırları metin olarak gösterir. Uygulamanın grafik çizip çizmediği uygulamaya göre değişir: DOĞRULANMADI.
- Bir web sayfası klasik Bluetooth'a bağlanamaz. Web Bluetooth, sadece BLE (Bluetooth Low Energy, düşük enerjili Bluetooth) cihazlarına bağlanır (tarayıcı desteği DOĞRULANMADI).
- iPhone'da klasik Bluetooth seri bağlantısı genel uygulamalara açık değildir (DOĞRULANMADI). Android telefon kullan.

ÖNERİ (sonraki sürüm): firmware'e BLE ile veri gönderme eklenir. Simülatör sayfası Web Bluetooth ile modele bağlanır ve gerçek eğriyi çizer. Bu iş yapılmadı.

## YAP 1: programı yükle

> UYARI: USB kablosu takılıyken pil anahtarı kapalı olsun. Hiçbir sensör vücuda değmesin.

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 6.2'de kurduğun model
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Pil anahtarını kapat.
2. VS Code'da "File > Open Folder" seç.
3. `firmware/m06-monitor` klasörünü aç.
4. Alttaki çubukta onay işaretine (Build) tıkla.
5. USB kablosunu önce karta, sonra bilgisayara tak.
6. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
7. "SUCCESS" yazısını bekle.
8. Seri monitörü aç ve ilk satırları oku.
9. 10 saniye bekle ve ekrana, LED'e ve buzzer'a bak.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar. Claude Code derledi (2026-12-11): RAM %14,5, Flash %36,7.
- Seri monitörde `# MODUL 6 - hasta basi monitoru. EGITIM MODELI - TANI ICIN DEGIL.` satırı görünür.
- Seri monitörde saniyede bir `V,` satırı ve çok sayıda `W,` satırı akar.
- Ekranda `NABIZ  --`, `SpO2  --`, `ISI  --` ve `TA --/--` yazar.
- Yaklaşık 6 s sonra ekranda "EKG ELEKTRODU ÇIKTI" ve "DÜŞÜK +diğer" yazar.
- RGB LED camgöbeği renkte sürekli yanar. Buzzer 30 s'de bir kısa bir bip verir.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Derleme `ecg_math.h` veya `ppg_math.h` bulunamadı derse `firmware/` klasörünü bütün olarak indir.
2. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
3. Ekran boşsa ekranın `VCC`, `GND`, `SDA` ve `SCL` kablolarını kontrol et.
4. LED camgöbeği değil de başka renkte yanıyorsa yeşil ve mavi kabloların yerini kontrol et (ders 6.2, YAP 4).
5. LED hiç yanmıyorsa veya ters renklerde yanıyorsa `LED_COMMON_ANODE` değerini değiştir ve yeniden yükle.
6. Buzzer sessizse artı bacağın `D25`'e gittiğini kontrol et. Aktif buzzer taktıysan pasif buzzer ile değiştir.

NEDEN
- Hiçbir sensör vücutta değil. Bu yüzden üç teknik alarm birlikte çalar: elektrot çıktı, prob çıktı, ısı okunmuyor. Üçü de DÜŞÜK önceliklidir.
- Teknik alarmların gecikmesi 5 s'dir. Bu yüzden alarm ilk tıkta değil, birkaç saniye sonra başlar.
- Bluetooth kütüphanesi büyüktür. Bu yüzden `platformio.ini` dosyası büyük program bölümü (`huge_app.csv`) seçer.

## YAP 2: Bluetooth bağlantısını kur

> UYARI: Bu adımdan sonra USB kablosu takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

GEREKENLER
- YAP 1'deki model
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 15 dakika

1. USB kablosunu bilgisayardan ve karttan çıkar.
2. Pil anahtarını aç.
3. Telefonda `Monitor-Egitim` cihazını eşleştir.
4. Terminal uygulamasında bu cihaza bağlan.
5. Gelen satırları 10 saniye izle.

BAŞARI KONTROLÜ
- Terminal "bağlandı" yazar.
- Saniyede bir `V,` satırı gelir. Satırın sonunda `EKG_ELEKTROT|SPO2_PROB|ISI_SENSOR` yazar.
- `V` satırında `oncelik` sütunu `1` olur.

OLMAZSA
1. Cihaz listede yoksa pil anahtarını kapat, aç ve yeniden ara.
2. `W` satırları `V` satırlarını görmeyi zorlaştırıyorsa `config.h` içinde `SEND_WAVE` değerini `0` yap. Pil anahtarını kapat ve programı YAP 1'deki gibi yeniden yükle.
3. Satırlar bozuk karakterle geliyorsa terminalin satır sonu ayarını "CR+LF" yap.
4. Adı değiştirmek istersen `config.h` içinde `BT_NAME` değerini değiştir.

NEDEN
- Elektrotlar veya klips vücuttayken USB kablosu takılı olmaz (B1 kural 2). Bu yüzden veriyi baştan Bluetooth ile almayı öğrenirsin.
- `W` satırları saniyede 50 satırdır. Telefon ekranı bu hıza yetişmeyebilir.

## YAP 3: tansiyon değerini komutla yaz

GEREKENLER
- YAP 2'deki model ve Bluetooth terminali
- süre: 15 dakika

1. Terminalde `NIBP 122 78` yaz ve gönder.
2. Ekranda `TA 122/78` yazısını gör.
3. `NIBP 190 100` yaz ve gönder.
4. Ekranı, LED'i ve buzzer'ı izle.
5. `NIBP 0 0` yaz ve gönder.
6. `NIBP 300 100` yaz ve gönder.

BAŞARI KONTROLÜ
- Adım 1'den sonra terminalde `# NIBP alindi 122/78` yazar.
- Adım 3'ten sonra bir saniye içinde ekranda "SİSTOLİK YÜKSEK" ve "ORTA +diğer" yazar.
- Adım 3'ten sonra LED sarı renkte yavaş yanıp söner. Buzzer 15 s'de bir 3 bip verir.
- Adım 5'ten sonra tansiyon alarmı kalkar. Ekranda `TA --/--` yazar. LED yine camgöbeği yanar.
- Adım 6'dan sonra terminalde `# NIBP gecersiz: ornek NIBP 122 78` yazar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Yanıt gelmiyorsa terminalin satır sonu gönderme ayarını aç ("LF" veya "CR+LF").
2. LED sarı yerine turuncu görünüyorsa bu normaldir. Kırmızı ve yeşil LED'in parlaklığı ürüne göre değişir.
3. LED sarı değil de kırmızı yanıyorsa yeşil bacağın kablosunu kontrol et.

NEDEN
- Tansiyon kuralının gecikmesi 0 s'dir. Yeni ölçüm hemen değerlendirilir.
- ORTA öncelik, ekrandaki DÜŞÜK teknik alarmların önüne geçer. Ekranın ilk satırı en yüksek önceliği gösterir.
- Bu değerler senin yazdığın sayılardır. Kimsenin kan basıncı değildir.

## YAP 4: canlı eğrileri telefonda gör

GEREKENLER
- telefon ve tarayıcı
- sitedeki "Hasta başı monitörü simülatörü" sayfası (`site/sim/monitor.html`)
- YAP 2'deki Bluetooth terminali
- süre: 10 dakika

1. Telefonun tarayıcısında simülatör sayfasını aç.
2. "Başlat" düğmesine bas.
3. EKG ve pletismogram eğrilerini izle.
4. Terminal uygulamasına dön ve `W,` satırlarını bul.

BAŞARI KONTROLÜ
- Simülatör sayfasında iki eğri soldan sağa akar. Sayfa telefonda yatay kaymaz.
- Terminalde `W,` satırları saniyede 50 kez gelir (`SEND_WAVE 1` iken).

OLMAZSA
1. Eğriler akmıyorsa sayfayı yenile.
2. `W,` satırı gelmiyorsa `config.h` içinde `SEND_WAVE` değerinin `1` olduğunu denetle.

NEDEN
- Simülatördeki eğriler sentetiktir. Modelin gerçek dalgası şimdilik sadece `W` satırlarında metin olarak gelir. Bu açık bir sorundur; bölüm "Bluetooth ve telefon: açık sorun" çözüm önerisini anlatır.

## Kendini sına

1. Alarm motoru saniyede kaç kez çalışır?
2. Elektrot çıkınca kalp hızı alarmı neden çalmaz?
3. `V` satırında `oncelik` sütunu 2 ise ne anlarsın?
4. Tansiyon değeri modele nasıl girer? Manşon neden bu kutuya bağlanmaz?
5. Bir web sayfası bu modelin Bluetooth bağlantısına neden doğrudan bağlanamaz?

Cevap anahtarı
1. Bir kez (1 Hz).
2. Elektrot çıkınca kalp hızı 0 (değer yok) olur. Değeri olmayan parametre için fizyolojik kural çalışmaz. Sadece "EKG ELEKTRODU ÇIKTI" teknik alarmı çalar.
3. En yüksek öncelik ORTA'dır.
4. `NIBP sys dia` komutuyla. Manşonun pompası ve valfi ayrı güç ve güvenlik koruması ister (B1 kural 6).
5. Model klasik Bluetooth seri bağlantısını (SPP) kullanır. Web Bluetooth sadece BLE cihazlarına bağlanır.

Sonraki ders: [6.4 Sına ve doğrula](04-dogrulama.md).

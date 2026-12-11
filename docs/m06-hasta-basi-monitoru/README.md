# MODÜL 6 · Hasta başı monitörü

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde hasta başı monitörü modeli yaparsın. Model MODÜL 1, 2 ve 3'ün sensörlerini tek kutuda ve tek ekranda birleştirir: vücut ısısı, SpO2 ve EKG'den kalp hızı. MODÜL 5'in tansiyon sonucunu komutla alır. Değerleri saniyede bir değerlendirir. Bir değer sınır dışına çıkınca üç öncelikten biriyle alarm verir: renkli ışık, yanıp sönme, bip sesi ve ekran yazısı.

Hastanedeki yeri: yoğun bakım (sanal hastane haritasında yoğun bakım odası). Monitör hastanın yaşamsal değerlerini sürekli izler.

Önkoşul: MODÜL 0, MODÜL 1–3 (sensörler ve hesaplar), MODÜL 5 (tansiyon değeri). Devre iskeleti aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Elektrotlar, parmak klipsi ve ısı sensörü vücuda değer veya yakın çalışır. Model sadece pil ile çalışır: en çok 2 adet 18650 hücre veya 4 adet AA pil. Sensörler vücuttayken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2). Veri Bluetooth ile gider.

> UYARI: Bu modelin alarmına güvenerek hiç kimse izlenmez. Model alarm verse de vermese de sonuçla kendine veya başkasına tanı koyma (B1 kural 7).

> UYARI: Tansiyon manşonu (MODÜL 5) bu kutuya bağlanmaz. Sistolik ve diyastolik değer `NIBP sys dia` komutuyla yazılır. Manşon kendi kutusunda, kendi güvenlik korumalarıyla kalır (B1 kural 6).

> UYARI: Alarmı sınamak için kendinde veya başkasında gerçek bir durum oluşturma. Bütün alarm sınamaları komutla ve sensörler vücuttan uzakken yapılır (ders 6.4).

Bu model vücuda akım veya enerji vermez. EKG kartının RLD ve elektrot denetim ölçüm akımı B1 kural 3 kapsamında değildir (F8 K4). SpO2 sensörünün ölçüm ışığı da kapsam dışıdır (F8 K1).

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 6.1 | Çok parametreli izleme ve alarm tasarımı | [01-alarm-tasarimi.md](01-alarm-tasarimi.md) | hayır |
| 6.2 | Devreyi tek kutuda kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 6.3 | Programı yükle ve alarm motorunu tanı | [03-yap-kod.md](03-yap-kod.md) | evet |
| 6.4 | Sına ve doğrula (kabul ölçütü) | [04-dogrulama.md](04-dogrulama.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 6.1'i oku. Sitedeki "Hasta başı monitörü simülatörü" sayfasını (`site/sim/monitor.html`) kullan. Notebook'u çalıştır.

Alışveriş listesi: `hardware/m06-hasta-basi-monitoru/bom.csv`. Kablo tablosu: `hardware/m06-hasta-basi-monitoru/wiring.md`. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 6 (`site/yap/m06.html`).

## a. KLİNİKTE

Hasta başı monitörü, hastanın yaşamsal değerlerini sürekli ölçen ve gösteren cihazdır. Yoğun bakımda, ameliyathanede, acil serviste ve uyanma odasında kullanılır. Hemşire ve hekim ekrana bakar. Monitör bir değer sınır dışına çıkınca alarm verir.

| Parametre | Kısaltma | Gerçek monitörde nasıl ölçülür | Bu modelde |
|---|---|---|---|
| EKG ve kalp hızı | EKG, HR | göğse yapışan 3–5 elektrot | AD8232, 3 elektrot (MODÜL 3) |
| Oksijen doygunluğu | SpO2 | parmak veya kulak probu | MAX30102 ve klips (MODÜL 2) |
| Kan basıncı | NIBP | kola sarılan manşon; belirli aralıklarla ölçer | komutla yazılır (MODÜL 5 ayrı kalır) |
| Vücut ısısı | ısı | deri veya iç ısı probu | MLX90614, kızılötesi (MODÜL 1) |
| Solunum sayısı | RR | EKG elektrotlarından göğüs empedansı | yok |
| İnvaziv basınç, karbondioksit | IBP, EtCO2 | atardamar kateteri, nefes gazı ölçümü | yok |

Empedans: bir dokunun alternatif akıma karşı direncidir. Göğüs her nefeste genişler ve empedans değişir.

Alarm, monitörün en önemli işlerinden biridir. Bir alarmın değeri, doğru kişiye doğru zamanda ulaşmasıdır. Çok sayıda gereksiz alarm personeli yorar. Yorgun personel gerçek alarmı geç duyabilir. Bu duruma alarm yorgunluğu denir.

Merkezi izleme: yoğun bakımda monitörler bir ağla hemşire istasyonundaki merkezi ekrana bağlanır. Bu model sadece Bluetooth ile tek bir telefona veri gönderir.

## b. FİZİK VE FİZYOLOJİ

Ölçüm ilkeleri önceki modüllerdedir: kızılötesi ışınım (MODÜL 1), fotopletismografi ve SpO2 (MODÜL 2), kalbin elektriği (MODÜL 3), osilometrik yöntem (MODÜL 5). Bu modülün yeni konusu alarm tasarımıdır. Ayrıntı ders 6.1'dedir. Özet:

- **Parametre**: monitörün ölçtüğü tek bir değer. Örnek: kalp hızı.
- **Tık**: alarm motorunun bir adımı. Bu modelde saniyede bir tık vardır.
- **Fizyolojik alarm**: hastanın değeri sınır dışındadır. **Teknik alarm**: cihaz doğru ölçemez (elektrot çıktı, prob çıktı, ısı okunmuyor).
- **Öncelik**: YÜKSEK, ORTA, DÜŞÜK. Öncelik ışığın rengini, yanıp sönme hızını ve bip sayısını belirler. Değerler IEC 60601-1-8'e göre DOĞRULANMADI.
- **Gecikme**: koşul bir süre kesintisiz sürmeden alarm başlamaz. Kısa kıpırdama alarm yapmaz. Bedeli: gerçek sorun da geç bildirilir.
- **Histerezis**: alarm bir eşikte başlar, daha güvenli başka bir eşikte biter. Örnek: SpO2 90'ın altında başlar, 92'nin üstünde biter.
- **Kilitleme**: YÜKSEK alarm, koşul bitse de onaya kadar ekranda kalır.
- **Onay**: düğme sesi 120 s durdurur. Işık ve yazı sürer. Onay sorunu çözmez.
- **Yükseltme**: 180 s onaylanmayan ORTA fizyolojik alarm YÜKSEK gösterilir (ÖNERİ).
- **Alarm yorgunluğu**: sentetik "sinirda" senaryosunda SpO2 eşiğin çevresinde salınır. Bir saatte ham kip 37, akıllı kip 0 alarm verir.

Bütün eşikler bu modelin eğitim seçimidir (ÖNERİ). Gerçek monitörde hekim eşikleri hastaya göre ayarlar.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek hasta başı monitörünün 3B modeli sanal hastanede, yoğun bakım odasındadır (`site/cihaz/monitor.html`). Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı, görevi ve eğitim modelindeki karşılığı görünür.

| Parça | Görev | Bu modeldeki karşılığı |
|---|---|---|
| Tekerlekli ayak ve direk | monitörü yatağın yanında tutar | yok; model masada durur |
| Kasa | elektroniği taşır | kutu tabanı ve şeffaf kapak |
| Ekran | eğrileri ve sayıları gösterir | C-P14 OLED ekran (sadece sayılar); eğriler simülatör sayfasında |
| Alarm ışığı | önceliği renkle gösterir | M06-P02 RGB LED |
| Hoparlör | alarm sesini verir | M06-P01 piezo buzzer |
| Ölçüm modülleri | EKG, SpO2 ve basınç ölçüm devreleri | M03-P01 EKG kartı, M02-P01 SpO2 sensörü, M01-P01 ısı sensörü; NIBP komutla |
| Güç kaynağı ve pil | elektrik kesilince izlemeyi sürdürür | C-P03 pil, C-P04 koruma kartı, C-P15 buck |
| Hasta kabloları | sensörleri monitöre bağlar | M03-P02 elektrot kablosu ve SpO2 sensörünün kabloları |
| Alarm onay tuşu (ekranda veya ön panelde) | sesi durdurur | M06-P03 onay düğmesi |

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 6.1 → 6.4. Ders 6.2'deki YAP adımları yapım atölyesinin "Montaj sırası" sekmesiyle aynı sıradadır. Eşleme tablosu ders 6.2'nin sonundadır.

Sınama sırası:

1. Simülatörde ve notebook'ta alarm davranışını öğren (ders 6.1).
2. Programı yükle; teknik alarmları ve tansiyon komutunu gör (ders 6.3).
3. Üç önceliği, onayı ve 120 s ses duraklamasını donanımda sına (ders 6.4, YAP 1–4).
4. Kendi değerlerini izle (isteğe bağlı; ders 6.4, YAP 6).

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m06-monitor/` | ESP32: EKG'yi 250 Hz, SpO2 sensörünü 100 Hz, ısıyı saniyede bir okur. Alarm motorunu saniyede bir çalıştırır. LED'i, buzzer'ı ve ekranı sürer. Bluetooth'a CSV satırı yazar. `NIBP` ve `ACK` komutlarını alır. |
| `firmware/m06-monitor/include/config.h` | Değiştireceğin tek dosya: pinler, ölçüm ayarları, `SMART_ALARMS`, `BUZZER_HZ`, `LED_COMMON_ANODE`, `BT_NAME`, `SEND_WAVE`. |
| `firmware/m06-monitor/include/alarm_math.h` | Alarm motoru: 14 kural, eşikler, gecikme, histerezis, kilitleme, onay, yükseltme, ışık ve ses tablosu. |
| `notebooks/m06-monitor.ipynb` | Python: kural tablosu, altı sentetik senaryo, zaman çizelgesi, alarm yorgunluğu (ham ve akıllı kip), kabul sınamaları, senin kaydın. |
| `notebooks/lib/alarm_model.py` | Python alarm motoru ve sentetik senaryolar. Kuralların açıklaması bu dosyanın başındadır. |
| `site/sim/monitor.html` | Tarayıcı simülatörü: canlı (sentetik) EKG ve pletismogram, değerler, üç öncelikli alarm, onay, akıllı ve ham kip, yorgunluk sayacı. Hesap `site/sim/alarm.js` dosyasındadır. |

Alarm motoru kısaca (sabitler `alarm_math.h` içindedir):

1. Her saniye sekiz sayı girer: kalp hızı, SpO2, ısı, SYS, DIA ve üç teknik bayrak. 0 = değer yok.
2. Sensörü çıkan veya değeri olmayan parametre için fizyolojik kural çalışmaz.
3. Koşul, gecikme süresinden uzun sürerse alarm başlar. Etkin alarm temizleme eşiğine dönünce biter.
4. YÜKSEK alarm kilitlenir. Onay kilidi açar ve sesi 120 s (`ACK_PAUSE_S`) durdurur.
5. Onaylanmayan ORTA fizyolojik alarm 180 s (`ESCALATE_S`) sonra YÜKSEK gösterilir.
6. Her gruptan en yüksek öncelikli alarm gösterilir. Yeni alarm ses duraklamasını bitirir.

Hesap üç dilde aynıdır: Python, JavaScript ve C++. `node tools/check-models.mjs` üçünü `site/sim/alarm-ref.json` tablosuyla karşılaştırır.

Bluetooth: model klasik Bluetooth seri bağlantısını (SPP) kullanır. Android telefondaki bir seri terminal uygulaması CSV satırlarını okur. Telefonda canlı eğri bugün sadece simülatör sayfasında, sentetik veriyle görünür. ÖNERİ: BLE (Bluetooth Low Energy) ve Web Bluetooth ile gerçek eğri. Ayrıntı: ders 6.3, "Bluetooth ve telefon: açık sorun".

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Eşikler sabit, modelin seçimi (ÖNERİ) | hekim eşikleri hastaya göre ayarlar; yetişkin, çocuk ve yenidoğan için ayrı varsayılan ayarlar |
| Renk, yanıp sönme ve ses değerleri DOĞRULANMADI | IEC 60601-1-8'e uygun ışık ve ses; ses örüntüsü ve ses düzeyi standartla belirlenir |
| Tek bir piezo buzzer, sabit ses düzeyi | ayarlı ses düzeyi; en düşük ses düzeyi sınırlıdır (değer DOĞRULANMADI) |
| Asistoli, ventriküler fibrilasyon ve ritim (aritmi) alarmı yok | ritim çözümlemesi; ölümcül ritim alarmları en yüksek önceliktedir |
| Kalp hızı sadece EKG'den | EKG, SpO2 ve invaziv basınç birlikte; biri bozulunca diğeri kullanılır |
| Tansiyon komutla yazılır | NIBP modülü monitörün içindedir; ayarlı aralıklarla kendiliğinden ölçer |
| Alarm motoru tek işlemcide | alarm sistemi için yedekli donanım; ana işlemci durursa ayrı bir devre alarm verir (cihaza göre değişir; DOĞRULANMADI) |
| Pil biterse model sessizce kapanır | pil azalınca teknik alarm; güç kesilince bile alarm verir |
| Klasik Bluetooth ile tek telefon | kablolu veya kablosuz ağla merkezi izleme; alarm hemşire çağrı sistemine iletilir |
| Gecikme ve histerezis sabit | akıllı alarm yöntemleri üreticiye göre değişir; klinik çalışmayla doğrulanır (DOĞRULANMADI) |
| Ekran 128 × 64 nokta, eğri yok | büyük renkli ekranda gerçek zamanlı eğriler, eğilim grafikleri ve alarm geçmişi |
| Alarm kaydı sadece telefondaki CSV dosyası | alarm ve olay günlüğü cihazda saklanır |
| Hasta izolasyonu ve elektromanyetik uyumluluk sınaması yok | IEC 60601-1 ve IEC 60601-1-2 sınamaları; defibrilasyona dayanıklı hasta girişleri |

## g. STANDART VE MEVZUAT

- **IEC 60601-1-8**: tıbbi elektrikli cihazlarda ve sistemlerde alarm sistemleri. Alarm önceliklerini, ışık rengini ve yanıp sönme hızını, ses örüntüsünü, ses duraklatma ve alarm kapatma işlemlerini tanımlar. Bu modelin değerleri bu standardın metniyle karşılaştırılmadı: DOĞRULANMADI. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-2-49**: çok parametreli hasta izleme cihazlarının özel güvenlik ve temel performansı. Güncel sürüm ve içerik ayrıntısı: DOĞRULANMADI.
- **IEC 60601-2-27**: EKG izleme cihazlarının özel güvenlik ve temel performansı (MODÜL 3). Güncel sürüm: DOĞRULANMADI.
- **ISO 80601-2-61**: nabız oksimetre donanımı (MODÜL 2).
- **ISO 80601-2-56**: klinik termometreler (MODÜL 1).
- **IEC 80601-2-30**: otomatik, invaziv olmayan tansiyon aletleri (MODÜL 5). Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1-2**: elektromanyetik uyumluluk. Güncel sürüm: DOĞRULANMADI.
- **AB MDR** (Avrupa Birliği Tıbbi Cihaz Tüzüğü) ve Türkiye'de **TİTCK** (Türkiye İlaç ve Tıbbi Cihaz Kurumu): hasta başı monitörü bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Neden: monitör, personelin hastayı görmediği anlarda hastayı izler. Alarm duyulmazsa veya yanlış öncelikte verilirse hasta zarar görebilir. Çok sayıda gereksiz alarm da personelin gerçek alarmı kaçırmasına yol açabilir. Standart, farklı üreticilerin alarmlarının aynı anlamı taşımasını ister.

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. Bu modelde üç öncelik seviyesi hangi ışık ve sesle verilir?
2. Gecikme ve histerezis alarm yorgunluğunu nasıl azaltır? Notebook'tan bir sayı ver.
3. Onay düğmesi neyi durdurur, neyi durdurmaz? Ses kaç saniye durur?
4. Elektrot çıkınca model hangi alarmı verir? Kalp hızı alarmı neden çalmaz?
5. Tansiyon manşonu neden bu kutuya bağlanmaz? SYS ve DIA modele nasıl girer?

Cevap anahtarı
1. YÜKSEK: kırmızı, 2,0 Hz, 8 s'de bir 10 darbe. ORTA: sarı, 0,6 Hz, 15 s'de bir 3 darbe. DÜŞÜK: camgöbeği, sürekli, 30 s'de bir 1 darbe. Değerler DOĞRULANMADI.
2. Gecikme kısa kıpırdamayı süzer. Histerezis eşik çevresindeki salınımı tek alarm yapar. "sinirda" senaryosunda bir saatte ham kip 37, akıllı kip 0 alarm verir.
3. Sesi durdurur. Işığı ve ekrandaki alarm yazısını durdurmaz. Ses 120 s durur. Yeni bir alarm başlarsa ses daha erken döner.
4. "EKG ELEKTRODU ÇIKTI" (DÜŞÜK). Kalp hızı 0 (değer yok) olur. Değeri olmayan parametre için fizyolojik kural çalışmaz.
5. Manşonun pompası ve valfi ayrı güç ve ayrı güvenlik koruması ister (B1 kural 6). Değer `NIBP sys dia` komutuyla Bluetooth'tan yazılır.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Üç öncelik seviyesinde alarm çalışır (yazılım) | GEÇTİ (Claude Code çalıştırdı, 2026-12-11): "karisik" senaryosunda DÜŞÜK 161. s, ORTA 260. s, YÜKSEK 349. s | `notebooks/m06-monitor.ipynb` bölüm 5: `Kabul ölçütünün yazılım bölümü geçti.` |
| Kilitleme, onay, teknik alarm ve yükseltme (yazılım; ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-11): kilit koşul bittikten sonra kalır; onaydan sonra ses tam 120 s durur; 3 s'lik prob çıkması alarm yapmaz; ORTA alarm 180 s'de YÜKSEK olur | `notebooks/m06-monitor.ipynb` bölüm 5 |
| Akıllı kip alarm sayısını azaltır (ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-11): "sinirda" 1 saat: ham 37, akıllı 0 alarm; "teknik" 10 dakika: ham 5, akıllı 3 | `notebooks/m06-monitor.ipynb` bölüm 4 |
| Telefon sayfasında canlı eğriler görünür | KISMEN: simülatör sayfası telefonda sentetik EKG ve pletismogram eğrisini canlı çizer. Modelin gerçek dalgasını çizen telefon sayfası yok (açık sorun; ÖNERİ: BLE ve Web Bluetooth) | `site/sim/monitor.html`; `node tools/smoke.mjs` (2026-12-11): sayfa 390 px ve 1280 px genişlikte konsol hatası ve yatay taşma olmadan açılır; ders 6.3 |
| Üç öncelik donanımda: DÜŞÜK (teknik), ORTA (`NIBP 190 100`), YÜKSEK (180 s yükseltme) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 6.4, YAP 1–3 |
| Onay düğmesi sesi 120 s durdurur; ışık sürer; yeni alarm sesi açar (donanım) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 6.4, YAP 4 |
| Model `V` ve `W` satırlarını Bluetooth ile telefona gönderir | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 6.3, YAP 2 ve YAP 4 |
| Kendi kaydında alarm sayısı (isteğe bağlı) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 6.4, YAP 7; `data/m06-hasta-basi-monitoru/kayit.csv` |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-11): RAM %14,5, Flash %36,7 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-11): `node tools/check-models.mjs` → "model denetimi geçti"; notebook bölüm 7: 6 senaryo, iki kip | `site/sim/alarm-ref.json` |

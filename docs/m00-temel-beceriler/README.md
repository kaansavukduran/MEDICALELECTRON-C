# MODÜL 0 · Temel beceriler ve sinyal işleme

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modül sonraki 16 modülün temelidir. Bu modülü atlama (PLAN.md Bölüm D).

Hastanedeki yeri: klinik mühendislik atölyesi (sanal hastane haritasında sağ öndeki oda).

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 0.1 | Elektriğin üç sayısı: voltaj, akım, direnç | [01-elektrik.md](01-elektrik.md) | evet (pil, LED) |
| 0.2 | Multimetre ile ölçme | [02-multimetre.md](02-multimetre.md) | evet |
| 0.3 | Lehim dersi | [03-lehim.md](03-lehim.md) | evet |
| 0.4 | ESP32'ye ilk program | [04-esp32-ilk-program.md](04-esp32-ilk-program.md) | evet |
| 0.5 | Python kurulumu ve ilk grafik | [05-python-kurulum.md](05-python-kurulum.md) | hayır |
| 0.6 | Sinyal işleme: örnekleme, gürültü, filtre, FFT | [06-sinyal-isleme.md](06-sinyal-isleme.md) | hayır |

Donanım almadan da öğrenebilirsin. 0.5 ve 0.6 derslerini yap. Sitedeki "Sinyal laboratuvarı" simülatörünü kullan.

Alışveriş listesi: `hardware/m00-temel-beceriler/bom.csv`. Kablo tablosu: `hardware/m00-temel-beceriler/wiring.md`.

## a. KLİNİKTE

Her hastanede bir **klinik mühendislik** (biyomedikal) birimi vardır. Bu birimdeki biyomedikal mühendis ve teknisyenler cihazları teslim alır, test eder, bakımını yapar ve onarır. Elektriksel güvenlik testini de bu ekip yapar.

Bu ekibin her gün kullandığı aletler bu modüldeki aletlerdir: multimetre, havya, osiloskop (sinyali ekranda çizen ölçüm aleti) ve bilgisayar.

## b. FİZİK VE FİZYOLOJİ

- Ohm yasası: V = I × R. Güç: P = V × I. (Ders 0.1)
- Örnekleme: Δt = 1 / fs. Nyquist kuralı: fs ≥ 2 × en yüksek frekans. (Ders 0.6)
- Vücut bir iletkendir. Kalp küçük akımlara duyarlıdır. Bu yüzden B1 güvenlik kuralları vardır. (Ders 0.1)
- Fizyolojik sinyaller yavaş ve küçüktür. Örnek: EKG yaklaşık 1 mV (milivolt: voltun binde biri) genliktedir ve önemli bilgisi yaklaşık 0,5–40 Hz aralığındadır. Şebeke gürültüsü 50 Hz'dir. Filtre bu yüzden gerekir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Şekil 0 (sanal hastane) bu modülün figürüdür. Figür sitenin ana sayfasındadır. Kaynak: `visuals/src/build-hastane.mjs`. Odanın üstüne gelince odanın adı ve modül numaraları görünür.

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 0.1 → 0.6.

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m00-ilk-program/` | ESP32: LED yakıp söndürür, potansiyometre voltajını 50 Hz ile örnekler ve seri porta yazar. |
| `notebooks/m00-sinyal.ipynb` | Python: sinüs üretir, gürültü ekler, üç filtre uygular, FFT çizer, kabul ölçütünü sayıyla kontrol eder. |
| `site/sim/sinyal.html` | Tarayıcı: notebook'taki hesabın aynısı, kaydırıcılarla. |

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| 12 bit ADC, 3,3 V aralık | 16–24 bit ADC, mikrovolt (voltun milyonda biri) çözünürlük |
| Breadboard ve jumper kablo | çok katmanlı baskılı devre kartı, ekranlı kablo |
| Yazılım filtresi | analog ön filtre + yazılım filtresi; filtre sınırları standartta yazılıdır |
| Pil ile yalıtım | izolasyon transformatörü ve optik yalıtım; kaçak akım ölçülür ve sınırlıdır |
| Hata olursa sen fark edersin | kendi kendini test eder, hata durumunda alarm verir |

## g. STANDART VE MEVZUAT

- **IEC 60601-1**: tıbbi elektrikli cihazlar için temel güvenlik ve temel performans standardı. Kaçak akım sınırları, yalıtım ve hasta bağlantısı kurallarını içerir. Bu depodaki B1 güvenlik kuralları bu standardın mantığını basit kurallara çevirir. Güncel sürüm ve değişiklikler: DOĞRULANMADI (MODÜL 16'da doğrulanır).
- **IEC 62353**: hastanede kullanımdaki cihazların periyodik elektriksel güvenlik testi. Klinik mühendislik birimi bu testi yapar. Sürüm: DOĞRULANMADI.

Bu depodaki modeller bu standartları karşılamaz. Modeller tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. Klinik mühendislik birimi hastanede ne yapar?
2. EKG sinyalinin önemli frekansları yaklaşık hangi aralıktadır? Şebeke gürültüsü bu aralığa göre nerededir?
3. Neden vücuda dokunan devre sadece pil ile çalışır?
4. fs = 500 Hz ise iki ölçüm arasında kaç milisaniye vardır?
5. Gerçek bir cihaz, bu modelden farklı olarak hasta güvenliği için hangi iki önlemi alır?

Cevap anahtarı
1. Cihazları teslim alır, test eder, bakımını ve onarımını yapar. Elektriksel güvenlik testini yapar.
2. Yaklaşık 0,5–40 Hz. Şebeke gürültüsü (50 Hz) bu aralığın hemen üstündedir. Çentik filtre bu yüzden kullanılır.
3. Pil şebekeden ayrıdır. Şebekede bir arıza olursa akım vücuda ulaşamaz.
4. 1 / 500 s = 2 ms.
5. İki örnek: izolasyon (transformatör veya optik yalıtım) ve ölçülen, sınırlı kaçak akım.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Okuyucu bir sinüs sinyalini Python'da üretir, gürültü ekler, filtreler ve grafiğini çizer | GEÇTİ (Claude Code çalıştırdı, 2026-12-10) | `notebooks/m00-sinyal.ipynb` son hücre: `KABUL ÖLÇÜTÜ GEÇTİ` |
| ESP32 ilk programı derlenir | DOĞRULANMADI: PlatformIO paket sunucusu bu oturumun ağında kapalıydı | `firmware/m00-ilk-program/` |
| LED yanar, multimetre ölçümü, lehim noktaları | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 0.1–0.4 BAŞARI KONTROLÜ |

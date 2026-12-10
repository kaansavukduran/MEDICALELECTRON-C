# MODÜL 3 · EKG

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde tek derivasyonlu (tek elektrot çiftli) bir EKG modeli yaparsın. Model kalbin cilde ulaşan çok küçük elektrik sinyalini yükseltir, süzer ve ekrana çizer. Pan-Tompkins algoritmasıyla her QRS'i bulur ve kalp hızını hesaplar.

Hastanedeki yeri: acil servis (sanal hastane haritasında acil odası). Aynı ilke yoğun bakımdaki hasta başı monitörün EKG kanalında çalışır.

Önkoşul: MODÜL 0 (özellikle ders 0.6: sinyal işleme), MODÜL 1 ve MODÜL 2. Devre iskeleti aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Bu model elektrotla vücuda bağlanır. Model sadece pil ile çalışır. Elektrotlar vücuttayken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2). Veri Bluetooth ile gider.

> UYARI: Kalp pili, implante defibrilatör veya başka bir implante elektronik cihazı olan kişi bu modeli kullanmaz (ÖNERİ: ihtiyat kuralı). Elektrodu yara veya tahriş olmuş cilde yapıştırma.

> UYARI: Model ritim yorumu yapmaz. Ekrandaki dalgayla kendine veya başkasına tanı koyma (B1 kural 7). Göğüs ağrısı, çarpıntı, baygınlık veya nefes darlığı varsa acil yardım (112) ara.

Elektrot akımı notu: AD8232 kartının sağ bacak sürücüsü (RLD) ve elektrot çıktı denetimi, ölçüm için çok küçük bir akım kullanır. Bu akım kart üstündeki dirençlerle sınırlıdır (değer: DOĞRULANMADI). Bu bir uyarım değildir. Karar: PLAN.md F8, K4. Kartın devresini değiştirme.

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 3.1 | Kalbin elektriği ve EKG dalgaları | [01-kalp-elektrigi.md](01-kalp-elektrigi.md) | hayır |
| 3.2 | Devreyi kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 3.3 | Programı yükle ve elektrotları tak | [03-yap-kod.md](03-yap-kod.md) | evet |
| 3.4 | P-QRS-T dalgasını gör ve kalp hızını doğrula (kabul ölçütü) | [04-dogrulama.md](04-dogrulama.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 3.1'i oku. Sitedeki "EKG simülatörü" sayfasını kullan. Notebook'u çalıştır.

Alışveriş listesi: `hardware/m03-ekg/bom.csv`. Kablo tablosu: `hardware/m03-ekg/wiring.md`.

## a. KLİNİKTE

EKG (elektrokardiyografi), kalbin elektriksel etkinliğini deri üstünden kaydeder. Acil serviste göğüs ağrısı olan hastada ilk yapılan tetkiklerdendir.

| Cihaz | Elektrot | Kullanım |
|---|---|---|
| 12 derivasyonlu EKG cihazı | 10 elektrot | kısa kayıt; ayrıntılı tanı (örnek: kalp krizi bulgusu) |
| Hasta başı monitör | 3 veya 5 elektrot | sürekli izlem; ritim ve kalp hızı alarmı |
| Holter | 3–7 elektrot | 24 saat veya daha uzun taşınabilir kayıt |
| Olay kaydedici, akıllı saat | 1 derivasyon | belirtisi olan anlarda kısa kayıt |

Bu model tek derivasyonludur. Hasta başı monitörün tek bir kanalına benzer.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 3.1'dedir. Özet:

- **Uyarı iletimi**: sinüs düğümü (SA düğüm) uyarıyı başlatır. Uyarı kulakçıklara, AV düğüme, His demetine ve Purkinje liflerine yayılır.
- **Depolarizasyon**: kas hücresinin içi elektrik olarak artıya döner ve hücre kasılır. **Repolarizasyon**: hücre eski durumuna döner.
- **P dalgası**: kulakçık depolarizasyonu. **QRS**: karıncık depolarizasyonu. **T dalgası**: karıncık repolarizasyonu.
- **Derivasyon**: iki elektrot arasındaki voltaj farkı. Derivasyon I: sol kol − sağ kol.
- **Boyut**: cilt üstündeki EKG yaklaşık 1 mV'tur. ESP32'nin ADC'si (analog-sayısal çevirici) bunu doğrudan ölçemez. Yaklaşık 1000 kat yükseltme gerekir.
- **Enstrümantasyon yükselteci**: iki girişin farkını yükseltir. İki girişte ortak olan voltajı (örnek: 50 Hz şebeke gürültüsü) bastırır. Bu özelliğin adı ortak mod bastırmadır (CMRR).
- **Sağ bacak sürücüsü (RLD)**: vücudun ortak voltajını ölçer ve ters işaretle geri verir. Ortak gürültü daha da azalır.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek taşınabilir EKG cihazının 3B modeli sanal hastanede, acil odasındadır. Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı ve görevi görünür.

| Parça | Görev |
|---|---|
| Elektrot kabloları | her elektrodun voltajını cihaza taşır; koruma dirençleri içerir |
| İzolasyon kartı | hastayı şebeke elektriğinden ayırır (yalıtım) |
| Analog ön uç | yükseltir, süzer, sayıya çevirir |
| Defibrilasyon koruması | hasta şok alırsa yüksek voltajın cihazı bozmasını önler |
| İşlemci | süzgeç, QRS bulma, ritim analizi, ölçümler |
| Ekran ve yazıcı | dalgayı gösterir, kâğıda basar (25 mm/s, 10 mm/mV) |
| Pil | taşınabilir kullanım |

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 3.1 → 3.4. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 3.

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m03-ekg/` | ESP32: AD8232 çıkışını 250 Hz okur, Pan-Tompkins ile QRS bulur, kalp hızını hesaplar, kayan EKG dalgasını ekrana çizer, CSV satırını seri porta ve Bluetooth'a gönderir. |
| `firmware/m03-ekg/include/config.h` | Değiştireceğin tek dosya: pinler, kart kazancı, çentik süzgeci, Bluetooth adı. |
| `firmware/m03-ekg/include/ecg_math.h` | Süzgeçler ve Pan-Tompkins. Bilgisayarda da test edilir. |
| `notebooks/m03-ekg.ipynb` | Python: EKG dalgaları, gürültü spektrumu, süzgeç yanıtı, Pan-Tompkins adımları, 98 kayıtlı kabul sınaması, MIT-BIH kaydı, senin kaydın. |
| `notebooks/lib/ecg_model.py` | Python hesap kütüphanesi. Algoritmanın açıklaması bu dosyanın başındadır. |
| `site/sim/ekg.html` | Tarayıcı simülatörü. Hesap `site/sim/ecg.js` dosyasındadır. |

Pan-Tompkins kısaca:

1. 5–15 Hz bant geçiren süzgeç: QRS enerjisini ayırır.
2. Türev ve kare: dik eğimi büyütür.
3. 150 ms kayan pencere: her QRS tek tümsek olur.
4. Uyarlamalı eşik: QRS tepe düzeyi (SPKI) ve gürültü tepe düzeyi (NPKI) izlenir. Eşik bu ikisinin arasındadır.
5. Kurallar: iki QRS arası en az 200 ms. Yakın ve yavaş eğimli tümsek T dalgasıdır. Uzun boşlukta daha düşük eşikle geri arama yapılır.

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| 1 derivasyon, 3 elektrot | 12 derivasyon, 10 elektrot; monitörde 3–5 elektrot |
| Pil ile çalışır; yalıtım pille sağlanır | şebekeye bağlı cihazda tıbbi sınıf yalıtım ve kaçak akım sınırları |
| Defibrilasyon koruması yok | hasta şok aldığında cihaz korunur ve kısa sürede kayda döner |
| Ritim yorumu yok | ritim analizi, ölçümler (PR, QRS, QT), alarm |
| Kalp pili algılama yok | kalp pili darbesini algılar ve işaretler |
| 12 bit ADC, 250 Hz | yüksek çözünürlüklü ADC, genellikle 500 Hz veya üstü (DOĞRULANMADI: cihaza göre değişir) |
| Kalibrasyon yok | 1 mV kalibrasyon darbesi; standart kâğıt hızı ve kazanç |

## g. STANDART VE MEVZUAT

- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Hasta bağlantılı kısımlar için kaçak akım sınırları içerir. Sayısal sınırlar: DOĞRULANMADI.
- **IEC 60601-2-27**: EKG izleme cihazlarının (monitör) özel güvenlik ve temel performansı. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-2-25**: tanı amaçlı EKG cihazları (12 derivasyon). Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-2-47**: ambulatuvar (Holter) EKG sistemleri. Güncel sürüm: DOĞRULANMADI.
- **AB MDR** ve Türkiye'de **TİTCK**: EKG cihazı bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. Cilt üstündeki EKG neden yükseltilmeden ESP32'ye verilemez?
2. Enstrümantasyon yükselteci 50 Hz gürültüyü nasıl azaltır?
3. Pan-Tompkins neden 5–15 Hz bandını kullanır?
4. Ekrandaki süzgeç neden 0,5 Hz'den başlar? 5 Hz'den başlasa ne olur?
5. Elektrotlar vücuttayken neden USB kablosu bilgisayara takılı olmaz?

Cevap anahtarı
1. Sinyal yaklaşık 1 mV'tur. ESP32 ADC'sinin bir adımı yaklaşık 0,8 mV'tur (3,3 V / 4096). Sinyal birkaç adımda kaybolur.
2. 50 Hz gürültü iki elektrotta neredeyse aynıdır (ortak mod). Yükselteç sadece farkı yükseltir. Ortak kısım bastırılır.
3. QRS enerjisi en çok bu banttadır. P ve T dalgası daha yavaştır (5 Hz altı). Kas gürültüsü ve 50 Hz daha hızlıdır (15 Hz üstü).
4. 0,5 Hz, taban kaymasını siler ama P ve T dalgasını korur. 5 Hz'den başlasa P ve T dalgası kaybolur ve dalga şekli bozulur.
5. Dizüstü veya masaüstü bilgisayarın şarj aleti şebekeye bağlıdır. Bir arıza olursa şebeke voltajı kablo üstünden elektrotlara ulaşabilir. Pil bu yolu tamamen keser.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Kod kalp hızını hesaplar (yazılım tarafı: 98 sentetik kayıt; Se %100, PPV %100; düzenli ritimde hata ±2 atım/dk) | GEÇTİ (Claude Code çalıştırdı, 2026-12-10): en büyük hata 1,9 atım/dk | `notebooks/m03-ekg.ipynb` bölüm 5: `Kabul ölçütü (yazılım): GEÇTİ` |
| Ekranda P-QRS-T dalgası görünür | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 3.4, `data/m03-ekg/kayit.csv` |
| Model kalp hızı, elle sayılan nabızla ±5 atım/dk içinde (ÖNERİ: ek ölçüt) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 3.4 |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-10): RAM %14,4, Flash %36,0 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-10) | `node tools/check-models.mjs` |

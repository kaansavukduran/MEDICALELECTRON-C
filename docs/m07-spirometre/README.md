# MODÜL 7 · Spirometre

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde bir spirometre modeli yaparsın. Spirometre, kişinin akciğerinden hızla üflediği havanın hacmini ve akışını ölçen cihazdır. Model elekli bir akış borusu, bir diferansiyel basınç sensörü ve tek kullanımlık bir ağızlık filtresi kullanır. Model FVC, FEV1, FEV1/FVC ve PEF değerlerini hesaplar. Hacmi bilinen bir şırıngayla kalibre edilir.

Hastanedeki yeri: solunum laboratuvarı (sanal hastane haritasında solunum odası).

Önkoşul: MODÜL 0 (elektrik, multimetre, ESP32'ye program yükleme, Python). Devre iskeleti önceki modüllerle aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Ağızlık ağzındayken model sadece pil ile çalışır: en çok 2 adet 18650 hücre veya 4 adet AA pil. Ağızlık ağızdayken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2). Veri Bluetooth ile gider.

> UYARI: Her kişi yeni, tek kullanımlık ağızlık filtresi kullanır. Filtre olmadan üfleme. Filtreyi başka biriyle paylaşma.

> UYARI: Zorlu üfleme baş dönmesi yapabilir. Otururken üfle. Başın dönerse, göğsün ağrırsa veya nefesin daralırsa üflemeyi hemen bırak.

> UYARI: Modelin sonucu ile kendine veya başkasına tanı koyma (B1 kural 7). Bu model referans değer kullanmaz ve sonucu yorumlamaz.

Bu model vücuda akım veya enerji vermez. Kişi sadece boruya üfler. Model havayı itmez ve emmez.

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 7.1 | Pnömotakograf: akış, hacim ve spirometri değerleri | [01-pnomotakograf.md](01-pnomotakograf.md) | hayır |
| 7.2 | Devreyi ve akış borusunu kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 7.3 | Programı yükle ve hesabı tanı | [03-yap-kod.md](03-yap-kod.md) | evet |
| 7.4 | Şırınga ile doğrula (kabul ölçütü) | [04-dogrulama.md](04-dogrulama.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 7.1'i oku. Sitedeki "Spirometre simülatörü" sayfasını (`site/sim/spirometre.html`) kullan. Notebook'u (`notebooks/m07-spirometre.ipynb`) çalıştır.

Alışveriş listesi: `hardware/m07-spirometre/bom.csv`. Kablo tablosu: `hardware/m07-spirometre/wiring.md`. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 7 (`site/yap/m07.html`).

## a. KLİNİKTE

Spirometri, en sık yapılan solunum fonksiyon testidir. Solunum fonksiyon testi, akciğerin havayı ne kadar ve ne hızla taşıdığını ölçen testlerin genel adıdır. Test göğüs hastalıkları polikliniğinde, solunum laboratuvarında, iş sağlığı biriminde ve ameliyat öncesi değerlendirmede yapılır.

Testi genelde eğitimli bir teknisyen veya hemşire yaptırır. Sonucu hekim yorumlar. Hekim sonucu kişinin yaşına, boyuna, cinsiyetine ve kökenine göre hesaplanan referans değerlerle karşılaştırır.

Testin akışı:

1. Kişi oturur. Burnuna bir burun klipsi takılır. Böylece hava burundan kaçmaz.
2. Kişi ağızlığı dudaklarıyla sıkıca kavrar.
3. Kişi olabildiği kadar derin nefes alır.
4. Kişi havayı olabildiği kadar hızlı ve güçlü, sonuna kadar boruya verir. Bu harekete zorlu soluk verme denir.
5. Teknisyen kişiyi sesle cesaretlendirir. Test en az üç kez tekrarlanır. En iyi sonuçlar seçilir.

Testin sonucu kişinin çabasına bağlıdır. Bu yüzden cihaz her testin kalitesini denetler. Yavaş başlayan veya öksürükle kesilen test geçersizdir.

Bu modelin değerleri:

| Değer | Tam adı | Birim | Anlamı |
|---|---|---|---|
| FVC | zorlu vital kapasite (forced vital capacity) | L | derin bir nefesten sonra hızlı ve sonuna kadar verilen havanın hacmi |
| FEV1 | birinci saniyedeki zorlu ekspirasyon hacmi | L | zorlu soluk vermenin ilk 1 saniyesinde verilen hacim |
| FEV1/FVC | FEV1'in FVC'ye oranı | oran | havanın ne kadarının ilk saniyede çıktığı |
| PEF | tepe ekspirasyon akışı (peak expiratory flow) | L/s | üflemedeki en büyük akış |

Ekspirasyon: soluk verme. İnspirasyon: soluk alma. Bu model sadece ekspirasyonu ölçer.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 7.1'dedir. Özet:

- **Pnömotakograf**: akışı ölçen boru. Borunun ortasında ince bir elek vardır. Hava akınca eleğin iki yanında küçük bir basınç farkı (dp) oluşur.
- **Elek denklemi**: `dp = R1 · Q + R2 · Q · |Q|`. Q akıştır (L/s). Bu modelde R1 = 25 Pa·s/L, R2 = 0,5 Pa·s²/L² (tasarım değeri, ÖNERİ). Pa (pascal) basınç birimidir.
- **Hacim**: akışın zamanla toplamıdır (integral). Model saniyede 100 örnek alır ve akışları toplar.
- **Sıfır kayması**: sensör akış yokken bile küçük bir değer okur. Model bu değeri her testten önce 0,5 s ölçer ve çıkarır. Sadece 1 Pa kayma FVC'yi 3,99 L yerine 4,58 L gösterir.
- **Geri ekstrapolasyon**: FEV1'in saydığı sıfır anı (t0), hacim-zaman eğrisine çizilen teğetle bulunur. t0'da zaten verilmiş hacme **BEV** (geri ekstrapolasyon hacmi) denir. BEV büyükse başlangıç yavaştır ve test geçersizdir.
- **BTPS düzeltmesi**: akciğerdeki hava 37 °C ve nemlidir. Sensörde soğur ve az yer kaplar. 22 °C, 1013,25 hPa ve %50 nemde çarpan 1,1055'tir.
- **Karesel model**: R2 terimi büyük akışta önemlidir. R2'siz (doğrusal) model kalibrasyondan sonra bile hızlı ve yavaş şırınga itişinde ±%5 dışına çıkar. Karesel model dört hızda da ±%5 içindedir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek el tipi spirometrenin 3B modeli sanal hastanede, solunum laboratuvarındadır (`site/cihaz/spirometre.html`). Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı, görevi ve yapım bilgisi görünür.

| Parça | Görev | Bu modeldeki karşılığı |
|---|---|---|
| Gövde ve ön kapak | kartı, pili ve ekranı taşır; boruyu üstünde tutar | kutu tabanı ve şeffaf kapak |
| Ekran | sonucu ve eğrileri gösterir | C-P14 OLED ekran (sadece sayılar); eğriler simülatör sayfasında ve notebook'ta |
| Kart | basınç farkını akışa ve hacme çevirir | C-P01 ESP32 |
| Pil | cihazı besler | C-P03 pil, C-P04 koruma kartı, C-P15 buck |
| Basınç sensörü | eleğin iki yanındaki basınç farkını ölçer | M07-P02 SDP810-500Pa ve iki ince hortum |
| Akış borusu ve elek | akışı küçük bir basınç farkına çevirir | M07-P01 3B baskı akış borusu |
| Ağızlık filtresi | kişiler arası bulaşmayı önler | M07-P03 tek kullanımlık filtre ve ağızlık |
| Tuşlar | testi ve kalibrasyonu başlatır | M07-P04 TEST ve M07-P05 KALİBRASYON düğmesi |

Gerçek spirometrelerde başka akış ölçerler de vardır: türbin, ultrason ve sıcak tel. Ayrıntı ders 7.1'dedir.

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 7.1 → 7.4. Ders 7.2'deki YAP adımları yapım atölyesinin "Montaj sırası" sekmesiyle aynı sıradadır. Eşleme tablosu ders 7.2'nin sonundadır.

Sınama sırası:

1. Simülatörde ve notebook'ta akış, hacim ve kalibrasyonu öğren (ders 7.1).
2. Devreyi ve akış borusunu kur (ders 7.2).
3. Programı yükle. Sensörü, sıfır ayarını ve akışın yönünü denetle (ders 7.3).
4. 3 L şırıngayla kalibre et. Üç itiş hızında ±%5 kabulünü sına (ders 7.4, YAP 1–4).
5. Kendi üflemeni ölç (isteğe bağlı; ders 7.4, YAP 5).

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m07-spirometre/` | ESP32: sensörü saniyede 100 kez okur. Sıfırı alır, akışı ve hacmi hesaplar, testi başlatır ve bitirir. Sonucu ekrana ve Bluetooth'a yazar. Şırınga kalibrasyonunu yapar ve kazancı kalıcı belleğe yazar. |
| `firmware/m07-spirometre/include/config.h` | Değiştireceğin tek dosya: pinler, elek direnci (`TUBE_R1`, `TUBE_R2`), şırınga hacmi, oda ısısı, basınç ve nem, Bluetooth adı, gönderme kipi. |
| `firmware/m07-spirometre/include/spiro_math.h` | Hesap: akış, sıfır, hacim, başlangıç ve bitiş, PEF, t0, BEV, FEV1, FVC, kalite denetimi, BTPS, kalibrasyon. |
| `notebooks/m07-spirometre.ipynb` | Python: elek denklemi, bir sentetik test, geri ekstrapolasyon, üç sentetik eğri, BTPS, şırınga kalibrasyonu (doğrusal ve karesel), sıfır kayması, kalite denetimi, senin kaydın. |
| `notebooks/lib/spiro_model.py` | Python hesabı ve sentetik veri. Adımların açıklaması bu dosyanın başındadır. |
| `site/sim/spirometre.html` | Tarayıcı simülatörü: sentetik kişi ve 3 L şırınga, akış-hacim ve hacim-zaman eğrisi, BTPS, kazanç ayarı, karesel düzeltme. Hesap `site/sim/spiro.js` dosyasındadır. |

Hesap kısaca:

1. TEST düğmesine basınca model 0,5 s sıfır basıncı ölçer. Bu sürede üfleme.
2. Akış = kazanç × elek denkleminin çözümü × BTPS. Hacim = akışın toplamı.
3. Akış 0,2 L/s'yi geçince test başlar. Hacim 1 s içinde 25 mL'den az artınca veya 15 s dolunca test biter.
4. Model PEF'i, t0'ı, BEV'i, FEV1'i ve FVC'yi hesaplar. Yavaş başlangıç ve öksürük testi geçersiz yapar.

Hesap üç dilde aynıdır: Python, JavaScript ve C++. `node tools/check-models.mjs` üçünü `site/sim/spiro-ref.json` tablosuyla karşılaştırır.

Simülatör hakkında iki not:

- Simülatörün sentetik akışı tepede 50 ms sabit kalır (`HOLD`). Bu yüzden tepe sivri değil, yuvarlaktır.
- Simülatör sadece soluk vermeyi çizer. Gerçek spirometre soluk almayı da ölçer ve kapalı bir akış-hacim halkası çizer.

## f. GERÇEK CİHAZLA FARK

Ayrıntılı tablo ders 7.4'tedir. Kısaca:

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Sadece soluk verme ölçülür | soluk alma da ölçülür; kapalı akış-hacim halkası çizilir |
| BTPS çarpanı `config.h` içindeki oda değerleriyle bir kez hesaplanır | sensördeki hava ısısı ölçülür veya üreticinin düzeltmesi kullanılır |
| Kalibrasyon tek itişle kazanç bulur | şırınga birkaç hızda itilir; doğrulama kaydı saklanır |
| Referans değer yok, yorum yok | yaşa, boya, cinsiyete göre referans değer ve yorum yardımcısı |
| Kalite denetimi: yavaş başlangıç ve öksürük | ayrıca tekrarlanabilirlik, test süresi, erken bitiş ve kaçak denetimi |
| Filtre ve boru kişiye göre değişmez | tek kullanımlık akış sensörü veya her kişide temizlenen sensör |

## g. STANDART VE MEVZUAT

Ayrıntı ders 7.4'tedir. Özet:

- **ISO 26782**: zorlu soluk vermede insan solunum hacmini ölçen spirometrelerin özel gereklilikleri. Güncel sürüm ve içerik ayrıntısı: DOĞRULANMADI.
- **ATS/ERS 2019 spirometri standardı** (Amerikan Toraks Derneği ve Avrupa Solunum Derneği teknik bildirisi): testin yapılışını, kalite ölçütlerini ve kalibrasyon sınamasını anlatır. Bu modelin kalite sınırları bu belgeye benzer. Sayısal sınırlar: DOĞRULANMADI.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Güncel sürüm: DOĞRULANMADI.
- **AB MDR** ve Türkiye'de **TİTCK**: spirometre bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. FEV1 ve FVC nedir? Birimleri nedir?
2. Elek denkleminde R2 terimi neden gerekir? Notebook'tan bir sayı ver.
3. Sensörün sıfırı 1 Pa kayarsa FVC ve test süresi ne olur?
4. BTPS düzeltmesi neden gerekir? 22 °C, 1013,25 hPa ve %50 nemde çarpan kaçtır?
5. Kabul ölçütü nedir? Hangi araçla sınanır?

Cevap anahtarı
1. FVC, derin nefesten sonra hızlı ve sonuna kadar verilen havanın hacmidir. FEV1, bu üflemenin ilk saniyesinde verilen hacimdir. İkisinin birimi litredir (L).
2. Eleğin basınç farkı büyük akışta akışın karesiyle de artar. Doğrusal model 10 L/s akışı 12,00 L/s okur. Kalibrasyondan sonra 0,5 s itişte hata %6,88, 6 s itişte %-5,92 olur.
3. Akış hiç sıfıra inmez. Test düzlük bulamaz ve 15 s sınırında biter. FVC 3,99 L yerine 4,58 L çıkar.
4. Akciğerdeki hava 37 °C ve su buharına doymuştur. Sensörde soğur ve daha az yer kaplar. Çarpan 1,1055'tir.
5. Model 3 L şırıngayı ±%5 içinde ölçer. Araç: 3 L kalibrasyon şırıngası (M07-P06).

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Model bilinen hacimli şırıngayı ±%5 içinde ölçer (yazılım, sentetik 3 L şırınga) | GEÇTİ (Claude Code çalıştırdı, 2026-12-11): karesel model, kalibrasyondan sonra 0,5 s, 1 s, 3 s ve 6 s itişte hata -0,39 %, 0,00 %, 0,26 %, 0,22 % | `notebooks/m07-spirometre.ipynb` bölüm 6: `Yazılım bölümü geçti: sentetik 3 L şırınga, 0,5–6 s itiş, hata ±%5 içinde.` |
| Doğrusal model hızlı ve yavaş itişte ±%5 dışına çıkar (ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-11): 0,5 s itişte %6,88, 6 s itişte %-5,92 | `notebooks/m07-spirometre.ipynb` bölüm 6 |
| Kalite denetimi yavaş başlangıcı ve öksürüğü bulur (ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-11): yavaş başlangıçta BEV 490 mL (sınır 225 mL); öksürüklü test geçersiz | `notebooks/m07-spirometre.ipynb` bölüm 8 |
| Model gerçek 3 L şırıngayı üç itiş hızında ±%5 içinde ölçer (donanım) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 7.4, YAP 1–4 |
| Model sonucu ve örnekleri Bluetooth ile gönderir | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 7.3, YAP 3 |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-11): RAM %26,4, Flash %35,6 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-11): `node tools/check-models.mjs` → "model denetimi geçti (1654 karşılaştırma)" (bütün modüller); notebook bölüm 10 | `site/sim/spiro-ref.json` |

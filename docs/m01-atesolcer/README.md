# MODÜL 1 · Dijital ateşölçer

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde temassız bir ateşölçer modeli yaparsın. Model bir yüzeyin yaydığı kızılötesi ışınımı ölçer ve sıcaklığa çevirir. Sonra modeli su banyosunda bir referans termometreyle kalibre edersin.

Hastanedeki yeri: poliklinik ve triyaj (sanal hastane haritasında poliklinik odası).

Önkoşul: MODÜL 0. Özellikle ders 0.1 (elektrik), 0.2 (multimetre) ve 0.4 (ESP32'ye ilk program).

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 1.1 | Kızılötesi ışınım ve yayınım katsayısı | [01-kizilotesi.md](01-kizilotesi.md) | hayır |
| 1.2 | Devreyi kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 1.3 | Programı yükle ve ilk ölçümü al | [03-yap-kod.md](03-yap-kod.md) | evet |
| 1.4 | Su banyosu kalibrasyonu (kabul ölçütü) | [04-kalibrasyon.md](04-kalibrasyon.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 1.1'i oku. Sitedeki "Ateşölçer simülatörü" sayfasını kullan. Notebook'u çalıştır.

Alışveriş listesi: `hardware/m01-atesolcer/bom.csv`. Kablo tablosu: `hardware/m01-atesolcer/wiring.md`.

## a. KLİNİKTE

Vücut sıcaklığı en sık ölçülen yaşamsal bulgudur. Hemşire hastayı triyajda (öncelik sıralaması) ve serviste düzenli ölçer.

Hastanede üç tür termometre görürsün:

| Tür | Nereden ölçer | Nasıl ölçer |
|---|---|---|
| Temaslı dijital termometre | ağız, koltuk altı, rektum | ucundaki termistör (sıcaklıkla direnci değişen direnç) ısınır |
| Kulak termometresi | kulak zarı | kulak kanalından gelen kızılötesi ışınımı ölçer |
| Alın termometresi | alın veya şakak derisi | deriden gelen kızılötesi ışınımı ölçer |

Kızılötesi termometre hızlıdır ve hastaya iğne veya temas gerektirmez. Bu yüzden çocuk servislerinde ve kalabalık triyajda yaygındır.

Ölçüm yeri sonucu değiştirir. Deri, vücudun iç sıcaklığından (çekirdek sıcaklık) daha düşüktür. Alın termometresi deri sıcaklığını bir hesapla iç sıcaklığa yaklaştırır. Bu modelde bu hesap yoktur. Model sadece yüzey sıcaklığını gösterir.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 1.1'dedir. Özet:

- **Kızılötesi ışınım**: sıcaklığı mutlak sıfırın (−273,15 °C) üstünde olan her cisim ışınım yayar. Vücut sıcaklığında ışınımın çoğu 5–15 µm (mikrometre: metrenin milyonda biri) dalga boyundadır. Göz bu ışınımı görmez.
- **Planck yasası**: her dalga boyundaki ışınım miktarını verir. **Wien yasası**: eğrinin tepesi λ = 2898 / T(K) µm noktasındadır. 37 °C için yaklaşık 9,3 µm.
- **Stefan-Boltzmann yasası**: toplam ışınım mutlak sıcaklığın dördüncü kuvvetiyle (T⁴) artar.
- **Yayınım katsayısı** (emisivite, ε): yüzeyin, aynı sıcaklıktaki siyah cisme göre ne kadar ışınım yaydığı. 0 ile 1 arasındadır. İnsan derisi yaklaşık 0,98. Parlak metal yaklaşık 0,1.
- **Siyah cisim**: ε = 1 olan ideal yüzey. Kalibrasyonda siyah cisim kabı kullanılır.
- **Görüş alanı** (FOV): sensörün gördüğü koninin açısı. Hedef koniyi doldurmazsa sensör arka planı da görür.
- Fizyoloji: vücut iç sıcaklığı dar bir aralıkta tutulur. Deri sıcaklığı kan akımına, terlemeye ve ortama göre değişir. Bu yüzden alın sıcaklığı tek başına iç sıcaklığı vermez.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek alın termometresinin 3B modeli sanal hastanede, poliklinik odasındadır. Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı ve görevi görünür.

| Parça | Görev |
|---|---|
| Kızılötesi mercek veya pencere | ışınımı sensöre toplar; görünür ışığı geçirmez |
| Termopil sensör | ışınımı küçük bir voltaja çevirir |
| Ortam sensörü (termistör) | sensörün kendi sıcaklığını ölçer; hesap bu değere göre düzeltilir |
| Devre kartı | voltajı ölçer, hesap yapar, sonucu ekrana yazar |
| Ekran | sonucu gösterir |
| Pil | tek güç kaynağıdır |
| Tetik | ölçümü başlatır |

**Termopil**: çok sayıda termokuplun (iki farklı metalin birleşim noktası) seri bağlanmasıdır. Sıcak uçlar ince bir zarın üstündedir ve ışınımı emer. Soğuk uçlar gövdededir. İki uç arasındaki sıcaklık farkı voltaj üretir. MLX90614 bu tür bir sensördür. Termopil, ortam sensörü, yükselteç ve hesap devresi tek metal kılıfın içindedir.

Kulak termometresinin ucunda bir dalga kılavuzu (ışınımı sensöre ileten boru) ve tek kullanımlık hijyen kılıfı vardır.

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 1.1 → 1.4. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 1.

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m01-atesolcer/` | ESP32: sensörü okur, PEC (paket hata denetimi) ile okumayı denetler, ε ve kalibrasyon düzeltmesini uygular, ekrana yazar, CSV satırını seri porta ve Bluetooth'a gönderir. |
| `firmware/m01-atesolcer/include/config.h` | Değiştireceğin tek dosya: ε, kalibrasyon sayıları, Bluetooth adı. |
| `firmware/m01-atesolcer/include/ir_math.h` | Hesap işlevleri. Bilgisayarda da test edilir. |
| `notebooks/m01-atesolcer.ipynb` | Python: Planck eğrileri, ε hatası, görüş alanı hatası, kalibrasyon doğrusu ve kabul ölçütü. |
| `notebooks/lib/ir_model.py` | Python hesap kütüphanesi. Referans tabloyu üretir. |
| `site/sim/atesolcer.html` | Tarayıcı simülatörü. Hesap `site/sim/ir.js` dosyasındadır. |
| `tools/check-models.mjs` | JavaScript ve C++ hesabını Python referans tablosuyla karşılaştırır. |

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Yüzey sıcaklığını gösterir | deri sıcaklığından iç sıcaklığı tahmin eden ayarlı mod vardır; algoritma klinik çalışmayla doğrulanır |
| Kalibrasyon: senin su banyon ve ev tipi referans termometren | izlenebilir (ulusal ölçüm standardına bağlı) siyah cisim ve kalibre referans termometre |
| Bir kez kalibrasyon | üretimde her cihaz tek tek denetlenir; belirli aralıkla yeniden doğrulanır |
| Sabit ε (config.h) | ölçüm yerine göre ayarlanmış algoritma |
| Görüş alanı: kullandığın karta bağlı | optik tasarım ölçüm uzaklığına göre seçilir; uzaklık kılavuzu veya mesafe sensörü vardır |
| Ateş uyarısı yok | eşik, ses ve renk uyarısı olabilir; eşik klinik veriye göre seçilir |
| Hijyen kılıfı yok | kulak tipinde tek kullanımlık kılıf; kılıf ölçüme dahil edilerek kalibre edilir |
| Hata olursa sen fark edersin | kendi kendini test eder; sensör ve pil hatasında ölçüm vermez |

## g. STANDART VE MEVZUAT

- **ISO 80601-2-56**: klinik termometrelerin temel güvenlik ve temel performansı. Sürüm: ISO 80601-2-56:2017 ve değişiklik Amd 1:2018 (ISO kataloğu, erişim 2026-12-10). Standart "laboratuvar doğruluğu" ve "klinik doğruluk doğrulaması" bölümleri içerir. Sayısal sınırlar: DOĞRULANMADI (standart metni satın alınarak okunur).
- **ASTM E1965**: hastanın sıcaklığını aralıklı ölçen kızılötesi termometreler için şartname. Güncel liste: ASTM E1965-98, 2023'te yeniden onaylandı (ASTM mağazası, erişim 2026-12-10). Laboratuvar hatasını siyah cisme göre tanımlar. Sayısal sınırlar: DOĞRULANMADI.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı (MODÜL 0).
- **AB MDR** (Tıbbi Cihaz Tüzüğü) ve Türkiye'de **TİTCK** (Türkiye İlaç ve Tıbbi Cihaz Kurumu): termometre bir tıbbi cihazdır; piyasaya çıkmadan uygunluk değerlendirmesinden geçer. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir. Model ile kendine veya başkasına ateş tanısı koyma.

## h. KENDİNİ SINA

1. Alın termometresi neden deri sıcaklığını doğrudan göstermez?
2. 37 °C'deki bir cismin ışınım tepesi yaklaşık hangi dalga boyundadır? Göz bu ışınımı görür mü?
3. Programa ε = 1,00 yazdın. Gerçek yüzey ε = 0,98 ve ortam 22 °C. Sonuç gerçek sıcaklıktan büyük mü, küçük mü çıkar?
4. Görüş alanı 90° olan sensörü 4 cm çaplı hedeften 10 cm uzakta tuttun. Ne olur?
5. Kalibrasyonda neden su yüzeyi değil, siyah boyalı bir kabın içi ölçülür?

Cevap anahtarı
1. Deri, vücudun iç sıcaklığından daha soğuktur. Cihaz bir hesapla iç sıcaklığı tahmin eder (ayarlı mod).
2. Wien yasası: 2898 / 310,15 ≈ 9,3 µm. Göz yaklaşık 0,4–0,7 µm aralığını görür. Bu ışınımı görmez.
3. Küçük çıkar. Yüzey ışınımın bir kısmını yaymaz, daha soğuk ortamı yansıtır. Notebook hesabı yaklaşık −0,3 °C verir.
4. Leke çapı yaklaşık 20 cm olur. Hedef lekenin sadece yaklaşık %4'ünü doldurur. Sensör çoğunlukla ortamı görür; sonuç ortam sıcaklığına yaklaşır.
5. Kabın içi bir boşluk gibi davranır ve ε ≈ 1 olur. Su yüzeyi buharlaşmayla soğur ve yansıma yapar. Bu iki etki hata ekler.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Model, referans termometreye göre su banyosunda ±0,3 °C içinde ölçer (yazılım tarafı: kalibrasyon doğrusu sınama noktalarında ±0,3 °C içinde) | GEÇTİ (Claude Code çalıştırdı, 2026-12-10), SENTETİK örnek veriyle | `notebooks/m01-atesolcer.ipynb` son hücre: `Kabul ölçütü (yazılım): GEÇTİ` |
| Model, gerçek su banyosunda ±0,3 °C içinde ölçer | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 1.4 ölçüm tablosu, `data/m01-atesolcer/kalibrasyon.csv` |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-10): RAM %13,7, Flash %35,7 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-10) | `node tools/check-models.mjs` |

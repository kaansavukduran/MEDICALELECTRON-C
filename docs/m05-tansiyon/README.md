# MODÜL 5 · Otomatik tansiyon aleti

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde otomatik tansiyon aleti modeli yaparsın. Model bir kol manşonunu şişirir ve basıncı yavaşça düşürür. Manşon basıncındaki küçük salınımları ölçer. Salınım zarfından sistolik basıncı (SYS), ortalama arter basıncını (MAP) ve diyastolik basıncı (DIA) hesaplar. Bu yönteme osilometrik yöntem denir.

Hastanedeki yeri: poliklinik ve triyaj (sanal hastane haritasında poliklinik odası). Kan basıncı her muayenede ölçülen temel bir yaşam bulgusudur.

Önkoşul: MODÜL 0 (özellikle ders 0.6: sinyal işleme), MODÜL 1–4. Devre iskeleti aynıdır: ESP32, OLED ekran ve pil. Korotkoff sesleri için MODÜL 4 (steteskop) yararlıdır.

> UYARI: Manşon kola sarılınca model vücuda dokunur. Model sadece pil ile çalışır: en çok 2 adet 18650 hücre veya 4 adet AA pil. Manşon koldayken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2). Veri Bluetooth ile gider.

> UYARI: Manşon basıncı yazılımla 200 mmHg, mekanik emniyet valfiyle 250 mmHg üstüne çıkamaz. Ölçüm 60 saniyeden uzun sürmez (B1 kural 6). Emniyet valfi takılmadan ve sınanmadan manşonu hiçbir kola sarma.

> UYARI: Bütün ilk sınamaları manşon bir plastik şişeye sarılıyken yap. Kola sadece ders 5.4'teki bütün sınamalar geçtikten sonra, isteğe bağlı olarak geç.

> UYARI: Model kan basıncı değerlendirmesi yapmaz. Sonuçla kendine veya başkasına tanı koyma (B1 kural 7). Göğüs ağrısı, şiddetli baş ağrısı, konuşma bozukluğu veya kolda güç kaybı varsa acil yardım (112) ara.

Bu model vücuda akım veya enerji vermez. Manşon sadece hava basıncıyla kolu sıkar.

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 5.1 | Kan basıncı ve osilometrik yöntem | [01-osilometri.md](01-osilometri.md) | hayır |
| 5.2 | Devreyi ve hava hattını kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 5.3 | Programı yükle ve şişede ilk ölçümü yap | [03-yap-kod.md](03-yap-kod.md) | evet |
| 5.4 | Sına ve doğrula (kabul ölçütü) | [04-dogrulama.md](04-dogrulama.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 5.1'i oku. Sitedeki "Tansiyon simülatörü" sayfasını (`site/sim/tansiyon.html`) kullan. Notebook'u çalıştır.

Alışveriş listesi: `hardware/m05-tansiyon/bom.csv`. Kablo tablosu: `hardware/m05-tansiyon/wiring.md`. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 5 (`site/yap/m05.html`).

## a. KLİNİKTE

Kan basıncı ölçümü, hemşire ve hekimin her hastada yaptığı temel ölçümdür. Yüksek kan basıncı (hipertansiyon) yaygındır ve çoğu zaman belirti vermez. Bu yüzden düzenli ölçülür.

| Yöntem | Nasıl çalışır | Kullanım |
|---|---|---|
| Elle ölçüm (oskültasyon) | manşon + manometre + steteskop; Korotkoff seslerini dinler | poliklinik, referans ölçüm |
| Otomatik kol cihazı (osilometrik) | pompa manşonu şişirir; sensör salınımları ölçer | poliklinik, triyaj, ev ölçümü |
| Hasta başı monitörü, NIBP | aynı osilometrik yöntem; belirli aralıklarla kendiliğinden ölçer | servis, ameliyathane, yoğun bakım (MODÜL 6) |
| Ambulatuvar kan basıncı izleme (ABPM) | taşınabilir cihaz 24 saat boyunca aralıklarla ölçer | hipertansiyonun değerlendirilmesi |
| İnvaziv arter basıncı | atardamara yerleştirilen kateter ve basınç sensörü; her atımı ölçer | yoğun bakım, büyük ameliyat |

NIBP (non-invasive blood pressure): vücuda girmeden yapılan kan basıncı ölçümü. İnvaziv: vücudun içine giren demektir.

Bu model bir osilometrik kol cihazıdır. Ek olarak manşon basıncını, salınımı ve zarfı veri olarak gönderir.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 5.1'dedir. Özet:

- **SYS**: bir atımdaki en yüksek arter basıncı. **DIA**: iki atım arasındaki en düşük basınç. **MAP**: bir atım boyunca ortalama basınç; yaklaşık `DIA + (SYS − DIA) / 3`.
- **mmHg** (milimetre cıva): kan basıncının birimi. 1 mmHg yaklaşık 133 Pa'dır.
- **Pascal ilkesi**: kapalı bir kaptaki basınç her yöne aynı iletilir. Sensör hortumun öbür ucunda manşon basıncını ölçer.
- **Salınım (osilasyon)**: her atımda manşon basıncında oluşan 1–2 mmHg'lik küçük dalga.
- **Salınım zarfı**: atım genliklerinin manşon basıncına göre eğrisi. Zarf MAP'te en büyüktür.
- **Sabit oran yöntemi**: SYS, zarfın en büyük değerin %55'ine indiği yüksek basınçtır. DIA, %85'ine indiği düşük basınçtır. Bu oranlar modelin seçimidir (ÖNERİ).
- **Kontrollü boşaltma**: basınç 3 mmHg/s ile düşer. İki atım arası basınç düşüşü sonucun basamak büyüklüğüdür.
- **Korotkoff sesleri**: elle ölçümde steteskopla duyulan atardamar sesleri. İlk ses SYS'dir, seslerin kaybolduğu yer DIA'dır.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek otomatik tansiyon aletinin 3B modeli sanal hastanede, poliklinik odasındadır (`site/cihaz/tansiyon.html`). Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı, görevi ve eğitim modelindeki karşılığı görünür.

| Parça | Görev | Bu modeldeki karşılığı |
|---|---|---|
| Alt kasa ve üst kapak | pompayı, valfleri, sensörü, ekranı ve düğmeyi taşır | kutu tabanı ve kapak |
| Ekran | sistolik ve diyastolik basıncı gösterir | C-P14 OLED ekran |
| Başlat düğmesi | ölçümü başlatır ve durdurur | M05-P08 düğme |
| Mini pompa | manşonu şişirir | M05-P01 pompa |
| Boşaltma valfi | basıncı yavaş ve kontrollü düşürür | M05-P02 NO solenoid valf |
| Basınç sensörü | manşon basıncını ve salınımları ölçer | M05-P03 sensör kartı |
| Mekanik emniyet valfi | basınç sınırı aşılırsa havayı kendiliğinden boşaltır | M05-P04 emniyet valfi |
| Hortum | gövdeyi manşona bağlar | M05-P07 hortum seti |
| Manşon | kolu sararak atardamarı sıkıştırır | M05-P05 yedek manşon |

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 5.1 → 5.4. Ders 5.2'deki YAP adımları yapım atölyesinin "Montaj sırası" sekmesiyle aynı sıradadır.

Sınama sırası:

1. Emniyet valfini referans manometreyle şişede sına (ders 5.2, YAP 7).
2. Programı yükle ve ölçeği şişede ayarla (ders 5.3).
3. Hava kaçağını, doğruluğu ve basınç sınırını şişede sına (ders 5.4, YAP 1–3).
4. Kendi kolunda ölç (isteğe bağlı; ders 5.4, YAP 5).

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m05-tansiyon/` | ESP32: HX710B ile basıncı 40 Hz okur, pompayı ve valfi sürer, basıncı 3 mmHg/s ile düşürür, SYS, MAP ve DIA'yı hesaplar, ekrana ve Bluetooth'a yazar. |
| `firmware/m05-tansiyon/include/config.h` | Değiştireceğin tek dosya: pinler, ölçek (`COUNTS_PER_MMHG`), hedef basınç, boşaltma hızı, gönderme modu, Bluetooth adı. |
| `firmware/m05-tansiyon/include/bp_math.h` | Süzgeç, atım bulma, zarf, SYS/MAP/DIA hesabı ve güvenlik bekçisi. Sınırlar burada sabittir. |
| `notebooks/m05-tansiyon.ipynb` | Python: manşon basıncı ve salınım, zarf, basınç sınırı testi, 144 kayıtlı iç tutarlılık sınaması, hareket artefaktı, senin kaydın. |
| `notebooks/lib/bp_model.py` | Python hesap kütüphanesi. Algoritmanın açıklaması bu dosyanın başındadır. |
| `site/sim/tansiyon.html` | Tarayıcı simülatörü: şişirme, boşaltma, zarf, hareket ve güvenlik testi. Hesap `site/sim/bp.js` dosyasındadır. |

Algoritma kısaca (sabitler `bp_math.h` içindedir):

1. Süzgeç: 0,5 Hz yüksek geçiren ve 5 Hz alçak geçiren süzgeç. Yavaş iniş kalkar, salınım kalır.
2. Atım: salınımda tepe; tepe, izleyicinin %35'inden büyük; son atımdan en az 0,33 s sonra. İlk 1 s sayılmaz.
3. Genlik: tepe ile önceki tepeden bu yana en düşük değer arasındaki fark.
4. Zarf: beş noktalı kayan ortanca.
5. MAP: zarfın tepesindeki basınç. SYS: zarfın %55'e indiği basınç. DIA: zarfın %85'e indiği basınç.
6. Geçerlilik: en az 8 atım, hareket yok, SYS > MAP > DIA.
7. Güvenlik bekçisi: 200 mmHg veya 60 s → pompa durur, valf açılır. Şişirme hedefi en çok 180 mmHg'dir.

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| SYS ve DIA oranları (0,55 ve 0,85) modelin seçimidir | üreticinin kendi algoritması ve oranları; klinik çalışmayla belirlenir (ayrıntısı genelde yayımlanmaz; DOĞRULANMADI) |
| Klinik doğrulama yok; sadece sentetik veride iç tutarlılık | ISO 81060-2 türü klinik doğrulama: çok sayıda kişide referans yöntemle karşılaştırma |
| Tek manşon boyu | kol çevresine göre manşon boyları; yanlış boy değeri değiştirir |
| Doğrusal boşaltma; hedef doğru ve kısa valf açılışları | doğrusal veya basamaklı boşaltma (her basamakta iki atım); ayarlı orantılı valf (cihaza göre değişir; DOĞRULANMADI) |
| Sabit şişirme hedefi (170 mmHg) | ilk şişirmede SYS'yi tahmin eder ve hedefi ona göre ayarlar (cihaza göre değişir; DOĞRULANMADI) |
| Aşırı basınç: yazılım bekçisi + mekanik valf | bağımsız ikinci basınç ölçüm devresi, donanım zamanlayıcısı ve standardın istediği sınırlar |
| Hareket denetimi tek bir kural | gelişmiş hareket ve düzensiz nabız (örnek: atriyal fibrilasyon) algılama |
| Ölçek bir referans manometreyle elle ayarlanır | fabrikada sıcaklık düzeltmeli kalibrasyon; periyodik metrolojik kontrol |
| Ölçüm en çok 60 s (B1 kural 6); 170 mmHg'den inmek zaten yaklaşık 43 s sürer | ölçüm süresi ve en yüksek basınç standartta sınırlıdır (değerler: DOĞRULANMADI) |
| Hasta izolasyonu ve elektromanyetik uyumluluk sınaması yok | IEC 60601-1 ve IEC 60601-1-2 sınamaları |

## g. STANDART VE MEVZUAT

- **IEC 80601-2-30**: otomatik, invaziv olmayan tansiyon aletlerinin temel güvenlik ve temel performans standardı. Manşon basıncı sınırları, ölçüm süresi ve aşırı basınç koruması ister. Sınır değerleri ve güncel sürüm: DOĞRULANMADI.
- **ISO 81060-2**: otomatik tansiyon aletlerinin klinik doğrulama standardı. Cihazı çok sayıda kişide referans yöntemle karşılaştırır. Kişi sayısı ve kabul ölçütleri sürüme göre değişebilir: DOĞRULANMADI. Güncel sürüm: DOĞRULANMADI.
- **ISO 81060-1**: elle kullanılan (otomatik olmayan) tansiyon aletleri. Bu modülde referans manometre bu türdendir. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1-2**: elektromanyetik uyumluluk. Güncel sürüm: DOĞRULANMADI.
- **AB MDR** (Avrupa Birliği Tıbbi Cihaz Tüzüğü) ve Türkiye'de **TİTCK** (Türkiye İlaç ve Tıbbi Cihaz Kurumu): otomatik tansiyon aleti bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).
- **Metrolojik kontrol**: tansiyon aletlerinin periyodik doğruluk kontrolü bazı ülkelerde yasal bir zorunluluktur. Türkiye'deki kural: DOĞRULANMADI.

Neden: kan basıncı tedavi kararlarında kullanılır. Birkaç mmHg'lik sistematik hata çok sayıda kişide yanlış karar demektir. Aşırı basınç ve uzun süre sıkma kolda ağrı ve dokuya zarar verebilir.

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. Osilometrik yöntemde salınım hangi manşon basıncında en büyüktür?
2. Bu model SYS ve DIA'yı zarftan nasıl hesaplar?
3. Valf neden "normalde açık" tiptedir?
4. B1 kural 6'nın üç koruması nedir ve modelde hangi parça veya dosya her birini sağlar?
5. Şişede yapılan ölçüm neden çoğunlukla "GEÇERSİZ - TEKRARLA" çıkar?

Cevap anahtarı
1. Ortalama arter basıncında (MAP).
2. Sabit oran yöntemiyle. SYS: MAP'ten yüksek basınçlarda zarfın en büyük değerin %55'ine indiği basınç. DIA: MAP'ten düşük basınçlarda %85'ine indiği basınç.
3. Elektrik kesilirse, pil biterse veya program durursa valf açılır. Manşon kendiliğinden boşalır.
4. Yazılım sınırı 200 mmHg (`bp_math.h`, `P_LIMIT`). Mekanik emniyet valfi 250 mmHg (M05-P04). En uzun süre 60 s (`bp_math.h`, `T_LIMIT`).
5. Şişenin nabzı yoktur. Salınım oluşmaz. Program en az 8 atım bulamaz.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Basınç eğrisi ve salınım zarfı grafikte görünür (yazılım) | GEÇTİ (Claude Code çalıştırdı, 2026-12-10): 120/80 sentetik kayıtta sonuç 120,1/79,1 mmHg, MAP 95,2, 51 atım | `notebooks/m05-tansiyon.ipynb` bölüm 1 ve 2; `site/sim/tansiyon.html` |
| Basınç sınırı testi geçer (yazılım) | GEÇTİ (2026-12-10): hedef 250 yazılınca en yüksek basınç 200,10 mmHg (bekçi nedeni 1); sızıntıda 60,00 s'de durur (bekçi nedeni 2) | `notebooks/m05-tansiyon.ipynb` bölüm 3: `Basınç sınırı testi geçti.` |
| İç tutarlılık: 144 sentetik kayıtta SYS ve DIA en çok 3 mmHg sapar (ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-10): geçersiz veya 3 mmHg dışı 0, en büyük sapma 2,48 mmHg | `notebooks/m05-tansiyon.ipynb` bölüm 4 |
| Hareket artefaktı sonucu geçersiz yapar (ÖNERİ: ek ölçüt) | GEÇTİ (2026-12-10): 8 mmHg hareket → geçersiz; 4 mmHg hareket ortancayla atılır | `notebooks/m05-tansiyon.ipynb` bölüm 5 |
| Emniyet valfi üç denemede en çok 250 mmHg'de açılır | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 5.2, YAP 7 |
| Basınç sınırı testi (donanım): hedef 180 mmHg'de kesilir, 60 s'de durur, düğme valfi açar | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 5.4, YAP 3 |
| Hava kaçağı 30 s'de 3 mmHg'den az (ÖNERİ) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 5.4, YAP 1 |
| Model referans manometreyle 60, 100, 150 mmHg'de ±3 mmHg içinde (ÖNERİ) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 5.4, YAP 2 |
| Basınç eğrisi kendi kaydında görünür (şişe) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 5.4, YAP 4 |
| Salınım zarfı kendi kolundaki kayıtta görünür (isteğe bağlı) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 5.4, YAP 5; `data/m05-tansiyon/kayit.csv` |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-10): RAM %14,9, Flash %35,7 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-10): `node tools/check-models.mjs` → "model denetimi geçti"; notebook bölüm 7: 5 durum | `site/sim/bp-ref.json` |

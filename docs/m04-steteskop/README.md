# MODÜL 4 · Elektronik steteskop

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde elektronik steteskop modeli yaparsın. Model göğüsteki kalp sesini bir MEMS mikrofonla sayıya çevirir. Sesi süzer, zarfını çıkarır, S1 ve S2 seslerini bulur ve kalp hızını hesaplar. Spektrogramda S1 ve S2'yi ayrı görürsün.

Hastanedeki yeri: poliklinik ve triyaj (sanal hastane haritasında poliklinik odası). Steteskop muayenenin en temel aracıdır.

Önkoşul: MODÜL 0 (özellikle ders 0.6: sinyal işleme), MODÜL 1, MODÜL 2 ve MODÜL 3. Devre iskeleti aynıdır: ESP32, OLED ekran ve pil.

> UYARI: Steteskop başlığı göğse değer. Model sadece pil ile çalışır. Başlık göğüsteyken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2). Veri Bluetooth ile gider.

> UYARI: Model üfürüm veya hastalık yorumu yapmaz. Duyduğun veya gördüğün sesle kendine veya başkasına tanı koyma (B1 kural 7). Göğüs ağrısı, çarpıntı, baygınlık veya nefes darlığı varsa acil yardım (112) ara.

> UYARI: Kulaklıkla dinlersen sesi düşük düzeyde başlat. Başlığa vurma ve başlığı sürtme; bu sesler kulaklıkta çok yüksek olur.

Bu model vücuda enerji vermez. Mikrofon sadece dinler.

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 4.1 | Kalp sesleri ve spektrogram | [01-kalp-sesleri.md](01-kalp-sesleri.md) | hayır |
| 4.2 | Devreyi kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 4.3 | Programı yükle ve ilk sesi dinle | [03-yap-kod.md](03-yap-kod.md) | evet |
| 4.4 | S1 ve S2'yi spektrogramda ayır (kabul ölçütü) | [04-dogrulama.md](04-dogrulama.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 4.1'i oku. Sitedeki "Steteskop simülatörü" sayfasını kullan. Notebook'u çalıştır.

Alışveriş listesi: `hardware/m04-steteskop/bom.csv`. Kablo tablosu: `hardware/m04-steteskop/wiring.md`.

## a. KLİNİKTE

Oskültasyon, vücudun içindeki sesleri dinleyerek muayene etmektir. Hekim kalbi, akciğeri ve bağırsağı dinler.

| Cihaz | Nasıl çalışır | Kullanım |
|---|---|---|
| Akustik steteskop | diyafram ve hortum sesi kulağa taşır | her muayene |
| Elektronik steteskop | mikrofon sesi sayıya çevirir, yükseltir, süzer | kalın göğüs duvarı, gürültülü ortam, kayıt ve uzaktan muayene |
| Fonokardiyograf (PCG) | kalp sesini kâğıda veya ekrana çizer | eğitim, araştırma; EKG ile birlikte |
| Ekokardiyografi (ultrason) | kapakları ve akımı görüntüler | üfürümün nedenini bulur (MODÜL 12, 13) |

Bu model bir elektronik steteskoptur. Ek olarak sesi bir zarf ve spektrogram olarak çizer.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 4.1'dedir. Özet:

- **S1** (birinci kalp sesi): mitral ve triküspit kapakların kapanması. Sistolün (karıncık kasılması) başıdır. Düşük frekanslıdır.
- **S2** (ikinci kalp sesi): aort ve pulmoner kapakların kapanması. Diyastolün (karıncık gevşemesi) başıdır. S1'den kısa ve daha tizdir.
- **Sistol diyastolden kısadır.** Dinlenirken sistol yaklaşık 0,3 s, diyastol yaklaşık 0,5 s sürer. Bu fark S1 ile S2'yi ayırmanın temelidir.
- **Üfürüm**: kanın daralmış veya sızdıran bir kapaktan geçerken çıkardığı türbülans sesi.
- **Frekans**: kalp sesleri çoğunlukla 25–150 Hz arasındadır. Konuşma ve ortam sesleri daha tizdir.
- **Spektrogram**: sesin zamanla değişen frekans içeriğini gösteren resim. Yatay eksen zaman, dikey eksen frekans, renk güçtür.
- **Diyafram ve çan**: diyafram tiz sesleri, çan pes sesleri daha iyi toplar.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek elektronik steteskobun 3B modeli sanal hastanede, poliklinik odasındadır. Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı ve görevi görünür.

| Parça | Görev |
|---|---|
| Diyafram | göğüs titreşimini toplar |
| Göğüs başlığı ve hava odası | titreşimi mikrofona iletir |
| Mikrofon veya piezo sensör | sesi elektrik sinyaline çevirir |
| Ses işlemcisi | yükseltir, süzer, ortam gürültüsünü bastırır |
| Kulaklık hortumu ve hoparlör | sesi kulağa verir |
| Ses ayar ve mod düğmeleri | düzey ve süzgeç (çan veya diyafram) seçimi |
| Pil | taşınabilir kullanım |
| Kablosuz bağlantı | kaydı bilgisayara veya telefona gönderir |

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 4.1 → 4.4. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 4.

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m04-steteskop/` | ESP32: INMP441 mikrofonu I2S ile 8000 Hz okur, 2000 Hz'e indirir, S1 ve S2'yi bulur, kalp hızını hesaplar, zarfı ekrana çizer, CSV satırı gönderir. |
| `firmware/m04-steteskop/include/config.h` | Değiştireceğin tek dosya: pinler, mikrofon kazancı, gönderme modu, Bluetooth adı. |
| `firmware/m04-steteskop/include/pcg_math.h` | Süzgeç, zarf ve S1/S2 bulma. Bilgisayarda da test edilir. |
| `notebooks/m04-steteskop.ipynb` | Python: kalp sesleri, spektrogram, süzgeç ve zarf, 90 kayıtlı kabul sınaması, üfürüm görünümü, senin kaydın. |
| `notebooks/lib/pcg_model.py` | Python hesap kütüphanesi. Algoritmanın açıklaması bu dosyanın başındadır. |
| `site/sim/steteskop.html` | Tarayıcı simülatörü: canlı spektrogram ve sesi dinleme. Hesap `site/sim/pcg.js` dosyasındadır. |

Algoritma kısaca:

1. 25–150 Hz bant geçiren süzgeç: kalp seslerini ayırır.
2. Mutlak değer ve 8 Hz alçak geçiren süzgeç: zarf. Her kalp sesi tek tümsek olur.
3. Zarfta tepe: olay. Eşik, zarf izleyicisinin %30'udur. İki olay arası en az 120 ms.
4. Ad: bir olaydan sonraki aralık öncekinden kısaysa olay S1'dir. Uzunsa S2'dir.
5. Kalp hızı: son 4 S1 → S1 aralığının ortalaması.

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Ucuz başlık, elle yapıştırılan mikrofon | ölçülmüş akustik tasarım; diyafram ve hava odası sese göre ayarlı |
| Ortam gürültüsü bastırma yok | ikinci mikrofon veya uyarlamalı süzgeçle gürültü bastırma |
| Tek süzgeç (25–150 Hz) | çan ve diyafram modları, ayarlı süzgeçler |
| Kulaklık çıkışı yok; ses Bluetooth ile kaydedilir | kulaklığa düşük gecikmeli ses; ses düzeyi sınırı |
| S1/S2 ayrımı sadece aralık süresine bakar | bazı cihazlar EKG ile eşleme yapar; yazılımla üfürüm işaretleme (sınıf ve onay: DOĞRULANMADI) |
| Yaklaşık 120 atım/dk üstünde ayrım zorlaşır | daha gelişmiş ayrım yöntemleri |
| Kalibrasyon yok | frekans yanıtı ölçülür |

## g. STANDART VE MEVZUAT

- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Hastaya değen parçalar için kurallar içerir. Güncel sürüm: DOĞRULANMADI.
- **Steteskoba özel standart**: akustik veya elektronik steteskop için ayrı bir uluslararası standart olup olmadığı DOĞRULANMADI.
- **IEC 60601-1-2**: elektromanyetik uyumluluk (Bluetooth ve diğer cihazlarla etkileşim). Güncel sürüm: DOĞRULANMADI.
- **AB MDR** ve Türkiye'de **TİTCK**: elektronik steteskop bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. S1 ve S2 hangi kapakların kapanmasıyla oluşur?
2. Algoritma S1 ile S2'yi neden aralık süresine bakarak ayırabilir?
3. Kalp hızı 150 atım/dk olunca ayrım neden zorlaşır?
4. Süzgeç neden 25 Hz'den başlar ve 150 Hz'de biter?
5. Sistolik üfürüm spektrogramda nasıl görünür?

Cevap anahtarı
1. S1: mitral ve triküspit kapaklar. S2: aort ve pulmoner kapaklar.
2. Sistol (S1 → S2) diyastolden (S2 → S1) kısadır. Kısa aralıktan önceki ses S1'dir.
3. Kalp hızlanınca diyastol çok kısalır. Sistol ve diyastol birbirine yaklaşır. Aralık farkı küçülür.
4. Kalp seslerinin gücü çoğunlukla bu banttadır. 25 Hz altında hareket ve solunum, 150 Hz üstünde konuşma ve ortam gürültüsü vardır.
5. S1 ile S2 arasındaki çukur dolar. İki leke arasında sürekli bir renk bandı görünür.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| S1 ve S2 spektrogramda ayrılır (yazılım tarafı: 40–150 atım/dk; çukur en az 10 dB) | GEÇTİ (Claude Code çalıştırdı, 2026-12-10): en küçük çukur 21,8 dB | `notebooks/m04-steteskop.ipynb` bölüm 4 |
| S1/S2 adlandırma (yazılım tarafı: 90 sentetik kayıt; yanlış ad yok, doğru oranı en az %99) | GEÇTİ (2026-12-10): doğru 4579, yanlış 0, kaçırılan 1, fazla 1 → %99,98; kalp hızı en büyük hata 0,43 atım/dk | `notebooks/m04-steteskop.ipynb` bölüm 4: `Kabul ölçütü (yazılım): GEÇTİ` |
| Kendi kaydında S1 ve S2 spektrogramda ayrı görünür | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 4.4, `data/m04-steteskop/kayit.csv` |
| Model kalp hızı, elle sayılan nabızla ±5 atım/dk içinde (ÖNERİ: ek ölçüt) | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 4.4 |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-10): RAM %14,4, Flash %36,5 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-10) | `node tools/check-models.mjs` |

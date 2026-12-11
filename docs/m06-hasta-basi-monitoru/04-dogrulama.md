# 6.4 · Sına ve doğrula (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste PLAN.md'deki iki kabul ölçütünü sınarsın:

1. Üç öncelik seviyesinde alarm çalışır.
2. Telefon sayfasında canlı eğriler görünür.

Ek ölçütler (ÖNERİ): onay sesi 120 s durdurur, teknik alarmlar çalışır, akıllı kip alarm sayısını azaltır.

Bütün donanım sınamaları güvenli, yapay girişlerle yapılır. Teknik alarm için sensörler vücuttan uzak kalır. ORTA ve YÜKSEK alarm için tansiyon değerini komutla yazarsın. Hiçbir sınama vücuda değmez. Sadece YAP 6 isteğe bağlı olarak vücuda değer.

> UYARI: Alarmı tetiklemek için kendinde veya başkasında gerçek bir durum oluşturma. Nefes tutma, yorucu egzersiz yapma, vücudu ısıtma veya soğutma.

> UYARI: Programı yeniden yüklemeden önce pil anahtarını kapat. Sonra USB kablosunu tak. Yükleme bitince USB kablosunu çıkar. (B1 kural 2)

> UYARI: Bu modelin alarmına güvenerek hiç kimse izlenmez. Sonuçla kendine veya başkasına tanı koyma (B1 kural 7).

## Sınama sırası

1. DÜŞÜK öncelik: teknik alarmlar (YAP 1).
2. ORTA öncelik: tansiyon komutu (YAP 2).
3. YÜKSEK öncelik: yükseltme (YAP 3).
4. Onay ve 120 s ses duraklaması (YAP 4).
5. Canlı eğriler (YAP 5).
6. Kendi değerlerin (isteğe bağlı, YAP 6).
7. Kayıt ve notebook (YAP 7).
8. Yazılım sınamaları: notebook ve simülatör (YAP 8).

## YAP 1: DÜŞÜK öncelik ve teknik alarmlar

> UYARI: Hiçbir sensör vücuda değmesin. USB kablosu takılı olmasın.

GEREKENLER
- ders 6.3'teki model, Bluetooth terminali
- kronometre
- süre: 10 dakika

1. Elektrotların yapıştırılmamış olduğundan emin ol. Klipsi boş bırak.
2. Pil anahtarını aç ve kronometreyi başlat.
3. LED camgöbeği yanınca kronometreyi durdur. Süreyi yaz.
4. Telefonla `Monitor-Egitim` cihazına bağlan.
5. Bir `V,` satırını tabloya yaz.
6. 60 saniye boyunca buzzer'ın bip sayısını say.

| Ölçüm | Beklenen | Senin sonucun |
|---|---|---|
| açılıştan camgöbeği ışığa süre | yaklaşık 6 s | |
| LED | camgöbeği, sürekli yanar | |
| ekran | "EKG ELEKTRODU ÇIKTI", "DÜŞÜK +diğer" | |
| `V` satırının son üç sütunu | `oncelik` 1, `ses_durdu` 0, alarmlar: EKG_ELEKTROT, SPO2_PROB, ISI_SENSOR | |
| 60 s'deki bip sayısı | 2 (30 s'de bir 1 darbe) | |

BAŞARI KONTROLÜ
- Bütün satırlar beklenen değerdedir. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. `ISI_SENSOR` yoksa ısı sensörü sıcak bir nesneye bakıyor olabilir. Sensörün önünü boşalt.
2. `EKG_ELEKTROT` yoksa `LO+` ve `LO-` kablolarını kontrol et (`D32`, `D33`).
3. `SPO2_PROB` yoksa klipsin içinde bir nesne olup olmadığına bak.
4. Bip yoksa ders 6.3, YAP 1'in OLMAZSA bölümüne bak.

NEDEN
- Teknik alarmın gecikmesi 5 s'dir. Alarm 6. tıkta başlar.
- DÜŞÜK öncelik yanıp sönmez. Sadece farkında olmayı ister.

## YAP 2: ORTA öncelik

GEREKENLER
- YAP 1'deki model, Bluetooth terminali
- kronometre
- süre: 10 dakika

1. Terminalde `NIBP 190 100` yaz ve gönder. Kronometreyi başlat.
2. LED'in 10 saniyedeki yanma sayısını say.
3. 30 saniye boyunca buzzer'ın bip sayısını say.
4. Bir `V,` satırını tabloya yaz.
5. Bu adımı bitirince `NIBP 0 0` gönderme. YAP 3 bu alarmla sürer.

| Ölçüm | Beklenen | Senin sonucun |
|---|---|---|
| ekran | "SİSTOLİK YÜKSEK", "ORTA +diğer" | |
| LED | sarı, 10 s'de yaklaşık 6 kez yanar | |
| 30 s'deki bip sayısı | 6 (15 s'de bir 3 darbe) | |
| `V` satırında `oncelik` | 2 | |

BAŞARI KONTROLÜ
- Bütün satırlar beklenen değerdedir. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Alarm çıkmazsa terminalde `# NIBP alindi 190/100` yanıtını ara. Yanıt yoksa satır sonu ayarını denetle (ders 6.3, YAP 3).
2. LED kırmızı yanıyorsa yeşil bacağın kablosunu kontrol et.

NEDEN
- 0,6 Hz, 10 saniyede 6 yanıp sönme demektir.
- Bu değer senin yazdığın bir sayıdır. Kimsenin kan basıncı değildir.

## YAP 3: YÜKSEK öncelik (yükseltme)

GEREKENLER
- YAP 2'deki model; SİSTOLİK YÜKSEK alarmı sürüyor
- kronometre
- süre: 10 dakika

1. Onay düğmesine basma. `ACK` gönderme.
2. YAP 2'deki kronometreyle 180 saniyeyi bekle.
3. LED'in rengi değişince saniyeyi yaz.
4. LED'in 5 saniyedeki yanma sayısını say.
5. 16 saniye boyunca buzzer'ın bip sayısını say.

| Ölçüm | Beklenen | Senin sonucun |
|---|---|---|
| renk değişimine süre | yaklaşık 180 s | |
| ekran | "SİSTOLİK YÜKSEK", "YÜKSEK +diğer" | |
| LED | kırmızı, 5 s'de yaklaşık 10 kez yanar | |
| 16 s'deki bip sayısı | 20 (8 s'de bir 10 darbe) | |
| `V` satırında `oncelik` | 3 | |

BAŞARI KONTROLÜ
- Bütün satırlar beklenen değerdedir. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.
- Bu üç adımla üç öncelik seviyesinin donanımda çalıştığını gördün (kabul ölçütü 1, donanım).

OLMAZSA
1. 180 s sonra renk değişmezse `V` satırlarında `ses_durdu` sütununa bak. Onay verildiyse yükseltme olmaz. YAP 2'yi baştan yap.
2. 10 bipi saymak zorsa terminalde `oncelik` sütununun 3 olduğunu denetle.

NEDEN
- Bu modelde YÜKSEK öncelikli fizyolojik alarmı vücutta güvenle üretemezsin. Yükseltme, YÜKSEK alarmı güvenle görmenin yoludur.
- Yükseltme ÖNERİ'dir. Gerçek monitörlerin yükseltme kuralı üreticiye göre değişir (DOĞRULANMADI).

## YAP 4: onay ve 120 s ses duraklaması

GEREKENLER
- YAP 3'teki model; YÜKSEK alarm sürüyor
- kronometre, Bluetooth terminali (kayıt açık)
- süre: 15 dakika

1. Terminal uygulamasında kaydı başlat ("Log" veya "Kaydet").
2. Onay düğmesine bas. Kronometreyi başlat.
3. Ekranda "SES KAPALI" yazısını gör.
4. LED'in rengini yaz.
5. "SES KAPALI" yazısı kaybolunca kronometreyi durdur. Süreyi yaz.
6. Buzzer'ın yeniden bip verdiğini dinle.
7. Terminalde `ACK` yaz ve gönder.
8. 10 saniye sonra `NIBP 70 40` yaz ve gönder.
9. Buzzer'ı dinle.
10. `NIBP 0 0` yaz ve gönder. Kaydı durdur.

| Ölçüm | Beklenen | Senin sonucun |
|---|---|---|
| onaydan sonra LED | sarı, yavaş yanıp söner (alarm sürer, öncelik ORTA'ya döner) | |
| "SES KAPALI" süresi | 120 s | |
| kayıtta `ses_durdu` 1 olan `V` satırı sayısı (ilk onay) | 120 | |
| 120 s sonra | buzzer yine 15 s'de bir 3 bip verir | |
| `ACK` komutu | düğmeyle aynı: "SES KAPALI" | |
| `NIBP 70 40` sonrası | "SİSTOLİK DÜŞÜK"; ses duraklaması hemen biter | |

BAŞARI KONTROLÜ
- Bütün satırlar beklenen değerdedir. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Düğme çalışmıyorsa `ACK` komutunu dene. Komut çalışıyorsa düğme kablosunu kontrol et (`D13` ve `GND`, çapraz bacaklar).
2. Ses 120 s'den önce dönerse kayıtta yeni bir alarm başlayıp başlamadığına bak. Yeni alarm duraklamayı bitirir.

NEDEN
- Onay alarmı silmez. Işık ve ekran yazısı sürer. Sadece ses kısa süre durur.
- Onaylanan ORTA alarm yükseltilmez. Bu yüzden öncelik ORTA'ya döner.
- Ses durmuşken yeni bir sorun başlarsa personel bunu duymalıdır. Bu yüzden yeni alarm sesi yeniden açar (ÖNERİ).

## YAP 5: canlı eğriler (kabul ölçütü 2)

GEREKENLER
- telefon ve tarayıcı, `site/sim/monitor.html`
- model ve Bluetooth terminali
- süre: 10 dakika

1. Telefonun tarayıcısında simülatör sayfasını aç.
2. "Başlat" düğmesine bas.
3. EKG ve pletismogram eğrilerinin aktığını gör.
4. Sayfayı yukarı aşağı kaydır. Yatay kayma olup olmadığına bak.
5. Terminalde modelin `W,` satırlarını gör.

BAŞARI KONTROLÜ
- Simülatör sayfasında iki eğri canlı akar. Sayfa telefonda yatay kaymaz.
- Terminalde `W,` satırları akar.
- Sonuç: KISMEN. Telefon sayfasındaki eğriler sentetiktir. Modelin gerçek dalgasını çizen telefon sayfası yoktur (ders 6.3, "Bluetooth ve telefon: açık sorun"). OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Eğriler akmıyorsa sayfayı yenile.
2. `W,` satırı gelmiyorsa `SEND_WAVE` değerinin `1` olduğunu denetle.

NEDEN
- Model klasik Bluetooth (SPP) kullanır. Web sayfası bu bağlantıyı açamaz. ÖNERİ: BLE ve Web Bluetooth ile gerçek eğri.

## YAP 6: kendi değerlerini izle (isteğe bağlı)

> UYARI: Model sadece pil ile çalışır. Elektrotlar, klips veya ısı sensörü vücuda yakınken USB kablosu takılı olmaz. Dizüstü bilgisayar kullanırsan prizden çıkarılmış olsun (B1 kural 1 ve 2).

> UYARI: Kalp pili veya implante elektronik cihazı olan kişi elektrot kullanmaz. Elektrodu yara, kızarıklık veya tahriş olmuş cilde yapıştırma.

> UYARI: Klips parmağı sıkmaz. Parmak ucu morarırsa, uyuşursa veya ağrırsa klipsi hemen çıkar.

> UYARI: Sensörleri sadece kendi vücudunda kullan. Başka birini bu modelle izleme (ÖNERİ).

> UYARI: Alarm çalarsa sonucu tanı olarak kullanma (B1 kural 7). Bu model yanlış alarm verebilir. Kendini kötü hissedersen bir hekime danış. Göğüs ağrısı, nefes darlığı veya bayılma hissi varsa acil yardım (112) ara.

GEREKENLER
- model, Bluetooth terminali
- 3 adet M03-P03 elektrot, M03-P04 alkollü pamuk
- süre: 20 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. USB kablosunun takılı olmadığından emin ol.
3. Elektrotları MODÜL 3 ders 3.3, YAP 2'deki gibi bileklerine ve ayak bileğine yapıştır.
4. İşaret parmağını klipse koy.
5. Pil anahtarını aç ve telefonla bağlan.
6. Sandalyeye otur ve 2 dakika kıpırdama.
7. Ekrandaki ve terminaldeki değerleri yaz.
8. Parmağını klipsten 3 saniye çıkar ve geri koy.
9. Parmağını klipsten 10 saniye çıkar ve geri koy.
10. Pil anahtarını kapat. Elektrotları çıkar ve at.

BAŞARI KONTROLÜ
- "EKG ELEKTRODU ÇIKTI" ve "SpO2 PROBU ÇIKTI" alarmları kalkar. NABIZ ve SpO2 değerleri görünür.
- 3 saniyelik çıkma alarm yapmaz. 10 saniyelik çıkma "SpO2 PROBU ÇIKTI" alarmı yapar.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. "ISI SENSÖRÜ OKUNMUYOR" alarmı sürer. Bu normaldir: ısı sensörü kutunun duvarındadır ve deriye bakmaz.
2. Elini ısı sensörüne yaklaştırırsan "ISI DÜŞÜK" alarmı çıkabilir. Bu bir yanlış alarmdır. Elin derisi vücut iç ısısından soğuktur.
3. NABIZ `--` kalıyorsa elektrotların yapıştığını ve kablonun sokette olduğunu denetle.
4. Kalp hızı alarmı çıkarsa kıpırdama ve kas gerginliği EKG'yi bozuyor olabilir. Kollarını gevşet. Alarmı tanı olarak kullanma.

NEDEN
- Gerçek monitörde de sensör yerinden kayar. Gecikme kısa kaymayı süzer, uzun kaymayı bildirir (ders 6.1).
- Ölçüm yeri sonucu değiştirir. Deri ısısı vücut iç ısısı değildir. Yanlış yerden ölçülen değer yanlış alarm üretir.

## YAP 7: kaydı al ve notebook ile incele

GEREKENLER
- YAP 4 veya YAP 6'da terminalin kaydettiği dosya
- `notebooks/m06-monitor.ipynb`
- süre: 15 dakika

1. Kayıt dosyasını bilgisayara aktar.
2. Dosyayı `data/m06-hasta-basi-monitoru/kayit.csv` adıyla kaydet.
3. Notebook'u aç ve "Run > Run All Cells" seç.
4. Bölüm 6'nın çıktısını oku.

BAŞARI KONTROLÜ
- Bölüm 6 şunu yazar: `Senin kaydın (N s): ham A alarm, akıllı B alarm.` N, A ve B senin kaydının sayılarıdır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Bölüm 6 "Kayıt yok" yazarsa dosyanın yolunu ve adını denetle.
2. Başlık satırı gerekmez. Notebook sadece `V,` ile başlayan satırları okur. `W,` ve `#` satırlarını atlar.

NEDEN
- Notebook senin kaydını iki kipte yeniden çalıştırır. Böylece kendi verinde alarm yorgunluğunu görürsün.

## YAP 8: yazılım sınaması (kabul ölçütü 1, yazılım)

GEREKENLER
- `notebooks/m06-monitor.ipynb`
- tarayıcı, `site/sim/monitor.html`
- süre: 20 dakika

1. Notebook'u aç ve "Run > Run All Cells" seç.
2. Bölüm 5'in çıktısını oku.
3. Bölüm 7'nin çıktısını oku.
4. Simülatörde "Karışık: üç öncelik" senaryosunu başlat.
5. SpO2 YÜKSEK alarmı başlayınca "Onay" düğmesine basma. SpO2'nin düzelmesini bekle.
6. Alarmın ekranda kaldığını gör. Sonra "Onay" düğmesine bas.

BAŞARI KONTROLÜ
- Bölüm 5 şunları yazar (Claude Code çalıştırdı, 2026-12-11: GEÇTİ):
  - `görülen en yüksek öncelikler: ['DÜŞÜK', 'ORTA', 'YOK', 'YÜKSEK']`
  - `kilitleme: koşul bitti, alarm ekranda kaldı: True`
  - `onaydan sonra ses duraklaması: 120 s; ilk: 50 son: 169`
  - `teknik alarmlar (akıllı): [(125, 'SPO2_PROB'), (305, 'EKG_ELEKTROT'), (455, 'ISI_SENSOR')]`
  - `ORTA tansiyon alarmı YÜKSEK oldu: 180 s`
  - `Kabul ölçütünün yazılım bölümü geçti. Donanım bölümü: OKUYUCU DOĞRULAMASI BEKLİYOR.`
- Bölüm 7 şunu yazar: `Python hesabı referans tablosuyla aynı: 6 senaryo, iki kip`.
- Simülatörde kilitli YÜKSEK alarm onaya kadar ekranda kalır.

OLMAZSA
1. Notebook hata verirse MODÜL 0 ders 0.5'teki kurulumu denetle (numpy, matplotlib).

NEDEN
- Kilitleme, YÜKSEK öncelikli fizyolojik alarm ister. Bu alarmı vücutta güvenle üretemezsin. Bu yüzden kilitleme yazılımda sınanır.
- `node tools/check-models.mjs` komutu simülatörün (JavaScript) ve firmware'in (C++) aynı hesabı yaptığını `site/sim/alarm-ref.json` tablosuyla denetler.

## YAP 9: işini kaydet

GEREKENLER
- YAP 1–8'deki tablolar
- süre: 5 dakika

1. `docs/m06-hasta-basi-monitoru/README.md` dosyasında "Kabul ölçütü durumu" tablosunu aç.
2. Senin ölçtüğün satırlarda "OKUYUCU DOĞRULAMASI BEKLİYOR" yerine sonucunu ve tarihi yaz.
3. `config.h` içinde `SMART_ALARMS` değerinin `1` olduğunu denetle.

BAŞARI KONTROLÜ
- Her ölçüt satırında senin sonucun ve tarih yazar.

OLMAZSA
1. Bir ölçüt geçmediyse "GEÇMEDİ" yaz. Nedenini not et. Bu da bir sonuçtur.

NEDEN
- Ölçüm kaydı, modeli değiştirince karşılaştırma için gerekir.

## Kendini sına

1. Bu derste YÜKSEK öncelikli alarmı donanımda hangi yolla gördün? Neden bu yolu kullandın?
2. Onaydan sonra hangi işaret durur, hangileri sürer?
3. Ses duraklaması 120 s dolmadan neden biter?
4. 3 saniyelik prob çıkması neden alarm yapmaz?
5. Kabul ölçütü 2 neden "KISMEN" durumundadır?

Cevap anahtarı
1. Yükseltmeyle: ORTA tansiyon alarmını 180 s onaylamadın. Vücutta YÜKSEK alarm üretmek güvenli değildir.
2. Ses durur. Işık ve ekrandaki alarm yazısı sürer.
3. Yeni bir alarm başlarsa ses duraklaması biter (ÖNERİ).
4. Teknik alarmın gecikmesi 5 s'dir. Koşul 5 s'den kısa sürerse alarm başlamaz.
5. Telefon sayfasındaki eğriler simülatörden gelir ve sentetiktir. Modelin gerçek dalgasını çizen telefon sayfası henüz yoktur.

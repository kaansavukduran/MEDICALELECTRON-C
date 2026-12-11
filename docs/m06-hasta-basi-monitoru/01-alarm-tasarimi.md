# 6.1 · Çok parametreli izleme ve alarm tasarımı

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste hasta başı monitörünün birçok değeri birlikte nasıl izlediğini öğrenirsin. Alarmın önceliğini, rengini, yanıp sönmesini ve sesini öğrenirsin. Alarm yorgunluğunu ve onu azaltan yöntemleri öğrenirsin. Bu ders için donanım gerekmez.

> UYARI: Bu dersteki eşikler bu modelin eğitim seçimidir (ÖNERİ). Klinik geçerlilikleri yoktur. Bu sayılarla kendine veya başkasına tanı koyma (B1 kural 7).

## Çok parametreli izleme

Parametre: monitörün ölçtüğü tek bir değerdir. Örnek: kalp hızı. Hasta başı monitörü birçok parametreyi aynı ekranda ve aynı anda izler.

Bu model dört parametreyi izler. Her parametre önceki bir modülden gelir.

| Parametre | Birim | Kaynak modül | Sensör | Ne sıklıkla |
|---|---|---|---|---|
| Kalp hızı (HR, heart rate) | atım/dk | MODÜL 3 (EKG) | M03-P01 AD8232 kartı | her saniye |
| SpO2 (kandaki oksijen doygunluğu) | % | MODÜL 2 (nabız oksimetre) | M02-P01 MAX30102 kartı | her saniye |
| Vücut ısısı | °C | MODÜL 1 (ateşölçer) | M01-P01 MLX90614 kartı | her saniye |
| Sistolik ve diyastolik basınç (SYS, DIA) | mmHg | MODÜL 5 (tansiyon) | yok: değer komutla yazılır | sen yazınca |

Kalp hızı bu modelde sadece EKG'den gelir. Nabız oksimetre de nabız hesaplar. Bu model o nabzı alarm için kullanmaz.

Tansiyon manşonu bu kutuya bağlanmaz. Manşonun pompası ve valfi ayrı bir güç devresi ve ayrı güvenlik korumaları ister (B1 kural 6). Bu yüzden iki cihaz ayrı kalır. MODÜL 5 modelinin sonucunu Bluetooth ile bu modele yazarsın: `NIBP 122 78`. NIBP (non-invasive blood pressure), vücuda girmeden yapılan kan basıncı ölçümüdür.

MODÜL 4 (steteskop) bu kutuda yoktur. Gerçek monitörler de kalp sesini izlemez.

Tık: alarm motorunun bir adımıdır. Bu modelde motor saniyede bir tık atar. Her tıkta dört parametreyi ve üç teknik bayrağı değerlendirir.

## İki tür alarm

| Tür | Ne zaman | Örnek | Bu modelde |
|---|---|---|---|
| Fizyolojik alarm | hastanın değeri sınır dışına çıkar | SpO2 90'ın altında | 11 kural |
| Teknik alarm | cihaz doğru ölçemez | SpO2 probu parmaktan çıktı | 3 kural |

Teknik alarm önemlidir. Elektrot çıkarsa monitör kalp hızını ölçemez. Bu durumda kalp hızı alarmı da çalışamaz. Personel bunu bilmelidir.

Bu model bir kural daha kullanır: sensörü çıkan parametre için fizyolojik kural çalışmaz. Örnek: elektrot çıkınca kalp hızı 0 olur. Model "KALP HIZI ÇOK DÜŞÜK" alarmı vermez. Sadece "EKG ELEKTRODU ÇIKTI" alarmı verir.

## Alarm önceliği

Öncelik: alarmın ne kadar çabuk yanıt istediğidir. IEC 60601-1-8 (tıbbi elektrikli cihazlarda alarm sistemleri standardı) üç öncelik tanımlar. Standardın tam tanımları: DOĞRULANMADI (standart metni okunmadı).

| Öncelik | Anlamı (bu modelin açıklaması) | Renk | Yanıp sönme | Ses |
|---|---|---|---|---|
| YÜKSEK | hemen yanıt gerekir | kırmızı | 2,0 Hz | 10 darbe, 8 s'de bir |
| ORTA | kısa sürede yanıt gerekir | sarı | 0,6 Hz | 3 darbe, 15 s'de bir |
| DÜŞÜK | farkında ol | camgöbeği | yanıp sönmez, sürekli yanar | 1 darbe, 30 s'de bir |

Hz (hertz): saniyedeki tekrar sayısıdır. 2,0 Hz, saniyede iki kez yanıp sönmek demektir.

Darbe: kısa bir bip sesidir. Bu modelde bir darbe 150 ms sürer. İki darbe arasında 100 ms sessizlik vardır. ms (milisaniye), saniyenin binde biridir.

Bu tablodaki renk, frekans ve darbe sayıları yaygın kaynaklardaki değerlerdir. IEC 60601-1-8 metniyle karşılaştırılmadı: DOĞRULANMADI. Tekrar aralıkları (8, 15, 30 s) ve darbe süreleri modelin seçimidir (ÖNERİ).

Neden üç işaret birlikte kullanılır:

- Renk, uzaktan bakan kişiye önceliği söyler.
- Yanıp sönme, göz ucuyla bile fark edilir. Hızlı yanıp sönme aciliyeti artırır.
- Ses, ekrana bakmayan kişiye ulaşır. Darbe sayısı, ekrana bakmadan önceliği ayırt ettirir.
- Bazı kişiler renkleri ayırt edemez. Bu yüzden öncelik sadece renkle verilmez. Yanıp sönme hızı ve yazı da önceliği söyler.

## Bu modelin alarm kuralları

Kural: bir parametreyi bir eşikle karşılaştıran ve bir öncelik veren satırdır. Bütün eşikler ÖNERİ'dir. Gerçek monitörde hekim eşikleri hastaya göre ayarlar.

| Kimlik | Ekran yazısı | Koşul | Temizleme eşiği | Öncelik | Gecikme |
|---|---|---|---|---|---|
| HR_COK_YUKSEK | KALP HIZI ÇOK YÜKSEK | HR > 150 | 145 | YÜKSEK | 5 s |
| HR_COK_DUSUK | KALP HIZI ÇOK DÜŞÜK | HR < 40 | 45 | YÜKSEK | 5 s |
| HR_YUKSEK | KALP HIZI YÜKSEK | HR > 120 | 115 | ORTA | 10 s |
| HR_DUSUK | KALP HIZI DÜŞÜK | HR < 50 | 55 | ORTA | 10 s |
| SPO2_COK_DUSUK | SpO2 ÇOK DÜŞÜK | SpO2 < 85 | 88 | YÜKSEK | 10 s |
| SPO2_DUSUK | SpO2 DÜŞÜK | SpO2 < 90 | 92 | ORTA | 15 s |
| ISI_COK_YUKSEK | ISI ÇOK YÜKSEK | ısı > 39,0 | 38,8 | ORTA | 30 s |
| ISI_YUKSEK | ISI YÜKSEK | ısı > 38,0 | 37,8 | DÜŞÜK | 30 s |
| ISI_DUSUK | ISI DÜŞÜK | ısı < 35,5 | 35,8 | ORTA | 30 s |
| SYS_YUKSEK | SİSTOLİK YÜKSEK | SYS > 180 | 175 | ORTA | 0 s |
| SYS_DUSUK | SİSTOLİK DÜŞÜK | SYS < 80 | 85 | ORTA | 0 s |
| EKG_ELEKTROT | EKG ELEKTRODU ÇIKTI | elektrot çıktı | - | DÜŞÜK | 5 s |
| SPO2_PROB | SpO2 PROBU ÇIKTI | prob çıktı | - | DÜŞÜK | 5 s |
| ISI_SENSOR | ISI SENSÖRÜ OKUNMUYOR | ısı okunmuyor veya 30 °C altı | - | DÜŞÜK | 5 s |

DIA için kural yoktur. Model DIA'yı sadece ekranda gösterir.

Tansiyon kurallarının gecikmesi 0 s'dir. Tansiyon her saniye ölçülmez. Yeni bir ölçüm gelince değer hemen değerlendirilir.

### Grup

Grup: aynı parametrenin kurallarıdır. Bir grupta birden çok kural etkin olabilir. Ekranda sadece en yüksek öncelikli olan görünür.

Örnek: kalp hızı 160 ise "ÇOK YÜKSEK" ve "YÜKSEK" koşulu birlikte vardır. Ekranda sadece "KALP HIZI ÇOK YÜKSEK" görünür. Böylece aynı sorun için iki alarm çıkmaz.

Bu modelde yedi grup vardır: kalp hızı, SpO2, ısı, tansiyon ve üç teknik bayrak.

Ekranda birden çok grup alarm verirse liste öncelik sırasına dizilir. Ekranın ilk satırı en yüksek öncelikli alarmı gösterir. Diğer alarmlar varsa "+diğer" yazar.

## Alarm yorgunluğu

Alarm yorgunluğu: personelin çok sayıda gereksiz alarm duyduktan sonra alarmlara geç yanıt vermesi veya hiç yanıt vermemesidir. Gereksiz alarm, hastada gerçek bir sorun yokken çalan alarmdır.

Gereksiz alarmın sık nedenleri:

- Kıpırdama: hasta kolunu oynatır. Değer birkaç saniye bozulur.
- Eşikte salınım: değer eşiğin hemen çevresindedir. Gürültü değeri eşiğin bir altına, bir üstüne taşır.
- Teknik sorun: prob kısa süre kayar ve yerine oturur.
- Hastaya uymayan eşik: hastanın olağan değeri varsayılan eşiğin dışındadır.

Bu model iki yöntemle gereksiz alarmı azaltır. İki yöntem birlikte "akıllı kip" adını alır.

### Gecikme

Gecikme: koşul belirli bir süre kesintisiz sürmeden alarm başlamaz. Kısa bir kıpırdama alarm yapmaz.

Örnek: SpO2 probu 3 s kayar ve yerine oturur. Gecikme 5 s'dir. Alarm başlamaz. Prob 40 s çıkık kalırsa alarm 5. saniyede başlar.

Gecikmenin bedeli vardır: gerçek bir sorun da geç bildirilir. Notebook bunu "desaturasyon" senaryosunda gösterir. Desatürasyon, SpO2'nin düşmesidir.

| Kural | Ham kipte ilk alarm | Akıllı kipte ilk alarm | Fark |
|---|---|---|---|
| SpO2 DÜŞÜK (ORTA) | 127. saniye | 145. saniye | 18 s |
| SpO2 ÇOK DÜŞÜK (YÜKSEK) | 159. saniye | 169. saniye | 10 s |

Bu yüzden ciddi kuralın gecikmesi kısadır. YÜKSEK öncelikli kalp hızı kuralları 5 s bekler. ORTA öncelikli kalp hızı kuralları 10 s bekler.

### Histerezis

Histerezis: alarmın başladığı eşik ile bittiği eşiğin farklı olmasıdır. Alarm başlayınca değer daha güvenli bir "temizleme eşiğine" dönmeden bitmez.

Örnek: SpO2 DÜŞÜK alarmı SpO2 90'ın altına inince başlar. Alarm SpO2 92'ye çıkmadan bitmez.

Histerezis olmazsa ne olur: SpO2 89, 90, 89, 91, 89 diye salınır. Her 90 altı geçişte yeni bir alarm başlar. Histerezis bu salınımı tek bir alarm yapar.

```
SpO2
 92 - - - - - - - - - - - - - - - - - - -  temizleme eşiği: alarm burada biter
 90 ───────────────────────────────────  alarm eşiği: alarm burada başlar
 88        \/\/\/\/\/\/\/\
           ^ alarm başlar          ^ alarm sadece 92 üstünde biter
```

### Notebook'un sonuçları

Alarm sayısı: bir parametre grubunda alarm durumunun başladığı an sayısıdır. Saatlik oran = alarm sayısı × 3600 / süre (s).

Ham kip: gecikme yok, histerezis yok. Akıllı kip: gecikme ve histerezis açık. Sonuçlar `notebooks/m06-monitor.ipynb` bölüm 4'ün çıktısıdır (Claude Code çalıştırdı, 2026-12-11).

| Senaryo | Süre | Ham kip | Akıllı kip |
|---|---|---|---|
| normal | 600 s | 0 alarm (0,0/saat) | 0 alarm (0,0/saat) |
| desaturasyon | 600 s | 3 alarm (18,0/saat) | 1 alarm (6,0/saat) |
| tasikardi | 600 s | 3 alarm (18,0/saat) | 1 alarm (6,0/saat) |
| teknik | 600 s | 5 alarm (30,0/saat) | 3 alarm (18,0/saat) |
| karisik | 600 s | 3 alarm (18,0/saat) | 3 alarm (18,0/saat) |
| sinirda | 3600 s | 37 alarm (37,0/saat) | 0 alarm (0,0/saat) |

Taşikardi: kalp hızının yüksek olmasıdır.

Senaryoları oku:

- "sinirda": SpO2 ortalaması 91'dir. Eşik 90'dır. Gerçek bir düşüş yoktur, sadece ölçüm gürültüsü vardır. Ham kip bir saatte 37 alarm verir. Akıllı kip hiç alarm vermez.
- "tasikardi": 40. ve 75. saniyede kısa kıpırdama artefaktı vardır. Ham kipte 40. saniyedeki 3 saniyelik artefakt YÜKSEK alarm başlatır. Akıllı kip artefaktı süzer. Gerçek hızlanmayı 188. saniyede ORTA, 223. saniyede YÜKSEK olarak bildirir.
- "teknik": prob 3 s, elektrot 2 s çıkar ve yerine oturur. Ham kip bunlara da alarm verir. Akıllı kip sadece uzun süren üç çıkmayı bildirir: 125., 305. ve 455. saniyede.
- "karisik": üç sorun da gerçektir. İki kip aynı sayıda alarm verir. Akıllı kip gerçek alarmı silmez, sadece geciktirir.

Bu sayılar sadece bu modelin sentetik verisi içindir. Gerçek yoğun bakım alarm oranları bu sayılardan çok farklı olabilir: DOĞRULANMADI.

## Kilitleme, onay ve yükseltme

### Kilitleme

Kilitleme (latching): alarm koşulu bitse de alarm onaylanana kadar ekranda kalır. Bu modelde sadece YÜKSEK öncelikli alarmlar kilitlenir.

Neden: SpO2 kısa süre 80'e düşüp düzelebilir. Personel o sırada odada olmayabilir. Kilit, olayın olduğunu personele gösterir.

### Onay

Onay (acknowledge): personelin alarmı gördüğünü cihaza bildirmesidir. Bu modelde onay düğmesi (M06-P03) veya `ACK` komutu onay verir.

Onay şunları yapar:

1. Etkin bütün alarmlar "onaylandı" olur.
2. Kilitler açılır. Koşulu bitmiş YÜKSEK alarm ekrandan kalkar.
3. Ses 120 s durur. Ekranda "SES KAPALI" yazar.
4. Işık ve ekrandaki alarm yazısı sürer. Onay sorunu çözmez.
5. Ses durmuşken yeni bir alarm başlarsa ses hemen yeniden açılır (ÖNERİ).

120 s'lik ses duraklaması (`ACK_PAUSE_S`) modelin seçimidir. IEC 60601-1-8'deki üst sınırla ilişkisi: DOĞRULANMADI.

Bu modelde alarmı tamamen kapatan bir düğme yoktur. Gerçek monitörlerde alarm kapatma ayrı ve sınırlı bir işlemdir.

### Yükseltme

Yükseltme (escalation): ORTA öncelikli fizyolojik alarm 180 s onaylanmazsa ekranda YÜKSEK olarak görünür (ÖNERİ). Renk kırmızıya, ses 10 darbeye döner.

Neden: kimse yanıt vermiyorsa sorun büyüyor olabilir. Yükseltme, alarmın gözden kaçmasını zorlaştırır.

Teknik alarmlar yükseltilmez. Onaylanan alarm yükseltilmez.

### Örnek zaman çizelgesi

Notebook bölüm 3, "karisik" senaryosunun çıktısıdır.

| Saniye | En yüksek öncelik | Işık | Ses | Ekrandaki alarmlar |
|---|---|---|---|---|
| 0 | yok | sönük | yok | - |
| 161 | DÜŞÜK | camgöbeği, sürekli | 1 darbe | ISI YÜKSEK |
| 260 | ORTA | sarı, 0,6 Hz | 3 darbe | SİSTOLİK YÜKSEK, ISI YÜKSEK |
| 341 | ORTA | sarı, 0,6 Hz | 3 darbe | SpO2 DÜŞÜK, SİSTOLİK YÜKSEK, ISI YÜKSEK |
| 349 | YÜKSEK | kırmızı, 2,0 Hz | 10 darbe | SpO2 ÇOK DÜŞÜK (kilitli), SİSTOLİK YÜKSEK, ISI YÜKSEK |
| 440 | YÜKSEK | kırmızı, 2,0 Hz | 10 darbe | SİSTOLİK YÜKSEK 180 s onaylanmadı: YÜKSEK oldu |
| 470 | ORTA | sarı, 0,6 Hz | SES DURDU | onay: SpO2 düzelmişti, kilit kalktı |
| 499 | ORTA | sarı, 0,6 Hz | SES DURDU | ısı düzeldi: sadece SİSTOLİK YÜKSEK |
| 500 | yok | sönük | yok | yeni tansiyon ölçümü normal |

## YAP: simülatörle altı deney

GEREKENLER
- tarayıcı (telefon veya bilgisayar)
- sitedeki "Hasta başı monitörü simülatörü" sayfası (`site/sim/monitor.html`)
- süre: 30 dakika

1. Simülatör sayfasını aç.
2. "Karışık: üç öncelik" senaryosunu seç ve "Başlat" düğmesine bas.
3. DÜŞÜK, ORTA ve YÜKSEK önceliğin başladığı saniyeleri yaz.
4. SpO2 YÜKSEK alarmı başlayınca SpO2'nin düzelmesini bekle.
5. "Onay: sesi 120 s durdur" düğmesine bas. Ses satırındaki geri sayımı izle.
6. "Eşikte salınan SpO2 (alarm yorgunluğu)" senaryosunu seç.
7. "Akıllı kip" kutusunun işaretini kaldır ve "Başlat" düğmesine bas.
8. "Alarm yorgunluğu" bölümündeki iki sayıyı yaz.
9. "Hızlanan kalp ve kıpırdama artefaktı" senaryosunu iki kipte çalıştır.
10. "Prob ve elektrot çıkması (teknik alarm)" senaryosunu iki kipte çalıştır.

BAŞARI KONTROLÜ
- Karışık senaryoda DÜŞÜK 161., ORTA 260., YÜKSEK 349. saniyede başlar.
- Kilitli YÜKSEK alarm, SpO2 düzeldikten sonra da onaya kadar ekranda kalır.
- Onaydan sonra ses 120 s durur. Renkli işaret sürer.
- Eşikte salınan SpO2 senaryosunda 10 dakikada ham kip 7, akıllı kip 0 alarm verir.
- Kıpırdama artefaktı ham kipte YÜKSEK alarm başlatır. Akıllı kipte alarm başlatmaz.

OLMAZSA
1. Grafikler boşsa sayfayı yenile.
2. Saniyeler tutmazsa hızı "gerçek zaman" yap. Hızlı çalıştırmada saniye sayacına bak.

NEDEN
- Simülatör, notebook ve firmware aynı alarm motorunu kullanır. Simülatörde gördüğün davranışı donanımda da görürsün.
- Ham kipte kilitli YÜKSEK alarm, 3 saniyelik bir artefakttan sonra onaya kadar ekranda kalır. Bu, yanlış alarmın personele bedelini gösterir.

## YAP: notebook'u çalıştır

GEREKENLER
- MODÜL 0 ders 0.5'te kurduğun Python ve Jupyter
- `notebooks/m06-monitor.ipynb`
- süre: 15 dakika

1. Notebook'u aç.
2. "Run > Run All Cells" seç.
3. Bölüm 1'deki kural tablosunu bu dersteki tabloyla karşılaştır.
4. Bölüm 3'teki zaman çizelgesini oku.
5. Bölüm 4'teki yorgunluk tablosunu oku.

BAŞARI KONTROLÜ
- Bölüm 1 şunu yazar: `Kural sayısı: 14  Onay ses duraklaması: 120 s  Yükseltme: 180 s`.
- Bölüm 4 şunu yazar: `sinirda: ham 37 alarm/saat, akıllı 0 alarm/saat`.

OLMAZSA
1. `ModuleNotFoundError` hatası çıkarsa Jupyter'i depo klasöründen veya `notebooks` klasöründen başlat.
2. Grafik çıkmazsa matplotlib kurulumunu denetle (MODÜL 0 ders 0.5).

NEDEN
- Sentetik veri tohumlu bir rastgele sayı üreteciyle üretilir. Tohum, üretecin başlangıç sayısıdır. Bu yüzden her çalıştırmada aynı sayılar çıkar.

## Kendini sına

1. Fizyolojik alarm ile teknik alarm arasındaki fark nedir?
2. Bu modelde YÜKSEK öncelik hangi renk, yanıp sönme ve sesle verilir?
3. SpO2 DÜŞÜK alarmı SpO2 kaçın altında başlar, kaçın üstünde biter? Bu davranışın adı nedir?
4. Gecikmenin bedeli nedir? Notebook'tan bir örnek ver.
5. Onay düğmesi neleri yapar, neyi yapmaz?

Cevap anahtarı
1. Fizyolojik alarm hastanın değeri sınır dışına çıkınca çalar. Teknik alarm cihaz doğru ölçemeyince çalar. Örnek: prob çıktı.
2. Kırmızı, 2,0 Hz yanıp sönme, 8 s'de bir 10 darbe. Değerler DOĞRULANMADI.
3. 90'ın altında başlar, 92'nin üstünde biter. Adı histerezistir.
4. Gerçek sorun da geç bildirilir. Desaturasyon senaryosunda SpO2 DÜŞÜK alarmı ham kipte 127., akıllı kipte 145. saniyede başlar.
5. Alarmları onaylar, YÜKSEK alarmın kilidini açar ve sesi 120 s durdurur. Işığı ve ekrandaki yazıyı durdurmaz. Sorunu çözmez.

Sonraki ders: [6.2 Devreyi tek kutuda kur](02-yap-devre.md).

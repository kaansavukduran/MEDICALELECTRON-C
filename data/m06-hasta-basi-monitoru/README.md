# MODÜL 6 veri klasörü

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde gerçek kişi verisi kullanılmaz. Notebook (`notebooks/m06-monitor.ipynb`) ve simülatör (`site/sim/monitor.html`) bütün ölçümleri kodla üretir (`notebooks/lib/alarm_model.py`, `synth_stream` işlevi). Bu yüzden veri dosyası gerekmez. Açık veri seti kullanılmadı; lisans dosyası gerekmez.

| Dosya | İçerik | Kaynak |
|---|---|---|
| `data/m06-hasta-basi-monitoru/kayit.csv` | Senin kaydın (isteğe bağlı). Bluetooth terminalinin kayıt dosyası. Notebook sadece `V,` ile başlayan satırları okur; `W,` ve `#` satırlarını atlar. Başlık satırı gerekmez. | Sen kaydedersin (ders 6.4, YAP 7). |


`V` satırının sütunları: `V,t_s,nabiz,spo2,isi,sys,dia,elektrot_cikti,prob_cikti,isi_cikti,oncelik,ses_durdu,alarmlar` (ders 6.3).

## Sentetik akış nasıl üretilir

- Her saniye bir ölçüm seti üretilir: kalp hızı, SpO2, ısı, SYS, DIA ve üç teknik bayrak.
- Temel değerler: kalp hızı 78/dk, SpO2 %97, ısı 36,8 °C, tansiyon 122/78 mmHg.
- Gürültü: birinci dereceden özbağlanımlı süreç (AR(1)). Her yeni gürültü değeri bir önceki değerin bir kısmı ile yeni bir rastgele sayının toplamıdır. Rastgele sayılar sabit tohumlu bir doğrusal kongrüans üretecinden (LCG, linear congruential generator) gelir. Bu yüzden her çalıştırmada aynı akış çıkar.
- Olaylar: bir değeri belirli bir sürede yeni bir düzeye taşır. Olay rampayla başlar ve rampayla biter.
- Kıpırdama artefaktı: kalp hızına birkaç saniyelik bir sıçrama eklenir.
- Teknik olay: elektrot, prob veya ısı sensörü belirli bir süre "çıktı" olur. O sürede ilgili değer 0 (değer yok) olur.
- Tansiyon 20. saniyede ilk kez, sonra 300 saniyede bir ölçülür ("karisik" senaryosunda 240 saniyede bir).
- Değerler monitör ekranındaki gibi yuvarlanır: kalp hızı ve SpO2 tam sayıya, ısı bir ondalığa. SpO2 %100'ü geçmez.

## Senaryolar

Her senaryo 600 s'dir. Notebook'un yorgunluk tablosu "sinirda" senaryosunu 3600 s çalıştırır.

| Senaryo | Ne olur | Onay anları |
|---|---|---|
| `normal` | olay yok | - |
| `desaturasyon` | SpO2 90. saniyede düşmeye başlar ve 90 s'de 80'e iner; olay 300 s sürer ve aynı hızla döner | 200. ve 420. saniye |
| `tasikardi` | 40. saniyede 3 s, 75. saniyede 2 s kıpırdama artefaktı; kalp hızı 120. saniyede yükselmeye başlar ve 120 s'de 165'e çıkar; olay 360 s sürer | - |
| `teknik` | prob 3 s ve 40 s, elektrot 2 s ve 60 s, ısı sensörü 40 s çıkar | - |
| `karisik` | ısı 38,6 °C'ye yükselir; 260. saniyedeki tansiyon 188/104 çıkar; SpO2 300. saniyede düşmeye başlar ve 50 s'de 81'e iner; olay 150 s sürer | 470. saniye |
| `sinirda` | SpO2 ortalaması 91, gürültü 1,5 kat; gerçek düşüş yok | - |

## Referans tablo: `site/sim/alarm-ref.json`

Bu dosya bu klasörde değildir. Simülatör klasöründedir. Üç dilin (Python, JavaScript, C++) aynı alarm hesabını yaptığını denetler. `python3 notebooks/lib/alarm_model.py` komutu dosyayı yeniden üretir. `node tools/check-models.mjs` JavaScript ve C++ hesabını bu tabloyla karşılaştırır.

| Alan | İçerik |
|---|---|
| `rules` | 14 kural: kimlik, ekran yazısı, parametre, işlem, eşik, temizleme eşiği, öncelik, gecikme, grup |
| `cases` | 6 senaryo. Her biri: ad (`name`), onay anları (`acks`), 0., 17., 150., 333. ve 599. saniyedeki ölçüm değerleri (`probe`), akıllı kip (`akilli`) ve ham kip (`ham`) sonucu |
| `cases[].akilli`, `cases[].ham` | her saniyede en yüksek öncelik (`top`), yeni alarmlar `[saniye, kural sırası]` (`new`), ses duraklaması (`paused`), alarm sayısı (`episodes`), alarm sayısının başlangıç önceliğine göre dağılımı (`by_prio`: yok, DÜŞÜK, ORTA, YÜKSEK) |
| `stream` | "karisik" senaryosunun bütün ölçümleri (`vitals`, 600 s), onay anı ve akıllı kip sonucu |
| `shape` | olay biçimi işlevinin 5 örnek değeri |
| `const` | `ACK_PAUSE_S` 120, `ESCALATE_S` 180 |

`cases` içindeki alarm sayıları (600 s):

| Senaryo | Akıllı kip | Ham kip |
|---|---|---|
| `normal` | 0 | 0 |
| `desaturasyon` | 1 | 3 |
| `tasikardi` | 1 | 3 |
| `teknik` | 3 | 5 |
| `karisik` | 3 | 3 |
| `sinirda` | 0 | 7 |

Bu sayılar sentetik verinin sonucudur. Kimsenin ölçümü değildir.

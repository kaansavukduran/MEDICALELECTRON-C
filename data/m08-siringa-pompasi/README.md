# MODÜL 8 veri klasörü

EĞİTİM MODELİ – TANI İÇİN DEĞİL

| Dosya | İçerik | Kaynak |
|---|---|---|
| `kayit.csv` | Senin kaydın (isteğe bağlı). Bluetooth terminalinden kaydedilir. Başlık satırı: `t_s,durum,hiz_mLsa,verilen_mL,kuvvet_N,basinc_mmHg,kalan_mL,alarm,ham`. `SEND_MODE 0`: saniyede bir satır. `SEND_MODE 1`: her kuvvet örneği (10 satır/s). `#` ile başlayan satırlar olaydır (BASLAT, TEMAS, ALARM, ONAY) ve notebook bunları atlar. | Sen kaydedersin. |

Durum kodları: 0 HAZIR, 1 YAKLAŞ, 2 ÇALIŞIYOR, 3 ALARM, 4 GERİ ÇEKME, 5 BOŞ, 9 GERİ GİDİYOR. Alarm kodları: 1 tıkanma, 2 kuvvet sınırı, 3 şırınga bitiyor, 4 şırınga boş, 5 şırınga yok, 6 sensör yok.

UYARI: Şırıngada sadece su olur. Hortum insana bağlanmaz (B1 kural 5).

Bu modülde kişi verisi yoktur. Notebook (`notebooks/m08-siringa-pompasi.ipynb`) ve simülatör pompayı, hortumu, kuvvet sensörünü ve teraziyi kodla benzetir (`notebooks/lib/pump_model.py`). Açık veri seti kullanılmadı; lisans dosyası gerekmez.

## Referans tablo: `site/sim/pump-ref.json`

Bu dosya simülatör klasöründedir. Üç dilin (Python, JavaScript, C++) aynı hesabı yaptığını denetler. `python3 notebooks/lib/pump_model.py` komutu dosyayı yeniden üretir. `node tools/check-models.mjs` JavaScript ve C++ hesabını bu tabloyla karşılaştırır.

| Alan | İçerik |
|---|---|
| `geom` | 4 şırınga × 5 hız: alan, adım hacmi, adım hızı, DDA artımı, gerçek hız, kompliyans, alarm kuvveti, alarm süresi tahmini |
| `dda` | DDA toplayıcısı: başlangıç, artım, kesme sayısı, adım sayısı, son değer |
| `runs` | 5 çalışma (10 mL/sa YAKLAŞ açık ve kapalı, çap +%1,5, 1 mL/sa, 2 mL ile boşalma): terazi, hacim hatası, olay zamanları, örnek noktalar |
| `occ` | 4 tıkanma deneyi: alarm süresi, alarm ve açılış basıncı, bolus |
| `alarm_tbl` | 8 hızda tıkanmadan alarma süre (tahmin ve benzetim) ve bolus |
| `trumpet` | 10 mL/sa trompet eğrisi (2, 5, 11, 30 dk pencere) ve başlangıç akışı örnekleri |
| `stream` | bir tıkanma deneyinin bütün kuvvet örnekleri ve bulucunun sonucu (C++ sınaması) |
| `near` | "şırınga bitiyor" sınırı (mL) |

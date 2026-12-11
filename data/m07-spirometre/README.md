# MODÜL 7 veri klasörü

EĞİTİM MODELİ – TANI İÇİN DEĞİL

| Dosya | İçerik | Kaynak |
|---|---|---|
| `kayit.csv` | Senin kaydın (isteğe bağlı). `SEND_MODE 1` ile Bluetooth terminalinden kaydedilir. Başlık satırı: `t_s,dp_Pa,akis_Ls,hacim_L,durum`. Notebook `dp_Pa` sütununu yeniden işler. `#` ile başlayan satırlar atlanır. | Sen kaydedersin. |

UYARI: Kayıt sırasında USB kablosu takılı olmaz. Model pille çalışır (B1 kural 1 ve 2). Her kişi yeni, tek kullanımlık ağızlık filtresi kullanır.

Bu modülde gerçek kişi verisi kullanılmaz. Notebook (`notebooks/m07-spirometre.ipynb`) ve simülatör sentetik üflemeyi ve 3 L şırınga itişini kodla üretir (`notebooks/lib/spiro_model.py`, `synth` ve `synth_syringe` işlevleri). Açık veri seti kullanılmadı; lisans dosyası gerekmez.

## Referans tablo: `site/sim/spiro-ref.json`

Bu dosya simülatör klasöründedir. Üç dilin (Python, JavaScript, C++) aynı hesabı yaptığını denetler. `python3 notebooks/lib/spiro_model.py` komutu dosyayı yeniden üretir. `node tools/check-models.mjs` JavaScript ve C++ hesabını bu tabloyla karşılaştırır.

| Alan | İçerik |
|---|---|
| `cases` | 6 sentetik üfleme: ayar (`synth`), örnek sensör değerleri (`probe`), sonuç (`res`), eğri noktaları (`curve`), eğri biçimi (`shape`) |
| `cal` | 3 L şırınga, 4 itiş hızı; doğrusal ve karesel model; kalibrasyon kazancı, önce ve sonra hata |
| `stream` | bir üflemenin bütün sensör örnekleri ve sonucu (C++ sınaması) |
| `syringe` | bir şırınga itişinin bütün sensör örnekleri, ölçülen hacim, hata ve yeni kazanç |
| `btps`, `flow` | BTPS çarpanı ve basınç farkından akış sınamaları |

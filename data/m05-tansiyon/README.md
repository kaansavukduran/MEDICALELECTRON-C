# MODÜL 5 veri klasörü

EĞİTİM MODELİ – TANI İÇİN DEĞİL

| Dosya | İçerik | Kaynak |
|---|---|---|
| `kayit.csv` | Senin kaydın (isteğe bağlı). `SEND_MODE 1` ile Bluetooth terminalinden kaydedilir. Başlık satırı: `t_s,basinc_mmHg,salinim_mmHg,durum`. Notebook sadece `durum` 3 (ölçüm) satırlarını kullanır. `#` ile başlayan satırlar atlanır. | Sen kaydedersin (ders 5.4, YAP 4 ve YAP 5). |

Bu modülde gerçek kişi verisi kullanılmaz. Notebook (`notebooks/m05-tansiyon.ipynb`) ve simülatör sentetik manşon basıncını kodla üretir (`notebooks/lib/bp_model.py`, `synth` işlevi). Bu yüzden veri dosyası gerekmez. Açık veri seti kullanılmadı; lisans dosyası gerekmez.

Sentetik kayıt nasıl üretilir:

- Manşon basıncı başlangıç değerinden (170 mmHg) 3 mmHg/s ile 40 mmHg'ye iner. Örnekleme 40 Hz'dir.
- Her atım 0,3 s süren yarım sinüs biçiminde bir salınımdır. En büyük genlik 2 mmHg'dir.
- Zarf iki yarım Gauss eğrisidir. MAP'te en büyüktür. SYS'de en büyüğün %55'i, DIA'da %85'idir. MAP = DIA + (SYS − DIA) / 3.
- İsteğe bağlı: gürültü (sabit tohumlu sözde rastgele sayı) ve ölçümün ortasında bir kol hareketi.

## Referans tablo: `site/sim/bp-ref.json`

Bu dosya bu klasörde değildir. Simülatör klasöründedir. Üç dilin (Python, JavaScript, C++) aynı hesabı yaptığını denetler. `python3 notebooks/lib/bp_model.py` komutu dosyayı yeniden üretir. `node tools/check-models.mjs` JavaScript ve C++ hesabını bu tabloyla karşılaştırır.

| Alan | İçerik |
|---|---|
| `cases` | 5 sentetik durum: sentetik ayar (`synth`), seçilmiş örnek değerleri (`probe`), sonuç (`ok`, `artifact`, `sys`, `map`, `dia`, `beats`) ve her atımın (basınç, genlik) çifti (`pairs`) |
| `stream` | 130/85 mmHg, nabız 75/dk, gürültülü bir kaydın bütün basınç örnekleri (1733 örnek) ve sonucu |
| `guard` | güvenlik bekçisi sınamaları: her satır (basınç, süre, tetiklendi mi, neden). Neden 1 basınç, 2 süredir. |

`cases` içindeki 5 durum:

| Sentetik ayar | Sonuç (SYS/DIA, MAP, atım) |
|---|---|
| 120/80, nabız 72 | 120,0/79,3, MAP 95,2, 50 atım, geçerli |
| 140/90, nabız 60, gürültü 0,2 | 139,5/88,5, MAP 107,3, 43 atım, geçerli |
| 100/60, nabız 100, gürültü 0,1 | 100,8/59,3, MAP 74,8, 69 atım, geçerli |
| 170/105, nabız 55, başlangıç 200 mmHg | 169,5/104,3, MAP 131,5, 47 atım, geçerli |
| 120/80, nabız 72, gürültü 0,1, kol hareketi 8 mmHg | hareket bulundu; geçersiz |

Başlangıç 200 mmHg olan durum sadece hesap sınamasıdır. Model şişirmeyi 180 mmHg'de keser.

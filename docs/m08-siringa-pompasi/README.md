# MODÜL 8 · Şırınga pompası

EĞİTİM MODELİ – TANI İÇİN DEĞİL

## Dersler

1. [Motor adımından hacme](01-hacim.md)
2. [Motor hareketini pistona kadar izle](02-yap-devre.md)
3. [Firmware ve durum kaydı](03-yap-kod.md)
4. [Su hacmini ölç](04-dogrulama.md)

Parça listesi: `hardware/m08-siringa-pompasi/bom.csv`.

## a. KLİNİKTE

Şırınga pompası pistonu kontrollü biçimde ilerletir. Bu derste motor hareketi, hesaplanan hacim ve hortumdan çıkan su arasındaki ilişkiyi inceleyeceksin.

## b. FİZİK VE FİZYOLOJİ

Pistonun ittiği hacim, şırınganın iç kesit alanı ile pistonun ilerlediği mesafenin çarpımıdır. Çap ayarı yanlışsa aynı motor hareketi için hesaplanan hacim de yanlış olur. Hortum esnediğinde piston ilerlerken suyun bir kısmı önce hortumu genişletir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Şırınga yatağı gövdeyi sabitler. Motor ve vida, dönme hareketini piston boyunca ilerlemeye çevirir. Kuvvet algılayıcısı iticinin karşılaştığı direnci izler. Motorun adımlarını saymak, hortum ucundan çıkan sıvıyı doğrudan ölçmez.

## d. YAP

> UYARI: Masa deneyinde yalnız su kullan. Hortumun ucu toplama kabına gider. Modeli insana bağlama.

GEREKENLER · Tarayıcı ve yapım atölyesindeki MODÜL 8 modeli.

1. Malzeme listesinden şırınga yatağını bul.
2. Montaj sırasını aç. Motorla itici arasındaki hareket yolunu izle.
3. Simülatörde pompayı başlat. Hacim grafiğini gözle.
4. Hattı klemp ile kapat. Basınç grafiğini ve alarmı izle.

BAŞARI KONTROLÜ · Piston ilerlerken neden aynı anda çıkışta su görülmeyebileceğini açıkla.

OLMAZSA · Yeni şırınga düğmesiyle simülasyonu sıfırla. Pompayı tekrar başlat.

NEDEN · İtici konumu ile sıvı çıkışı farklı büyüklüklerdir.

## e. KOD

Simülatörün pompa modeli ile firmware hesapları ortak referans değerleriyle sınanır. Notebook dosyası: `notebooks/m08-siringa-pompasi.ipynb`. Devre bağlantıları: `hardware/m08-siringa-pompasi/wiring.md`.

## f. GERÇEK CİHAZLA FARK

Simülatörde şırınga çapını değiştirerek hacim hatasını gözleyebilirsin. Bu eğitim modeliyle ilaç verilmez. Fiziksel düzeneğin çıkışı ayrı bir su deneyiyle ölçülmelidir.

## g. STANDART VE MEVZUAT

Bu ders klinik uygunluk değerlendirmesi içermez. Model hesabının doğrulanması ile fiziksel akışın ölçülmesi ayrı kontrollerdir.

## h. KENDİNİ SINA

1. Gövdeyi hangi parça sabitler? Şırınga yatağı.
2. Motor hareketini doğrusal harekete ne çevirir? Vida ve itici düzeni.
3. Hacim hesabında hangi çap kullanılır? Şırınganın iç çapı.
4. Tıkanmada hangi grafiği izlersin? Hat basıncını.
5. Masa deneyinde hortum nereye gider? Su toplama kabına.

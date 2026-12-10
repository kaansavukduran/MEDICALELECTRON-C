# 3.4 · P-QRS-T dalgasını gör ve kalp hızını doğrula (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste iki kabul ölçütünü sınarsın:

1. Ekranda P-QRS-T dalgası görünür.
2. Model kalp hızı, elle sayılan nabızla ±5 atım/dk içindedir (ÖNERİ: ek ölçüt).

> UYARI: Model pil ile çalışır. Elektrotlar vücuttayken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2).

> UYARI: Sonuçla kendine veya başkasına tanı koyma (B1 kural 7). Göğüs ağrısı, çarpıntı, baygınlık veya nefes darlığı varsa acil yardım (112) ara.

## YAP 1: kaydı al

GEREKENLER
- ders 3.3'teki pille çalışan model, takılı elektrotlar ve Bluetooth terminali
- kronometre
- süre: 15 dakika

1. Terminal uygulamasında kaydı başlat ("Log" veya "Kaydet").
2. Otur. Kollarını masaya koy. 1 dakika gevşe.
3. 60 saniye boyunca kıpırdama ve konuşma.
4. Kaydı durdur.
5. Pil anahtarını kapat.
6. Elektrot uçlarını çıkar. Elektrotları cildinden yavaşça çıkar.

BAŞARI KONTROLÜ
- Kayıt en az 60 saniye uzunluğundadır.
- Kayıtta `#` ile başlayan satırlardan sonra virgüllü veri satırları vardır.

OLMAZSA
1. Terminal kaydı kesiliyorsa `config.h` içinde `SEND_RAW` değerini 0 yap. Bu durumda notebook dalgayı çizemez; sadece QRS satırları gelir.

NEDEN
- Ham kayıt (250 satır/s) notebook'ta dalgayı yeniden çizmeyi sağlar.

## YAP 2: dalgaları tanı

GEREKENLER
- YAP 1'deki kayıt
- `notebooks/m03-ekg.ipynb`
- süre: 20 dakika

1. Kaydı bilgisayara aktar.
2. Dosyayı `data/m03-ekg/kayit.csv` adıyla kaydet.
3. Notebook'u aç.
4. "Run > Run All Cells" seç.
5. Bölüm 8'deki grafikte bir atımı seç.
6. P, QRS ve T dalgasını sırayla bul.
7. Sonucu aşağıdaki tabloya yaz.

| Dalga | Gördüm mü | Not |
|---|---|---|
| P | | |
| QRS | | |
| T | | |

BAŞARI KONTROLÜ
- QRS her atımda açıkça görünür. Kırmızı işaret her QRS'in üstündedir.
- P ve T dalgası görünür. Kabul ölçütü 1: OKUYUCU DOĞRULAMASI BEKLİYOR. Sonucu `docs/m03-ekg/README.md` kabul tablosuna yaz.

OLMAZSA
1. P dalgası görünmüyorsa gürültü yüksek olabilir. Elektrotları yenile, prizden uzaklaş ve kaydı tekrarla.
2. Dalga çok küçükse elektrotları bilek yerine köprücük kemiklerinin altına yapıştır (RA sağ, LA sol). RL sağ alt karına gider.

NEDEN
- Bilekten alınan Derivasyon I'de P dalgası küçüktür. Göğse yakın yerleşim sinyali büyütür.

## YAP 3: kalp hızını elle sayılan nabızla karşılaştır

> UYARI: Model pil ile çalışır. USB kablosu takılı değildir.

GEREKENLER
- ders 3.3'teki model ve takılı elektrotlar
- kronometre
- süre: 15 dakika

1. Pil anahtarını aç. Ekranda kalp hızı görünene kadar bekle.
2. Sağ elinin işaret ve orta parmağını sol bileğinin başparmak tarafına koy.
3. Kronometreyi başlat ve 60 saniye boyunca nabzını say.
4. Sayım bitince ekrandaki kalp hızını oku.
5. İki sayıyı tabloya yaz.
6. Adım 3–5'i iki kez daha yap.

| Ölçüm | Elle sayım (atım/dk) | Model (atım/dk) | Fark | ±5 içinde mi |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

BAŞARI KONTROLÜ
- Üç ölçümde fark ±5 atım/dk içindedir. Kabul ölçütü 2: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Model değeri elle sayımın iki katıysa T dalgası QRS sayılıyor olabilir. Notebook bölüm 8'deki kırmızı işaretlere bak.
2. Nabzı sayarken kolun hareket ederse kas gürültüsü artar. Sayım için sol kolunu masada tut; sağ elinle say.

NEDEN
- Model son 8 RR aralığının ortalamasını gösterir. Sayım 60 saniyenin ortalamasıdır. Solunum kalp hızını biraz değiştirir (solunum sinüs aritmisi). Küçük fark normaldir.

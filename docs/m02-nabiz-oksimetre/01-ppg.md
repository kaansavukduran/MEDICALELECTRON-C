# 2.1 · Işık, kan ve PPG dalgası

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste nabız oksimetrenin fiziğini öğrenirsin. Donanım gerekmez. Simülatör ve notebook yeterlidir.

## Kavramlar

| Terim | Anlamı |
|---|---|
| Dalga boyu | ışığın rengini belirleyen uzunluk; nm (nanometre: metrenin milyarda biri) ile yazılır |
| Emme (absorpsiyon) | ışığın enerjisinin bir maddede kalması |
| Hb | oksijensiz hemoglobin |
| HbO2 | oksijenli hemoglobin |
| SpO2 | atımlı kanda HbO2'nin oranı: HbO2 / (HbO2 + Hb) × 100 |
| PPG | fotopletismografi: ışıkla kan hacmi değişimini ölçme |
| AC ve DC | sinyalin atımla değişen kısmı ve sabit kısmı |
| PI | perfüzyon indeksi: AC / DC × 100 |

## İki renk neden gerekir

Hb ve HbO2 aynı ışığı farklı oranda emer. Kırmızı ışıkta (660 nm) Hb çok daha fazla emer. Kızılötesinde (880–940 nm) HbO2 biraz daha fazla emer.

Kan oksijen kaybedince Hb artar. Kırmızı ışık daha çok emilir. IR ışık hemen hemen aynı kalır. İki rengin karşılaştırılması oksijen oranını verir.

Tek renk yetmez. Tek renkte ışığın azalması kan miktarından mı, oksijenden mi geliyor bilinmez.

## Beer-Lambert yasası

Işık emici bir ortamdan geçerken üstel olarak azalır:

I = I₀ × e^(−ε × c × d)

- I₀: giren ışık. I: çıkan ışık.
- ε: maddenin o dalga boyundaki emme katsayısı.
- c: emicinin yoğunluğu. d: ışığın yolu.

Kalp atınca atardamarlar genişler. Yol (d) biraz uzar. Işık biraz daha azalır. Bu küçük değişim PPG dalgasıdır.

## AC, DC ve R oranı

Fotodiyot sayısının büyük kısmı sabittir (DC): deri, kemik, kas ve toplardamar kanı. Sadece küçük bir kısmı atımla değişir (AC).

R oranı iki rengin AC/DC oranlarını karşılaştırır:

R = (AC_kırmızı / DC_kırmızı) / (AC_IR / DC_IR)

- SpO2 yüksekken kırmızı az emilir: R küçüktür (yaklaşık 0,5).
- SpO2 düşükken kırmızı çok emilir: R büyür (yaklaşık 1 ve üstü).

R'den SpO2'ye geçiş kalibrasyon eğrisiyle yapılır. Gerçek cihazın eğrisi gönüllü çalışmasıyla bulunur. Bu model ders kitabı doğrusunu kullanır: SpO2 ≈ 110 − 25 × R. Bu yüzden modelin SpO2 değeri "eğitim" etiketlidir.

## Dalganın şekli

PPG dalgasında iki tepe görülür. Büyük tepe kalbin kasılmasıdır (sistol). Küçük ikinci tepe dikrotik dalgadır: aort kapağı kapanınca oluşan yansıma.

İkinci tepe bir algoritma tuzağıdır. Atım sayılırsa nabız iki kat çıkar. Model bunu iki kuralla önler:

1. İki atım arası en az 0,3 s ve son aralığın yarısıdır.
2. Yeni atım sayılmadan önce sinyal tabanın altına inmelidir (histerezis).

## YAP: simülatörle beş deney

GEREKENLER
- tarayıcı
- sitedeki "Nabız oksimetre simülatörü" sayfası
- süre: 30 dakika

1. Simülatörü aç. Ekranda bir sayı görünene kadar bekle.
2. "Parmak sensörün üstünde" kutusunu kaldır. Ekranı oku.
3. Kutuyu geri işaretle. Değerin geri gelmesi için geçen süreyi say.
4. Gerçek SpO2 değerini 97'den 85'e indir. Ham sinyal grafiğinde kırmızı dalganın büyüklüğünü izle.
5. Hazır durumdan "soğuk el" seç. Ekranı ve durum satırını oku.
6. Hazır durumdan "parmak hareket ediyor" seç. Ham sinyali ve R oranını izle.
7. Nabzı 180 yap. Süzülmüş dalgada yeşil çizgileri say.

BAŞARI KONTROLÜ
- Adım 2'de ekran "PARMAĞINI KOY" yazar.
- Adım 3'te değer birkaç saniye sonra gelir.
- Adım 4'te kırmızı dalga büyür. R oranı artar.
- Adım 5'te ekran bazen değer göstermez.
- Adım 7'de her büyük tepede bir yeşil çizgi vardır.

OLMAZSA
1. Grafik boşsa sayfayı yenile.
2. Değer gelmiyorsa gürültü ve hareket kaydırıcılarını 0 yap.

NEDEN
- Değer gecikir: süzgecin oturması 2 s sürer. Sonra en az 3 düzenli atım aralığı gerekir.
- Soğuk elde AC küçüktür. Gürültü atımları bozar. Model yanlış sayı yerine boş ekranı seçer.

## YAP: notebook'u çalıştır

GEREKENLER
- MODÜL 0 ders 0.5'te kurduğun Python ve JupyterLab
- süre: 20 dakika

1. Terminali depo klasöründe aç.
2. `jupyter lab` yaz ve Enter tuşuna bas.
3. Tarayıcıda `notebooks/m02-nabiz-oksimetre.ipynb` dosyasını aç.
4. Üst menüde "Run > Run All Cells" seç.
5. Bölüm 3'ün tablosunu oku.

BAŞARI KONTROLÜ
- Bölüm 3 `Kabul ölçütü (yazılım): GEÇTİ` yazar.
- Son hücre `Python hesabı referans tablosuyla aynı` yazar.

OLMAZSA
1. `ModuleNotFoundError` görürsen `python -m pip install -r notebooks/requirements.txt` komutunu çalıştır.
2. `FileNotFoundError` görürsen JupyterLab'i depo klasöründen başlat.

NEDEN
- Notebook algoritmayı 36 sentetik sinyalde dener: 9 nabız değeri ve 4 sinyal durumu. Gerçek nabız bilindiği için hata kesin ölçülür.

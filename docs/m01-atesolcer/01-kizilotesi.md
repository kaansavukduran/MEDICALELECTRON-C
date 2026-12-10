# 1.1 · Kızılötesi ışınım ve yayınım katsayısı

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu ders donanım gerektirmez. Simülatörü ve notebook'u kullanırsın.

## Kavramlar

- **Işınım**: bir cismin yaydığı elektromanyetik enerji. Işık da bir ışınımdır.
- **Dalga boyu** (λ): ışınımın bir dalgasının uzunluğu. Birim: µm (mikrometre: milimetrenin binde biri).
- **Kızılötesi**: görünür kırmızı ışıktan uzun dalga boyu. Yaklaşık 0,7 µm'den başlar. Göz görmez.
- **Mutlak sıcaklık** (Kelvin, K): T(K) = T(°C) + 273,15. Işınım yasaları Kelvin ile yazılır.
- **Siyah cisim**: gelen bütün ışınımı emen ve aynı sıcaklıkta en çok ışınımı yayan ideal yüzey.
- **Yayınım katsayısı** (emisivite, ε): yüzeyin yaydığı ışınım / aynı sıcaklıktaki siyah cismin yaydığı ışınım.
- **Bant**: sensörün görebildiği dalga boyu aralığı. MLX90614 için 5,5–14 µm (veri sayfası).

## Üç yasa

1. **Planck yasası**: siyah cismin her dalga boyunda ne kadar ışınım yaydığını verir. Eğri önce yükselir, bir tepe yapar, sonra yavaşça düşer.
2. **Wien yasası**: tepe dalga boyu λ_tepe = 2898 / T(K) µm. Cisim ısındıkça tepe kısa dalga boyuna kayar.
3. **Stefan-Boltzmann yasası**: bütün dalga boylarının toplam ışınımı T⁴ ile artar. Sıcaklık iki katına çıkarsa (Kelvin ile), ışınım 16 katına çıkar.

Örnek hesap (Wien):

| Cisim | T (°C) | T (K) | Tepe dalga boyu |
|---|---|---|---|
| Oda | 22 | 295,15 | 2898 / 295,15 ≈ 9,8 µm |
| Vücut içi | 37 | 310,15 | 2898 / 310,15 ≈ 9,3 µm |
| Güneş yüzeyi (yaklaşık) | 5500 | 5773 | ≈ 0,50 µm (görünür ışık) |

## Sensör ne görür

Sensörün önünde bir filtre penceresi vardır. Pencere sadece banttaki ışınımı geçirir. Sensör bu ışınımın toplamını ölçer.

Sensöre üç kaynaktan ışınım gelir:

1. Yüzeyin kendi ışınımı: ε × siyah cisim ışınımı (yüzey sıcaklığında).
2. Yüzeyin yansıttığı ortam ışınımı: (1 − ε) × siyah cisim ışınımı (ortam sıcaklığında).
3. Hedef görüş konisini doldurmazsa, koninin geri kalanındaki arka planın ışınımı.

Sensör, ε = 1 kabul ederek bir sıcaklık hesaplar. Program bu sonucu config.h içindeki ε ile düzeltir:

```
T_yüzey⁴ = ( T_ölçülen⁴ − (1 − ε) × T_ortam⁴ ) / ε        (sıcaklıklar Kelvin)
```

Bu formül Stefan-Boltzmann yaklaşımıdır. Notebook bölüm 2 bu yaklaşımın hatasını hesaplar: ε doğru yazılırsa hata yaklaşık 0,01 °C'dir.

## Görüş alanı

Sensör bir koni içini görür. Koninin açısı görüş alanıdır (FOV). Uzaklık d ise lekenin çapı:

```
leke çapı = 2 × d × tan(FOV / 2)
```

| Kart | FOV | 2 cm'de leke | 10 cm'de leke |
|---|---|---|---|
| GY-906 BAA (yaygın) | 90° | 4 cm | 20 cm |
| GY-906 DCI (dar) | 5° (DOĞRULANMADI) | 0,17 cm | 0,9 cm |

Leke hedeften büyükse sensör ortamı da görür. Sonuç ortam sıcaklığına doğru kayar. Bu yüzden 90° kartla hedefe 1–2 cm yaklaşırsın.

## YAP: simülatörle beş deney

GEREKENLER
- tarayıcı (bilgisayar veya telefon)
- sitedeki "Ateşölçer simülatörü" sayfası
- süre: 20 dakika

1. Simülatörü aç. Ekranda 37,0 °C ve hata +0,00 °C görünür.
2. Uzaklığı 15 cm yap. Hatayı oku.
3. Görüş alanını 5° yap. Hatayı tekrar oku.
4. Yüzey türünü "parlak metal" yap. Ekrandaki değeri oku.
5. Yüzey türünü "insan derisi" yap. Programa yazılan ε değerini 1,00 yap.
6. Ortam sıcaklığını önce 10 °C, sonra 35 °C yap. İki hatayı karşılaştır.
7. Cisim sıcaklığını 25 °C'den 45 °C'ye çıkar. Planck grafiğinde tepe çizgisini izle.

BAŞARI KONTROLÜ
- Adım 2'de hata büyük ve eksidir (90° görüş alanı).
- Adım 3'te hata ±0,3 °C içine döner.
- Adım 4'te ekran ortam sıcaklığına yakın bir değer gösterir.
- Adım 6'da soğuk ortamda hata daha büyüktür.
- Adım 7'de tepe sola (kısa dalga boyuna) kayar.

OLMAZSA
1. Sayfayı yenile. Varsayılan değerler geri gelir.
2. Telefonda kaydırıcıyı parmağınla yavaş sürükle.

NEDEN
- Bu beş deney, gerçek ölçümde yapacağın beş hatayı gösterir: uzaktan ölçmek, yanlış yüzey, yanlış ε, soğuk ortam ve kalibrasyon kayması.

## YAP: notebook'u çalıştır

GEREKENLER
- MODÜL 0 ders 0.5'te kurduğun Python ve JupyterLab
- süre: 15 dakika

1. Terminali depo klasöründe aç.
2. `jupyter lab` yaz ve Enter tuşuna bas.
3. Tarayıcıda `notebooks/m01-atesolcer.ipynb` dosyasını aç.
4. Üst menüde "Run > Run All Cells" seç.

BAŞARI KONTROLÜ
- Beş grafik görünür.
- Son hücre `Kabul ölçütü (yazılım): GEÇTİ` yazar.

OLMAZSA
1. `ModuleNotFoundError` görürsen `python -m pip install -r notebooks/requirements.txt` komutunu çalıştır.
2. `FileNotFoundError` görürsen JupyterLab'i depo klasöründen başlat.

NEDEN
- Notebook, simülatör ve firmware aynı hesabı yapar. Notebook ayrıca kendi ölçümünden kalibrasyon sayılarını çıkarır (ders 1.4).

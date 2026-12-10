# 1.4 · Su banyosu kalibrasyonu (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste modelin hatasını ölçer ve düzeltirsin. Kabul ölçütü (PLAN.md MODÜL 1): model, referans termometreye göre su banyosunda ±0,3 °C içinde ölçer.

## Kavramlar

- **Kalibrasyon**: bir ölçüm aletini, doğruluğu bilinen bir referansla karşılaştırmak ve farkı düzeltmek.
- **Referans termometre**: doğruluğu modelden daha iyi olan termometre (M01-P02).
- **Siyah cisim kabı**: içi mat siyah boyalı metal kap (M01-P03). Kabın içi bir boşluk gibi davranır: ε ≈ 1.
- **Kazanç** (gain) ve **kayma** (offset): düzeltme doğrusunun iki sayısı. Düzeltilmiş = kazanç × ölçülen + kayma.
- **Sınama noktası**: doğruyu bulurken kullanılmayan ölçüm. Doğrunun gerçekten işe yaradığını gösterir.

## YAP 1: siyah cisim kabını hazırla

> UYARI: Sprey boyayı açık havada veya açık pencere önünde kullan. Koruyucu gözlük (C-P17) tak.

GEREKENLER
- M01-P03 ince duvarlı metal kap, M01-P04 mat siyah sprey boya
- gazete veya karton, C-P17 koruyucu gözlük
- süre: 15 dakika ve 24 saat kuruma

1. Kabın içini sabunlu suyla yıka ve kurula.
2. Kabı gazetenin üstüne ağzı sana bakacak biçimde yatır.
3. Spreyi 20–30 cm uzaktan kabın içine kısa basışlarla sık.
4. İç yüzün tamamı mat siyah olunca dur.
5. Kabı 24 saat kurumaya bırak.

BAŞARI KONTROLÜ
- Kabın içinde parlak nokta yoktur.
- Boya kokusu gitmiştir.

OLMAZSA
1. Parlak nokta kalırsa ikinci kat sık. Boyayı akıtma.

NEDEN
- Kabın içi çok sayıda yansımayla ışınımı hapseder. Bu yüzden ε değeri boyanın kendi ε değerinden daha yüksek olur. Su kabın duvarını su sıcaklığına getirir.

## YAP 2: su banyosunu kur

> UYARI: Su 45 °C'yi geçmesin. Önce referans termometreyle ölç, sonra elini sok. Kaynamış suyu doğrudan banyoya dökme.

> UYARI: Model ve elektronik parçalar suya değmez. Modeli suyun yanına değil, kabın üstüne bir destekle tut. Model pil ile çalışır; USB kablosu takılı değildir.

GEREKENLER
- M01-P05 yalıtımlı su kabı, M01-P02 referans termometre, siyah cisim kabı
- musluk suyu, su ısıtıcısı (kettle), karıştırma kaşığı
- kitap veya kutu (modeli kabın üstünde tutmak için destek)
- kâğıt ve kalem veya `data/m01-atesolcer/kalibrasyon.csv` dosyası
- süre: 60–90 dakika

1. Modeli ve referans termometreyi ölçüm odasında 30 dakika beklet.
2. Yalıtımlı kaba ılık musluk suyu koy. Kabı yarıya kadar doldur.
3. Siyah cisim kabını suyun içine koy. Kabın ağzı suyun 2–3 cm üstünde kalsın. Kabın içine su girmesin.
4. Referans termometrenin ucunu, siyah kabın yanında suya sok.
5. Modeli desteğin üstüne yerleştir. Sensör gözü kabın ağzına, 1–2 cm uzaktan baksın.
6. Modelin pil anahtarını aç.

BAŞARI KONTROLÜ
- Sensör gözü kabın içini görür; kabın kenarını görmez.
- Referans termometre değeri bir dakikada 0,1 °C'den az değişir.

OLMAZSA
1. Kap yüzer ve devrilirse içine birkaç küçük metal ağırlık koy. Ağırlıkları kabın dibine yerleştir.
2. Su hızlı soğursa kabın üstünü bir havluyla kısmen ört.

NEDEN
- 90° görüş alanlı kartta leke çapı 1 cm uzaklıkta 2 cm, 2 cm uzaklıkta 4 cm'dir. Kabın ağzı lekeden büyük olmalıdır (ders 1.1).

## YAP 3: sekiz noktada ölç

> UYARI: Sıcak su eklerken modeli kabın üstünden çek. Buhar sensör penceresinde yoğuşur.

GEREKENLER
- YAP 2'deki düzenek
- config.h içinde `CAL_GAIN 1.000f` ve `CAL_OFFSET 0.00f` (fabrika değeri)
- süre: her nokta için 5–10 dakika

1. Suyu karıştır.
2. Referans termometrenin değerini oku. Değer yaklaşık 35 °C olsun.
3. Modelin ekranında "SABİT" yazısını bekle.
4. İki değeri tabloya yaz: referans ve model.
5. Modeli kabın üstünden çek.
6. Su ısıtıcısından az miktar sıcak su ekle. Suyu karıştır.
7. Suyun yaklaşık 1 °C ısınmasını bekle. Modeli yerine koy.
8. Adım 2–7'yi 36, 37, 38, 39, 40, 41 ve 42 °C için tekrarla.

Ölçüm tablosu (yazdır):

| No | Referans (°C) | Model (°C) | Fark (model − referans) |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |

BAŞARI KONTROLÜ
- Tabloda 35–42 °C arasında sekiz satır vardır.
- Fark sütunu düzgün değişir; bir satır diğerlerinden çok farklı değildir.

OLMAZSA
1. Bir satır çok farklıysa o noktayı tekrar ölç. Suyu karıştırmayı unutmuş olabilirsin.
2. Bütün farklar birkaç derece eksiyse sensör kabın kenarını veya buharı görüyor olabilir. Modeli kaba yaklaştır.
3. Ekranda "SABİT" hiç yazmazsa su sıcaklığı hızlı değişiyordur. Kapağı havluyla ört ve bekle.

NEDEN
- 35–42 °C aralığı vücut sıcaklığı aralığını kapsar. Kalibrasyon sadece ölçtüğün aralıkta geçerlidir.

## YAP 4: kalibrasyon sayılarını hesapla ve yükle

GEREKENLER
- YAP 3'teki tablo
- bilgisayarda depo, JupyterLab, VS Code
- süre: 20 dakika

1. `data/m01-atesolcer/kalibrasyon.csv` dosyasını aç.
2. Her ölçümü yeni bir satıra yaz. Örnek: `37.00,37.35`.
3. Dosyayı kaydet.
4. `notebooks/m01-atesolcer.ipynb` dosyasını aç. "Run > Run All Cells" seç.
5. Bölüm 5'in çıktısındaki iki `#define` satırını kopyala.
6. VS Code'da `firmware/m01-atesolcer/include/config.h` dosyasını aç.
7. `CAL_GAIN` ve `CAL_OFFSET` satırlarını kopyaladığın satırlarla değiştir.
8. Pil anahtarını kapat. USB kablosunu tak. Programı yükle (ders 1.3, YAP 1).

BAŞARI KONTROLÜ
- Notebook "Veri: senin ölçümün" yazar.
- Son hücre `Kabul ölçütü (yazılım): GEÇTİ` yazar.

OLMAZSA
1. Notebook hâlâ "SENTETİK örnek veri" yazarsa CSV dosyasında en az 4 satır olduğunu kontrol et. Ondalık ayırıcı nokta olmalıdır.
2. Kabul ölçütü geçmezse YAP 3'ü tekrarla. En sık neden: model kabın kenarını görür veya ortam sıcaklığı ölçüm sırasında değişir.

NEDEN
- Notebook doğruyu tek numaralı noktalarla bulur. Çift numaralı noktalarla sınar. Doğru, görmediği noktalarda da ±0,3 °C içindeyse gerçekten işe yarar.

## YAP 5: kabul ölçümü

GEREKENLER
- yeni kalibrasyonla yüklenmiş model
- YAP 2'deki düzenek
- süre: 30 dakika

1. Su banyosunu yaklaşık 36,5 °C'ye getir.
2. Referans ve model değerini yaz.
3. Su banyosunu yaklaşık 38,5 °C'ye getir.
4. Referans ve model değerini yaz.
5. Su banyosunu yaklaşık 40,5 °C'ye getir.
6. Referans ve model değerini yaz.

BAŞARI KONTROLÜ
- Üç noktada da |model − referans| ≤ 0,3 °C.
- Sonucu README'deki kabul ölçütü tablosuna "GEÇTİ (okuyucu ölçtü, tarih)" olarak yaz.

OLMAZSA
1. Bir nokta 0,3 °C'yi geçerse ortam sıcaklığını kontrol et. Kalibrasyon günü ile bugün arasında oda sıcaklığı çok farklıysa kalibrasyonu bugün tekrarla.
2. Referans termometrenin kendi doğruluğunu kutusundan oku. Referans ±0,3 °C'den kötüyse bu ölçüt sınanamaz.

NEDEN
- Bu üç nokta kalibrasyonda kullanılmadı. Kabul ölçümü, doğrunun yeni koşulda da çalıştığını gösterir.
- Gerçek üretimde bu ölçüm izlenebilir bir siyah cisim ve kalibre referansla yapılır (README, bölüm f).

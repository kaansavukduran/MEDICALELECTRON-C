# 5.1 · Kan basıncı ve osilometrik yöntem

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste kan basıncının ne olduğunu öğrenirsin. Otomatik tansiyon aletinin basıncı nasıl bulduğunu da öğrenirsin. Bu ders için donanım gerekmez.

## Kan basıncı nedir

Kan basıncı, kanın atardamar duvarına yaptığı basınçtır. Kalp her atımda kanı atardamarlara iter. Bu yüzden basınç her atımda yükselir ve düşer.

| Terim | Kısaltma | Anlamı |
|---|---|---|
| Sistolik basınç | SYS | bir atımdaki en yüksek basınç; karıncık kasılınca oluşur |
| Diyastolik basınç | DIA | iki atım arasındaki en düşük basınç; karıncık gevşeyince oluşur |
| Ortalama arter basıncı | MAP (Türkçe: OAB) | bir atım boyunca basıncın ortalaması; dokuya kan akışını en iyi bu değer anlatır |
| Nabız basıncı | | SYS ile DIA arasındaki fark |

Sistol karıncığın kasılması, diyastol karıncığın gevşemesidir (MODÜL 4, ders 4.1).

Kan basıncı "SYS/DIA" biçiminde yazılır. Örnek: 120/80. Birim mmHg'dir (milimetre cıva). 1 mmHg, 1 mm yüksekliğindeki cıva sütununun yaptığı basınçtır. 1 mmHg yaklaşık 133 Pa'dır (paskal). 7,5 mmHg yaklaşık 1 kPa'dır.

MAP için yaklaşık formül:

```
MAP ≈ DIA + (SYS − DIA) / 3
```

Örnek: 120/80 için MAP ≈ 80 + 40 / 3 ≈ 93 mmHg. Bu formül sadece yaklaşıktır. Diyastol sistolden uzun sürer. Bu yüzden ortalama DIA'ya daha yakındır. Bu modülün sentetik verisi bu formülü kullanır.

## Manşon kolu nasıl sıkar

Manşon, kolun üst kısmına sarılan bir kumaş kılıftır. İçinde bir hava kesesi vardır. Pompa keseye hava basar. Kese şişer ve kolu sıkar. Kolun içindeki atardamar (brakiyal arter) de sıkışır.

Pascal ilkesi: kapalı bir kaptaki basınç her yöne aynı iletilir. Bu yüzden manşondaki hava basıncı, hortumdaki ve sensördeki basınçla aynıdır. Sensör manşona değmez. Sensör hortumun öbür ucundaki basıncı ölçer.

Manşon basıncına göre atardamarda üç durum olur:

| Manşon basıncı | Atardamarda ne olur |
|---|---|
| SYS'den yüksek | atardamar bütün atım boyunca kapalıdır; kan geçmez |
| SYS ile DIA arasında | atardamar her atımın tepesinde kısa bir süre açılır ve kapanır |
| DIA'dan düşük | atardamar bütün atım boyunca açıktır |

## Osilometrik yöntem

Osilasyon (salınım), bir değerin bir ortalama çevresinde düzenli inip çıkmasıdır. Osilometrik yöntem, manşon basıncındaki küçük salınımları ölçer.

1. Pompa manşonu SYS'nin üstüne şişirir. Bu modelde hedef 170 mmHg'dir.
2. Valf havayı yavaşça boşaltır. Bu modelde hız 3 mmHg/s'dir.
3. Her kalp atımı atardamarı biraz genişletir. Atardamar manşonun havasını biraz iter. Manşon basıncı 1–2 mmHg kadar yükselir ve düşer.
4. Sensör bu salınımı ölçer.
5. Program her atımın salınım genliğini (büyüklüğünü) kaydeder.

Genlik: bir salınımın tepesi ile çukuru arasındaki farktır.

### Salınım neden MAP'te en büyüktür

Atardamar duvarının iki yüzü vardır. İçeride kan basıncı, dışarıda manşon basıncı vardır. İki basınç birbirine yakınsa duvar çok kolay hareket eder. Bu durumda her atım damarı en çok genişletir. Salınım en büyük olur.

Gözlem şudur: salınım genliği, manşon basıncı MAP'e eşitken en büyüktür. Bu ilişki deneyle bulunmuştur. Kesin fizyolojik açıklaması bu modülün kapsamı dışındadır.

### Salınım zarfı

Zarf, her atımın genliğini manşon basıncına karşı çizen eğridir. Boşaltma sırasında zarf önce büyür, MAP'te en yüksek olur, sonra küçülür. Şekli bir tepeye benzer.

```
genlik
  ^           * *
  |         *     *
  |       *         *
  |     *              *
  |   *                    *
  +---------------------------->  manşon basıncı (azalır)
     SYS      MAP        DIA
```

### Sabit oran yöntemi

Zarftan MAP doğrudan okunur: zarfın en yüksek olduğu basınç. SYS ve DIA için zarfta belirgin bir işaret yoktur. Bu yüzden cihazlar bir kural kullanır.

Sabit oran yöntemi:

- SYS: MAP'ten yüksek basınçlarda, zarfın en büyük değerin belirli bir oranına indiği basınç.
- DIA: MAP'ten düşük basınçlarda, zarfın başka bir orana indiği basınç.

Bu modelin oranları:

| Değer | Oran | Kaynak |
|---|---|---|
| SYS | 0,55 (en büyük genliğin %55'i) | `SYS_RATIO`, modelin seçimi (ÖNERİ) |
| DIA | 0,85 (en büyük genliğin %85'i) | `DIA_RATIO`, modelin seçimi (ÖNERİ) |

Bu oranlar evrensel değildir. Her üretici kendi oranlarını ve ek kurallarını klinik çalışmayla belirler. Üreticilerin kullandığı gerçek oranlar genelde yayımlanmaz (DOĞRULANMADI). Bu yüzden bu modelin sonucu bir hastane cihazının sonucuyla aynı olmaz.

İki atım arasında doğru basınç yoktur. Program zarfın orana indiği yeri iki atım arasında doğrusal olarak hesaplar. Buna doğrusal ara değer (interpolasyon) denir.

## Boşaltma hızı neden önemlidir

Program sadece atım anlarında bir genlik görür. İki atım arasında basınç düşmeye devam eder.

```
iki atım arası basınç düşüşü = boşaltma hızı × atım süresi
```

Örnek: 3 mmHg/s hız ve 60 atım/dk nabız. Atım süresi 1 s'dir. İki atım arasında basınç 3 mmHg düşer. Bu, sonucun basamak büyüklüğüdür.

Boşaltma çok hızlıysa az atım ölçülür ve sonuç kabalaşır. Boşaltma çok yavaşsa ölçüm uzar ve kol uzun süre sıkılır. Bu model en az 8 atım ister (`MIN_BEATS`). Ölçüm 60 saniyeyi geçemez (B1 kural 6).

Hesap örneği: 170 mmHg'den 40 mmHg'ye 3 mmHg/s ile inmek 130 / 3 ≈ 43 s sürer. Şişirme ve sıfır ayarı da süreye eklenir. Bu yüzden toplam süre 60 s'ye yakındır.

## Süzgeç ve atım bulma

Ham basınçta salınım çok küçüktür. Ham eğri büyük ölçüde düz bir iniş çizgisidir. Program salınımı ayırmak için iki süzgeç kullanır.

- 0,5 Hz yüksek geçiren süzgeç (high-pass): yavaş inişi kaldırır. Hz (hertz), saniyedeki salınım sayısıdır.
- 5 Hz alçak geçiren süzgeç (low-pass): hızlı gürültüyü kaldırır.

Süzgeçlerin ayrıntısı MODÜL 0 ders 0.6'dadır. Atım bulma kuralları ders 5.3'tedir.

## Korotkoff sesleri ile karşılaştırma

Hastanede elle ölçüm de yapılır. Hekim manşonu şişirir. Steteskobu dirsek iç yüzüne, atardamarın üstüne koyar. Basıncı yavaşça düşürür.

Korotkoff sesleri: manşon basıncı SYS ile DIA arasındayken atardamarda duyulan vuruş sesleridir. Atardamar her atımda açılıp kapanır. Kan türbülanslı akar ve ses çıkar.

| | Korotkoff (elle, oskültasyon) | Osilometrik (otomatik) |
|---|---|---|
| Neyi ölçer | atardamarın sesi | manşon basıncındaki salınım |
| SYS | ilk sesin duyulduğu basınç (faz I) | zarfın orana indiği basınç (hesap) |
| DIA | seslerin kaybolduğu basınç (faz V) | zarfın orana indiği basınç (hesap) |
| MAP | hesaplanır (formülle) | doğrudan ölçülür (zarfın tepesi) |
| Kim yapar | eğitimli bir kişi | cihaz |
| Zayıf yanı | kulak, dikkat, ortam gürültüsü | hareket, düzensiz nabız, üreticinin kuralı |

Önemli fark: Korotkoff yönteminde SYS ve DIA doğrudan duyulur, MAP hesaplanır. Osilometrik yöntemde MAP doğrudan bulunur, SYS ve DIA hesaplanır.

Steteskop ve kalp sesleri MODÜL 4'te anlatıldı.

## Hareket artefaktı

Artefakt, ölçülen sinyale karışan ve ölçülen şeyden gelmeyen bozulmadır. Kol oynarsa manşon basıncı aniden değişir. Program bunu büyük bir atım sanabilir.

Bu model iki önlem kullanır:

1. Zarf beş noktalı kayan ortanca (medyan) ile yumuşatılır. Ortanca, sıralanmış sayıların ortadakidir. Tek bir büyük değer ortancayı değiştirmez.
2. Bir atımın genliği zarfın 2 katından (`ARTIFACT_RATIO`) ve en büyük zarfın yarısından büyükse, sonuç geçersiz sayılır. Ekranda "HAREKET - TEKRARLA" yazar.

## YAP: simülatörü kullan

GEREKENLER
- tarayıcı
- sitedeki "Tansiyon simülatörü" sayfası (`site/sim/tansiyon.html`)
- süre: 25 dakika

1. Simülatör sayfasını aç.
2. "Ölçümü başlat" düğmesine bas.
3. Birinci grafikte manşon basıncını izle.
4. İkinci grafikte salınımın büyüyüp küçüldüğünü izle.
5. Üçüncü grafikte zarfın tepesini bul.
6. Ekrandaki SYS/DIA değerini sentetik değerle karşılaştır.
7. Boşaltma hızını 8 mmHg/s yap ve ölçümü yeniden başlat.
8. Ölçüm sırasında "Kolu oynat" düğmesine bas.
9. "Güvenlik testi" kutusunu işaretle.
10. Şişirme hedefini 260 mmHg yap ve ölçümü başlat.

BAŞARI KONTROLÜ
- Salınım genliği zarfın tepesinde en büyüktür. Bu basınç "MAP" çizgisiyle aynıdır.
- 3 mmHg/s hızda sonuç sentetik değere birkaç mmHg içinde yakındır.
- 8 mmHg/s hızda bulunan atım sayısı azalır.
- "Kolu oynat" sonrasında ekranda "HAREKET – TEKRARLA" yazar.
- Güvenlik testinde basınç 200 mmHg'de durur. Durum satırında "GÜVENLİK: BASINÇ" yazar.

OLMAZSA
1. Grafikler boşsa sayfayı yenile.
2. "Kolu oynat" sonrası sonuç geçerliyse düğmeye ölçümün ortasında, zarfın tepesine yakın bas.

NEDEN
- Simülatör, notebook ve firmware aynı hesabı kullanır. Simülatörde gördüğün davranışı donanımda da göreceksin.
- Normalde yazılım şişirme hedefini 180 mmHg'de keser. Güvenlik testi bu kesmeyi kaldırır. Böylece 200 mmHg bekçisinin çalıştığını görürsün.

## Kendini sına

1. 120/80 mmHg için MAP formülle yaklaşık kaçtır?
2. Osilometrik yöntemde hangi değer doğrudan bulunur?
3. Manşon basıncı SYS'den yüksekken atardamarda ne olur?
4. Boşaltma hızı 4 mmHg/s ve nabız 60 atım/dk ise iki atım arasında basınç kaç mmHg düşer?
5. Bu modelin SYS ve DIA oranları neden "ÖNERİ" olarak işaretlidir?

Cevap anahtarı
1. 80 + 40 / 3 ≈ 93 mmHg.
2. MAP: zarfın en büyük olduğu manşon basıncı.
3. Atardamar bütün atım boyunca kapalıdır. Kan geçmez.
4. 4 mmHg.
5. Oranlar evrensel değildir. Her üretici kendi oranını klinik çalışmayla belirler. Bu oranlar modelin seçimidir.

# 0.3 · Lehim dersi

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Lehim: iki metal parçayı erimiş bir alaşımla elektriksel ve mekanik olarak birleştirmek. Breadboard denemeler içindir. Kalıcı devre lehim ister. (PLAN.md F8 K2: bu ders bu depoda yazıldı.)

## Güvenlik (her lehim oturumundan önce oku)

> UYARI: Havyanın ucu yaklaşık 300–380 °C'dir. Ucu hiçbir zaman eline, kabloya veya masaya değdirme. Havyayı her zaman standına koy.

> UYARI: Koruyucu gözlük tak (C-P17). Lehim teli sıçrayabilir. Kestiğin bacaklar fırlar.

> UYARI: Lehim dumanını soluma. Pencereyi aç veya duman emici fan (C-P18) kullan. Dumandaki madde, telin içindeki reçinedir (flux: metali temizleyen kimyasal).

> UYARI: Kurşunsuz lehim teli kullan. Lehim yaptıktan sonra ve yemekten önce elini yıka.

> UYARI: Pile bağlı bir devreye lehim yapma. Önce pili çıkar.

## Malzeme

GEREKENLER
- sıcaklık ayarlı havya ve stand (C-P09)
- kurşunsuz lehim teli, 0,8 mm, reçine çekirdekli (C-P10)
- ıslak sünger veya pirinç tel temizleyici (C-P21)
- yan keski (C-P22)
- delikli pertinaks (C-P07), 10 adet direnç (C-P12), 1 şerit erkek pin header (C-P16)
- koruyucu gözlük (C-P17)
- süre: 60–90 dakika

## YAP 1: havyayı hazırla

1. Havyayı standına koy.
2. Süngeri suyla ıslat. Sıkarak fazla suyu çıkar.
3. Havyayı aç. Sıcaklığı 350 °C yap. Ayar yoksa 2–3 dakika bekle.
4. Ucun ısındığını lehim teliyle kontrol et. Tel uca değince hemen erir.
5. Ucu sünger üstünde sil.
6. Uca az miktar lehim teli değdir ve erit. Bu işlemin adı "kalaylama"dır.

BAŞARI KONTROLÜ
- Uç parlak ve gümüş renklidir.

OLMAZSA
- Uç siyah ve mat ise lehim tutmaz. Pirinç tel ile temizle ve yeniden kalayla.

NEDEN
- Kalaylı uç ısıyı parçaya hızlı iletir. Siyah oksit ısıyı iletmez.

## YAP 2: ilk lehim noktası (delik içi parça)

1. Bir direnci pertinaksa tak. Bacakları alttan çıkar.
2. Bacakları dışa doğru 30° bük. Parça düşmez.
3. Pertinaksı ters çevir.
4. Havya ucunu aynı anda hem bacağa hem bakır halkaya değdir.
5. 1–2 saniye bekle.
6. Lehim telini havyanın karşı tarafından bacak ile halkanın birleştiği yere değdir. Teli doğrudan uca değdirme.
7. Lehim halkayı kaplayınca teli çek.
8. Havyayı çek. Toplam süre 3–4 saniyeyi geçmesin.
9. 5 saniye kıpırdatmadan bekle.
10. Bacağın fazlasını yan keski ile lehimin hemen üstünden kes. Kesilen bacağı parmağınla tut.

BAŞARI KONTROLÜ
- Lehim parlak, düzgün ve volkan gibi konik şekildedir.
- Lehim halkanın tamamını kaplar. Komşu halkaya taşmaz.
- Multimetre süreklilik testi (ders 0.2) bacak ile halka arasında öter.

OLMAZSA (hata biçimleri)
- **Top şeklinde lehim**: halka yeterince ısınmadı. Havyayı halkaya da değdir. Yeniden ısıt.
- **Mat, kumlu lehim (soğuk lehim)**: lehim donarken parça kıpırdadı. Yeniden ısıt ve kıpırdatma.
- **İki halka birleşmiş (köprü)**: fazla lehim. Havyayı iki halkanın arasından çek. Gerekirse lehim pompası kullan.
- **Kahverengi yanık pertinaks**: havya çok uzun kaldı. Bir sonraki noktada süreyi kısalt.

NEDEN
- Soğuk lehim zayıf iletir. Sinyal gürültülü olur veya devre ara ara kesilir. Biyomedikal sinyallerde bu hata gerçek sinyal gibi görünebilir.

## YAP 3: 10 nokta alıştırması

1. 10 direnci pertinaksa yan yana lehimle.
2. Her noktayı yukarıdaki BAŞARI KONTROLÜ listesiyle kontrol et.
3. Kötü noktaları yeniden ısıt.

BAŞARI KONTROLÜ
- 10 noktanın en az 9'u parlak ve koniktir. Hiç köprü yoktur.

## YAP 4: pin header lehimi

Sensör modülleri genellikle ayrı pin header ile gelir. Header'ı modüle sen lehimlersin.

1. Header'ın uzun bacaklarını breadboard'a tak.
2. Modülü header'ın kısa bacaklarına tak. Breadboard header'ı dik tutar.
3. Önce bir uçtaki bacağı lehimle.
4. Modülün düz durduğuna bak. Eğikse o noktayı ısıt ve düzelt.
5. Diğer uçtaki bacağı lehimle.
6. Aradaki bacakları sırayla lehimle.

BAŞARI KONTROLÜ
- Header modüle diktir. Komşu bacaklar arasında köprü yoktur. Süreklilik testinde komşu bacaklar ötmez.

NEDEN
- Breadboard header'ı hizalı tutar. Önce iki uç lehimlenince parça kaymaz.

## Kendini sına

1. Lehim teli neden havyanın ucuna değil, bacağa ve halkaya değdirilir?
2. Soğuk lehimin görünüşü nasıldır?
3. Köprü nedir ve nasıl düzeltilir?
4. Havya ucu neden kalaylanır?
5. Pile bağlı devreye neden lehim yapılmaz?

Cevap anahtarı
1. Lehim sıcak yüzeye akar. Bacak ve halka ısınırsa lehim onları ıslatır ve sağlam bağlar.
2. Mat, kumlu ve pürüzlüdür.
3. İki noktanın lehimle istenmeden birleşmesidir. Havyayı aradan çekerek veya lehim pompasıyla düzeltilir.
4. Kalay ısıyı iletir ve ucu oksitlenmeye karşı korur.
5. Havya ucu kısa devre yapabilir. Parçalar ve pil zarar görür.

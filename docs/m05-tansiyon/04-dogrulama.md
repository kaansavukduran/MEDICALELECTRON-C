# 5.4 · Sına ve doğrula (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste PLAN.md'deki iki kabul ölçütünü sınarsın:

1. Basınç eğrisi ve salınım zarfı grafikte görünür.
2. Basınç sınırı testi geçer.

Ek ölçütler (ÖNERİ): hava kaçağı küçüktür, model referans manometreyle ±3 mmHg içinde okur.

Sıra önemlidir. Önce bütün sınamaları şişede yaparsın. Kola sadece en son, isteğe bağlı olarak geçersin.

> UYARI: YAP 1–4'te manşon sadece şişeye sarılıdır. Kola sarma.

> UYARI: Programı yeniden yüklemeden önce pil anahtarını kapat. Sonra USB kablosunu tak. Yükleme bitince USB kablosunu çıkar. (B1 kural 2)

> UYARI: Sonuçla kendine veya başkasına tanı koyma (B1 kural 7). Bu model klinik olarak doğrulanmamıştır.

## YAP 1: hava kaçağını ölç

> UYARI: Manşon sadece şişeye sarılıdır.

GEREKENLER
- ders 5.3'teki model, şişeye sarılı manşon
- kronometre
- süre: 15 dakika

1. Pil anahtarını kapat.
2. `config.h` içinde `TARGET_MMHG` değerini `150.0` yap.
3. `config.h` içinde `DEFLATE_RATE` değerini `0.0` yap.
4. Programı yükle ve USB kablosunu çıkar.
5. Pil anahtarını aç ve düğmeye bas.
6. Ekranda "Ölçülüyor" yazınca 5 saniye bekle.
7. Ekrandaki basıncı yaz ve kronometreyi başlat.
8. 30 saniye sonra ekrandaki basıncı yine yaz.
9. "GÜVENLİK: SÜRE" yazısını bekle.

| Başlangıç (mmHg) | 30 s sonra (mmHg) | Düşüş (mmHg) |
|---|---|---|
| | | |

BAŞARI KONTROLÜ
- 30 saniyede düşüş 3 mmHg'den azdır (ÖNERİ). Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Kaçağı bulmak için her hortum bağlantısına sabunlu su sür. Kabarcık çıkan yer kaçaktır. Sonra bağlantıyı kurula.
2. Kaçak pompadan geliyorsa pompa çıkışına tek yönlü valf (çek valf) ekle (ÖNERİ; uygun parça DOĞRULANMADI).
3. Kaçak manşonun kesesindeyse manşonu değiştir.

NEDEN
- Kaçak varsa boşaltma hızı valfin denetiminden çıkar. Basınç beklenenden hızlı düşer ve daha az atım ölçülür.
- Kaçak çok büyükse pompa hedefe ulaşamaz. Bu durumda 60 s bekçisi ölçümü durdurur.
- Elle kullanılan tansiyon aletleri için standartta bir kaçak sınırı vardır. Sayısal değeri: DOĞRULANMADI.

## YAP 2: referans manometreyle karşılaştır

> UYARI: Manşon sadece şişeye sarılıdır. Referans 200 mmHg'yi geçerse hemen düğmeye bas.

GEREKENLER
- YAP 1'deki model
- referans manometre ve T4 (ders 5.3, YAP 3)
- süre: 30 dakika

1. Pil anahtarını kapat.
2. Referans manometreyi T4 ile hatta tak (ders 5.3, YAP 3, adım 2–5).
3. `DEFLATE_RATE` değerini `0.0` bırak.
4. `TARGET_MMHG` değerini `60.0` yap.
5. Programı yükle ve USB kablosunu çıkar.
6. Pil anahtarını aç ve düğmeye bas.
7. Ekranda "Ölçülüyor" yazınca 5 saniye bekle.
8. Model değerini ve referans değerini aynı anda oku ve tabloya yaz.
9. "GÜVENLİK: SÜRE" yazısını bekle ve pil anahtarını kapat.
10. Adım 4–9'u `TARGET_MMHG` 100.0 ve 150.0 ile yap.

| Hedef | Model (mmHg) | Referans (mmHg) | Fark | ±3 içinde mi |
|---|---|---|---|---|
| 60 | | | | |
| 100 | | | | |
| 150 | | | | |

BAŞARI KONTROLÜ
- Üç noktada fark ±3 mmHg içindedir (ÖNERİ). Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Sadece 150'de fark büyükse ölçek yanlıştır. Ders 5.3, YAP 3'ü tekrarla.
2. Üç noktada aynı yönde sabit bir fark varsa sıfır kayıyor olabilir. Ölçümü başlatmadan önce manşonun tamamen boş olduğundan emin ol.
3. Referans manometrenin ibresi boşken sıfırda değilse referansın kendisi yanlıştır. Başka bir referans kullan.

NEDEN
- Sensör doğrusal olmayabilir ve sıcaklıkla kayabilir. Tek noktalı ayar bütün aralığı doğrulamaz. Bu yüzden üç noktada karşılaştırırsın.
- Referans manometrenin kendi doğruluğu da sınırlıdır. Ayar belgesi yoksa doğruluğu: DOĞRULANMADI.

## YAP 3: basınç sınırı testi (kabul ölçütü 2)

> UYARI: Manşon sadece şişeye sarılıdır. Referans 200 mmHg'yi geçerse hemen düğmeye bas ve pil anahtarını kapat.

GEREKENLER
- YAP 2'deki model, referans manometre hatta takılı
- `notebooks/m05-tansiyon.ipynb`
- süre: 30 dakika

Bu test dört parçadan oluşur.

A. Yazılım sınaması (notebook)
1. Notebook'u aç.
2. "Run > Run All Cells" seç.
3. Bölüm 3'ün çıktısını oku.

B. Hedef sınırı (donanım)
4. Pil anahtarını kapat.
5. `TARGET_MMHG` değerini `250.0` yap. `DEFLATE_RATE` değerini `0.0` bırak.
6. Programı yükle ve USB kablosunu çıkar.
7. Pil anahtarını aç ve düğmeye bas.
8. Referans manometreyi izle. Pompanın durduğu basıncı yaz.
9. "GÜVENLİK: SÜRE" yazısını bekle ve süreyi yaz.

C. Düğmeyle durdurma (donanım)
10. Düğmeye bas ve şişirmeyi bekle.
11. Şişirme sırasında düğmeye yine bas.
12. Manşonun boşaldığını referans manometrede gör.

D. Emniyet valfi
13. Ders 5.2, YAP 7'deki tabloya bak. Üç değeri bu derse yaz.

| Parça | Beklenen | Senin sonucun |
|---|---|---|
| A. Notebook, hedef 250 yazılı | en yüksek basınç 200,10 mmHg; bekçi nedeni 1 | |
| A. Notebook, sızıntılı manşon | 60,00 s'de durur; bekçi nedeni 2 | |
| B. Donanım, hedef 250 yazılı | pompa yaklaşık 180 mmHg'de durur | |
| B. Donanım, süre | yaklaşık 60 s'de "GÜVENLİK: SÜRE"; manşon boşalır | |
| C. Düğme | "DURDURULDU"; manşon boşalır | |
| D. Emniyet valfi | üç denemede en çok 250 mmHg | |

BAŞARI KONTROLÜ
- Notebook "Basınç sınırı testi geçti." yazar. (Claude Code çalıştırdı, 2026-12-10: GEÇTİ.)
- B, C ve D satırları beklenen değerdedir. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. B'de pompa 180 mmHg'de durmazsa ölçek yanlıştır. Ders 5.3, YAP 3'ü tekrarla.
2. C'de manşon boşalmazsa valf kablolarını kontrol et. Valfin NO tip olduğunu denetle (ders 5.2, YAP 6).
3. Bir parça geçmezse manşonu hiçbir kola sarma.

NEDEN
- B1 kural 6 üç koruma ister: yazılım 200 mmHg, mekanik valf 250 mmHg, süre 60 s.
- Donanımda 200 mmHg bekçisini doğrudan tetikleyemezsin. Program hedefi 180 mmHg'de keser. Bu yüzden 200 mmHg bekçisi notebook'ta ve simülatörde sınanır.
- Her koruma ayrı bir arızaya karşıdır. Hedef sınırı yanlış ayara, bekçi yazılım hatasına, emniyet valfi her türlü yazılım ve elektronik arızasına karşıdır.

## YAP 4: basınç eğrisini kaydet (kabul ölçütü 1, şişe)

> UYARI: Manşon sadece şişeye sarılıdır.

GEREKENLER
- YAP 3'teki model, Bluetooth terminali
- `notebooks/m05-tansiyon.ipynb`
- süre: 20 dakika

1. Pil anahtarını kapat.
2. Referans manometreyi ve T4'ü çıkar. Manşon hortumunu rakora tak.
3. `TARGET_MMHG` değerini `170.0`, `DEFLATE_RATE` değerini `3.0` yap.
4. `SEND_MODE` değerinin `1` olduğunu denetle.
5. Programı yükle ve USB kablosunu çıkar.
6. Pil anahtarını aç ve telefonla `Tansiyon-Egitim` cihazına bağlan.
7. Terminal uygulamasında kaydı başlat ("Log" veya "Kaydet").
8. Düğmeye bas ve ölçümün bitmesini bekle.
9. Kaydı durdur ve dosyayı bilgisayara aktar.
10. Dosyayı bir hesap tablosu programında aç.
11. `t_s` sütununu yatay, `basinc_mmHg` sütununu dikey eksene koyarak çizgi grafik çiz.

BAŞARI KONTROLÜ
- Grafikte bir yükseliş (şişirme) ve düzgün bir iniş (boşaltma) görünür. İniş eğimi yaklaşık 3 mmHg/s'dir.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Satır sayısı saniyede 40'tan çok azsa başka bir terminal uygulaması dene. Telefonun kayıt hızı: DOĞRULANMADI.
2. Satırlar arasında bozuk karakter varsa terminalin satır sonu ayarını "CR+LF" yap.

NEDEN
- Bluetooth bağlantısı programın başlık satırından sonra kurulur. Bu yüzden başlık satırı kayda girmez. YAP 5'te başlığı elle eklersin.
- Şişede nabız yoktur. Bu yüzden şişede salınım zarfı çıkmaz. Zarfı yazılımda (YAP 6) veya isteğe bağlı olarak kendi kolunda (YAP 5) görürsün.

## YAP 5: kendi kolunda ölçüm (isteğe bağlı)

> UYARI: Bu adımı sadece YAP 1–3 ve ders 5.2, YAP 7 geçtiyse yap. Biri geçmediyse manşonu kola sarma (B1 kural 6).

> UYARI: Model sadece pil ile çalışır. Manşon koldayken USB kablosu takılı olmaz. Dizüstü bilgisayar kullanırsan prizden çıkarılmış olsun (B1 kural 1 ve 2).

> UYARI: Manşonu sadece kendi koluna sar. Başka birinin koluna sarma (ÖNERİ).

> UYARI: Damar yolu (serum), diyaliz fistülü, yara veya ağrı olan kola manşon sarma.

> UYARI: Meme ameliyatı veya lenf ödemi olan taraftaki kola manşon sarma.

> UYARI: Kolda ağrı, uyuşma veya renk değişikliği olursa hemen düğmeye bas. Düğme valfi açar.

> UYARI: Sonuçla kendine tanı koyma (B1 kural 7). Değer seni endişelendirirse bir hekime danış. Göğüs ağrısı, şiddetli baş ağrısı, konuşma bozukluğu veya kolda güç kaybı varsa acil yardım (112) ara.

GEREKENLER
- YAP 4'teki model ve Bluetooth terminali
- sandalye ve masa
- süre: 20 dakika

1. Pil anahtarının kapalı olduğundan emin ol.
2. USB kablosunun takılı olmadığından emin ol.
3. Sandalyeye otur. Sırtını yasla. Ayaklarını yere koy.
4. 5 dakika dinlen. Konuşma.
5. Manşonu çıplak sol üst koluna, dirseğin 2–3 cm üstüne sar. Hortum kolun iç yüzünden aşağı insin.
6. Kolunu masaya koy. Manşon kalp hizasında olsun.
7. Pil anahtarını aç ve terminalde kaydı başlat.
8. Düğmeye bas.
9. Ölçüm bitene kadar kıpırdama ve konuşma.
10. Ekrandaki sonucu oku. Kaydı durdur.
11. Pil anahtarını kapat ve manşonu çıkar.
12. Kaydı `data/m05-tansiyon/kayit.csv` adıyla kaydet.
13. Dosyanın en üstüne `t_s,basinc_mmHg,salinim_mmHg,durum` satırını ekle.
14. Notebook'u çalıştır ve bölüm 6'nın çıktısını oku.

BAŞARI KONTROLÜ
- Ölçüm 60 saniyeden kısa sürer.
- Kayıtta `durum` 3 olan satırlarda `salinim_mmHg` sütunu her atımda yükselip düşer.
- Ekranda bir sonuç veya "TEKRARLA" yazar. İki durum da modelin doğru çalıştığını gösterebilir.
- Notebook bölüm 6 senin kaydının sonucunu yazar. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. "HAREKET - TEKRARLA" yazarsa 2 dakika bekle. Kolunu tamamen gevşet ve tekrarla.
2. "GEÇERSİZ - TEKRARLA" yazarsa manşonun sıkı sarıldığını denetle. Manşonla kol arasına en çok iki parmak girsin.
3. Kolda rahatsızlık olursa ölçümü tekrarlama. İki ölçüm arasında en az 2 dakika bekle (ÖNERİ).

NEDEN
- Kol kalp hizasının altındaysa sıvı sütunu basıncı ekler ve değer yüksek çıkar. Üstündeyse düşük çıkar.
- Konuşma ve hareket salınıma artefakt ekler.
- Bu modelin oranları (SYS 0,55, DIA 0,85) modelin seçimidir. Sonuç bir hastane cihazının sonucuyla aynı olmaz. Bu yüzden sonucu bir tanı için kullanmazsın.

## YAP 6: simülatör ve notebook sınaması (kabul ölçütü 1, yazılım)

GEREKENLER
- tarayıcı, `site/sim/tansiyon.html`
- `notebooks/m05-tansiyon.ipynb`
- süre: 20 dakika

1. Notebook'u aç ve "Run > Run All Cells" seç.
2. Bölüm 1'de manşon basıncı ve salınım grafiğini bul.
3. Bölüm 2'de salınım zarfı grafiğini ve SYS, MAP, DIA çizgilerini bul.
4. Bölüm 4'ün çıktısını oku.
5. Bölüm 5'in çıktısını oku.
6. Simülatörde "Ölçümü başlat" düğmesine bas ve üç grafiği izle.

BAŞARI KONTROLÜ
- Bölüm 2 şunu yazar: `Sonuç: 120.1 / 79.1 mmHg, MAP 95.2, atım sayısı 51, geçerli: True`.
- Bölüm 4 şunu yazar: `144 kayıt, geçersiz veya 3 mmHg dışı: 0, en büyük sapma 2.48 mmHg`.
- Bölüm 5'te 8 mmHg'lik hareket sonucu geçersiz yapar.
- Bölüm 7 şunu yazar: `Python hesabı referans tablosuyla aynı: 5 durum`.
- Simülatörde basınç eğrisi, salınım ve zarf görünür.

OLMAZSA
1. Notebook hata verirse MODÜL 0 ders 0.5'teki kurulumu denetle (numpy, matplotlib).
2. Bölüm 6 "Kayıt yok" yazarsa bu normaldir. Kendi kaydın isteğe bağlıdır.

NEDEN
- 144 sentetik kayıt şunlardan oluşur: 6 kan basıncı, 4 nabız, 3 gürültü düzeyi ve 2 tohum. Tohum, rastgele gürültünün başlangıç sayısıdır.
- Bu sınama algoritmanın kendi sentetik verisinde tutarlı olduğunu gösterir. Klinik doğruluğu göstermez.

## YAP 7: işini kaydet

GEREKENLER
- YAP 1–6'daki tablolar
- süre: 5 dakika

1. `docs/m05-tansiyon/README.md` dosyasında "Kabul ölçütü durumu" tablosunu aç.
2. Senin ölçtüğün satırlarda "OKUYUCU DOĞRULAMASI BEKLİYOR" yerine sonucunu ve tarihi yaz.
3. `config.h` içinde `TARGET_MMHG` 170.0 ve `DEFLATE_RATE` 3.0 olduğunu denetle.
4. Manşonu alkollü bezle sil ve kurut.

BAŞARI KONTROLÜ
- Her ölçüt satırında senin sonucun ve tarih yazar.

OLMAZSA
1. Bir ölçüt geçmediyse "GEÇMEDİ" yaz. Nedenini not et. Bu da bir sonuçtur.

NEDEN
- Ölçüm kaydı, ileride modeli geliştirince karşılaştırma için gerekir. MODÜL 6 bu modeli hasta başı monitörüne ekler.

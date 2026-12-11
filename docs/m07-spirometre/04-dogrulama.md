# 7.4 · Şırınga ile doğrula (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste PLAN.md'deki kabul ölçütünü sınarsın:

- Model, bilinen hacimli bir şırıngayla ±%5 içinde hacim ölçer.

Ek ölçüt (ÖNERİ): hata itiş hızına bağlı olmaz. Şırınga hızlı, orta ve yavaş itilince üç sonuç da ±%5 içinde kalır.

Bütün kabul sınamaları 3 L kalibrasyon şırıngasıyla yapılır. Bu sınamalarda kimse boruya üflemez. Sadece YAP 5 isteğe bağlı olarak kendi üflemeni ölçer.

> UYARI: Programı yeniden yüklemeden önce pil anahtarını kapat. Sonra USB kablosunu tak. Yükleme bitince USB kablosunu çıkar. (B1 kural 2)

> UYARI: Modelin sonucu ile kendine veya başkasına tanı koyma (B1 kural 7). Model referans değer kullanmaz ve sonucu yorumlamaz.

## Kalibrasyon şırıngası

Kalibrasyon şırıngası, hacmi bilinen büyük bir pistondur. Bu modülde 3 L şırınga kullanılır (M07-P06). Pistonu bir kez sonuna kadar itince boruya 3 L hava gider. Şırınganın kendi hacim doğruluğu üreticinin belgesinde yazar (DOĞRULANMADI).

Şırınga pahalı bir araçtır. Satın almak yerine bir solunum laboratuvarından, hastanenin biyomedikal biriminden veya bir üniversiteden ödünç almayı dene (ÖNERİ). Şırınga yoksa donanım ölçütü "OKUYUCU DOĞRULAMASI BEKLİYOR" olarak kalır. Yazılım bölümünü YAP 7'de yine sınarsın.

Şırıngayı bağlamak için ağza girmeyen ayrı bir filtre kullan. Bu filtreye "kalibrasyon filtresi" de (ÖNERİ). Ölçüm sırasında boruda filtre vardır. Kalibrasyon da aynı düzenle yapılır.

## Sınama sırası

1. Şırıngayı hazırla ve kaçak sına (YAP 1).
2. Kalibrasyon itişi ve yeni kazanç (YAP 2).
3. Üç hızda kabul ölçütü (YAP 3).
4. Hata hıza göre değişirse `TUBE_R2` ayarı (YAP 4, gerekirse).
5. Kendi üflemen (isteğe bağlı, YAP 5).
6. Kayıt ve notebook (YAP 6).
7. Yazılım sınaması (YAP 7).
8. Sonuçları kaydet (YAP 8).

## YAP 1: şırıngayı hazırla ve kaçak sına

GEREKENLER
- M07-P06 3 L kalibrasyon şırıngası
- bir kalibrasyon filtresi (M07-P03 ile aynı ürün; ağza girmez)
- gerekirse şırınga çıkışına uyan bir adaptör ve bant
- süre: 15 dakika

1. Şırıngayı modelin bulunduğu odaya koy. 30 dakika bekle.
2. Pistonu sonuna kadar dışarı çek.
3. Şırınganın çıkışını avucunla sıkıca kapat.
4. Pistonu yavaşça itmeye çalış ve 5 saniye bekle.
5. Elini çıkar.
6. Kalibrasyon filtresini şırınganın çıkışına tak.
7. Filtrenin öbür ucunu akış borusunun filtre ucuna tak.
8. Birleşim yerlerini kontrol et. Gerekirse bantla sızdırmaz yap.

BAŞARI KONTROLÜ
- Adım 4'te çıkış kapalıyken piston ilerlemez.
- Şırınga, filtre ve boru düz bir çizgide durur. Birleşimler sıkıdır.

OLMAZSA
1. Çıkış kapalıyken piston ilerliyorsa şırınga kaçırıyordur. Bu şırıngayla kabul sınaması yapma. Sahibine haber ver.
2. Şırınga çıkışı filtreye uymuyorsa şırınganın üreticisinin adaptörünü kullan. Adaptör ölçüleri: DOĞRULANMADI.

NEDEN
- Şırınga ve model aynı ısıda olmalıdır. Sıcak veya soğuk şırınganın havası boruda ısınır veya soğur ve hacim değişir.
- Kaçak yapan şırınga 3 L'den az hava verir. Model doğru ölçse de hata çıkar.
- Birleşimden kaçan hava eleğe uğramaz.

## YAP 2: kalibrasyon itişi ve yeni kazanç

> UYARI: Pistonu sadece bekleme ekranında çek. Ölçüm sürerken pistonu geri çekme.

GEREKENLER
- YAP 1'deki düzen, ders 7.3'teki model ve Bluetooth terminali (kayıt açık)
- kronometre veya saniye sayan bir yardımcı
- süre: 15 dakika

1. Pil anahtarını aç. Bekleme ekranını gör.
2. Pistonun sonuna kadar dışarıda olduğundan emin ol.
3. Şırıngayı ve boruyu kıpırdatma.
4. KALİBRASYON düğmesine kısa bas.
5. Ekranda `Şırıngayı bir kez` ve `düzgün it` yazısını bekle.
6. Pistonu yaklaşık 1 saniyede, tek ve düzgün bir hareketle sonuna kadar it.
7. Pistonu sonda tut. Ekranda sonucu bekle.
8. Ekrandaki `Hacim` ve `Hata` satırlarını yaz.
9. KALİBRASYON düğmesine bir kez daha kısa bas.
10. Ekrandaki `Kazanç` satırını yaz.

BAŞARI KONTROLÜ
- Adım 7'den yaklaşık 1–2 s sonra ekranda `Hacim` ve `Hata` yazar.
- Adım 9'dan sonra ekranda `Yeni kazanç yazıldı` yazar.
- Terminalde `# KALIBRASYON,...` ve `# YENI_KAZANC,...` satırları gelir.
- Kazanç 1'den farklıdır. Örnek: notebook'taki sentetik borunun kazancı 0,9309'dur.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Ekranda `ÜFLEME YOK/ÇOK AZ` yazıyorsa piston 10 s içinde itilmedi veya akış 0,2 L/s'yi geçmedi. YAP 2'yi baştan yap.
2. Ekranda `Yeni kazanç yazıldı` yazmıyorsa ölçülen hacim 0,5 L'den küçüktür. Hortumları ve birleşimleri denetle.
3. Hacim çok küçükse (örnek: 1 L) hortumlar ters bağlı olabilir. Ders 7.3, YAP 4'ü tekrarla.
4. Hata %30'dan büyükse elek kenarından hava kaçıyor olabilir. Ders 7.2, YAP 7'yi denetle.

NEDEN
- Kalibrasyonda BTPS = 1 kullanılır. Şırıngadaki hava oda havasıdır.
- Yeni kazanç = eski kazanç × 3 L / ölçülen hacim. Kazanç kalıcı belleğe yazılır. Pil anahtarını kapatsan da silinmez.
- Notebook bölüm 6'da sentetik elek tasarımdan %8 dirençlidir. Kalibrasyon öncesi hata %7,43, sonrası %0,00'dır.
- Pistonu ölçüm sırasında geri çekersen hava boruda ters yönde akar. Hacim hesabı bozulur.

## YAP 3: üç hızda kabul ölçütü

> UYARI: Sonuç ekranında KALİBRASYON düğmesine basma. Basarsan program yeni kazanç hesaplar ve YAP 2'nin kazancını değiştirir.

GEREKENLER
- YAP 2'deki model (yeni kazanç kayıtlı), şırınga ve Bluetooth terminali (kayıt açık)
- kronometre
- süre: 40 dakika

Bir itişin sırası:

1. Pistonu sonuna kadar dışarı çek.
2. TEST düğmesine kısa bas.
3. 1 saniye bekle ve KALİBRASYON düğmesine kısa bas. Bu basış testi iptal eder ve bekleme ekranını getirir.
4. KALİBRASYON düğmesine bir kez daha kısa bas.
5. Ekranda `düzgün it` yazısını bekle.
6. Pistonu tablodaki sürede, tek hareketle sonuna kadar it.
7. Ekrandaki `Hacim` ve `Hata` değerlerini tabloya yaz.

Bu sırayı her hız için üç kez yap:

| İtiş | Süre (ÖNERİ) | Tepe akış (yaklaşık) | Hacim 1 | Hacim 2 | Hacim 3 | En büyük hata | ±%5 |
|---|---|---|---|---|---|---|---|
| hızlı | 0,5 s | 9,4 L/s | | | | | |
| orta | 1 s | 4,7 L/s | | | | | |
| yavaş | 3 s | 1,6 L/s | | | | | |

Hata (%) = 100 × (hacim − 3,000) / 3,000.

BAŞARI KONTROLÜ
- Dokuz itişin dokuzunda da hata −%5 ile +%5 arasındadır. Bu, PLAN.md kabul ölçütüdür.
- Hızlı, orta ve yavaş itişin ortalama hatası birbirine yakındır (ek ölçüt, ÖNERİ).
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Aynı hızda üç sonuç birbirinden çok farklıysa itişi daha düzgün yap. Pistonu yarıda durdurma.
2. Hızlı itişte hata büyük artı, yavaş itişte eksi çıkıyorsa YAP 4'e geç.
3. Bütün hızlarda hata aynı yönde ve %5'ten büyükse YAP 2'yi tekrarla. Sonra YAP 3'ü baştan yap.
4. Adım 3'te test iptal olmazsa düğmeye daha kısa bas. Uzun basış iki basış sayılır (ders 7.3).

NEDEN
- Gerçek bir üflemede akış 0 ile 10 L/s arasında değişir. Model her akışta doğru ölçmelidir. Tek hızda geçen kalibrasyon bunu kanıtlamaz.
- Notebook bölüm 6: doğrusal model kalibrasyondan sonra 0,5 s itişte %6,88, 6 s itişte %-5,92 hata verir. Karesel model dört hızda da %0,4'ten küçük hata verir.
- Adım 2 ve 3, sonuç ekranından kazancı değiştirmeden çıkmanın yoludur. Pil anahtarını kapatıp açmak da aynı işi yapar. Ancak Bluetooth bağlantısı kopar.

## YAP 4: hata hıza göre değişirse `TUBE_R2` değerini ayarla (gerekirse)

> UYARI: USB kablosu takılıyken pil anahtarı kapalı olsun. Program yüklenirken kimse boruya üflemez.

GEREKENLER
- YAP 3'ün tablosu
- VS Code, `firmware/m07-spirometre/include/config.h`, C-P02 USB kablosu
- süre: 30 dakika (her deneme)

1. YAP 3'ün tablosunda hızlı ve yavaş itişin ortalama hatasını karşılaştır.
2. Hızlı itiş yavaştan daha büyük okuyorsa `TUBE_R2` değerini artır. Örnek: 0.5 yerine 0.7 yaz (ÖNERİ).
3. Hızlı itiş yavaştan daha küçük okuyorsa `TUBE_R2` değerini azalt. Örnek: 0.5 yerine 0.3 yaz (ÖNERİ).
4. Dosyayı kaydet.
5. Pil anahtarını kapat. Programı ders 7.3, YAP 2'deki gibi yükle.
6. USB kablosunu çıkar.
7. YAP 2'yi tekrarla. Yeni kazancı kaydet.
8. YAP 3'ü tekrarla.

BAŞARI KONTROLÜ
- Yeni tabloda hızlı ve yavaş itişin hatası birbirine daha yakındır.
- Dokuz itişin dokuzu ±%5 içindedir.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Fark azalmıyorsa ters yönde değiştir.
2. Birkaç denemeden sonra da fark kalıyorsa eleğin düz ve sıkı olduğunu denetle. Kırışık elek kararsız direnç verir.

NEDEN
- `TUBE_R2` gerçek elekten küçükse model büyük akışı büyük okur. Doğrusal model (`TUBE_R2 0`) bunun en uç örneğidir.
- `TUBE_R2` değişince kazanç da değişmelidir. Bu yüzden kalibrasyonu yeniden yaparsın.
- Simülatörde "Karesel düzeltme (R2)" kutusunun işaretini kaldırarak aynı davranışı görürsün.

## YAP 5: kendi üflemeni ölç (isteğe bağlı)

> UYARI: Model sadece pil ile çalışır. Ağızlık ağzındayken USB kablosu takılı olmaz. Dizüstü bilgisayar kullanırsan prizden çıkarılmış olsun (B1 kural 1 ve 2).

> UYARI: Yeni, tek kullanımlık bir ağızlık filtresi tak. Kalibrasyon filtresini ağzına alma. Filtreyi başka biriyle paylaşma.

> UYARI: Sandalyeye otur. Ayakta üfleme. Başın dönerse, göğsün ağrırsa, nefesin daralırsa veya öksürük durmazsa hemen bırak ve dinlen.

> UYARI: Şu durumlarda üfleme: yakın zamanda göğüs, karın, göz veya kulak ameliyatı geçirdiysen; göğüs ağrın varsa; kanlı öksürüğün varsa; hekimin zorlu nefes vermeyi yasakladıysa; hamileysen veya kendini iyi hissetmiyorsan. Bu liste tam değildir (ÖNERİ; DOĞRULANMADI).

> UYARI: Sonucu tanı olarak kullanma (B1 kural 7). Nefes darlığı, göğüs ağrısı veya bayılma hissi olursa acil yardım (112) ara.

> UYARI: Modeli sadece kendi üflemen için kullan. Başkasını bu modelle ölçme (ÖNERİ).

GEREKENLER
- YAP 3'teki model (kazanç kayıtlı), Bluetooth terminali (kayıt açık)
- yeni, paketi açılmamış bir M07-P03 ağızlık filtresi
- burun klipsi veya parmaklarınla burnunu kapatma (ÖNERİ)
- sandalye
- süre: 20 dakika

1. USB kablosunun takılı olmadığından emin ol.
2. Kalibrasyon filtresini çıkar. Yeni filtreyi borunun ucuna tak (ders 7.2, YAP 8).
3. Sandalyeye otur. Modeli masaya koy. Filtre sana baksın.
4. Pil anahtarını aç ve telefonla bağlan.
5. Ağızlık ağzından uzaktayken TEST düğmesine bas.
6. Ekranda `Derin nefes al.` yazısını bekle.
7. Burnunu kapat.
8. Oda havasından olabildiğince derin nefes al.
9. Ağızlığı dudaklarınla sıkıca kavra.
10. Beklemeden, olabildiğince hızlı ve güçlü üfle.
11. Havan bitene kadar üflemeyi sürdür.
12. Ağızlığı ağzından çıkar ve normal nefes al.
13. Ekrandaki sonucu yaz.
14. En az 1 dakika dinlen. Adım 5–13'ü en çok iki kez daha tekrarla.
15. Pil anahtarını kapat. Filtreyi çıkar ve at.

BAŞARI KONTROLÜ
- Ekranda `Test kabul edildi` yazar. Bu yazı sadece testin kalitesini söyler. Sağlık durumunu söylemez.
- Kabul edilen iki testin FVC değerleri birbirine yakındır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. `YAVAŞ BAŞLANGIÇ` yazarsa üflemeye daha ani başla. Nefes aldıktan sonra beklemeden üfle.
2. `ÖKSÜRÜK - TEKRARLA` yazarsa dinlen. Sonra yeniden dene.
3. `ÜFLEME YOK/ÇOK AZ` yazarsa TEST düğmesinden sonra 10 s içinde üfle.
4. Değerler çok küçükse dudak kenarından hava kaçıyor olabilir. Ağızlığı daha sıkı kavra.
5. Başın dönerse testi bırak. O gün yeniden deneme.

NEDEN
- Sıfır ayarı ilk 0,5 s'dir. Bu sürede ağızlık ağzında olursa nefesin sıfırı bozar. Bu yüzden düğmeye ağızlık ağzından uzaktayken basarsın.
- Model sadece soluk vermeyi ölçer. Nefesi oda havasından alırsın.
- Burundan kaçan hava boruya girmez. Hacim küçük ölçülür.
- Zorlu üfleme göğüs içi basıncı artırır. Kalbe dönen kan azalır ve baş dönebilir. Bu yüzden otururken üflersin.

## YAP 6: kaydı al ve notebook ile incele

GEREKENLER
- YAP 5'te terminalin kaydettiği dosya (tek bir test)
- `notebooks/m07-spirometre.ipynb`
- süre: 15 dakika

1. Kayıt dosyasını bilgisayara aktar.
2. Dosyada sadece bir testin satırları kalsın. Diğer testlerin satırlarını sil.
3. Dosyayı `data/m07-spirometre/kayit.csv` adıyla kaydet.
4. Notebook'u aç. Bölüm 9'daki hücrede `gain` değerine modelin kazancını yaz.
5. Aynı hücrede `btps_factor` içindeki üç sayıya `config.h` içindeki oda değerlerini yaz.
6. "Run > Run All Cells" seç.
7. Bölüm 9'un çıktısını modelin ekranıyla karşılaştır.

BAŞARI KONTROLÜ
- Bölüm 9 şunu yazar: `Senin kaydın: FVC ... L, FEV1 ... L, oran ..., PEF ... L/s, geçerli ... EĞİTİM MODELİ – TANI İÇİN DEĞİL`.
- Notebook'un FVC ve FEV1 değeri modelin ekranındaki değerle aynıdır veya çok yakındır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Bölüm 9 "Kayıt yok" yazarsa dosyanın yolunu ve adını denetle.
2. Değerler farklıysa kazancı ve oda değerlerini denetle. Dosyada iki test varsa notebook sadece ilkini işler.
3. Okuma hatasında model önceki örneği kullanır. Kayıtta eksik satır varsa sonuç biraz farklı olabilir.

NEDEN
- Notebook `dp_Pa` sütununu aynı hesapla yeniden işler. Böylece modelin hesabını kendi verinde denetlersin.
- Kayıtta kişisel sağlık verin vardır. Dosyayı kimseyle paylaşma ve depoya gönderme (ÖNERİ).

## YAP 7: yazılım sınaması (kabul ölçütü, yazılım)

GEREKENLER
- `notebooks/m07-spirometre.ipynb`
- tarayıcı, `site/sim/spirometre.html`
- süre: 20 dakika

1. Notebook'u aç ve "Run > Run All Cells" seç.
2. Bölüm 6'nın çıktısını oku.
3. Bölüm 10'un çıktısını oku.
4. Simülatörde "3 L şırınga ile kalibrasyon" kipini seç.
5. "Kazancı 1 yap" düğmesine bas. 1,0 s itişle ölçümü başlat.
6. "Kazancı ayarla" düğmesine bas.
7. 0,5 s, 1,0 s ve 3,0 s itişle birer ölçüm yap. "Şırınga itişleri" tablosunu oku.

BAŞARI KONTROLÜ
- Bölüm 6 şunları yazar (Claude Code çalıştırdı, 2026-12-11: GEÇTİ):
  - `Model: karesel. Kalibrasyon kazancı 0.9309`
  - dört satırda `GEÇTİ`: hata %-0,39, %-0,00, %0,26, %0,22
  - `Yazılım bölümü geçti: sentetik 3 L şırınga, 0,5–6 s itiş, hata ±%5 içinde.`
  - `Donanım bölümü: gerçek şırınga ile ölçüm. OKUYUCU DOĞRULAMASI BEKLİYOR.`
- Bölüm 10 şunu yazar: `Python hesabı referans tablosuyla aynı: 6 durum, kalibrasyon tablosu ve akış`.
- Simülatörün tablosunda üç itiş de `GEÇTİ` gösterir.

OLMAZSA
1. Notebook hata verirse MODÜL 0 ders 0.5'teki kurulumu denetle (numpy, matplotlib).

NEDEN
- Yazılım sınaması, hesabın doğru olduğunu gerçek şırınga olmadan gösterir. Donanım sınaması (YAP 3) borunun, sensörün ve kabloların da doğru olduğunu gösterir.
- `node tools/check-models.mjs` komutu simülatörün (JavaScript) ve firmware'in (C++) aynı hesabı yaptığını `site/sim/spiro-ref.json` tablosuyla denetler.

## YAP 8: işini kaydet

GEREKENLER
- YAP 1–7'deki tablolar
- süre: 5 dakika

1. `docs/m07-spirometre/README.md` dosyasında "Kabul ölçütü durumu" tablosunu aç.
2. Senin ölçtüğün satırlarda "OKUYUCU DOĞRULAMASI BEKLİYOR" yerine sonucunu ve tarihi yaz.
3. Kazancı, `TUBE_R2` değerini ve oda değerlerini tablonun altına not et.

BAŞARI KONTROLÜ
- Her ölçüt satırında senin sonucun ve tarih yazar.

OLMAZSA
1. Bir ölçüt geçmediyse "GEÇMEDİ" yaz. Nedenini not et. Bu da bir sonuçtur.

NEDEN
- Kalibrasyon zamanla bozulur. Eleği, hortumu veya sensörü değiştirince yeniden ölçer ve karşılaştırırsın.

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Sadece soluk verme ölçülür | soluk alma da ölçülür; kapalı akış-hacim halkası çizilir; soluk alma testleri yapılır |
| BTPS çarpanı oda değerlerinden bir kez hesaplanır; hava sensörde oda ısısına iner kabul edilir | sensördeki havanın ısısı ölçülür veya üreticinin soğuma modeli kullanılır; oda ısısı ve basıncı her gün girilir veya ölçülür (DOĞRULANMADI) |
| Kalibrasyon tek itişle kazanç bulur; doğrulama okuyucunun tablosundadır | günlük kalibrasyon sınaması, birkaç akış hızında doğrulama ve kayıt; sınır ATS/ERS'e göre daha dardır (DOĞRULANMADI) |
| Elek denklemi iki sabitle (R1, R2) yazılır | üretici akış ölçerini fabrikada geniş akış aralığında ölçer; düzeltme tablosu kullanır |
| Sıfır sadece testten önce 0,5 s ölçülür | sıfır daha sık ölçülür; ısı kayması düzeltilir |
| Referans değer ve yorum yok | yaş, boy, cinsiyet ve kökene göre referans değer; alt sınır ve z-skoru; yorum yardımcısı (değerler ve denklemler DOĞRULANMADI) |
| Kalite: yavaş başlangıç, öksürük, küçük hacim | ayrıca erken bitiş, test süresi, tekrarlanabilirlik, dudak kaçağı ve glotis kapanması denetimi; testler derecelendirilir |
| En çok 15 s üfleme | uzun üflemeye izin verilir; bitiş ölçütleri daha ayrıntılıdır |
| Filtre ve boru her kişide aynıdır; boru elle yıkanır | tek kullanımlık akış sensörü veya kurallara göre temizlenen sensör; filtrenin direnci ve verimi belgelidir |
| Ekran 128 × 64 nokta, eğri yok | renkli ekran, canlı akış-hacim ve hacim-zaman eğrisi, rapor çıktısı |
| Kayıt telefondaki CSV dosyasında | hasta kaydı ve sonuçlar cihazda veya hastane sisteminde saklanır |
| Elektriksel güvenlik ve elektromanyetik uyumluluk sınaması yok | IEC 60601-1 ve IEC 60601-1-2 sınamaları |

## g. STANDART VE MEVZUAT

- **ISO 26782**: zorlu soluk vermede insan solunum hacmini ölçen spirometrelerin özel gereklilikleri. Hacim ve akış doğruluğunu, sınama yöntemlerini ve sınama dalga biçimlerini tanımlar (içerik ayrıntısı DOĞRULANMADI). Güncel sürüm: DOĞRULANMADI. Bu modelin değerleri standardın metniyle karşılaştırılmadı.
- **ATS/ERS 2019 spirometri standardı**: Amerikan Toraks Derneği (ATS) ve Avrupa Solunum Derneği (ERS) teknik bildirisi. Testin yapılışını, kalite ölçütlerini, geri ekstrapolasyonu, kalibrasyon sınamasını ve cihaz direncini anlatır. Bu modelin BEV, düzlük ve direnç değerleri bu belgeye benzer. Sayısal sınırlar: DOĞRULANMADI.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1-2**: elektromanyetik uyumluluk. Güncel sürüm: DOĞRULANMADI.
- **ISO 10993** serisi: hastaya değen malzemelerin biyolojik değerlendirmesi. Ağızlık ve filtre bu kapsamdadır (sürüm ve bölüm DOĞRULANMADI).
- **AB MDR** (Avrupa Birliği Tıbbi Cihaz Tüzüğü) ve Türkiye'de **TİTCK** (Türkiye İlaç ve Tıbbi Cihaz Kurumu): spirometre ve filtresi tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Neden: hekim, spirometri sonucunu referans değerlerle karşılaştırır. Birkaç yüzde hata, sonucu normal sınırın bir yanından öbürüne taşıyabilir. Farklı cihazların aynı kişide aynı sonucu vermesi gerekir. Bu yüzden standart, hacim ve akış doğruluğunu ve kalibrasyon sınamasını tanımlar. Ağızlık kişiden kişiye geçer. Bu yüzden filtre ve temizlik kuralları vardır.

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. Kabul ölçütü nedir? Neden üç farklı itiş hızında sınarsın?
2. Kalibrasyonda BTPS çarpanı neden 1'dir?
3. Sonuç ekranında KALİBRASYON düğmesine yanlışlıkla basarsan ne olur?
4. Hızlı itiş yavaş itişten daha büyük okuyorsa `TUBE_R2` değerini nasıl değiştirirsin? Sonra ne yaparsın?
5. Kendi üflemende TEST düğmesine neden ağızlık ağzından uzaktayken basarsın?

Cevap anahtarı
1. Model, bilinen hacimli bir şırıngayı ±%5 içinde ölçer. Gerçek üflemede akış geniş bir aralıkta değişir. Doğrusal model tek hızda doğru, hızlı ve yavaş itişte yanlış olabilir (notebook: %6,88 ve %-5,92).
2. Şırıngadaki hava oda havasıdır. Isısı ve nemi değişmez.
3. Program yeni kazanç hesaplar ve kalıcı belleğe yazar. YAP 2'nin kazancı değişir. YAP 2'yi yeniden yapmak gerekir.
4. `TUBE_R2` değerini artırırım. Programı yeniden yüklerim, kalibrasyonu (YAP 2) tekrarlarım ve üç hızı yeniden sınarım.
5. Model ilk 0,5 s'de sıfırı ölçer. Bu sürede nefes boruya girerse sıfır bozulur ve hacim yanlış çıkar.

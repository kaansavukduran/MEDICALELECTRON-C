# 8.4 · Terazi ile doğrula (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste PLAN.md'deki kabul ölçütünü sınarsın:

- 10 mL/sa ayarında, 30 dakikada hacim hatası %5'ten azdır. Hacim terazi ile ölçülür.

Ek ölçütler (ÖNERİ):

- Hat klemple kapatılınca tıkanma alarmı gelir ve motor durur.
- ŞIRINGA BİTİYOR uyarısı ve ŞIRINGA BOŞ alarmı gelir.

> UYARI: Şırıngada sadece su olur. Hortum hiçbir zaman bir insana bağlanmaz. Hortumun ucuna iğne takılmaz (B1 kural 5).

> UYARI: Programı yeniden yüklemeden önce pil anahtarını kapat. Sonra USB kablosunu tak. Yükleme bitince USB kablosunu çıkar.

> UYARI: Terazi ve bardak kutudan uzakta olsun. Su dökülürse önce pil anahtarını kapat. Sonra suyu sil.

## Terazi ile hacim ölçmek

Su hacmini doğrudan ölçmek zordur. Kütlesini ölçmek kolaydır. Suyun yoğunluğu 20 °C'de yaklaşık 0,998 g/mL'dir. Yoğunluk, 1 mL'nin kütlesidir.

`hacim (mL) = kütle (g) / 0,998`

10 mL/sa'de 30 dakikada 5,000 mL su çıkar. Bu, 4,99 g'dır. %5 hata 0,25 mL'dir. Terazinin 0,01 g adımı bunun yanında küçüktür.

Hassas terazi (M08-P12) 0,01 g okumalı olmalıdır. Mutfak terazisi genelde 1 g okur (DOĞRULANMADI). 1 g adım 5 g'da %20 hata yapar. Bu terazi bu sınama için yetmez.

Küçük hata kaynakları:

| Kaynak | Etkisi | Önlem |
|---|---|---|
| Buharlaşma | bardaktaki su azalır | bardağın üstünü kapat veya suyun üstüne ince bir yağ tabakası koy (ÖNERİ) |
| Damla | hortumun ucunda asılı damla tartılmaz | hortumun ucunu suyun içine birkaç milimetre daldır (ÖNERİ) |
| Hortumun bardağa değmesi | terazi hortumun ağırlığını da tartar | hortumu bir tutucuyla sabitle; bardağa ve teraziye değmesin |
| Hava akımı | terazi oynar | teraziyi pencere ve fan önüne koyma |
| Elle durdurma | ±2 s, yaklaşık ±%0,1 | kronometre kullan |

## Sınama sırası

1. Yük hücresini kalibre et (YAP 1).
2. Terazi düzeneğini hazırla (YAP 2).
3. 10 mL/sa ve 30 dakika: kabul ölçütü (YAP 3).
4. Gerekirse iç çapı düzelt ve YAP 3'ü tekrarla (YAP 4).
5. Tıkanma sınaması (YAP 5).
6. Bolus ölçümü (YAP 6).
7. Şırınga bitiyor ve boş (YAP 7).
8. Yazılım sınaması (YAP 8).
9. Sonuçları kaydet (YAP 9).

## YAP 1: yük hücresini kalibre et

> UYARI: Kutuyu ve gövdeyi dik koyarken devrilmesine izin verme. Bir yardımcı tutsun veya duvara daya. Ağırlık 5 kg'dan küçük olsun.

GEREKENLER
- ders 8.3'teki model (şırınga takılı değil) ve Bluetooth terminali (kayıt açık)
- yaklaşık 1 kg bir ağırlık (örnek: dolu 1 L su şişesi) ve mutfak terazisi
- süre: 20 dakika

1. Ağırlığı mutfak terazisinde tart. Kütleyi kg olarak yaz (m).
2. Pil anahtarını aç.
3. Kutuyu ve gövdeyi motor tarafı aşağıda olacak biçimde dik koy. Yük hücresinin boştaki ucu yukarı baksın.
4. Yük hücresine dokunmadan `ham` sütununun 10 değerini yaz. Ortalamasını al (H0).
5. Ağırlığı yük hücresinin boştaki ucuna dikkatle koy. Ağırlık başka bir yere değmesin.
6. `ham` sütununun 10 değerini yaz. Ortalamasını al (H1).
7. Ağırlığı kaldır. Modeli yeniden yatır.
8. Hesapla: `LOAD_COUNTS_PER_N = |H1 − H0| / (m · 9,81)`.
9. Pil anahtarını kapat.
10. `config.h` içinde `LOAD_COUNTS_PER_N` değerini hesapladığın sayıyla değiştir.
11. Programı ders 8.3, YAP 2'deki gibi yeniden yükle.

BAŞARI KONTROLÜ
- Ağırlık kaldırılınca `ham` H0'a döner.
- Hesapladığın sayı yazılıdır. Değeri yaz: ____ sayı/N. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.
- Ağırlık yük hücresinin yönünde bastığında `ham` artar (`LOAD_SIGN 1`). Azalıyorsa ders 8.3, YAP 5'e dön.

OLMAZSA
1. `ham` çok oynuyorsa 10 yerine 30 değerin ortalamasını al.
2. Ağırlık durmuyorsa ağırlığı ince bir iple hücrenin ucuna as. İp başka yere değmesin.
3. Dik koymak mümkün değilse yük hücresini iticiden sök. Hücreyi bir masanın kenarına aynı yönde vidala. Hücreyi ölç. Sonra yerine tak (ÖNERİ).

NEDEN
- 1 kg ağırlık 9,81 N kuvvet yapar. Bu, 20 mL şırıngadaki alarm kuvvetine (11,5 N) yakındır. Kalibrasyon, alarmın çalıştığı aralıkta yapılır.
- `config.h` içindeki 21000 sayısı bir örnektir (DOĞRULANMADI). Her yük hücresi ve HX711 kartı farklıdır.
- Yanlış kalibrasyon alarm basıncını değiştirir. Sayı gerçek değerin yarısıysa alarm 150 mmHg'de gelir.

## YAP 2: terazi düzeneğini hazırla

> UYARI: Şırıngada sadece su olur. Hortumu hiçbir zaman bir insana bağlama.

GEREKENLER
- YAP 1'deki model ve Bluetooth terminali (kayıt açık)
- M08-P12 hassas terazi (0,01 g) ve bardak
- yeni doldurulmuş 20 mL şırınga ve hortum (ders 8.2, YAP 15)
- hortum tutucu (örnek: laboratuvar sehpası, mandal; ÖNERİ), bardak için delikli kapak veya biraz sıvı yağ
- süre: 20 dakika

1. Teraziyi düz ve titreşimsiz bir masaya, kutunun sağına koy.
2. Teraziyi aç. Kullanma kılavuzuna göre ısınmasını bekle.
3. Bardağa yaklaşık 2 cm su koy. Bardağı teraziye koy.
4. Hortumun ucunu tutucuya bağla. Uç suyun içine birkaç milimetre girsin.
5. Hortumun bardağa ve teraziye değmediğini denetle.
6. Bardağın üstünü delikli kapakla kapat veya suyun üstüne ince bir yağ tabakası koy (ÖNERİ).
7. 1 dakika bekle. Terazinin okumasının durduğunu gör.

BAŞARI KONTROLÜ
- Hortum bardağa ve teraziye değmez.
- Hortumun ucu suyun içindedir.
- Terazi 1 dakikada en çok 0,01 g değişir. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Terazi sürekli azalıyorsa su buharlaşıyordur. Bardağı daha iyi kapat.
2. Terazi oynuyorsa teraziyi hava akımından uzaklaştır.

NEDEN
- Hortumun ucu suyun içindeyken damla oluşmaz. Her çıkan su anında tartılır.
- Hortum ucunun suya giren kısmı sabit kalırsa kaldırma kuvveti değişmez. Dara bu kuvveti siler.

## YAP 3: 10 mL/sa ve 30 dakika (kabul ölçütü)

> UYARI: Motor çalışırken parmağını mile ve iticinin önüne sokma.

GEREKENLER
- YAP 2'deki düzen
- kronometre
- süre: 45 dakika

1. Pil anahtarını kapat. Anahtarı yeniden aç. Ekranda `Verilen 0.000 mL` yazar.
2. Terminale yeniden bağlan.
3. HIZ − düğmesini 2 s basılı tut. İticinin ARKA anahtarda durmasını bekle.
4. Şırıngayı yatağına oturt. Pistonun tablası yük hücresine yakın olsun.
5. Ekranda hızın `10.0 mL/sa` olduğunu denetle.
6. Teraziyi sıfırla (dara). Ekranda `0.00 g` yazsın.
7. BAŞLAT/DUR düğmesine bas. Pistona dokunma.
8. Ekranda `ÇALIŞIYOR` yazınca kronometreyi başlat.
9. 30 dakika bekle. Bu sürede masaya dokunma.
10. Kronometre 30:00 olunca BAŞLAT/DUR düğmesine bas.
11. Ekrandaki `Verilen` değerini yaz (V_e).
12. 1 dakika bekle. Terazinin okumasını yaz (m).
13. Hacmi hesapla: `V = m / 0,998`.
14. Hatayı hesapla: `hata (%) = (V − 5,000) / 5,000 · 100`.
15. Sonucu `data/m08-siringa-pompasi/su-deneyi.csv` kayıt şablonuna bir satır olarak yaz. `baslangic_g` sütununa 0,00 yaz; terazi daralıdır.

| Satır | Değer |
|---|---|
| terazi (m) | ____ g |
| hacim (V) | ____ mL |
| ekrandaki hacim (V_e) | ____ mL |
| hata | ____ % |

BAŞARI KONTROLÜ
- Ekrandaki hacim (V_e) 5,000 mL'ye yakındır. Fark sadece elle durdurmanın süre farkıdır.
- Hata −%5 ile +%5 arasındadır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR. Notebook'taki benzetim aynı sınamada +%0,00 verir (ders 8.1). Bilgisayar benzetimi fiziksel ölçüm yerine geçmez.

OLMAZSA
1. Hata %5'ten büyükse ve V ile V_e farklıysa iç çap yanlıştır. YAP 4'e geç.
2. V_e de 5,000 mL'den çok farklıysa süreyi ve hızı denetle. Kronometreyi ÇALIŞIYOR anında başlattığını denetle.
3. Ekranda alarm varsa alarmın adını yaz. `TIKANMA` ise hortumun kıvrılmadığını denetle.
4. Motor adım kaçırıyorsa (tıklama sesi, V çok küçük) Vref'i biraz artır (ders 8.2, YAP 7).
5. Ölçümü bozan bir şey olursa (masaya çarpma, hortumun kayması) ölçümü baştan yap.

NEDEN
- Kronometre BAŞLAT anında değil, ÇALIŞIYOR anında başlar. YAKLAŞ süresinde su çıkmaz. Bu süre boşluğa göre birkaç saniyeden birkaç dakikaya kadar değişir.
- Pil anahtarını kapatıp açmak `Verilen` sayacını sıfırlar. BAŞLAT bu sayacı sıfırlamaz.
- Ekran sadece adımları sayar. Gerçek suyu ancak terazi gösterir. İki sayının oranı iç çap hatasını verir.
- `su-deneyi.csv` şablonu süreyi, su yoğunluğunu ve terazi çözünürlüğünü de saklar. Bu bilgiler olmadan sonucu başka bir ölçümle karşılaştıramazsın.

## YAP 4: iç çapı düzelt (gerekirse)

GEREKENLER
- YAP 3'teki tablo
- VS Code ve `firmware/m08-siringa-pompasi/include/config.h`
- süre: 10 dakika ve YAP 3 için 45 dakika

1. Oranı hesapla: `V / V_e`.
2. Yeni çapı hesapla: `D_yeni = D · kök(V / V_e)`. D, `SYRINGE_ID_MM` değeridir.
3. `SYRINGE_ID_MM` değerini D_yeni ile değiştir. İki ondalık basamak yaz.
4. Programı ders 8.3, YAP 2'deki gibi yeniden yükle.
5. YAP 3'ü yeni bir şırınga dolumuyla tekrarla.

Örnek: D = 19,1 mm, V = 5,150 mL, V_e = 4,998 mL. Oran 1,0304. Kök 1,0151. D_yeni = 19,39 mm.

BAŞARI KONTROLÜ
- YAP 3'ün tekrarında V ile V_e arasındaki fark %1'den küçüktür.
- Hata %5'ten küçüktür. Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Yeni çap ölçtüğün çaptan %3'ten fazla farklıysa ölçümleri yeniden denetle. Mil adımı (`LEAD_MM`) veya mikro adım (`MICROSTEP`, `MS1`, `MS2`) yanlış olabilir.
2. İki tekrar arasında oran çok değişiyorsa motor adım kaçırıyor olabilir. Vref'i denetle.

NEDEN
- Hacim çapın karesiyle orantılıdır. Bu yüzden oranın karekökü çap düzeltmesidir.
- Bu düzeltme sadece bu marka ve boydaki şırınga için geçerlidir. Başka şırınga kullanırsan yeniden ölç.

## YAP 5: tıkanma sınaması (klemp)

> UYARI: Şırınga ve hortum Luer kilitli olsun. Koruyucu gözlük (C-P17) tak. Basınç altında bir bağlantı ayrılırsa su fışkırır.

> UYARI: Klempi hortumun bardak tarafına koy. Hortumu kutunun üstünden geçirme.

GEREKENLER
- YAP 3'teki düzen, yeni doldurulmuş şırınga
- hortum klempi (uzatma hortumunun kendi kaydırmalı klempi veya bir hortum mandalı; ÖNERİ)
- kronometre, Bluetooth terminali (kayıt açık)
- süre: 20 dakika

1. Pil anahtarını kapat. Anahtarı yeniden aç.
2. HIZ − düğmesini 2 s basılı tut. İticinin geri dönmesini bekle.
3. Şırıngayı yatağına oturt. Hızın `10.0 mL/sa` olduğunu denetle.
4. BAŞLAT/DUR düğmesine bas.
5. `ÇALIŞIYOR` yazısından sonra 2 dakika bekle.
6. Hortumu klemple kapat. Aynı anda kronometreyi başlat.
7. Ekrandaki `P` değerinin yükselmesini izle.
8. Alarm gelince kronometreyi durdur. Süreyi yaz (t).
9. Terminaldeki `# ALARM,TIKANMA,...` satırının son alanını yaz (P, mmHg).
10. `# GERI_CEKME_BITTI` satırını bekle.
11. Klempi kapalı bırak. YAP 6'ya geç.
12. Kompliyansı hesapla: `C = 2,778 · t / P` (µL/mmHg).
13. Bu hatta 1 mL/sa'de alarm süresini hesapla: `t_1 = C · 300 / 0,2778` (s).

| Satır | Değer |
|---|---|
| alarm süresi (t) | ____ s |
| alarm basıncı (P) | ____ mmHg |
| kompliyans (C) | ____ µL/mmHg |
| 1 mL/sa'de tahmini süre | ____ dk |

BAŞARI KONTROLÜ
- Klemp kapanınca `P` değeri düzgün yükselir.
- Alarm gelir. Motor durur. Ses 0,5 s aralıkla çalar. Ekranda `!! TIKANMA` yazar.
- İtici biraz geri çekilir. Terminalde `durum` sütunu önce 4 (GERİ ÇEKME), sonra 3 (ALARM) olur. Ekranın ikinci satırı alarm sürerken `!! TIKANMA` gösterir.
- Notebook'un modeli bu sınamada 184 s ve 301 mmHg verir (C = 1,70 µL/mmHg). Senin hattın farklı olabilir.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. 10 dakikada alarm gelmezse pompayı durdur. Klempin hortumu tam kapattığını denetle. Hortumda hava kalmış olabilir. Hava kompliyansı çok artırır.
2. `KUVVET SINIRI` gelirse kuvvet 35 N'u geçti. Yük hücresinin kalibrasyonunu (YAP 1) denetle.
3. Bir bağlantıdan su sızarsa pompayı hemen durdur. Bağlantıyı sık. Sınamayı yeniden yap.
4. Alarm klempten hemen sonra gelirse `LOAD_COUNTS_PER_N` değeri yanlış olabilir. YAP 1'i tekrarla.

NEDEN
- Kapalı hatta basınç `dP/dt = Q / C` hızıyla yükselir (ders 8.1). Süreyi ve basıncı ölçerek kendi hattının C değerini bulursun.
- C değerini notebook bölüm 5'teki "Kendi hattının kompliyansını ölç" hücresine yaz. Notebook düşük hızdaki alarm süresini hesaplar.
- 2 dakikalık bekleme, tıkanma bulucunun tabanı bulmasını sağlar. Bulucu temastan 10 s sonra izlemeye başlar.

## YAP 6: bolusu ölç

> UYARI: Klempi açarken hortumun ucunu bardağın içinde tut.

GEREKENLER
- YAP 5'in sonundaki düzen (alarm onaylanmamış, klemp kapalı)
- küçük ve kuru bir bardak, M08-P12 terazi
- süre: 10 dakika

1. BAŞLAT/DUR düğmesine bas. Alarm onaylanır ve ses kesilir.
2. Küçük kuru bardağı teraziye koy. Teraziyi sıfırla.
3. Hortumun ucunu suyun içinden çıkar. Ucu küçük bardağa koy.
4. Klempi aç.
5. 20 saniye bekle.
6. Hortumun ucunu kaldır. Ucundaki damlayı bardağın kenarına değdir.
7. Terazinin okumasını yaz (mg). Bolus (µL) = mg / 0,998.

BAŞARI KONTROLÜ
- Klemp açılınca kısa bir su akışı olur ve durur. Pompa çalışmaz.
- Bolus değerini yaz: ____ µL. Notebook geri çekmeyle 226 µL, geri çekmesiz 512 µL verir.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Su akmaya devam ediyorsa pompa çalışıyor olabilir. Ekranda durumu oku. Gerekirse BAŞLAT/DUR ile durdur.
2. Bolusu geri çekmesiz ölçmek istersen `BACKOFF_ON` değerini 0 yap. Programı yükle. YAP 5–6'yı tekrarla. Sonra değeri 1'e döndür.

NEDEN
- Tıkanma sürerken hatta `C · P` kadar su sıkışır. Klemp açılınca bu su bir anda çıkar.
- Geri çekme basıncı azaltır. Bu yüzden bolus küçülür. Sürtünme yüzünden basınç tam sıfıra inmez.
- 1 mL/sa'de 0,5 mL bolus, yarım saatlik ilaçtır. Gerçek bir hastada bu tehlikelidir (ders 8.1).

## YAP 7: şırınga bitiyor ve boş

> UYARI: Şırıngada sadece su olur.

GEREKENLER
- YAP 3'teki düzen, şırıngaya sadece 2 mL su (havası alınmış)
- Bluetooth terminali (kayıt açık), kronometre
- süre: 25 dakika

1. Pil anahtarını kapat. Anahtarı yeniden aç.
2. HIZ − düğmesini 2 s basılı tut. İticinin geri dönmesini bekle.
3. Şırıngayı takmadan BAŞLAT/DUR düğmesine bas.
4. Yaklaşık 200 s sonra `ŞIRINGA YOK` alarmını bekle. Sesi dinle.
5. BAŞLAT/DUR ile alarmı onayla.
6. 2 mL su içeren şırıngayı yatağına oturt. Hortumun ucunu bardağa koy.
7. BAŞLAT/DUR düğmesine bas. `ÇALIŞIYOR` yazınca kronometreyi başlat.
8. `# UYARI,ŞIRINGA BİTİYOR` satırının ve `# ALARM,ŞIRINGA BOŞ` satırının zamanını yaz.
9. Alarmı BAŞLAT/DUR ile onayla.
10. HIZ − düğmesini 2 s basılı tut. İtici geri döner. Şırıngayı çıkar.

BAŞARI KONTROLÜ
- Adım 4'te `!! ŞIRINGA YOK` yazar ve ses 0,5 s aralıkla çalar.
- Kalan hacim 0,83 mL'ye inince `ŞIRINGA BİTİYOR` gelir. Pompa çalışmaya devam eder. 10 s'de bir kısa ses gelir.
- ÖN anahtar basılınca motor durur. Ekranda `!! ŞIRINGA BOŞ` yazar.
- Notebook bu sınamada uyarıyı 7,0 dakikada, boş alarmını 12,0 dakikada verir. Senin süren şırıngadaki gerçek suya ve `EMPTY_MM` değerine bağlıdır.
- Sonuç: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Uyarı hiç gelmezse itici önce geri dönmemiştir. Adım 1–2'yi tekrarla.
2. ŞIRINGA BOŞ gelmeden `KUVVET SINIRI` gelirse piston dibe dayandı. ÖN anahtarı biraz geri al (ders 8.3, YAP 6).
3. Uyarı çok erken veya geç gelirse `EMPTY_MM` değerini yeniden ölç.

NEDEN
- Adım 3–5, YAKLAŞ'ın 40 mm sınırını gösterir. Bu sırada itici 40 mm ilerler ve pistona yaklaşır. 2 mL'lik şırınganın pistonu ARKA anahtardan 40 mm'den uzaktadır.
- ŞIRINGA BİTİYOR uyarısı hemşireye yeni şırıngayı hazırlama zamanı verir. 10 mL/sa'de sınır 5 dakikalık akıştır.

## YAP 8: yazılım sınaması (kabul ölçütü, yazılım)

GEREKENLER
- `notebooks/m08-siringa-pompasi.ipynb`
- tarayıcı, `site/sim/pompa.html`
- süre: 20 dakika

1. Notebook'u aç. "Run > Run All Cells" seç.
2. Bölüm 3'ün çıktısını oku.
3. YAP 5'te ölçtüğün süreyi, basıncı ve hızı bölüm 5'teki "Kendi hattının kompliyansını ölç" hücresine yaz. Hücreyi çalıştır.
4. Bölüm 9'un çıktısını oku.
5. Simülatörde 20 mL şırınga ve 10 mL/sa seç. Hız çarpanını 60 kat yap. Simülatörü başlat.
6. 30. dakikada "Hacim hatası (gerçek / hedef)" satırını oku.

BAŞARI KONTROLÜ
- Bölüm 3 şunları yazar (Claude Code çalıştırdı, 2026-12-11: GEÇTİ):
  - `YAKLAŞ açık    terazi 4.99 g → 5.000 mL  hata  +0.00 %  ekran 4.998 mL  GEÇTİ`
  - `YAKLAŞ kapalı  terazi 4.95 g → 4.960 mL  hata  -0.80 %  ekran 5.000 mL  GEÇTİ`
  - `Yazılım bölümü GEÇTİ: 30 dk hacim hatası YAKLAŞ açık +0.00 %, kapalı -0.80 % (sınır ±5 %).`
  - `Donanım bölümü: gerçek pompa, su ve terazi ile 30 dakikalık ölçüm. OKUYUCU DOĞRULAMASI BEKLİYOR.`
- Bölüm 9 şunu yazar: `Python hesabı referans tablosuyla aynı: 20 geometri, 5 çalışma, 4 tıkanma durumu`.
- Simülatörün hatası %5'ten çok küçüktür.

OLMAZSA
1. Notebook hata verirse MODÜL 0 ders 0.5'teki kurulumu denetle (numpy, matplotlib).

NEDEN
- Yazılım sınaması, hesabın doğru olduğunu gerçek pompa olmadan gösterir. Donanım sınaması (YAP 3) milin, motorun, şırınganın ve kabloların da doğru olduğunu gösterir.
- `node tools/check-models.mjs` komutu simülatörün (JavaScript) ve firmware'in (C++) aynı hesabı yaptığını `site/sim/pump-ref.json` tablosuyla denetler.

## YAP 9: işini kaydet

GEREKENLER
- YAP 1–8'deki tablolar
- süre: 5 dakika

1. `docs/m08-siringa-pompasi/README.md` dosyasında "Kabul ölçütü durumu" tablosunu aç.
2. Senin ölçtüğün satırlarda "OKUYUCU DOĞRULAMASI BEKLİYOR" yerine sonucunu ve tarihi yaz.
3. `SYRINGE_ID_MM`, `EMPTY_MM`, `LOAD_COUNTS_PER_N` değerlerini ve şırınganın markasını tablonun altına not et.

BAŞARI KONTROLÜ
- Her ölçüt satırında senin sonucun ve tarih yazar.

OLMAZSA
1. Bir ölçüt geçmediyse "GEÇMEDİ" yaz. Nedenini not et. Bu da bir sonuçtur.

NEDEN
- Başka bir şırınga markası veya yeni bir mil kullanınca yeniden ölçer ve karşılaştırırsın.

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| Sadece su; hortum bardağa akar | ilaç, steril set ve hastanın damar yolu; temizlik ve sterilite kuralları |
| İç çap `config.h` içine elle yazılır | şırınga markası ve boyu ekranda seçilir veya kelepçe sensörüyle algılanır (DOĞRULANMADI) |
| Hız 0,1–100 mL/sa arasında serbest | ilaç kütüphanesi ve DERS: ilaç, derişim, doz birimi ve sert/yumuşak sınırlar |
| Tek kişi hızı girer | çift kontrol: iki sağlık çalışanı ilacı, hızı ve hastayı ayrı ayrı denetler |
| Hava algılama yok | bazı pompalarda hortumda ultrason hava sensörü (şırınga pompalarında her modelde değil; DOĞRULANMADI) |
| Tıkanma: tek eşik (300 mmHg), yük hücresi | seçilebilir basınç düzeyleri, basınç trendi gösterimi (DOĞRULANMADI) |
| Piston sadece yük hücresine dayanır | piston kıskacı serbest akışı (sifon) önler; piston ayrılınca alarm verir (DOĞRULANMADI) |
| Şırınga bitince pompa durur | KVO hızıyla damar yolu açık tutulur (DOĞRULANMADI) |
| Tek işlemci; bağımsız denetim yok | motor hareketi ikinci bir devreyle denetlenir; açılışta kendi kendini sınar (DOĞRULANMADI) |
| Sadece pil; pil uyarısı yok | şebeke ve pil; pil azalınca uyarı |
| Bolus düğmesi yok | hekim isteğine göre bolus verme işlevi; sınırlıdır ve kaydedilir (DOĞRULANMADI) |
| Kayıt telefondaki CSV dosyasında | olay kaydı cihazda saklanır; bazı modeller hastane ağına bağlanır (DOĞRULANMADI) |
| Doğruluk tek 30 dakikalık sınamayla ölçülür | üretici trompet eğrisini standart koşullarda ölçer ve belgeler |
| Elektriksel güvenlik, EMC ve alarm sistemi sınaması yok | IEC 60601-1, IEC 60601-1-2 ve IEC 60601-1-8 sınamaları |

EMC (elektromanyetik uyumluluk): cihazın başka cihazları bozmaması ve onlardan bozulmaması.

## g. STANDART VE MEVZUAT

- **IEC 60601-2-24**: infüzyon pompaları ve infüzyon denetleyicilerinin temel güvenlik ve performans özel gereklilikleri. Akış doğruluğu (trompet eğrisi), tıkanma alarmı süresi ve tıkanma sonrası bolus sınamalarını tanımlar (içerik ayrıntısı DOĞRULANMADI). Güncel sürüm: DOĞRULANMADI. Bu modelin trompet eğrisi standardın yöntemine benzetildi; pencere, süre ve terazi koşulları standardın metniyle karşılaştırılmadı.
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1-2**: elektromanyetik uyumluluk. Güncel sürüm: DOĞRULANMADI.
- **IEC 60601-1-8**: tıbbi cihazlarda alarm sistemleri; alarm önceliği, ses ve ışık biçimi. Güncel sürüm: DOĞRULANMADI.
- **ISO 7886-2**: şırınga pompalarıyla kullanılan tek kullanımlık steril şırıngalar (kapsam ve sürüm DOĞRULANMADI).
- **ISO 80369-7**: Luer bağlantıları (kapsam ve sürüm DOĞRULANMADI).
- **AB MDR** (Avrupa Birliği Tıbbi Cihaz Tüzüğü) ve Türkiye'de **TİTCK** (Türkiye İlaç ve Tıbbi Cihaz Kurumu): infüzyon pompası bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Neden: pompa, ilacı insan gözetimi olmadan saatlerce verir. Yanlış hız, gecikmiş tıkanma alarmı veya büyük bir bolus doğrudan zarar verebilir. Bu yüzden standart doğruluğu, alarm süresini ve bolusu ölçülebilir sınamalarla tanımlar. Kullanım hataları da önemlidir. İlaç kütüphanesi ve çift kontrol bu hataları azaltmak içindir.

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. DERS ÖZETİ

**Kabul ölçütü** · 10 mL/sa ayarında 30 dakikada hacim hatası %5'ten azdır. Çıkan su 0,01 g okumalı hassas teraziyle (M08-P12) tartılır. Hacim = kütle / 0,998.

**İç çap düzeltmesi** · Hacim çapın karesiyle orantılıdır. Yeni çap `D_yeni = D · kök(V / V_e)` ile bulunur. Örnek: terazi 5,14 g, ekran 4,998 mL ise yeni çap 19,39 mm'dir.

**Kompliyans** · Klemp sınamasında `C = Q · t / P` hesaplanır. Notebook modeli 10 mL/sa'de 184 s ve 301 mmHg verir; C = 1,70 µL/mmHg. Aynı hatta 1 mL/sa'de alarm yaklaşık 10 kat geç gelir.

**Kronometre** · Kronometre ÇALIŞIYOR anında başlar. YAKLAŞ sırasında itici pistona yaklaşır ve su çıkmaz. Verilen hacim ÇALIŞIYOR anından sayılır.

**Geri çekme** · Alarmdan sonra itici 0,1 mm/s ile geri gelir. Klemp açılırken basınç 301 mmHg yerine 133 mmHg olur. Bolus 512 µL'den 226 µL'ye iner (notebook bölüm 5).

**Okuyucu doğrulaması bekleyen ölçütler** · Bu ölçütleri sadece sen ölçersin. Durumları OKUYUCU DOĞRULAMASI BEKLİYOR olarak kalır:

- terazi ile 30 dakikalık hacim hatası (YAP 3),
- klemple tıkanma alarmı (YAP 5),
- bolus ölçümü (YAP 6),
- şırınga bitiyor uyarısı ve şırınga boş alarmı (YAP 7).

Sonuçlarını README'deki "Kabul ölçütü durumu" tablosuna yaz (YAP 9).

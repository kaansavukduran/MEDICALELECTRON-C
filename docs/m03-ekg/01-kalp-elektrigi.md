# 3.1 · Kalbin elektriği ve EKG dalgaları

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste EKG dalgalarının nereden geldiğini öğrenirsin. Donanım gerekmez. Simülatör ve notebook yeterlidir.

## Kavramlar

| Terim | Anlamı |
|---|---|
| Sinüs düğümü (SA) | sağ kulakçıktaki doğal uyarı üreteci |
| AV düğüm | kulakçık ile karıncık arasındaki geçit; uyarıyı kısa süre bekletir |
| Depolarizasyon | hücrenin elektriksel olarak uyarılması; kasılmayı başlatır |
| Repolarizasyon | hücrenin dinlenme durumuna dönmesi |
| Derivasyon | iki elektrot (veya elektrot grubu) arasındaki voltaj farkı |
| mV | milivolt: voltun binde biri |

## Bir atımın yolculuğu

1. Sinüs düğümü uyarıyı başlatır.
2. Uyarı iki kulakçığa yayılır. Kulakçıklar kasılır. EKG'de **P dalgası** görünür.
3. AV düğüm uyarıyı yaklaşık 0,1 s bekletir. Kan kulakçıktan karıncığa geçer. EKG düzdür (PR segmenti).
4. Uyarı His demeti ve Purkinje lifleriyle karıncıklara hızla yayılır. EKG'de **QRS** görünür.
5. Karıncıklar dinlenme durumuna döner. EKG'de **T dalgası** görünür.

QRS en büyük ve en dik dalgadır. Karıncık kası kulakçık kasından çok daha büyüktür. Bu yüzden algoritmalar kalp hızını QRS'ten bulur.

## Derivasyon I

Derivasyon I, sol kol elektrodu (LA) ile sağ kol elektrodu (RA) arasındaki farktır: LA − RA. Bu modül bu derivasyonu kullanır. Üçüncü elektrot (RL, sağ bacak) referanstır.

Elektrotlar bileğe takılabilir. Kol bir iletken gibi davranır. Bilekteki voltaj omuzdaki voltaja yakındır.

## Gürültü

| Gürültü | Görünüşü | Çare |
|---|---|---|
| 50 Hz şebeke gürültüsü | dalganın üstünde ince, düzenli titreşim | elektrot kablolarını birbirine yakın tut; prizlerden uzaklaş; çentik süzgeç |
| Taban kayması | dalganın yavaşça yukarı aşağı gitmesi | düzgün nefes al; elektrot jeli taze olsun; 0,5 Hz yüksek geçiren süzgeç |
| Kas gürültüsü | düzensiz, sık titreşim | gevşe; konuşma; kolu masaya koy |
| Elektrot çıkması | düz çizgi veya büyük sıçrama | elektrodu yeniden yapıştır |

## YAP: simülatörle beş deney

GEREKENLER
- tarayıcı
- sitedeki "EKG simülatörü" sayfası
- süre: 30 dakika

1. Simülatörü aç. Monitörde bir atımı seç.
2. Atımın P, QRS ve T dalgasını sırayla bul.
3. 50 Hz gürültüyü 0,30 mV yap.
4. Çentik süzgecini kapat. Monitörü izle.
5. Çentik süzgecini aç.
6. Taban kaymasını 0,8 mV yap. "Ham sinyali de göster" kutusunu işaretle.
7. Ritmi "erken ventrikül atımı" yap. Erken atımın şeklini incele.

BAŞARI KONTROLÜ
- Adım 2'de P küçük ve yuvarlak, QRS dik ve dar, T geniş ve yuvarlaktır.
- Adım 4'te dalga kalınlaşır. Kalp hızı değişmez.
- Adım 6'da gri ham sinyal yukarı aşağı gider. Yeşil dalga düz kalır.
- Adım 7'de erken atımın QRS'i geniştir ve T dalgası ters yöndedir.

OLMAZSA
1. Grafik boşsa sayfayı yenile.
2. Dalga çok hızlı akıyorsa "Hız" listesinden "1/4 yavaş" seç.

NEDEN
- Kalp hızı değişmez: Pan-Tompkins 5–15 Hz bandını kullanır. Bu bant 50 Hz'i zaten büyük ölçüde siler.
- Erken ventrikül atımı (VES) karıncıktan başlar. Uyarı Purkinje lifleri yerine kas içinden yavaş yayılır. QRS genişler.

## YAP: notebook'u çalıştır

GEREKENLER
- MODÜL 0 ders 0.5'te kurduğun Python ve JupyterLab
- süre: 20 dakika

1. Terminali depo klasöründe aç.
2. `jupyter lab` yaz ve Enter tuşuna bas.
3. Tarayıcıda `notebooks/m03-ekg.ipynb` dosyasını aç.
4. Üst menüde "Run > Run All Cells" seç.
5. Bölüm 4'ün üç grafiğini incele.

BAŞARI KONTROLÜ
- Bölüm 5 `Kabul ölçütü (yazılım): GEÇTİ` yazar.
- Son hücre `Python hesabı referans tablosuyla aynı` yazar.

OLMAZSA
1. `ModuleNotFoundError` görürsen `python -m pip install -r notebooks/requirements.txt` komutunu çalıştır.
2. Bölüm 7 "atlandı" yazarsa hata yoktur. Gerçek kaydı görmek için `python -m pip install wfdb` komutunu çalıştır ve bölümü yeniden çalıştır.

NEDEN
- Notebook algoritmayı 98 sentetik kayıtta dener. Gerçek R yerleri bilindiği için her kaçırılan ve her fazla QRS sayılır.

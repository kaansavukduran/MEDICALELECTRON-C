# 4.3 · Programı yükle ve ilk sesi dinle

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Program yüklerken başlık göğüste olmaz. USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2, F8 K3)

## YAP 1: programı yükle

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 4.2'de kurduğun model
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Başlığın göğsünde olmadığından emin ol.
2. Pil anahtarını kapat.
3. VS Code'da "File > Open Folder" seç.
4. `firmware/m04-steteskop` klasörünü aç.
5. Alttaki çubukta onay işaretine (Build) tıkla.
6. USB kablosunu önce karta, sonra bilgisayara tak.
7. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
8. "SUCCESS" yazısını bekle.
9. Seri monitörü aç ve ilk satırları oku.
10. Başlığın diyaframına parmağınla hafifçe vur.
11. USB kablosunu bilgisayardan ve karttan çıkar.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar.
- Ekranda "Dinleniyor..." ve "EĞİTİM MODELİ / TANI İÇİN DEĞİL" yazısı görünür.
- Seri monitörde `zaman_ms,zarf,olay,kalp_hizi` başlık satırı görünür.
- Diyaframa vurunca ekrandaki zarf çizgisi yükselir.

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Seri monitörde `# mikrofon baslatilamadi` yazarsa mikrofonun `SCK`, `WS` ve `SD` kablolarını kontrol et.
3. Zarf hiç değişmiyorsa `SD` kablosu yanlış pinde olabilir. Kablo tablosuyla karşılaştır.
4. Zarf hep çok yüksekse `L/R` kablosu GND'ye bağlı mı bak.
5. Ekran boşsa ekranın `VCC` ve `GND` kablolarını kontrol et.

NEDEN
- Program mikrofonu 8000 Hz okur. 4 örneğin ortalamasını alır ve 2000 Hz'e iner. Ortalama alma tiz gürültüyü azaltır.
- I2S sürücüsü örnekleri bir tamponda (DMA tamponu) saklar. Ekran çizilirken örnek kaybolmaz.

## YAP 2: başlığı göğse koy

> UYARI: USB kablosu bilgisayardan ve karttan çıkarılmış olsun. Model sadece pil ile çalışsın. (B1 kural 1 ve 2)

> UYARI: Başlığı yara veya tahriş olmuş cilde koyma. Başlığı kullanmadan önce ve sonra alkollü pamukla sil.

GEREKENLER
- ders 4.2'deki model, alkollü pamuk
- sessiz bir oda
- süre: 10 dakika

1. Başlığın diyaframını alkollü pamukla sil.
2. Sessiz bir odada sandalyeye otur.
3. Pil anahtarını aç.
4. Başlığı göğsünün sol tarafında, sol meme başının biraz altına ve içine koy.
5. Başlığı hafif bastırarak tut. Başlığı kaydırma.
6. 10 saniye kıpırdama ve konuşma.
7. Ekranı oku.

BAŞARI KONTROLÜ
- Ekrandaki zarf çizgisinde düzenli tümsekler görünür. Her atımda iki tümsek vardır.
- Ekranın sağında sırayla "S1" ve "S2" yazısı yanıp söner.
- Birkaç saniye sonra "KALP HIZI" satırı gelir.

OLMAZSA
1. Tümsek yoksa başlığı 2–3 cm kaydır ve 10 saniye bekle.
2. Tümsekler çok küçükse `config.h` içinde `MIC_GAIN` değerini 64 yap ve programı yeniden yükle (YAP 3'teki sıra ile).
3. Tümsekler düzensizse kıyafetin sürtünmesi olabilir. Başlığı doğrudan cilde veya ince bir tişört üstüne koy.
4. "S1" ve "S2" ters görünüyorsa kalp hızın yüksek olabilir. 5 dakika dinlen ve tekrar dene.

NEDEN
- Kalp sesinin en güçlü olduğu yer kalbin tepesidir (mitral odak). Bu yer sol meme başının altındadır.
- Sürtünme ve konuşma da ses üretir. Bunların bir kısmı 25–150 Hz bandına girer.

## YAP 3: mikrofon kazancını değiştir

> UYARI: Programı yeniden yüklemeden önce başlığı göğsünden al. Sonra USB kablosunu tak. (B1 kural 2)

GEREKENLER
- YAP 2'deki model
- süre: 15 dakika

1. Pil anahtarını kapat.
2. Başlığı göğsünden al.
3. `include/config.h` dosyasında `MIC_GAIN` değerini yaz: ilk değer 16.
4. `MIC_GAIN` değerini 64 yap.
5. Programı YAP 1'deki gibi yükle.
6. USB kablosunu çıkar.
7. Pil anahtarını aç ve YAP 2'yi tekrarla.
8. Tümseklerin büyüklüğünü ve kalp hızını not et.

BAŞARI KONTROLÜ
- Kalp hızı iki kazançta da gelir.
- Zarf çizgisinin şekli değişmez. Ekran çizgiyi kendi en büyük değerine göre ölçekler.

OLMAZSA
1. Kalp hızı sadece bir kazançta geliyorsa o kazancı kullan.

NEDEN
- Algoritmanın eşiği zarfın kendi büyüklüğüne göre ayarlanır (zarf izleyicisinin %30'u). Bu yüzden kazanç sonucu az değiştirir.
- Kazanç sadece çok zayıf seste ve sayı yuvarlamasında önemlidir.

## YAP 4: Bluetooth ile veri al

GEREKENLER
- YAP 2'deki model
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 10 dakika

1. Pil anahtarını aç.
2. Telefonda `Steteskop-Egitim` cihazını eşleştir.
3. Terminal uygulamasında bu cihaza bağlan.
4. Başlığı göğsüne koy ve 10 saniye bekle.

BAŞARI KONTROLÜ
- Terminalde saniyede yaklaşık 100 satır akar.
- `olay` sütunu her S1'de `1`, her S2'de `2` olur. Diğer satırlarda `0` olur.

OLMAZSA
1. Cihaz listede yoksa ESP32'yi kapatıp aç ve yeniden ara.
2. Satırlar çok hızlı akıyorsa `SEND_MODE` değerini 0 yap. Bu durumda sadece olay satırları gelir.

NEDEN
- Bluetooth bağlantısında şebekeye bağlı bir kablo yoktur. Başlık göğüsteyken veri böyle gönderilir.

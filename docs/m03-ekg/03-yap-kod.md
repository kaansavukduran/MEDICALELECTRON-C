# 3.3 · Programı yükle ve elektrotları tak

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Program yüklerken elektrotlar vücutta olmaz. USB kablosu takılıyken pil anahtarı kapalı olsun. (B1 kural 2, F8 K3)

## YAP 1: programı yükle

GEREKENLER
- MODÜL 0 ders 0.4'te kurduğun VS Code ve PlatformIO
- ders 3.2'de kurduğun model
- C-P02 USB veri kablosu
- süre: 20 dakika

1. Elektrotların vücutta olmadığından emin ol.
2. Pil anahtarını kapat.
3. VS Code'da "File > Open Folder" seç.
4. `firmware/m03-ekg` klasörünü aç.
5. Alttaki çubukta onay işaretine (Build) tıkla.
6. USB kablosunu önce karta, sonra bilgisayara tak.
7. Alttaki çubukta sağ ok işaretine (Upload) tıkla.
8. "SUCCESS" yazısını bekle.
9. Seri monitörü aç ve ilk satırları oku.
10. USB kablosunu bilgisayardan ve karttan çıkar.

BAŞARI KONTROLÜ
- Terminalde `[SUCCESS]` yazar.
- Ekranda "ELEKTROT ÇIKTI" ve "EĞİTİM MODELİ / TANI İÇİN DEĞİL" yazısı görünür.
- Seri monitörde `zaman_ms,adc_mV,ekg_mV,suzulmus_mV,qrs,kalp_hizi` başlık satırı görünür.

OLMAZSA
1. "Connecting..." yazısında kalırsa kart üstündeki `BOOT` düğmesini basılı tut. Yükleme başlayınca bırak.
2. Ekran boşsa ekranın `VCC` ve `GND` kablolarını kontrol et.

NEDEN
- Elektrot takılı değilken kartın `LO+` ve `LO-` çıkışları 1'dir. Program "ELEKTROT ÇIKTI" yazar. Bu doğru davranıştır.
- Program örneklemeyi ayrı bir görevde, tam 4 ms aralıkla yapar. Ekran çizimi örneklemeyi geciktirmez.

## YAP 2: elektrotları tak

> UYARI: USB kablosu bilgisayardan ve karttan çıkarılmış olsun. Model sadece pil ile çalışsın. (B1 kural 1 ve 2)

> UYARI: Kalp pili veya implante elektronik cihazı olan kişi bu adımı yapmaz. Elektrodu yara, kızarıklık veya tahriş olmuş cilde yapıştırma.

GEREKENLER
- 3 adet M03-P03 elektrot, M03-P04 alkollü pamuk
- metal takı olmadan, bileği açık giysi
- süre: 10 dakika

1. Saat, bilezik ve yüzük gibi metal takıları çıkar.
2. Sağ bileğin iç yüzünü, sol bileğin iç yüzünü ve sağ ayak bileğinin iç yüzünü alkollü pamukla sil.
3. Cildin kurumasını bekle.
4. Her yere bir elektrot yapıştır. Elektrodun kenarlarını parmağınla bastır.
5. RA ucunu sağ bilekteki elektrodun çıtçıtına tak.
6. LA ucunu sol bilekteki elektrodun çıtçıtına tak.
7. RL ucunu sağ ayak bileğindeki elektrodun çıtçıtına tak.
8. Sandalyeye otur. Kollarını masaya koy. Gevşe.

BAŞARI KONTROLÜ
- Üç elektrot cilde tam yapışır.
- Kablolar gergin değildir.

OLMAZSA
1. Elektrot yapışmıyorsa cildi tekrar sil ve yeni elektrot kullan.
2. Ciltte kaşıntı veya yanma olursa elektrodu hemen çıkar ve cildi suyla yıka.

NEDEN
- Alkol cildin yağını siler. Elektrot ile cilt arasındaki direnç düşer. Gürültü azalır.
- Bilek ve ayak bileği yerleşimi hareket gürültüsünü azaltır ve göğsü açmayı gerektirmez.

## YAP 3: ilk EKG'ni gör

> UYARI: Model ritim yorumu yapmaz. Ekrandaki dalgayla kendine tanı koyma (B1 kural 7).

GEREKENLER
- YAP 2'deki elektrotlar
- Android telefon ve "Bluetooth seri terminal" uygulaması, veya Bluetooth'lu ve prizden çıkarılmış dizüstü bilgisayar
- süre: 15 dakika

1. Pil anahtarını aç.
2. 5 saniye kıpırdama ve konuşma.
3. Ekranı oku.
4. Telefonda `EKG-Egitim` cihazını eşleştir.
5. Terminal uygulamasında bu cihaza bağlan.

BAŞARI KONTROLÜ
- Ekran önce "Ölçülüyor..." yazar. Birkaç saniye sonra "KALP HIZI" satırı gelir.
- Ekranda dik QRS tepeleri düzenli aralıkla akar.
- Her QRS'te ekranın sağ üstündeki nokta yanıp söner.
- Terminalde her QRS'te `qrs` sütunu `1` olur.

OLMAZSA
1. Ekran "ELEKTROT ÇIKTI" yazarsa her çıtçıtın tam oturduğuna bak.
2. Dalga çok gürültülüyse kollarını gevşet ve elektrik prizlerinden 1 m uzaklaş.
3. QRS aşağı doğruysa RA ve LA uçları yer değiştirmiş olabilir. Pil anahtarını kapat ve uçları değiştir.
4. Dalga hiç yoksa kartın `OUTPUT` kablosunu kontrol et.

NEDEN
- İlk 2 saniye algoritmanın öğrenme süresidir. Algoritma bu sürede eşiklerin başlangıç değerini bulur.

## YAP 4: çentik süzgeci kapat ve farkı gör

> UYARI: Programı yeniden yüklemeden önce elektrot uçlarını çıtçıtlardan çıkar. Sonra USB kablosunu tak. (B1 kural 2)

GEREKENLER
- YAP 3'teki model
- süre: 15 dakika

1. Pil anahtarını kapat.
2. Elektrot uçlarını çıtçıtlardan çıkar.
3. `include/config.h` dosyasında `NOTCH_ON` değerini 0 yap.
4. Programı YAP 1'deki gibi yükle.
5. USB kablosunu çıkar.
6. Elektrot uçlarını tak ve pil anahtarını aç.
7. Ekranı bir prize yakın ve uzak yerde ayrı ayrı izle.
8. Aynı adımlarla `NOTCH_ON` değerini 1 yap ve programı yeniden yükle.

BAŞARI KONTROLÜ
- Çentik kapalıyken dalga daha kalın ve titrek görünür. Prize yakınken fark büyür.
- Kalp hızı iki durumda da gelir.

OLMAZSA
1. Fark görmüyorsan ortamdaki 50 Hz gürültü zaten düşüktür. Bu iyi bir durumdur.

NEDEN
- Ekran süzgeci 40 Hz'e kadar geçirir. 50 Hz'in bir kısmı ekranda kalır. Çentik süzgeç sadece 50 Hz civarını siler.
- QRS bulma 5–15 Hz bandını kullanır. Bu yüzden kalp hızı çentiksiz de bulunur.

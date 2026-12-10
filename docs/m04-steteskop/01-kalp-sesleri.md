# 4.1 · Kalp sesleri ve spektrogram

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste kalp seslerinin nereden geldiğini öğrenirsin. Sesi bir resim olarak okumayı da öğrenirsin: spektrogram. Bu ders için donanım gerekmez.

## Kalbin sesi nereden gelir

Kalbin dört kapağı vardır. Kapaklar kanın tek yönde akmasını sağlar. Kapak kapanınca kan akımı aniden durur. Kapak, kan ve kalp duvarı kısa bir an titrer. Bu titreşim göğüs duvarına ulaşır. Steteskop bu titreşimi toplar.

| Ses | Ne olur | Ne zaman | Nasıl duyulur |
|---|---|---|---|
| S1 | mitral ve triküspit kapaklar kapanır | sistolün (karıncık kasılması) başı | "lub": daha uzun, daha pes |
| S2 | aort ve pulmoner kapaklar kapanır | diyastolün (karıncık gevşemesi) başı | "dub": daha kısa, daha tiz |
| S3, S4 | karıncığın dolmasıyla ilgili sesler | diyastol | çok pes ve zayıf; bu modülde yok |
| Üfürüm | kan dar veya sızdıran bir kapaktan geçer; akım türbülanslı olur | sistolde veya diyastolde | hışırtı |

Türbülans: düzenli akan sıvının girdaplar oluşturarak düzensiz akmasıdır.

## Sistol kısa, diyastol uzun

Kalp dakikada 60 kez atarsa bir atım 1 saniye sürer. Bu sürenin yaklaşık 0,3 saniyesi sistol, 0,7 saniyesi diyastoldür. Bu yüzden duyduğun ritim "lub-dub ..... lub-dub ....." gibidir. S1 ile S2 yakın, S2 ile sonraki S1 uzaktır.

Kalp hızlanınca iki süre de kısalır. Diyastol sistolden çok daha fazla kısalır. Yaklaşık 120 atım/dk üstünde iki aralık birbirine yaklaşır. Bu modelin algoritması bu durumda zorlanır.

## Dinleme odakları

Hekim kalbi göğüs üstünde dört temel noktadan dinler. Her noktada bir kapağın sesi daha iyi duyulur.

| Odak | Yer (yaklaşık) | En iyi duyulan |
|---|---|---|
| Aort | göğüs kemiğinin sağı, 2. kaburga arası | S2 (aort) |
| Pulmoner | göğüs kemiğinin solu, 2. kaburga arası | S2 (pulmoner) |
| Triküspit | göğüs kemiğinin solu, alt kısım | S1 |
| Mitral (apeks) | sol meme başının altı, 5. kaburga arası | S1 |

Bu modelde başlığı kendi göğsünde sol tarafta, kalbin üstüne koyacaksın (ders 4.3).

## Ses bir dalgadır

Ses, havanın veya dokunun basınç titreşimidir. Frekans, saniyedeki titreşim sayısıdır. Birimi Hz'dir (hertz). Kulak yaklaşık 20 Hz ile 20 000 Hz arasını duyar.

Kalp sesleri çok pestir. Güçlerinin çoğu 25–150 Hz arasındadır. Konuşma sesi yaklaşık 100 Hz'den başlar ve binlerce Hz'e uzanır. Bu yüzden süzgeç 150 Hz üstünü keserse konuşmanın büyük kısmı silinir.

## Örnekleme ve Nyquist

Mikrofon sesi saniyede belirli sayıda ölçer. Buna örnekleme frekansı denir. Nyquist kuralı: örnekleme frekansı, ölçmek istediğin en yüksek frekansın en az iki katı olmalıdır.

Bu model sesi 8000 Hz ile ölçer. Sonra 4 örneğin ortalamasını alır ve 2000 Hz'e iner. 2000 Hz, 150 Hz'lik kalp sesini rahatça ölçer. Ortalama alma ayrıca yüksek frekanslı gürültüyü azaltır.

## Zarf

Kalp sesi hızlı salınan bir dalgadır. Algoritma için önemli olan, sesin ne zaman güçlü olduğudur. Zarf, bu gücün yavaş değişen çizgisidir.

1. Süzülmüş sesin mutlak değerini al. Eksi değerler artı olur.
2. Bunu 8 Hz alçak geçiren süzgeçten geçir. Hızlı salınım silinir.
3. Sonuç: her kalp sesi için bir tümsek.

## Spektrogram

Spektrogram sesi bir resim olarak gösterir.

- Yatay eksen zamandır.
- Dikey eksen frekanstır.
- Renk o anda o frekanstaki güçtür. Açık renk güçlü, koyu renk zayıf demektir.

Hesap kısaca: ses kısa parçalara bölünür (bu modülde 64 ms veya 128 ms). Her parçanın frekans içeriği FFT ile hesaplanır. FFT (hızlı Fourier dönüşümü), bir sinyalin hangi frekanslardan oluştuğunu hesaplayan yöntemdir. Parçalar yan yana dizilir.

Spektrogramda S1 ve S2 iki ayrı açık leke olarak görünür. İkisinin arası koyudur. Sistolik üfürüm varsa bu koyu alan dolar.

## Desibel

Desibel (dB), iki gücün oranını logaritmik ölçekle yazar. 10 dB fark, güçte 10 kat farktır. 20 dB fark, güçte 100 kat farktır.

Bu modülün kabul ölçütü: S1 ve S2 arasındaki çukur, iki tepenin küçüğünden en az 10 dB düşük olmalıdır. Bu, çukurdaki gücün tepedekinin onda birinden az olması demektir.

## YAP: simülatörü kullan

GEREKENLER
- tarayıcı
- sitedeki "Steteskop simülatörü" sayfası (`site/sim/steteskop.html`)
- süre: 20 dakika

1. Simülatör sayfasını aç.
2. Spektrogramda S1 ve S2 lekelerini bul.
3. "Sesi dinle" düğmesine bas. Kulaklık kullanıyorsan ses düzeyini önce düşük yap.
4. Kalp hızını 60'tan 140 atım/dk'ya yavaşça çıkar.
5. Üfürüm kaydırıcısını artır.
6. Gürültü ve solunum kaydırıcılarını artır.

BAŞARI KONTROLÜ
- 60 atım/dk'da S1 ile S2 arası, S2 ile sonraki S1 arasından açıkça kısadır.
- Kalp hızı arttıkça iki aralık birbirine yaklaşır.
- Üfürüm artınca S1 ile S2 arasındaki koyu alan dolar.
- Gürültü artınca resmin tamamı açılır. Lekeler zor seçilir.

OLMAZSA
1. Ses gelmiyorsa tarayıcının sekme sesini aç.
2. Spektrogram boşsa sayfayı yenile.

NEDEN
- Simülatör, model ve notebook aynı hesabı kullanır. Simülatörde gördüğün davranışı donanımda da göreceksin.

## Kendini sına

1. S1 neden S2'den önce gelir?
2. Kalp hızı 60 atım/dk iken sistol ve diyastol yaklaşık kaç saniyedir?
3. Örnekleme frekansı 2000 Hz ise ölçülebilen en yüksek frekans kaçtır?
4. Spektrogramda dikey eksen neyi gösterir?
5. 20 dB fark güçte kaç kat farktır?

Cevap anahtarı
1. S1 karıncık kasılmasının başında, S2 sonunda oluşur. Kasılma önce başlar.
2. Sistol yaklaşık 0,3 s, diyastol yaklaşık 0,7 s.
3. 1000 Hz (Nyquist: örnekleme frekansının yarısı).
4. Frekansı.
5. 100 kat.

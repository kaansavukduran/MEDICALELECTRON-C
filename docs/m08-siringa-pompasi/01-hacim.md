# 8.1 · Dozaj ve hareket: mL/sa, adım hızı, tıkanma

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste şırınga pompasının çalışma ilkesini öğrenirsin. Akış hızının (mL/sa) motorun adım hızına nasıl çevrildiğini görürsün. Tıkanma alarmının neden düşük hızda geç geldiğini hesaplarsın. Bu derste donanım gerekmez.

> UYARI: Bu dersteki sayılar benzetimdir. Benzetim, bilgisayarın bir formülle ürettiği veridir. Kimsenin ilaç tedavisi değildir.

> UYARI: Model sadece su ile çalışır. Hortum hiçbir zaman bir insana bağlanmaz (B1 kural 5). Bu dersteki doz hesabı sadece bir matematik örneğidir. Bir ilaç dozu seçmek için kullanma.

## a. KLİNİKTE

Şırınga pompası, bir şırıngadaki sıvıyı küçük ve sabit bir hızla iten cihazdır. İnfüzyon pompası, sıvıyı damar yoluna ayarlanan hızla veren cihazların genel adıdır. Şırınga pompası bunların bir türüdür. Öbür tür hacimsel (volumetrik) pompadır. Hacimsel pompa sıvıyı bir torbadan, hortumu sıkıştırarak iter.

Nerede kullanılır:

- Yoğun bakım. Örnek: kan basıncını yükselten ilaçlar, uyutma (sedasyon) ilaçları, insülin.
- Ameliyathane ve anestezi.
- Yenidoğan yoğun bakımı. Burada hız saatte 1 mL'nin altına inebilir.
- Ağrı tedavisi ve onkoloji.

Kim kullanır: hemşire şırıngayı hazırlar, pompaya takar ve hızı girer. Hekim ilacı, dozu ve derişimi yazar. Derişim, 1 mL sıvıdaki ilaç miktarıdır (örnek: µg/mL).

Neden pompa gerekir: bazı ilaçlar vücutta çok kısa sürede etkisini yitirir. Bu ilaçlar sürekli ve düzgün bir akışla verilir. Birkaç dakikalık kesinti veya fazla akış kan basıncını değiştirebilir. Elle itilen şırınga bu düzgünlüğü veremez.

### Akış hızı ve doz

Akış hızının birimi mL/sa'dir (saatte mililitre). Hekim dozu çoğu zaman başka bir birimle yazar. Örnek: µg/kg/dk (her kilogram vücut ağırlığı için dakikada mikrogram). Hemşire veya pompa dozu mL/sa'e çevirir:

`hız (mL/sa) = doz (µg/kg/dk) · kilo (kg) · 60 / derişim (µg/mL)`

Matematik örneği (gerçek bir ilaç dozu değildir): doz 2 µg/kg/dk, kilo 50 kg, derişim 200 µg/mL. Hız = 2 · 50 · 60 / 200 = 30 mL/sa.

Bu hesaptaki bir birim hatası 10 veya 1000 kat yanlış doz verir. Bu yüzden gerçek pompalarda ilaç kütüphanesi ve doz sınırları vardır (bölüm c).

### Pompanın durumları

Bu modelin ve çoğu pompanın temel durumları şunlardır:

| Durum | Ne olur |
|---|---|
| HAZIR | motor durur; hız ayarlanır |
| YAKLAŞ | itici pistona yavaşça yaklaşır; temas aranır |
| ÇALIŞIYOR | itici pistonu ayarlanan hızla iter |
| ALARM | motor durur; ses çalar; ekranda nedeni yazar |
| GERİ ÇEKME | tıkanmadan sonra itici biraz geri gelir; hattaki basınç azalır |
| BOŞ | piston şırınganın dibine geldi; motor durdu |

İtici: motorun ilerlettiği ve pistonu iten parça. Piston: şırınganın içinde kayan, ucunda lastik olan çubuk.

## b. FİZİK VE FİZYOLOJİ

### Şırınga bir silindirdir

Piston x mm ilerleyince şırıngadan çıkan hacim `V = A · x` olur. A, şırınganın iç kesit alanıdır:

`A = π · D² / 4`

D, şırınganın iç çapıdır. Bu modelde 20 mL şırınganın iç çapı 19,1 mm kabul edilir. Alan 286,5 mm² olur. Şırınga iç çapları markaya göre değişir (DOĞRULANMADI). Kendi şırınganı kumpasla ölç (ders 8.3) veya terazi ile düzelt (ders 8.4).

1 mm³ = 1 µL (mikrolitre). 1000 µL = 1 mL.

### Step motor ve vidalı mil

Step motor, her elektrik darbesinde eşit ve küçük bir açı dönen motordur. Bu modelin motoru NEMA 17 boyutundadır. Bir turu 200 tam adımdır. Bir tam adım 1,8 derecedir.

Vidalı mil, dönmeyi düz harekete çevirir. Mil bir tur dönünce üstündeki somun bir "mil adımı" kadar ilerler. Bu modelde M6 dişli çubuk kullanılır. Mil adımı 1,0 mm'dir.

### Mikro adım

Mikro adım, sürücünün bir tam adımı eşit küçük adımlara bölmesidir. Sürücü iki sargının akımını kademeli değiştirir. Böylece motor iki tam adım arasında ara konumlarda durur. Bu modelin sürücüsü (TMC2209) 1/16 mikro adım kullanır. Bir tam adım 16 mikro adıma bölünür.

| Büyüklük | Hesap | Değer |
|---|---|---|
| bir turdaki mikro adım | 200 · 16 | 3200 |
| bir mikro adımın açısı | 1,8° / 16 | 0,1125° |
| bir mikro adımdaki ilerleme | 1,0 mm / 3200 | 0,3125 µm |
| bir mikro adımın hacmi (20 mL) | 286,5 mm² · 0,3125 µm | 89,5 nL |

nL (nanolitre): mikrolitrenin binde biri.

Mikro adım daha küçük hacim adımı ve daha sessiz, daha düzgün hareket verir. Ama ara konumların açısı tam olarak eşit değildir. Motorun yükü de konumu biraz kaydırır. Bu yüzden mikro adım konum çözünürlüğünü artırır, doğruluğu aynı oranda artırmaz.

### mL/sa'den adım hızına

Adım hızı, saniyede atılan mikro adım sayısıdır (adım/s):

`adım hızı = hız (mL/sa) · 1000 / 3600 / V_adım (µL)`

Örnek: 20 mL şırınga, 10 mL/sa.

1. 10 mL/sa = 10 000 µL / 3600 s = 2,778 µL/s.
2. V_adım = 0,0895 µL.
3. Adım hızı = 2,778 / 0,0895 = 31,02 adım/s.

İtici saatte 34,9 mm ilerler. Bu, saniyede 9,69 µm'dir. Bu yol bir saç telinin kalınlığından küçüktür (DOĞRULANMADI).

Notebook bölüm 1'in tablosu (adım/s):

| Şırınga | İç çap | nL/adım | 0,1 mL/sa | 1 mL/sa | 10 mL/sa | 100 mL/sa |
|---|---|---|---|---|---|---|
| 5 mL | 12,0 mm | 35,3 | 0,79 | 7,86 | 78,60 | 785,95 |
| 10 mL | 14,5 mm | 51,6 | 0,54 | 5,38 | 53,83 | 538,30 |
| 20 mL | 19,1 mm | 89,5 | 0,31 | 3,10 | 31,02 | 310,24 |
| 50 mL | 26,7 mm | 175,0 | 0,16 | 1,59 | 15,88 | 158,76 |

Aynı hızda büyük şırınga daha az adım ister. Büyük şırınganın bir adımı daha çok hacim verir. Bu yüzden düşük hızda küçük şırınga daha düzgün akış verir.

### Çap hatası hacimde iki kat büyür

Alan çapın karesiyle değişir. Çaptaki küçük bir hata hacimde yaklaşık iki kat hata yapar. Notebook bölüm 3: çap %1,5 büyükse çıkan su %3,01 fazladır. Çap %1,5 küçükse su %3,01 azdır. Ekrandaki hacim iki durumda da aynıdır (4,998 mL). Ekran sadece adımları sayar.

Kumpasla ±0,1 mm ölçüm, 19,1 mm çapta yaklaşık ±%0,5 çap hatasıdır. Bu, ±%1 hacim hatası yapar. En büyük hata kaynağı iç çaptır.

### Sabit adım hızı: zamanlayıcı kesmesi ve DDA

Adımlar eşit aralıkla atılmalıdır. Programın ana döngüsü ekranı çizer ve Bluetooth satırı gönderir. Bu işler birkaç milisaniye sürer. Adımlar ana döngüde atılırsa bu sürede gecikir.

Bu yüzden model bir donanım zamanlayıcısı kullanır. Zamanlayıcı, işlemcinin içinde saat darbelerini sayan bir devredir. Saniyede 20 000 kez kesme (interrupt) üretir. Kesme, işlemcinin o anki işini bırakıp kısa bir görevi hemen yapmasıdır.

Her kesmede DDA çalışır. DDA (digital differential analyzer, sayısal diferansiyel çözücü) şöyle çalışır:

1. 32 bitlik bir toplayıcı vardır. Toplayıcı, sürekli toplanan bir sayıdır. 32 bitlik sayı en çok 2³² − 1 olur.
2. Her kesmede toplayıcıya bir artım eklenir: `artım = yuvarla(adım hızı · 2³² / 20 000)`.
3. Toplam 2³²'yi geçince toplayıcı taşar ve baştan sayar. Her taşmada bir adım atılır.

20 mL şırınga ve 10 mL/sa için artım 6 662 247'dir. 30 dakikada 55 842 adım atılır. Beklenen 55 842,3'tür. Hacim 4,99997 mL çıkar (notebook bölüm 2).

Ortalama hız hatası 2³²'de birden küçüktür. Bedeli şudur: bir adım en çok bir kesme aralığı (50 µs) kayabilir. Bu titreme hacimde önemsizdir.

Basit yöntem adım aralığını mikrosaniyeye yuvarlar. Hızlı adımda bu yuvarlama hatası büyür. Notebook bölüm 2'nin grafiği iki yöntemi karşılaştırır.

### Başlangıç boşluğu ve YAKLAŞ

Başlangıçta itici ile piston arasında küçük bir boşluk vardır. Somunun boşluğu ve lastiğin ilk sıkışması da buna eklenir. Benzetimde bu boşluk 0,15 mm'dir. Motor bu yolu giderken su çıkmaz.

YAKLAŞ kipi bu boşluğu alır. İtici 0,2 mm/s ile ilerler. Kuvvet sensörü temas kuvvetini (0,5 N) görünce akış başlar. Verilen hacim bu andan sayılır.

Notebook bölüm 3, 10 mL/sa ve 30 dakika:

| Durum | Teraziye göre hacim | Hata |
|---|---|---|
| YAKLAŞ açık | 5,000 mL | +0,00 % |
| YAKLAŞ kapalı | 4,960 mL | −0,80 % |
| çap +%1,5 | 5,150 mL | +3,01 % |
| çap −%1,5 | 4,850 mL | −3,01 % |

Dört durumda da hata %5'ten küçüktür. Kabul ölçütü budur (ders 8.4).

### Başlangıç eğrisi ve trompet eğrisi

Başlangıç eğrisi, teraziden her 30 saniyede hesaplanan akıştır. Boşluk ve esneklik ilk dakikalarda akışı düşürür. Düşük hızda bu gecikme uzar.

Trompet eğrisi, kısa sürelerdeki akış hatasını gösterir. Hesap şöyledir:

1. Pompa 70 dakika çalışır. Terazi her 30 saniyede okunur.
2. Analiz 10. dakikada başlar ve 60 dakika sürer.
3. P dakikalık bir pencere seçilir (2, 5, 11 veya 30 dk). Pencere 30 s adımla kaydırılır.
4. Her pencerede hacim hatası hesaplanır.
5. Her P için en büyük ve en küçük hata çizilir.

Kısa pencerede hata geniştir. Uzun pencerede dalgalanmalar ortalanır ve eğri daralır. Eğri bir trompete benzer. Yöntem IEC 60601-2-24'e benzetildi. Standardın pencere, süre ve terazi koşulları DOĞRULANMADI.

Notebook bölüm 4 (en küçük … en büyük hata):

| Hız | 2 dk | 5 dk | 11 dk | 30 dk | toplam |
|---|---|---|---|---|---|
| 10 mL/sa | −0,8 … +2,2 % | −0,2 … +1,0 % | −0,5 … +0,6 % | −0,2 … +0,2 % | +0,00 % |
| 1 mL/sa | −9,8 … +20,2 % | −15,8 … +8,2 % | −7,1 … +3,8 % | −1,8 … +2,2 % | +0,20 % |

1 mL/sa'de 2 dakikada sadece 33 mg su çıkar. Terazinin 0,01 g adımı tek başına yaklaşık ±%30 hata yapar. Mil her turda biraz yalpalar. Yalpalama, milin tam düz dönmemesidir. Bu da akışı her turda az dalgalandırır.

Neden önemli: kısa etkili bir ilaçta birkaç dakikalık dalgalanma etkiyi değiştirir. Toplam hacmin doğru olması yetmez.

### Tıkanma: basınç nasıl yükselir

Tıkanma (oklüzyon), sıvı yolunun kapanmasıdır. Örnek: hortum kıvrılır, klemp kapalı kalır veya damar yolu kapanır. Klemp, hortumu sıkıp kapatan küçük mandaldır.

Hat kapanınca su çıkamaz. Piston itmeye devam eder. Şırınganın lastiği sıkışır, hortum biraz genişler. Bu esnekliğe kompliyans (C) denir. Birimi µL/mmHg'dir: basınç 1 mmHg artınca hatta sığan ek hacimdir. mmHg (milimetre cıva) basınç birimidir. 1 mmHg = 133,3 Pa.

Kapalı hatta basınç doğrusal yükselir:

`dP/dt = Q / C`

Alarm eşiğine kadar geçen süre:

`t = C · P_alarm / Q`

Bu modelde 20 mL şırınga ve hortum için C = 1,70 µL/mmHg kabul edilir (hortum 0,3, şırınga lastiği 1,4; ÖNERİ). Alarm eşiği P_alarm = 300 mmHg'dir.

Örnek, 10 mL/sa: Q = 2,778 µL/s. t = 1,70 · 300 / 2,778 = 184 s. Bu, 3,1 dakikadır.

Notebook bölüm 5 (tahmin ve benzetim):

| Hız (mL/sa) | Tahmin | Benzetim | Bolus |
|---|---|---|---|
| 100 | 0,3 dk | 0,3 dk | 553 µL |
| 10 | 3,1 dk | 3,1 dk | 513 µL |
| 1 | 30,6 dk | 30,3 dk | 503 µL |
| 0,5 | 61,2 dk | 60,7 dk | 503 µL |

### Düşük hızda alarm neden geç gelir

Alarm süresi hızla ters orantılıdır. Hız 10 kat azalırsa süre 10 kat uzar. 0,5 mL/sa'de tıkanma alarmı yaklaşık bir saat sürer. Bu sürede hasta ilacı almaz.

Bu, şırınga pompasının en önemli güvenlik dersidir. Düşük hızlar yenidoğanda ve güçlü ilaçlarda kullanılır. Bu yüzden düşük hızda hemşire hattı daha sık denetler. Gerçek pompalarda alarm eşiği seçilebilir (DOĞRULANMADI).

Küçük eşik alarmı erken verir. Ama normal akışta da basınç dalgalanır. Çok küçük eşik yanlış alarm yapar. Simülatörde 100 mmHg eşiğini dene.

### Bolus

Bolus, kısa sürede verilen fazla hacimdir. Tıkanma sürerken hatta `C · P` kadar su sıkışır. Klemp açılınca bu su bir anda çıkar.

20 mL şırınga ve 300 mmHg için bolus yaklaşık 1,70 · 300 = 510 µL, yani yaklaşık 0,5 mL'dir. Bolus hızdan neredeyse bağımsızdır. Ama 1 mL/sa'de 0,5 mL, yarım saatlik ilaçtır.

Geri çekme bolusu küçültür. Alarmdan sonra itici 0,1 mm/s ile geri gelir. Kuvvet temas eşiğine inince veya 1 mm yol bitince durur. Notebook bölüm 5:

| Geri çekme | Alarm | Klemp açılırken basınç | Bolus |
|---|---|---|---|
| kapalı | 184,0 s, 301 mmHg | 301 mmHg | 512 µL |
| açık | 184,0 s, 301 mmHg | 133 mmHg | 226 µL |

Sürtünme yüzünden basınç tam sıfıra inmez. Gerçek pompalar da alarmdan sonra pistonu geri çekebilir (DOĞRULANMADI).

### Tıkanma nasıl algılanır: kuvvet sensörü

Kuvvet sensörü itici ile piston arasındadır. Ölçtüğü kuvvet:

`F = P · A + sürtünme`

Sürtünme, lastiğin şırınga duvarında kayarken verdiği dirençtir. Her şırıngada farklıdır. Bu yüzden program mutlak kuvvete bakmaz. Tabandan artışa bakar:

1. Program son 5 örneğin ortalamasını alır (0,5 s). Sensör saniyede 10 örnek verir.
2. Temastan sonra 5 s bekler.
3. Sonraki 5 s'nin ortalaması taban olur.
4. Kuvvet tabandan `ΔF = P_alarm · A` kadar artarsa ve bu 3 örnek üst üste sürerse: TIKANMA.
5. Kuvvet her zaman 35 N'u geçerse: KUVVET SINIRI. Bu sınır taban yanlış olsa bile motoru durdurur.

20 mL şırınga ve 300 mmHg için ΔF = 11,5 N'dur.

### Neden motorun takılmasını beklemiyoruz

Bazı sürücüler motorun takılmasını (stall) algılar. Takılma, motorun yük altında dönememesidir. Ama vidalı mil büyük bir kuvvet çarpanıdır:

`F = 2π · T · η / mil adımı`

T motor torkudur (N·m). η vida verimidir. Notebook bölüm 6 örneği: T = 0,2 N·m (DOĞRULANMADI), η = 0,3 (ÖNERİ), mil adımı 1 mm. Motor yaklaşık 377 N itebilir.

| Şırınga | Alarm kuvveti (300 mmHg) | Motorun basıncı |
|---|---|---|
| 5 mL | 4,5 N | 25 002 mmHg |
| 20 mL | 11,5 N | 9 869 mmHg |
| 50 mL | 22,4 N | 5 050 mmHg |

Takılma algılama, alarm eşiğinin en az 15 katı basınçta tepki verir. Hortum veya bağlantı ondan önce ayrılır. Bu yüzden model kuvveti bir yük hücresiyle doğrudan ölçer (ÖNERİ). Yük hücresi, kuvvetle çok az bükülen ve bu bükülmeyi elektrik sinyaline çeviren metal çubuktur.

### Şırınga bitiyor ve şırınga boş

Program, arka sınır anahtarından sayılan adımlarla iticinin konumunu bilir. Sınır anahtarı, bir parça değince kontağı kapanan küçük düğmedir. Boş konum `EMPTY_MM` ile verilir (ders 8.3).

- Kalan hacim ≤ en büyük(0,5 mL, hız · 5 dk) olunca: ŞIRINGA BİTİYOR uyarısı. Pompa çalışmaya devam eder.
- Ön sınır anahtarı basılınca motor aynı kesmede durur: ŞIRINGA BOŞ alarmı.

Notebook bölüm 7: şırıngada 2 mL su, 10 mL/sa. Uyarı sınırı 0,83 mL'dir. Uyarı 7,0 dakikada, boş alarmı 12,0 dakikada gelir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek şırınga pompasının 3B modeli sanal hastanede, yoğun bakım odasındadır (`site/cihaz/pompa.html`). Modeli döndür ve "Parçalara ayır" kaydırıcısını kullan. Her parçaya tıkla: adı ve görevi görünür.

| Parça | Görev | Bu modeldeki karşılığı |
|---|---|---|
| Gövde | motoru, kartı ve pili taşır | M08-P01 pompa gövdesi ve kutu |
| Üst kapak | şırınganın yattığı yüzey; itici kol yarıktan geçer | M08-P01'in şırınga yatağı |
| Ekran | hızı, verilen hacmi ve alarmı gösterir | C-P14 OLED ekran |
| Şırınga ve piston | ilacı taşır | M08-P05 20 mL şırınga (sadece su) |
| Kelepçe | şırıngayı yerinde tutar | şırınga yatağı (ayrı kelepçe yok) |
| İtici blok | pistonu iter | M08-P04 itici blok |
| Vidalı mil | dönmeyi düz itmeye çevirir | M08-P03 M6 mil, kaplin, kılavuz çubuklar |
| Step motor | küçük ve sayılabilir adımlarla döner | M08-P02 NEMA 17 ve M08-P06 TMC2209 sürücü |
| Kuvvet sensörü | itme kuvveti artınca tıkanma alarmı verir | M08-P07 yük hücresi ve M08-P08 HX711 |

Gerçek pompada bu modelde olmayan başka parçalar ve yazılımlar da vardır:

| Özellik | Ne yapar | Bu modelde |
|---|---|---|
| İlaç kütüphanesi ve DERS | DERS (dose error reduction software, doz hatası azaltma yazılımı): hastanenin onayladığı ilaç listesi. Her ilacın derişimi ve doz sınırları vardır. Yumuşak sınır aşılınca pompa onay ister. Sert sınır aşılınca pompa başlamaz. | yok; hız 0,1–100 mL/sa arasında serbesttir |
| Şırınga boyu ve markası algılama | kelepçedeki bir sensör şırınganın dış çapını ölçer. Hemşire ekranda markayı onaylar. Pompa iç çapı bu seçimden alır (DOĞRULANMADI). | yok; iç çap `config.h` içine elle yazılır |
| Serbest akış önleme (anti-siphon) | şırınga hastadan yüksekte durursa sıvı kendi ağırlığıyla akabilir. Buna sifon etkisi denir. Pompa pistonun tablasını kıskaçla tutar. Piston kendi kendine ilerlemez (DOĞRULANMADI). | yok; piston sadece yük hücresine dayanır |
| Piston ayrılma algılama | piston tablası iticiden ayrılırsa alarm verir (DOĞRULANMADI) | yok; YAKLAŞ kipi sadece başlangıçta temas arar |
| Hava algılama | hortumdaki hava kabarcığını ultrason sensörüyle bulur. Hacimsel pompalarda yaygındır. Şırınga pompalarında her modelde bulunmayabilir (DOĞRULANMADI). | yok |
| KVO hızı | KVO (keep vein open, damar yolunu açık tut): şırınga bitince pompa çok küçük bir hızla devam eder (DOĞRULANMADI) | yok; pompa durur |
| Basınç düzeyi seçimi | hemşire tıkanma eşiğini seçer (DOĞRULANMADI) | `P_ALARM_MMHG` (300 mmHg) |
| Çift kontrol | iki sağlık çalışanı ilacı, hızı ve hastayı ayrı ayrı denetler | yok |
| Pil ve şebeke | şebekeden çalışır; kesintide pile geçer ve uyarır | sadece pil; pil uyarısı yok |

## YAP: simülatörle yedi deney

GEREKENLER
- tarayıcı (telefon veya bilgisayar)
- sitedeki "Şırınga pompası simülatörü" sayfası (`site/sim/pompa.html`)
- süre: 40 dakika

1. Simülatör sayfasını aç.
2. Şırınga olarak 20 mL, hız olarak 10 mL/sa seç.
3. Hız çarpanını 60 kat yap.
4. "Başlat" düğmesine bas.
5. 30. dakikada "Hacim hatası (gerçek / hedef)" satırını oku.
6. "Yeni şırınga (sıfırla)" düğmesine bas.
7. "YAKLAŞ" kutusunun işaretini kaldır. Hızı 1 mL/sa yap.
8. "Başlat" düğmesine bas. Başlangıç eğrisine bak.
9. "YAKLAŞ" kutusunu yeniden işaretle. Hızı 10 mL/sa yap.
10. Sıfırla. "Gerçek iç çapın ayardan farkı" kaydırıcısını +1,5 % yap.
11. Pompayı başlat. 30. dakikada ekrandaki hacmi ve çıkan suyu karşılaştır.
12. Kaydırıcıyı 0 yap. Sıfırla.
13. Pompayı başlat. 2 dakika sonra "Hattı tıka (klemp)" düğmesine bas.
14. Alarm gelince "Alarmı onayla (sesi kes)" düğmesine bas.
15. "Klempi aç" düğmesine bas. "Klemp açılınca 20 s'de çıkan" satırını oku.
16. "Alarmdan sonra geri çek" kutusunun işaretini kaldır. Adım 12–15'i tekrarla.
17. "Tıkanmadan alarma süre" tablosunu oku.
18. Tıkanma eşiğini 100 mmHg yap. Tabloya yeniden bak.
19. Sıfırla. Şırıngadaki suyu 2 mL yap.
20. Pompayı başlat. Uyarıları izle.

BAŞARI KONTROLÜ
- Adım 5: hata %5'ten çok küçüktür.
- Adım 8: su birkaç dakika geç çıkmaya başlar. Başlangıç eğrisi ilk dakikalarda ayarlanan hızın altındadır.
- Adım 11: çıkan su ekrandaki hacimden yaklaşık %3 fazladır.
- Adım 14: alarm yaklaşık 3 dakikada gelir. Ekranda `!! TIKANMA` yazar.
- Adım 16: geri çekme açıkken bolus, kapalıyken çıkan hacmin yaklaşık yarısıdır.
- Adım 17: 1 mL/sa'de alarm yaklaşık 30 dakikadır.
- Adım 18: 100 mmHg'de süreler üçte bire iner.
- Adım 20: önce `ŞIRINGA BİTİYOR` uyarısı gelir. Yaklaşık 12. dakikada `ŞIRINGA BOŞ` alarmı gelir.

OLMAZSA
1. Eğriler boşsa sayfayı yenile.
2. Sayılar bu dersteki tablodan biraz farklıysa bu normaldir. Simülatör gürültüyü her çalışmada yeniden üretir.
3. Bir deney çok uzun sürerse hız çarpanını 300 kat yap.

NEDEN
- Simülatör, notebook ve firmware aynı hesabı kullanır. Simülatörde gördüğün davranışı donanımda da görürsün.
- Adım 11 çap hatasının hacimde iki kat büyüdüğünü gösterir. Ekran sadece adımları sayar; gerçek çapı bilmez.
- Adım 18 eşiğin bir denge olduğunu gösterir: erken alarm ve yanlış alarm.

## YAP: notebook'u çalıştır

GEREKENLER
- MODÜL 0 ders 0.5'te kurduğun Python ve Jupyter
- `notebooks/m08-siringa-pompasi.ipynb`
- süre: 15 dakika

1. Notebook'u aç.
2. "Run > Run All Cells" seç.
3. Bölüm 1'in tablosunu bu dersteki tabloyla karşılaştır.
4. Bölüm 3'ün dört satırını oku.
5. Bölüm 5'in alarm tablosunu oku.
6. Bölüm 6'nın kuvvet tablosunu oku.

BAŞARI KONTROLÜ
- Bölüm 1 şunu yazar: `20 mL şırınga, 10 mL/sa: itici saatte 34.9 mm ilerler. Bu, saniyede 9.69 µm'dir.`
- Bölüm 2 şunu yazar: `10 mL/sa, 20 mL: 31.0235 adım/s, artım 6662247. 30 dakikada 55842 adım (beklenen 55842.3).`
- Bölüm 3 şunu yazar: `Yazılım bölümü GEÇTİ: 30 dk hacim hatası YAKLAŞ açık +0.00 %, kapalı -0.80 % (sınır ±5 %).`
- Bölüm 5 şunu yazar: `geri çekme açık    alarm 184.0 s sonra, P 301 mmHg. Açılışta P 133 mmHg, bolus 226 µL`.
- Bölüm 9 şunu yazar: `Python hesabı referans tablosuyla aynı: 20 geometri, 5 çalışma, 4 tıkanma durumu`.

OLMAZSA
1. `ModuleNotFoundError` hatası çıkarsa Jupyter'i depo klasöründen veya `notebooks` klasöründen başlat.
2. Grafik çıkmazsa matplotlib kurulumunu denetle (MODÜL 0 ders 0.5).

NEDEN
- Benzetim tohumlu bir rastgele sayı üreteciyle çalışır. Tohum, üretecin başlangıç sayısıdır. Bu yüzden notebook her çalıştırmada aynı sayıları verir.

## Ders özeti

**Mikro adımın hacmi** · 20 mL şırıngada alan 286,5 mm², bir mikro adım 0,3125 µm'dir. Bir mikro adımın hacmi 89,5 nL'dir. 10 mL/sa için adım hızı 2,778 µL/s / 0,0895 µL = 31,02 adım/s'dir.

**DDA** · Zamanlayıcı saniyede 20 000 kesme üretir. Her kesmede 32 bitlik toplayıcıya bir artım eklenir. Toplayıcı taşınca bir adım atılır. Ana döngü ekran ve Bluetooth işleriyle meşgul olsa da adım hızı sabit kalır.

**Çap hatası** · İç çap %1,5 yanlış yazılırsa ekrandaki hacim değişmez. Çıkan su %3,01 farklıdır. Alan çapın karesiyle değişir.

**Düşük hızda tıkanma** · Süre `t = C · P_alarm / Q` ile hesaplanır. Kompliyans ve eşik aynı kalır. Akış 10 kat küçülürse süre 3,1 dakikadan 30,3 dakikaya çıkar.

**Bolus** · Klemp açılınca hatta sıkışan su bir anda çıkar. Bu hacim yaklaşık C · P = 0,5 mL'dir. Geri çekme bolusu 512 µL'den 226 µL'ye indirir.

Sonraki ders: [8.2 Pompayı ve devreyi kur](02-yap-devre.md).

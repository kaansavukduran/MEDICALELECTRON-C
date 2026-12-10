# MODÜL 2 · Nabız oksimetre

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu modülde parmak tipi bir nabız oksimetre modeli yaparsın. Model parmaktan kırmızı ve kızılötesi ışık geçirir. Her kalp atımında ışığın küçük bir kısmı daha çok emilir. Model bu küçük dalgadan nabzı bulur. İki ışığın oranından SpO2 (kandaki oksijen doygunluğu) için bir eğitim değeri hesaplar.

Hastanedeki yeri: poliklinik ve triyaj (sanal hastane haritasında poliklinik odası). Aynı ilke yoğun bakımdaki hasta başı monitörün SpO2 kanalında çalışır.

Önkoşul: MODÜL 0 ve MODÜL 1. Devre MODÜL 1 ile neredeyse aynıdır: sensör değişir.

> UYARI: Bu model parmağa dokunur. Model sadece pil ile çalışır. Parmak sensördeyken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2).

> UYARI: Modelin SpO2 değeri klinik olarak kalibre edilmemiştir. Bu değerle kendine veya başkasına tanı koyma. Nefes darlığı, morarma veya göğüs ağrısı varsa acil yardım (112) ara.

## Dersler (sırayla)

| No | Ders | Dosya | Donanım gerekir mi |
|---|---|---|---|
| 2.1 | Işık, kan ve PPG dalgası | [01-ppg.md](01-ppg.md) | hayır |
| 2.2 | Devreyi kur | [02-yap-devre.md](02-yap-devre.md) | evet |
| 2.3 | Programı yükle ve sinyali gör | [03-yap-kod.md](03-yap-kod.md) | evet |
| 2.4 | Elle sayılan nabızla karşılaştır (kabul ölçütü) | [04-dogrulama.md](04-dogrulama.md) | evet |

Donanım almadan da öğrenebilirsin. Ders 2.1'i oku. Sitedeki "Nabız oksimetre simülatörü" sayfasını kullan. Notebook'u çalıştır.

Alışveriş listesi: `hardware/m02-nabiz-oksimetre/bom.csv`. Kablo tablosu: `hardware/m02-nabiz-oksimetre/wiring.md`.

## a. KLİNİKTE

Nabız oksimetre, kandaki oksijen doygunluğunu iğnesiz ve sürekli ölçer. Hastanede her yerdedir: triyaj, ameliyathane, yoğun bakım, servis ve ambulans.

| Nerede | Ne için |
|---|---|
| Triyaj ve poliklinik | solunum yolu hastalığında oksijen eksikliğini hızlı görmek |
| Ameliyathane ve anestezi | hasta uyurken oksijen düşüşünü hemen fark etmek |
| Yoğun bakım | sürekli izlem ve alarm |
| Yenidoğan | doğuştan kalp hastalığı taraması (tarama protokolü: DOĞRULANMADI) |

**SpO2**: atımlı (pulsatil) kandaki hemoglobinin yüzde kaçının oksijen taşıdığı. Nabız oksimetreyle ölçülür. **SaO2**: aynı değerin atardamardan alınan kanda kan gazı cihazıyla ölçülen hâli. SaO2 referans yöntemdir. SpO2 onun tahminidir.

Sağlıklı bir yetişkinde deniz seviyesinde SpO2 genellikle %95 üstündedir. Klinik eşikler hastaya ve kuruma göre değişir. Eşik değerleri bu rehberin konusu değildir.

## b. FİZİK VE FİZYOLOJİ

Ayrıntı ders 2.1'dedir. Özet:

- **Hemoglobin**: alyuvardaki oksijen taşıyan protein. Oksijenli hâli (HbO2) ve oksijensiz hâli (Hb) ışığı farklı emer.
- **Kırmızı ışık** (yaklaşık 660 nm): Hb, HbO2'den çok daha fazla emer. **Kızılötesi ışık** (IR, yaklaşık 880–940 nm): HbO2 biraz daha fazla emer.
- **Beer-Lambert yasası**: ışık bir ortamdan geçerken üstel olarak azalır. Azalma; emicinin yoğunluğuna, yol uzunluğuna ve emme katsayısına bağlıdır.
- **PPG** (fotopletismografi): ışıkla kan hacmi değişimini ölçme. Kalp her attığında atardamarlara biraz daha kan girer. Işık biraz daha azalır.
- **DC**: ışığın sabit kısmı (deri, kemik, toplardamar kanı). **AC**: atımla değişen küçük kısım. AC genellikle DC'nin %0,5–%5'i kadardır.
- **PI** (perfüzyon indeksi): AC / DC × 100. Parmağa ne kadar kan gittiğini gösterir. Soğuk elde PI düşer.
- **R oranı**: R = (AC_kırmızı / DC_kırmızı) / (AC_IR / DC_IR). Oran büyüdükçe SpO2 düşer. DC'ye bölmek deri kalınlığı ve LED gücü etkisini siler.
- **Kalibrasyon eğrisi**: R'den SpO2'ye geçiş kuramla değil, gönüllülerden alınan kan gazı ölçümleriyle bulunur. Bu model ders kitabı doğrusunu kullanır: SpO2 ≈ 110 − 25 × R.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gerçek parmak tipi oksimetrenin 3B modeli sanal hastanede, poliklinik odasındadır. Modeli döndür ve "Parçala" kaydırıcısını kullan. Her parçaya tıkla: adı ve görevi görünür.

| Parça | Görev |
|---|---|
| Kırmızı ve IR LED | iki dalga boyunda ışık verir; sırayla yanar |
| Fotodiyot | parmaktan geçen ışığı akıma çevirir; renk ayırmaz |
| Analog ön uç | akımı voltaja çevirir, ortam ışığını çıkarır, sayıya çevirir |
| İşlemci | atımı bulur, R oranını ve SpO2'yi hesaplar |
| Ekran | nabız, SpO2 ve nabız dalgasını gösterir |
| Yaylı klips ve yumuşak ped | parmağı sabit tutar, dış ışığı keser |
| Pil | tek güç kaynağıdır |

Fotodiyot rengi ayırt etmez. Bu yüzden LED'ler sırayla yanar. Cihaz her an hangi LED'in yandığını bilir. Üçüncü bir anda iki LED de söner. Bu anda ölçülen değer ortam ışığıdır ve çıkarılır. MAX30102 bu işlerin hepsini kendi içinde yapar.

**İletim tipi**: LED ve fotodiyot parmağın iki yanındadır (gerçek parmak oksimetresi). **Yansıma tipi**: ikisi aynı yüzdedir (MAX30102, akıllı saat). Yansıma tipinde AC daha küçüktür ve harekete daha duyarlıdır.

## d. YAP

Her dersin YAP bölümü ders dosyasındadır. Sıra: 2.1 → 2.4. Modeli parça parça 3B görmek için: yapım atölyesi, MODÜL 2.

## e. KOD

| Dosya | Ne yapar |
|---|---|
| `firmware/m02-nabiz-oksimetre/` | ESP32: sensörü 100 Hz okur, atımı bulur, nabız, R ve SpO2 (eğitim) hesaplar, ekrana yazar, CSV satırını seri porta ve Bluetooth'a gönderir. |
| `firmware/m02-nabiz-oksimetre/include/config.h` | Değiştireceğin tek dosya: LED akımı, renk sırası, Bluetooth adı, gönderme biçimi. |
| `firmware/m02-nabiz-oksimetre/include/ppg_math.h` | Hesap. Bilgisayarda da test edilir. |
| `notebooks/m02-nabiz-oksimetre.ipynb` | Python: Beer-Lambert, süzgeç, atım bulma, 36 durumlu kabul sınaması, R oranı hatası, senin kaydın. |
| `notebooks/lib/ppg_model.py` | Python hesap kütüphanesi. Algoritmanın açıklaması bu dosyanın başındadır. Referans tabloyu üretir. |
| `site/sim/oksimetre.html` | Tarayıcı simülatörü. Hesap `site/sim/ppg.js` dosyasındadır. |
| `tools/check-models.mjs` | JavaScript ve C++ hesabını Python referans tablosuyla karşılaştırır. |

Algoritma kısaca:

1. DC: yavaş bir ortalama (0,5 Hz alçak geçiren süzgeç). AC = ham − DC.
2. Gürültü: son 5 örneğin ortalaması (yaklaşık 20 Hz altını geçirir).
3. Atım: IR dalgası ters çevrilir. Yerel tepe, zarfın %50'sinin üstündeyse ve bir önceki atımdan yeterince uzaksa atımdır.
4. Nabız: son 5 atım aralığının ortancası (medyan).
5. Düzen kapısı: aralıklar düzensizse ekran sayı göstermez, "ZAYIF SİNYAL" yazar. Yanlış sayı, boş ekrandan tehlikelidir.
6. R: her atımda kırmızı ve IR'nin AC/DC oranı. Son 4 atımın ortalaması.

## f. GERÇEK CİHAZLA FARK

| Bu modelde | Gerçek tıbbi cihazda |
|---|---|
| SpO2 = 110 − 25 × R (ders kitabı doğrusu) | üreticinin kan gazıyla bulduğu kalibrasyon eğrisi; gönüllülerde kontrollü oksijen düşürme çalışması |
| Yansıma tipi sensör, ucuz klips | iletim tipi prob, ışık geçirmez yumuşak ped |
| Basit hareket kontrolü (düzen kapısı) | gelişmiş hareket artefaktı algoritmaları; sinyal kalitesi göstergesi |
| Alarm yok | düşük SpO2, nabız ve prob ayrılma alarmları; alarm öncelikleri |
| Deri rengi etkisi denetlenmedi | farklı deri rengi gruplarında doğruluk sınaması beklenir (aşağıya bak) |
| Karbon monoksit (COHb) ve methemoglobin (MetHb) ayrılmaz | standart oksimetre de ayırmaz; çok dalga boylu "CO-oksimetre" ayırır |
| Ölçüm doğruluğu bilinmiyor | doğruluk, kan gazına göre "Arms" (ortalama karekök hata) olarak beyan edilir |

Deri rengi: koyu derili hastalarda oksimetrenin SpO2'yi gerçekten yüksek gösterebildiği yayınlarda bildirildi. Bu durum gizli düşük oksijenin gözden kaçmasına neden olabilir. ABD FDA (Gıda ve İlaç Dairesi) 7 Ocak 2025'te bu konuda bir taslak kılavuz yayımladı. Taslak, deri rengini ölçmek için Monk Skin Tone ölçeğini önerir. Kılavuzun son hâle gelip gelmediği: DOĞRULANMADI (erişim 2026-12-10).

## g. STANDART VE MEVZUAT

- **ISO 80601-2-61**: nabız oksimetre donanımının temel güvenlik ve temel performansı. Güncel sürüm: ISO 80601-2-61:2026 (3. baskı, Nisan 2026; ISO kataloğu, erişim 2026-12-10). Önceki sürüm ISO 80601-2-61:2017 geri çekildi. Standart, SpO2 doğruluğunun kan gazı ile nasıl sınanacağını tanımlar. Sayısal sınırlar: DOĞRULANMADI (standart metni satın alınarak okunur).
- **IEC 60601-1**: tıbbi elektrikli cihazların genel güvenlik standardı (MODÜL 0).
- **IEC 60601-1-8**: alarm sistemleri. Bu modelde alarm yoktur.
- **FDA taslak kılavuzu (2025)**: oksimetrelerin farklı deri renklerinde sınanması. Durum: taslak; son hâli DOĞRULANMADI.
- **AB MDR** ve Türkiye'de **TİTCK**: oksimetre bir tıbbi cihazdır. Sınıf ve süreç: DOĞRULANMADI (MODÜL 16'da anlatılır).

Bu model bu standartları karşılamaz. Model tıbbi cihaz değildir.

## h. KENDİNİ SINA

1. Fotodiyot rengi ayırmaz. Cihaz kırmızı ve IR ışığı nasıl ayrı ölçer?
2. R oranında AC neden DC'ye bölünür?
3. Bir hastanın eli soğuk. PI 0,3. Ekranda değer yok. Neden?
4. Nabız 80, ama ekran 160 gösteriyor. Algoritmanın hangi adımı hata yapmış olabilir?
5. Karbon monoksit zehirlenmesinde standart oksimetre neden yüksek SpO2 gösterebilir?

Cevap anahtarı
1. LED'ler sırayla yanar. Cihaz hangi anda hangi LED'in yandığını bilir. İki LED de sönükken ortam ışığını ölçer ve çıkarır.
2. DC; deri kalınlığına, LED gücüne ve fotodiyot duyarlılığına bağlıdır. AC/DC oranı bu etkileri siler. Geriye sadece atımlı kanın emmesi kalır.
3. AC çok küçüktür. Gürültü atım tepelerini bozar. Aralıklar düzensiz olur. Düzen kapısı yanlış sayı yerine boş ekranı seçer.
4. Tepe bulma adımı. İkinci küçük tepe (dikrotik dalga) veya gürültü tepesi atım sayılmış olabilir. Model bunu histerezis ve en kısa aralık kuralıyla önler.
5. Karboksihemoglobin (COHb) kırmızı ışığı HbO2'ye benzer emer. İki dalga boylu cihaz COHb'yi HbO2 sanar.

## Kabul ölçütü durumu

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Nabız, gerçek değerin ±5 atım/dk içinde (yazılım tarafı: 9 nabız × 4 sinyal durumu = 36 sentetik durum; yanlış sayı yok; temiz ve gürültülü sinyalde değer var) | GEÇTİ (Claude Code çalıştırdı, 2026-12-10): yanlış sayı 0, boş ekran 5 (sadece hareket ve zayıf sinyal) | `notebooks/m02-nabiz-oksimetre.ipynb` bölüm 3: `Kabul ölçütü (yazılım): GEÇTİ` |
| Nabız, saatle elle sayılan nabızla ±5 atım/dk içinde | OKUYUCU DOĞRULAMASI BEKLİYOR | ders 2.4, `data/m02-nabiz-oksimetre/kayit.csv` |
| SpO2 değeri "eğitim" etiketiyle gösterilir | GEÇTİ: ekranda "SpO2*" ve "EĞİTİM MODELİ / TANI İÇİN DEĞİL"; simülatörde "(eğitim)" | `src/main.cpp`, `site/sim/oksimetre.html` |
| Firmware derlenir | GEÇTİ (Claude Code derledi, 2026-12-10): RAM %13,9, Flash %35,5 | `pio run` → SUCCESS |
| Simülatör, firmware ve notebook aynı hesabı yapar | GEÇTİ (2026-12-10) | `node tools/check-models.mjs` |

# 4.4 · S1 ve S2'yi spektrogramda ayır (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste iki kabul ölçütünü sınarsın:

1. Kendi kaydında S1 ve S2 spektrogramda ayrı görünür.
2. Model kalp hızı, elle sayılan nabızla ±5 atım/dk içindedir (ÖNERİ: ek ölçüt).

> UYARI: Model pil ile çalışır. Başlık göğüsteyken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2).

> UYARI: Sonuçla kendine veya başkasına tanı koyma (B1 kural 7). Spektrogramda S1 ile S2 arasında bir bant görürsen bu bir tanı değildir. Merak ediyorsan bir hekime danış.

## YAP 1: ses kaydını al

> UYARI: Programı yeniden yüklemeden önce başlığı göğsünden al. Sonra USB kablosunu tak. (B1 kural 2)

GEREKENLER
- ders 4.3'teki model ve Bluetooth terminali
- sessiz bir oda
- süre: 20 dakika

1. Pil anahtarını kapat.
2. `include/config.h` dosyasında `SEND_MODE` değerini 2 yap.
3. Programı ders 4.3, YAP 1'deki gibi yükle.
4. USB kablosunu çıkar.
5. Pil anahtarını aç.
6. Telefonda terminal uygulamasıyla `Steteskop-Egitim` cihazına bağlan.
7. Terminal uygulamasında kaydı başlat ("Log" veya "Kaydet").
8. Başlığı ders 4.3, YAP 2'deki yere koy.
9. 30 saniye kıpırdama ve konuşma.
10. Kaydı durdur.
11. Pil anahtarını kapat.

BAŞARI KONTROLÜ
- Kayıt dosyasında saniyede yaklaşık 2000 satır vardır. Her satırda tek bir sayı vardır.
- Kayıt en az 20 saniyedir.

OLMAZSA
1. Satır sayısı saniyede 2000'den çok azsa telefon veya uygulama bu hızı kaydedemiyor olabilir (DOĞRULANMADI: cihaza göre değişir). Başka bir terminal uygulaması dene.
2. Satırlar arasında harf veya bozuk karakter varsa terminalin satır sonu ayarını "CR+LF" yap.

NEDEN
- Spektrogram için ham ses gerekir. Zarf (SEND_MODE 1) frekans bilgisini taşımaz.
- Ses satırları sadece Bluetooth'a gider. Seri port 115200 baud ile saniyede 2000 satırı taşıyamaz.

## YAP 2: spektrogramı çiz

GEREKENLER
- YAP 1'deki kayıt
- `notebooks/m04-steteskop.ipynb`
- süre: 20 dakika

1. Kaydı bilgisayara aktar.
2. Dosyayı `data/m04-steteskop/kayit.csv` adıyla kaydet.
3. Dosyayı bir metin düzenleyicide aç.
4. İlk satır `ses` değilse en üste `ses` yazan bir satır ekle.
5. Sayı olmayan satırları sil (`#` ile başlayan satırlar kalabilir).
6. Notebook'u aç.
7. "Run > Run All Cells" seç.
8. Bölüm 6'daki grafiği incele.
9. Sonucu aşağıdaki tabloya yaz.

| Soru | Cevap |
|---|---|
| Spektrogramda her atımda iki leke görüyor musun? | |
| İki leke arasında koyu bir alan var mı? | |
| Kısa aralıktan önceki leke "S1" olarak işaretli mi? | |
| Notebook'un yazdığı kalp hızı | |

BAŞARI KONTROLÜ
- Her atımda iki ayrı leke görünür. Lekelerin arası koyudur. Kabul ölçütü 1: OKUYUCU DOĞRULAMASI BEKLİYOR. Sonucu `docs/m04-steteskop/README.md` kabul tablosuna yaz.

OLMAZSA
1. Lekeler görünmüyorsa ses zayıftır. Başlığı daha sıkı bastır ve kaydı tekrarla.
2. Resmin tamamı açık renkliyse ortam gürültüsü yüksektir. Daha sessiz bir oda seç. Klima ve fanı kapat.
3. Notebook `KeyError: 'ses'` hatası verirse adım 4'ü yap.

NEDEN
- Bluetooth bağlantısı programın başlık satırından sonra kurulur. Bu yüzden başlık satırı kayda girmez.
- Lekeler arasındaki koyu alan sistoldür. Sağlıklı kalpte bu sürede kapak sesi yoktur.

## YAP 3: kalp hızını elle sayılan nabızla karşılaştır

> UYARI: Model pil ile çalışır. USB kablosu takılı değildir.

> UYARI: Programı yeniden yüklemeden önce başlığı göğsünden al. Sonra USB kablosunu tak. (B1 kural 2)

GEREKENLER
- ders 4.3'teki model
- kronometre
- süre: 20 dakika

1. Pil anahtarını kapat.
2. `SEND_MODE` değerini 1 yap ve programı yükle.
3. USB kablosunu çıkar.
4. Pil anahtarını aç.
5. Başlığı göğsüne koy. Ekranda kalp hızı görünene kadar bekle.
6. Başlığı sol elinle tut.
7. Sağ elinin işaret ve orta parmağını boynunun sağ yanına, çene kemiğinin altına koy.
8. Kronometreyi başlat ve 60 saniye boyunca nabzını say.
9. Sayım bitince ekrandaki kalp hızını oku.
10. İki sayıyı tabloya yaz.
11. Adım 5–10'u iki kez daha yap.

| Ölçüm | Elle sayım (atım/dk) | Model (atım/dk) | Fark | ±5 içinde mi |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

BAŞARI KONTROLÜ
- Üç ölçümde fark ±5 atım/dk içindedir. Kabul ölçütü 2: OKUYUCU DOĞRULAMASI BEKLİYOR.

OLMAZSA
1. Model değeri elle sayımın iki katıysa S2 de S1 sayılıyor olabilir. Bu durum hızlı kalpte olur. 5 dakika dinlen ve tekrar ölç.
2. Model değeri elle sayımın yarısıysa S2 çok zayıftır. Başlığı göğüs kemiğinin soluna, 2. kaburga arasına kaydır.
3. Boyundaki nabzı bulamıyorsan bileğinin başparmak tarafını kullan.

NEDEN
- Boyundaki nabzı iki taraftan birden bastırma. Tek taraftan, hafif bastır.
- Model son 4 S1 → S1 aralığının ortalamasını gösterir. Sayım 60 saniyenin ortalamasıdır. Solunum kalp hızını biraz değiştirir. Küçük fark normaldir.

## YAP 4: işini kaydet

GEREKENLER
- YAP 2 ve YAP 3'teki tablolar
- süre: 5 dakika

1. `docs/m04-steteskop/README.md` dosyasında "Kabul ölçütü durumu" tablosunu aç.
2. Senin ölçtüğün satırlarda "OKUYUCU DOĞRULAMASI BEKLİYOR" yerine sonucunu ve tarihi yaz.
3. Başlığı ve diyaframı alkollü pamukla sil.

BAŞARI KONTROLÜ
- İki ölçüt satırında senin sonucun ve tarih yazar.

OLMAZSA
1. Bir ölçüt geçmediyse "GEÇMEDİ" yaz. Nedenini not et. Bu da bir sonuçtur.

NEDEN
- Ölçüm kaydı, ileride modeli geliştirince karşılaştırma için gerekir.

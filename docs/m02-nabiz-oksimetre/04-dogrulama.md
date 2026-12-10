# 2.4 · Elle sayılan nabızla karşılaştır (kabul ölçütü)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste modelin nabız değerini saatle elle saydığın nabızla karşılaştırırsın. Kabul ölçütü: fark ±5 atım/dk içinde.

SpO2 değeri bu derste sınanmaz. SpO2'yi sınamak için atardamar kan gazı gerekir. Bu sadece hastanede yapılır. Modelin SpO2 değeri "eğitim" etiketlidir.

> UYARI: Model pil ile çalışır. Parmak sensördeyken USB kablosu bilgisayara takılı olmaz (B1 kural 1 ve 2).

> UYARI: Sonuçla kendine veya başkasına tanı koyma (B1 kural 7). Göğüs ağrısı, çarpıntı, baygınlık veya nefes darlığı varsa acil yardım (112) ara.

## Kavramlar

| Terim | Anlamı |
|---|---|
| Radyal nabız | bilekte, başparmak tarafında hissedilen atardamar atımı |
| Referans yöntem | sonucunu doğru kabul ettiğin karşılaştırma yöntemi; burada elle sayım |
| Fark | model − referans (atım/dk) |

Elle sayım da hatalıdır. 15 saniye sayıp 4 ile çarpmak 4 atım/dk adımla sonuç verir. Bu yüzden 60 saniye say.

## YAP 1: elle nabız saymayı öğren

GEREKENLER
- saniye gösteren saat veya telefon kronometresi
- süre: 10 dakika

1. Otur. 5 dakika dinlen.
2. Sol bileğini avucun yukarı bakacak biçimde masaya koy.
3. Sağ elinin işaret ve orta parmağını sol bileğin başparmak tarafına koy.
4. Atımı hissedene kadar parmaklarını hafifçe kaydır.
5. Kronometreyi başlat.
6. 60 saniye boyunca atımları say.
7. Sayıyı not et.
8. Adım 5–7'yi bir kez daha yap.

BAŞARI KONTROLÜ
- İki sayım arasındaki fark 4 atım/dk veya daha azdır.

OLMAZSA
1. Atımı bulamazsan başparmağınla sayma. Başparmağın kendi nabzı vardır.
2. İki sayım arasındaki fark büyükse 2 dakika daha dinlen ve tekrar say.

NEDEN
- Referans yöntemin hatası bilinmelidir. Elle sayımın kendi hatası 2–4 atım/dk olabilir (ÖNERİ: kendi iki sayımının farkı bu hatanın kabaca ölçüsüdür).

## YAP 2: model ile aynı anda ölç

> UYARI: USB kablosu çıkarılmış olsun. Model pil ile çalışsın.

GEREKENLER
- ders 2.3'teki pille çalışan model ve Bluetooth terminali
- kronometre
- bir yardımcı kişi (ÖNERİ; yoksa kayıt yöntemi aşağıda)
- süre: 20 dakika

1. Terminal uygulamasında kaydı başlat (çoğu uygulamada "Log" veya "Kaydet").
2. Klipsi sol işaret parmağına tak.
3. Sol elini masaya koy. Kıpırdama.
4. Ekranda nabız değeri görünene kadar bekle.
5. Sağ elinle sol bileğindeki nabzı bul.
6. Kronometreyi başlat ve 60 saniye say.
7. Sayım bitince ekrandaki nabız değerini oku.
8. Elle sayıyı ve ekran değerini tabloya yaz.
9. Adım 4–8'i üç kez yap.
10. Terminal kaydını durdur.

| Ölçüm | Elle sayım (atım/dk) | Model (atım/dk) | Fark | ±5 içinde mi |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

BAŞARI KONTROLÜ
- Üç ölçümün üçünde de fark ±5 atım/dk içindedir.
- Kabul ölçütü: OKUYUCU DOĞRULAMASI BEKLİYOR. Sonucu `docs/m02-nabiz-oksimetre/README.md` kabul tablosuna yaz.

OLMAZSA
1. Model değeri elle sayımın yaklaşık iki katıysa dikrotik dalga atım sayılıyor olabilir. Ham kaydı notebook'ta incele (YAP 3).
2. Model değeri yarısı kadarsa bazı atımlar kaçıyor olabilir. LED akımını artır (ders 2.3, YAP 2).
3. Ekran sürekli "ZAYIF SİNYAL" yazarsa elini ısıt ve klipsi gevşet.

NEDEN
- Model son 5 atım aralığının ortancasını gösterir. Sayım ise 60 saniyenin ortalamasıdır. Nabız solunumla biraz değişir. Bu yüzden küçük fark normaldir.

## YAP 3: kaydı notebook ile incele

GEREKENLER
- YAP 2'deki terminal kaydı
- `notebooks/m02-nabiz-oksimetre.ipynb`
- süre: 20 dakika

1. Terminal kaydını bilgisayara aktar.
2. Dosyayı `data/m02-nabiz-oksimetre/kayit.csv` adıyla kaydet.
3. Notebook'u aç.
4. Bölüm 5'teki `ELLE_SAYILAN = None` satırını bul.
5. `None` yerine ilk elle sayımını yaz. Örnek: `ELLE_SAYILAN = 74`.
6. "Run > Run All Cells" seç.

BAŞARI KONTROLÜ
- Bölüm 5 ham sinyali ve bulunan atımları çizer.
- Son satır `GEÇTİ` veya `GEÇMEDİ` yazar.

OLMAZSA
1. `KeyError` görürsen dosyanın ilk veri satırının `zaman_ms,kirmizi,ir,...` olduğuna bak. `#` ile başlayan satırlar sorun değildir.
2. Kayıt `SEND_RAW 0` ile alındıysa ham sinyal yoktur. `config.h` içinde `SEND_RAW 1` yap ve kaydı tekrarla.

NEDEN
- Notebook, firmware ile aynı hesabı bilgisayarda yeniden yapar. Hata varsa hangi adımda olduğunu grafikte görürsün.

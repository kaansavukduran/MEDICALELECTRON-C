# 0.6 · Sinyal işleme: örnekleme, gürültü, filtre, FFT

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Hastanedeki ölçüm cihazlarının çoğu aynı yolu izler: sensör → yükselteç → örnekleme → filtre → hesap → ekran. Bu ders yolun yazılım kısmını öğretir.

Uygulama dosyası: `notebooks/m00-sinyal.ipynb`. Tarayıcı simülatörü: sitede "Sinyal laboratuvarı".

## 1. Örnekleme

- **Sinyal**: zamanla değişen bir ölçüm. Örnek: EKG voltajı, parmaktaki ışık miktarı, manşon basıncı.
- **Örnekleme frekansı** (fs): saniyedeki ölçüm sayısı. Birimi Hz.
- **Nyquist kuralı**: fs, sinyaldeki en yüksek frekansın en az 2 katıdır.
- **Örtüşme** (aliasing): fs yetersizse yüksek frekans, sahte bir düşük frekans gibi görünür.

Formül: örnek aralığı Δt = 1 / fs. fs = 500 Hz ise her 2 ms'de bir ölçüm alınır.

## 2. Gürültü

Gürültü: sinyale karışan istenmeyen bileşen. Tıbbi sinyallerde üç gürültü sık görülür:

| Gürültü | Frekans | Kaynak | Örnek modül |
|---|---|---|---|
| Taban kayması | 1 Hz altı | nefes, hareket, elektrot | EKG (3), PPG (2) |
| Şebeke gürültüsü | 50 Hz (Türkiye ve Avrupa) | prizler ve kablolar | EKG (3), steteskop (4) |
| Beyaz gürültü | tüm frekanslar | sensör ve elektronik | hepsi |

## 3. Filtre

Filtre: bazı frekansları geçiren, bazılarını azaltan işlem.

| Filtre | Ne yapar | Bu derste kesim |
|---|---|---|
| Yüksek geçiren (high-pass) | kesimin altını azaltır | 0,5 Hz |
| Alçak geçiren (low-pass) | kesimin üstünü azaltır | 15 Hz |
| Çentik (notch) | tek dar frekansı siler | 50 Hz |

**Kesim frekansı**: filtrenin geçirmekten azaltmaya döndüğü frekans. Bu noktada genlik yaklaşık %71'e (−3 dB) iner.

**dB** (desibel): oranı logaritma ile gösteren birim. −20 dB = genlik 10'da 1. −40 dB = 100'de 1.

**Filtre bedeli**: filtre asıl sinyalin bir kısmını da değiştirir. Örnek: EKG'de çok güçlü alçak geçiren filtre QRS dalgasını yuvarlar. Gerçek cihazlar bu yüzden filtre ayarını standartta yazılı sınırlar içinde tutar.

## 4. FFT

FFT (hızlı Fourier dönüşümü): zamandaki sinyali frekans bileşenlerine ayıran hesap. Sonuç grafiği **spektrum**dur. Spektrumda her tepe bir frekans bileşenidir.

FFT ile gürültünün frekansını bulursun. Sonra doğru filtreyi seçersin.

## YAP: notebook'u çalıştır

GEREKENLER
- ders 0.5'te kurulan Python ve paketler
- süre: 30 dakika

1. `notebooks/m00-sinyal.ipynb` dosyasını JupyterLab'de aç.
2. "Run > Run All Cells" seç.
3. Her grafiği açıklamasıyla birlikte oku.
4. Bölüm 7'deki üç denemeyi yap.

BAŞARI KONTROLÜ (MODÜL 0 kabul ölçütü)
- Son hücre şu satırı yazar: `KABUL ÖLÇÜTÜ GEÇTİ: sinüs üretildi, gürültü eklendi, filtrelendi, çizildi.`
- Claude Code bu notebook'u 2026-12-10'da çalıştırdı: RMS hata 0,683'ten 0,043'e indi. 50 Hz genliği 0,40'tan 0,0000'a indi.

OLMAZSA
1. Hata mesajını oku. `ModuleNotFoundError` paket eksik demektir. Ders 0.5 YAP 2'yi yap.
2. Kendi denemende sayıları değiştirdiysen `Kernel > Restart Kernel and Run All Cells` seç.

NEDEN
- EKG (MODÜL 3), oksimetre (MODÜL 2), steteskop (MODÜL 4) ve tansiyon (MODÜL 5) bu dört kavramı kullanır.

## Kendini sına

1. Sinyaldeki en yüksek frekans 40 Hz. En düşük fs kaç olmalıdır?
2. 50 Hz şebeke gürültüsünü silmek için hangi filtre en uygundur?
3. Taban kaymasını hangi filtre siler?
4. −20 dB genliğin kaçta kaçıdır?
5. Spektrumda 50 Hz'de bir tepe görürsen ne düşünürsün?

Cevap anahtarı
1. En az 80 Hz. Gerçek cihazlar güvenlik payı için daha yüksek fs kullanır.
2. Çentik filtre. Sadece 50 Hz'i siler, asıl sinyale az dokunur.
3. Yüksek geçiren filtre.
4. 10'da 1.
5. Şebeke gürültüsü vardır. Kabloları kısalt, cihazı pille çalıştır, çentik filtre uygula.

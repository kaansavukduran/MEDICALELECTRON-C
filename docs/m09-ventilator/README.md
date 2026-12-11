# MODÜL 9 · Test balonunun dolması ve boşalması

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Bu modüldeki hava hattını yalnız masaüstündeki test balonuna bağla. İnsan veya hayvan üzerinde kullanma.

## a. KLİNİKTE

Ventilatör solunum sırasında gaz akışı sağlar. Klinikte basınç, akış ve hacim birlikte izlenir. Burada esnek bir balonun nasıl dolduğunu ve bir kaçakta ölçümün nasıl değiştiğini gözlersin.

## b. FİZİK VE FİZYOLOJİ

Kompliyans, basınç değişimi başına hacim değişimidir. Modelde balonun basıncı hacim bölü kompliyanstır. Bir dirençte akışı basınç farkı belirler. Model tek bir esnek bölme kullanır.

Basınç modunda giriş basıncı hedefi sabittir. Balon doldukça itici basınç farkı küçülür ve akış azalır. Hacim modunda belirli süre boyunca hedef akış uygulanır. Basınç sınırı hedef hacme ulaşmayı engelleyebilir.

PEEP soluk sonundaki pozitif basınçtır. Modelde boşalma fazının kaynak basıncını değiştirir. Klinikteki hasta ayarları bu modelden çıkarılamaz.

## c. GERÇEK CİHAZIN ANATOMİSİ

Gaz kaynağı, hava devresi, sensörler, denetleyici ve alarmlar farklı görevler üstlenir. Fan akış üretir. Bir sensör balon basıncını, diğeri ölçüm direncindeki farkı okur. Yazılım giriş ve dönüş hacimlerini karşılaştırır.

## d. YAP

GEREKENLER · Test balonu simülatörü. Masa deneyi için parça ve bağlantı tabloları `hardware/m09-ventilator/` klasöründedir.

1. Basınç modunda dört çevrimi izle. Basınç ve akışın en yüksek noktalarını bul.
2. Kompliyansı artır. Aynı hedefte dolumun nasıl değiştiğini incele.
3. Kaçak seçeneğini aç. Son çevrimde gelen ve geri dönen hacmi karşılaştır.
4. Hacim moduna geç. Dolum boyunca akış eğrisini tekrar incele.

BAŞARI KONTROLÜ · Sağlam balonda düzenli çevrimler görülür. Kaçak açılınca dönüş hacmi azalır ve alarm belirir.

OLMAZSA · Varsayılan kompliyansa dön. Kaçak seçimi ile alarm metninin birlikte değiştiğini kontrol et.

NEDEN · Tek basınç değeri kaçağın yerini veya nedenini göstermez. Hacim dengesi tamamlayıcı bir gözlemdir.

## e. KOD

Tarayıcı modeli 20 ms aralıkla hacim değişimini hesaplar. Firmware iki gerçek sensörü okur. Seri çiziciye ölçülen basıncı, yönlü akışı ve alarm durumunu gönderir. Firmware örnekleme aralığını ve basınç sınırını da denetler.

## f. GERÇEK CİHAZLA FARK

Modelde oksijen karıştırıcı, nemlendirici, yedek gaz kaynağı ve klinik alarm sistemi bulunmaz. Balonun doğrusal esnekliği akciğerin tüm davranışlarını temsil etmez.

## g. STANDART VE MEVZUAT

PLAN.md, kritik bakım ventilatörleri için ISO 80601-2-12 standardına işaret eder. Bu deney bir uygunluk testi değildir. Sayısal ayarlar modele aittir.

## h. KENDİNİ SINA

1. Akışın işareti neyi gösterir? Sensör üzerinden geçiş yönünü.
2. Balon daha kolay genişlerse kompliyans nasıl değişir? Artar.
3. Model hangi hacimleri karşılaştırır? Bir çevrimde gelen ve dönen hacimleri.
4. Basınç modu dolumunda akış neden azalır? Balon ile giriş arasındaki basınç farkı küçülür.
5. Bu düzenek neye bağlanır? Yalnız test balonuna.

Fiziksel balon kaçağı ve manometre karşılaştırması: OKUYUCU DOĞRULAMASI BEKLİYOR.

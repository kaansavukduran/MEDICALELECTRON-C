# MODÜL 10 · Ritim tanıma ve ışıklı olay göstergesi

EĞİTİM MODELİ – TANI İÇİN DEĞİL

## a. KLİNİKTE

Defibrilatör bazı yaşamı tehdit eden ritimlerde kullanılır. Bu ders kayıtlı elektrik sinyallerini sınıflandırmayı ve sınıflandırma hatalarını öğretir. Bir ritim etiketi tek başına kişinin nabzını veya tedavi gereksinimini göstermez.

## b. FİZİK VE FİZYOLOJİ

Ventriküler fibrilasyonda (VF) karıncıkların elektrik etkinliği düzensizdir. Ventriküler taşikardide (VT) hızlı bir ventriküler ritim görülür. Buradaki basit algılayıcı sinyalin genlik eşiği üzerinde geçirdiği süreyi ve sıfır geçiş sıklığını kullanır. Gürültü iki ölçüyü de etkileyebilir.

Sanal enerji bağıntısı E = C × V² / 2 biçimindedir. Simülatörde C sabittir. V iki katına çıkarsa hesaplanan enerji dört katına çıkar. İki fazlı örnek eğride gerilim işaret değiştirir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Ekran, denetleyici, kullanıcı düğmeleri ve enerji çıkışı ayrı görevler üstlenir. Gerçek cihazın şematik görünümünde parçaların yerini incele. Eğitim düzeneğinde yalnız gösterge ve olay kaydı vardır.

## d. YAP

> UYARI: Modeli insana bağlama. Enerji veren çıkış veya yüksek gerilim devresi kurma.

GEREKENLER · Tarayıcı. LED deneyi için parça ve kablo listesi `hardware/m10-defibrilator/` klasöründedir.

1. Simülatörde düzenli örüntüyü seç. Dört saniyelik pencereyi incele.
2. Hızlı örüntüyü seç. Sınıf ve dalga biçimini karşılaştır.
3. Sanal gerilimi değiştir. Hesaplanan enerjinin değişimini oku.
4. Düşük gerilimli düzenekte ilk düğmeye bas. Beş LED dolunca olay düğmesine bas.

BAŞARI KONTROLÜ · Seri ekranda bir eğitim olayı görünür. Simülatörde iki fazın işaretlerini bulursun.

OLMAZSA · Düğmelerin ortak GND bağlantısına ve her LED'in yönüne bak.

NEDEN · Olay sırası ile elektriksel enerji hesabını ayrı deneylerde gözlersin.

## e. KOD

Sinyal medyanı çıkarılır. Genlik ölçeği mutlak değerlerin yüzde 95'lik değerinden hesaplanır. Dört saniyelik pencereler ayrı sınıflandırılır. Eşikler örnektir. VT, VF ve normal ritim etiketleriyle karşılaştırma işlemi veri klasöründe açıklanır.

Sekiz kayıtta 3.142 pencere değerlendirildi. TP 526, FN 10, TN 799, FP 1.807. Duyarlılık %98,1 ve özgüllük %30,7. Negatif pencerelerin çoğu yanlış alarma gitti. Sonuçlar bu kayıtlar ve seçilen ritim etiketleri için geçerlidir.

## f. GERÇEK CİHAZLA FARK

Gerçek cihazda hasta empedansı, elektrot teması ve operatör güvenliği önemlidir. Bu dersin LED kartında hasta devresi bulunmaz. Sentetik eğri, hastaya ilişkin bir gözlem değildir.

## g. STANDART VE MEVZUAT

PLAN.md defibrilatör sistemleri için IEC 60601-2-4 standardını listeler. Ders klinik cihaz doğrulaması yapmaz.

## h. KENDİNİ SINA

1. Dört saniyelik pencere ne içerir? Sınıflandırıcının birlikte incelediği örnekleri.
2. Yanlış negatif nedir? Referansı pozitif olan pencereye negatif demektir.
3. Özgüllük hangi pencerelerden hesaplanır? Referansı negatif pencerelerden.
4. İki fazı grafikte nasıl ayırırsın? Gerilimin işaret değiştirmesiyle.
5. Bir LED'in yanması neyi doğrular? Yazılımın gösterge durumuna geçtiğini.

# MODÜL 13 · MR görüntüsünü k-uzayından kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

## a. KLİNİKTE

MR aynı anatomik kesiti farklı doku kontrastlarıyla gösterebilir. Ekrandaki iki daire, farklı gevşeme sürelerine sahip temsili malzemelerdir.

## b. FİZİK VE FİZYOLOJİ

RF darbesinden sonra enine bileşen T2 ile sönümlenir. Boyuna bileşen T1 ile dengeye döner. Basit spin-eko yaklaşımında sinyal ρ(1−exp(−TR/T1))exp(−TE/T2) ile değişir. TR tekrarlama, TE eko süresidir.

## c. GERÇEK CİHAZIN ANATOMİSİ

Ana mıknatıs sabit alanı oluşturur. RF bobini uyarımı ve alımı sağlar. Gradyanlar konuma bağlı frekans ve faz oluşturur. Alınan her satır k-uzayını doldurur. Görüntü ters Fourier dönüşümüyle hesaplanır.

## d. YAP

1. T1 ağırlığıyla sol ve sağ dairenin sayısal sinyalini oku.
2. T2 ağırlığına geç. Hangi daire daha parlak oldu?
3. Merkezden yalnız sekiz satırı tut. Sayısal sinyali ve kenar keskinliğini ayrı değerlendir.
4. 32 satıra dön. Sınırları tekrar bul.

## e. KOD

Notebook 90° darbe sonrasındaki Bloch serbest evrim çözümünü çizer. Gradyanla uzamsal faz kodlamayı ve karmaşık k-uzayından geri dönüşü hesaplar. Tam veriyle başlangıç kesiti ve geri dönüş arasındaki hatayı ölçer.

## f. GERÇEK CİHAZLA FARK

Örnek iki boyutludur. Bobin duyarlılığı, gürültü, hareket ve alan homojensizliği eklenmemiştir. Gerçek MR üretiminde ekranlama, gradyan kalibrasyonu, kriyojenik sistem ve SAR değerlendirmesi ayrı çalışmalardır.

## g. STANDART VE MEVZUAT

IEC 60601-2-33 klinik MR güvenliğini ve temel performansını kapsar. Zorunlu ders bilgisayarda yapılır. Metal nesne ve implant taraması klinik MR alanına girişin parçasıdır.

## h. KENDİNİ SINA

Merkez satırlar ne taşır? Geniş ölçekli kontrast. Çevre satırlar ne katar? İnce ayrıntı. Uzun TE neden kısa T2 bölgesini koyulaştırır? Enine sinyal okuma anına dek daha çok sönümlenir.

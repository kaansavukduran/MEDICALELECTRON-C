# İleri ders 11.2 · Su tankında tek elemanlı prob

EĞİTİM MODELİ – TANI İÇİN DEĞİL

**GEREKENLER** Notebook'taki sentetik yankı kaydı veya bir öğretim laboratuvarının kaydettiği zaman ve sinyal dizisi. Fiziksel karşılaştırma için kapalı eğitim sistemi, üreticinin suya uygun probu, düz hedef ve cetvel gerekir.

> UYARI Bu fiziksel deney yalnız su tankı içindir. Kapalı ticari veya kurumca doğrulanmış eğitim sistemini kullanım kılavuzuna göre çalıştır. Yüksek gerilimli sürücü kapalı muhafazada kalır. Suda yalnız suya uygun prob yüzü bulunur.

1. Prob yüzü ile düz hedef arasındaki uzaklığı cetvelle kaydet.
2. Verilen yankı kaydında gönderme anını ve ilk hedef yankısını işaretle.
3. Gidiş-dönüş süresini saniyeye çevir. Yaklaşık 20 °C su için derinliği d = 1480 × Δt / 2 ile metre olarak hesapla.
4. Örneğin 20 µs gecikme 14,8 mm derinlik verir. Cetvel değeriyle karşılaştır.
5. Notebook'ta ikinci hedefin konumunu değiştir. İki yankının yakınlaşınca nasıl birleştiğini izle.

**BAŞARI KONTROLÜ** Hedef 10 mm uzaklaşınca gecikme yaklaşık 13,5 µs artar. Sıcaklığı, örnekleme hızını ve zaman sıfırını ölçümle birlikte kaydet.

**OLMAZSA** Gönderme darbesini hedef yankısı olarak seçmediğini kontrol et. Eğik hedef yankıyı probdan uzağa yöneltir. Hedefi tek tek incele.

**NEDEN** Havada 40 kHz sonar ilk yankı süresini bildirir. 1–5 MHz tek elemanlı sistem zaman boyunca genlik kaydeder. İki çevrimlik 2 MHz darbede yaklaşık eksenel çözünürlük 0,74 mm'dir. Gerçek sonucu prob bant genişliği, darbe biçimi ve gürültü etkiler.

**Açık sistem incelemesi.** un0rick belgelerinde verici, alıcı ve veri toplama bloklarını bul. Hangi blok zaman eksenini, hangisi genlik bilgisini sağlar? Şemayı okuma ve kayıt analizi, kapalı sistemle yapılan tank deneyinden ayrı görevlerdir. [un0rick proje deposu](https://github.com/kelu124/un0rick)

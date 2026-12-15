# İleri ders 13.3 · Düşük alan MR sistemini oku

EĞİTİM MODELİ – TANI İÇİN DEĞİL

**GEREKENLER** MR notebook'u, bir sistem blok şeması ve örnek açık kaynak kontrol yazılımının belgeleri. Bu inceleme bilgisayarda tamamlanır.

1. Sabit alanı B₀, konuma göre değişen alanı gradyan olarak işaretle. B₀ uyarımın merkez frekansını belirler.
2. Proton için f₀ ≈ 42,58 MHz/T × B₀ bağıntısını kullan. 50 mT örneğinde beklenen merkez frekansı yaklaşık 2,13 MHz olur.
3. Alıcı bobinden bilgisayara giden sinyal yolunu çiz. Alıcı, sayısallaştırıcı ve k-uzayı belleğini sırayla göster.
4. İki konum arasında 0,1 mT alan farkı seç. Yaklaşık 4,26 kHz frekans farkını hesapla. Plansız alan değişiminin görüntüyü nasıl bozabileceğini açıkla.
5. MaRCoS istemcisinin giriş ve çıktılarını incele. Deney tanımı, zamanlanan komut ve edinilen örnekler arasındaki farkı bir cümleyle yaz. [MaRCoS istemci deposu](https://github.com/vnegnev/marcos_client)

**BAŞARI KONTROLÜ** Sabit alanın, gradyanın ve alıcının işlevlerini ayrı gösterebil. Noktadan sinyal alma ile uzamsal görüntü oluşturma arasındaki farkı açıkla.

**OLMAZSA** MR laboratuvarında merkezden sekiz satırla tam veriyi karşılaştır. Satır sayısını değiştirmek sabit alanı değiştirmez.

**NEDEN** Küçük bir NMR düzeneği rezonans gözleyebilir. MR görüntüsü için konum kodlama ve geri dönüşüm de gerekir. Klinik sistemde alan homojenliği, RF maruziyeti ve implant güvenliği ayrıca değerlendirilir.

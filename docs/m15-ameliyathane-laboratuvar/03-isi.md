# Ders 15.3 · Bir saatlik sıcaklık günlüğü

1. 3B montajda hazne, plaka, fan ve algılayıcıyı sırayla yerleştir. Fan ızgarasını kontrol et.
2. Boş haznenin merkezine bağımsız referans termometreyi yerleştir. Duvara ve ısıtıcıya temas etmesin. Ortam sıcaklığını, prob kimliğini ve konumunu kaydet.
3. Hedefi 37 °C seç. Kararlı duruma geldikten sonra ayrı referansın ve kontrol probunun değerini saniyede bir en az 3.600 saniye boyunca kaydet.
4. Referans serisinde her ölçüm 36,5–37,5 °C içinde kalmalı. Aradaki eksik kayıtlar, STOP olayı ve kesintiler rapora girer. Sensör belirsizliğini uç değerlerle birlikte değerlendir.
5. Simülatörde 75. dakikada kapağı aç. Sıcaklık düşüşünü ve toparlanma süresini grafikten oku.

Elektronik kontrol için göstergeyle sensör kopmasını dene. Fiziksel kabul için bağımsız referans ve gerçek zaman günlüğü gerekir. Simülasyon grafiği model sonucudur.

Laboratuvardaki **Bağımsız termometre kaydını değerlendir** bölümüne CSV dosyanı yükle. Başlık satırı `second,reference_c` olmalıdır. İlk ve son örnek arasında 3.600 saniye bulunur. Aralık dışı tek bir ölçüm kabulü bozar. Zaman boşluğu olan kayıt için uygulama yeniden ölçüm ister.

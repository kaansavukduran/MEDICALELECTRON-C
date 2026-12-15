# Ders 15.3 · Bir saatlik sıcaklık günlüğü

EĞİTİM MODELİ – TANI İÇİN DEĞİL

**GEREKENLER** ESP32 ve USB veri kablosu (C-P01, C-P02), TMP117 sıcaklık kartı (M15-P01), 5 V PTC plaka ve DC sürücü (M15-P02), termostat ve seri sigorta (M15-P03). İçi yanmaz hazne ile fan ve ızgara (M15-P04), bağımsız referans termometre (M15-P05) ve korumalı 5 V besleme. Bağlantılar: `hardware/m15-ameliyathane-laboratuvar/wiring.md`. PTC (pozitif sıcaklık katsayılı) plaka, ısındıkça direnci artan ısıtıcıdır.

> UYARI Kablo takarken ve çıkarırken 5 V beslemeyi kapat. Isıtıcı akımını breadboard üzerinden geçirme.

> UYARI PTC plaka ve çevresi çalışırken ve sonrasında sıcaktır. Plakaya dokunma. Soğumasını bekle.

> UYARI Termostatı ve sigortayı ısıtıcıyla seri bağla. Bu bağımsız kesme devresini köprüleme. Isıtıcı gücü 5 W'ı geçmez.

> UYARI Hazne boş kalır. Haznenin içine canlı, besin veya biyolojik örnek koyma. Model vücuda bağlanmaz.

1. 3B montajdaki sırayla hazneyi kur. Hazneyi kutunun arkasına koy.
2. PTC plakayı haznenin tabanına yerleştir. Fanı üst duvara vidala. Fan ızgarasını kontrol et.
3. TMP117 kartını haznenin arka duvarına kelepçeyle tuttur. Kartı GPIO 21 ve GPIO 22'ye bağla.
4. DC sürücü girişini GPIO 25'e bağla. Termostatı ve sigortayı ısıtıcı hattına seri bağla.
5. İlk açılışta sürücü çıkışına ısıtıcı yerine gösterge bağla. Programı `pio run -t upload` ile yükle.
6. Seri ekranı 115200 baud hızında aç. İlk satırda uyarı yazısını ve sonra CSV başlığını gör.
7. TMP117 kablosunu çıkar. STOP satırını ve kapalı çıkışı kontrol et. Kartı yeniden başlat.
8. Göstergeyi çıkar ve ısıtıcıyı bağla. Bağımsız referans termometreyi haznenin merkezine yerleştir.
9. Ortam sıcaklığını, prob kimliğini ve konumunu kaydet. Prob duvara ve ısıtıcıya değmesin.
10. Hedefi 37 °C seç. Kararlı duruma gelmesini bekle.
11. Referansın ve kontrol probunun değerini saniyede bir, en az 3.600 saniye kaydet.
12. Simülatörde 75. dakikada kapağı aç. Sıcaklık düşüşünü ve toparlanma süresini grafikten oku.

**BAŞARI KONTROLÜ** Referans serisinde her ölçüm 36,5–37,5 °C içinde kalır. Kayıtta eksik saniye ve STOP olayı yoktur. Sensör çıkarılınca STOP satırı görülür ve çıkış kapanır. OKUYUCU DOĞRULAMASI BEKLİYOR.

**OLMAZSA** Sıcaklık düşüyorsa önce bağımsız termometreyi, fanı ve kapağı denetle. STOP satırı görülüyorsa TMP117 bağlantısını ve 0x48 adresini kontrol et. Sıcaklık hedefi geçiyorsa beslemeyi kapat ve sürücü bağlantısını kontrol et.

**NEDEN** Program sensör okunamazsa veya 39 °C ve üstünü okursa ısıtıcıyı kapatır. Termostat ve sigorta, program hata yapsa da ısıtıcıyı keser. Tek bir ölçüm bir saat boyunca kararlılığı göstermez.

Aradaki eksik kayıtlar, STOP olayı ve kesintiler rapora girer. Sensör belirsizliğini uç değerlerle birlikte değerlendir. Elektronik kontrol için göstergeyle sensör kopmasını dene. Fiziksel kabul için bağımsız referans ve gerçek zaman günlüğü gerekir. Simülasyon grafiği model sonucudur.

Laboratuvardaki **Bağımsız termometre kaydını değerlendir** bölümüne CSV dosyanı yükle. Başlık satırı `second,reference_c` olmalıdır. İlk ve son örnek arasında 3.600 saniye bulunur. Aralık dışı tek bir ölçüm kabulü bozar. Zaman boşluğu olan kayıt için uygulama yeniden ölçüm ister.

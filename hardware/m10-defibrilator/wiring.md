# Yalnız gösterge devresi

Beş ayrı ESP32 çıkışı D16, D17, D21, D22, D25 üzerinden birer 330 Ω seri direnç ve LED ile GND'ye gider. Her LED kendi direncini kullanır. D27 ve D14 düğmeleri GND'ye bağlanır. İç çekme dirençleri etkindir. Seri ekran 115200 baud kullanır. Şarj düğmesi yazılım sayacını başlatır. Olay düğmesi seri ekrana ve TFT durum satırına yazar. Elektrot, güç katı veya enerji deposu eklenmez.

## Ekranı tak

2,8 inç ILI9341 SPI kartının 3,3 V lojik ve besleme girişlerini üretici pin çizelgesinden kontrol et. SCK → GPIO 18, MOSI → GPIO 23, CS → GPIO 32, DC → GPIO 33, RESET → GPIO 26. Salt yazma için MISO bağlantısı gerekmez. Ortak GND kullan. Ekran üzerindeki dört saniyelik örnek VFDB raporuyla aynı kayıttır. LED uçları ekran veri yolundan ayrıdır.

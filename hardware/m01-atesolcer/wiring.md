# MODÜL 1 · Kablo tablosu (ders 1.2)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

## I2C hattı: sensör ve ekran

I2C (iki kablolu veri hattı): SDA veri taşır, SCL saat (zaman işareti) taşır. Sensör ve ekran aynı iki kabloyu paylaşır. Her cihazın kendi adresi vardır: sensör 0x5A, ekran 0x3C.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M01-P01 sensör `VIN` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M01-P01 sensör `GND` | ESP32 `GND` | siyah | toprak |
| M01-P01 sensör `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| M01-P01 sensör `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |
| C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |

Breadboard'da iki kablo aynı sıraya takılırsa birbirine bağlanır. Örnek: sensörün SDA kablosu ile ekranın SDA kablosu ESP32 D21 sırasında buluşur.

## Güç hattı

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| C-P03 pil yuvası `+` | C-P04 koruma kartı `B+` | kırmızı | pil artı |
| C-P03 pil yuvası orta bağlantı | C-P04 koruma kartı `BM` | beyaz | iki hücre arası (denge) |
| C-P03 pil yuvası `−` | C-P04 koruma kartı `B−` | siyah | pil eksi |
| C-P04 koruma kartı `P+` | anahtar orta bacak | kırmızı | anahtardan geçen artı |
| anahtar yan bacak | C-P15 buck `IN+` | kırmızı | anahtar açıkken buck beslenir |
| C-P04 koruma kartı `P−` | C-P15 buck `IN−` | siyah | eksi |
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kırmızı | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | siyah | toprak |

> UYARI: Buck çıkışını ESP32'ye bağlamadan önce multimetreyle 5,0 V'a ayarla. 6 V üstü kartı bozabilir.

> UYARI: Pil ile çalışırken USB kablosunu takma. İki kaynak aynı anda karta bağlanmaz.

Pin numaraları `firmware/m01-atesolcer/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

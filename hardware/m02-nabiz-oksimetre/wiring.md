# MODÜL 2 · Kablo tablosu (ders 2.2)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Parmak sensörün üstündeyken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

## I2C hattı: sensör ve ekran

I2C (iki kablolu veri hattı): SDA veri taşır, SCL saat (zaman işareti) taşır. Sensör ve ekran aynı iki kabloyu paylaşır. Sensörün adresi 0x57, ekranın adresi 0x3C.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M02-P01 sensör `VIN` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M02-P01 sensör `GND` | ESP32 `GND` | siyah | toprak |
| M02-P01 sensör `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| M02-P01 sensör `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |
| M02-P01 sensör `INT` | bağlanmaz | - | program kesme ucunu kullanmaz |
| C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |

Sensör kartını breadboard'a takma. Sensör 20 cm kabloyla parmak klipsinin içine gider.

## Güç hattı

MODÜL 1 ile aynıdır: `hardware/m01-atesolcer/wiring.md`, "Güç hattı" bölümü.

| Kimden | Kime | Görev |
|---|---|---|
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

> UYARI: Buck çıkışını ESP32'ye bağlamadan önce multimetreyle 5,0 V'a ayarla.

Pin numaraları `firmware/m02-nabiz-oksimetre/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

# MODÜL 4 · Kablo tablosu (ders 4.2)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Başlık göğüsteyken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

## Mikrofon (I2S hattı)

I2S (sayısal ses hattı): SCK bit saatidir, WS sol ve sağ kanalı seçer, SD ses verisini taşır. Mikrofon sesi kendi içinde sayıya çevirir. Kablodaki gürültü sesi bozmaz.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M04-P01 mikrofon `VDD` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M04-P01 mikrofon `GND` | ESP32 `GND` | siyah | toprak |
| M04-P01 mikrofon `L/R` | ESP32 `GND` | siyah | mikrofon sol kanalda konuşur |
| M04-P01 mikrofon `SCK` | ESP32 `D26` (GPIO 26) | sarı | bit saati |
| M04-P01 mikrofon `WS` | ESP32 `D25` (GPIO 25) | turuncu | kanal seçimi |
| M04-P01 mikrofon `SD` | ESP32 `D32` (GPIO 32) | yeşil | ses verisi |

## Ekran

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |

## Güç hattı

MODÜL 1 ile aynıdır: `hardware/m01-atesolcer/wiring.md`, "Güç hattı" bölümü.

| Kimden | Kime | Görev |
|---|---|---|
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

Pin numaraları `firmware/m04-steteskop/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

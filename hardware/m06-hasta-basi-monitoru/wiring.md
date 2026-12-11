# MODÜL 6 · Kablo tablosu (hasta başı monitörü modeli)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın. Sensörler ve elektrotlar vücutta olmasın.

> UYARI: Sensörler vücuttayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

Bu model MODÜL 1, 2 ve 3 devrelerini tek ESP32 kartında birleştirir. Tansiyon manşonu (MODÜL 5) bu kutuya bağlanmaz. Tansiyon sonucu Bluetooth veya seri porttan yazılır: `NIBP 122 78`.

Durum: taslak. Parça kodları ve malzeme listesi MODÜL 6 rehberi yazılınca kesinleşir (ÖNERİ). Piezo hoparlör, RGB LED ve onay düğmesinin parça kodu henüz yoktur.

## I2C hattı 1: SpO2 sensörü ve ekran (400 kHz)

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M02-P01 kart `VIN` ve C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M02-P01 kart `GND` ve C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| M02-P01 kart `SDA` ve C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| M02-P01 kart `SCL` ve C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |

## I2C hattı 2: ısı sensörü (100 kHz)

MLX90614 400 kHz ile çalışmaz. Bu yüzden ayrı bir hatta bağlanır (ÖNERİ).

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M01-P01 kart `VIN` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M01-P01 kart `GND` | ESP32 `GND` | siyah | toprak |
| M01-P01 kart `SDA` | ESP32 `RX2` (GPIO 16) | mavi | I2C veri |
| M01-P01 kart `SCL` | ESP32 `TX2` (GPIO 17) | sarı | I2C saat |

GY-906 kartında çekme dirençleri vardır (DOĞRULANMADI: kartın şemasına bak). Yoksa SDA ve SCL hattına 3,3 V'a giden birer 4,7 kΩ direnç ekle.

## EKG kartı

MODÜL 3 ile aynıdır: `hardware/m03-ekg/wiring.md`.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M03-P01 kart `OUTPUT` | ESP32 `D34` (GPIO 34) | yeşil | analog EKG voltajı |
| M03-P01 kart `LO+` | ESP32 `D32` (GPIO 32) | turuncu | elektrot çıktı uyarısı (+) |
| M03-P01 kart `LO-` | ESP32 `D33` (GPIO 33) | beyaz | elektrot çıktı uyarısı (−) |

## Alarm işaretleri ve onay düğmesi

| Kimden | Kime | Görev |
|---|---|---|
| piezo hoparlör `+` | 100 Ω direnç → ESP32 `D25` (GPIO 25) | sesli işaret |
| piezo hoparlör `−` | ESP32 `GND` | toprak |
| RGB LED kırmızı bacak | 220 Ω direnç → ESP32 `D26` (GPIO 26) | YÜKSEK öncelik (kırmızı) |
| RGB LED yeşil bacak | 220 Ω direnç → ESP32 `D27` (GPIO 27) | ORTA (kırmızı + yeşil = sarı), DÜŞÜK (yeşil + mavi) |
| RGB LED mavi bacak | 220 Ω direnç → ESP32 `D14` (GPIO 14) | DÜŞÜK öncelik (camgöbeği) |
| RGB LED ortak bacak | ESP32 `GND` | ortak katot. Ortak anotlu LED: `3V3` ve config.h `LED_COMMON_ANODE 1` |
| onay düğmesi bir bacak | ESP32 `D13` (GPIO 13) | onay: ses 120 s durur |
| onay düğmesi öbür bacak | ESP32 `GND` | toprak (iç çekme direnci kullanılır) |

Piezo hoparlör "pasif" tipte olmalıdır (kendi osilatörü yok). Aktif tip sabit tek ses verir (DOĞRULANMADI: satıcının bilgisine bak).

## Güç hattı

MODÜL 1 ile aynıdır: `hardware/m01-atesolcer/wiring.md`, "Güç hattı" bölümü.

| Kimden | Kime | Görev |
|---|---|---|
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

Pin numaraları `firmware/m06-monitor/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

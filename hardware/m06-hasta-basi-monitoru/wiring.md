# MODÜL 6 · Kablo tablosu (ders 6.2)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın. Sensörler ve elektrotlar vücutta olmasın.

> UYARI: Sensörler vücuttayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

Bu model MODÜL 1, 2 ve 3 devrelerini tek ESP32 kartında birleştirir. Tansiyon manşonu (MODÜL 5) bu kutuya bağlanmaz. Tansiyon sonucu Bluetooth veya seri porttan yazılır: `NIBP 122 78`.

Parça kodları `visuals/src/parts.mjs` dosyasındadır. Malzeme listesi: `bom.csv`. Bağlama sırası: ders 6.2, YAP 4 ve YAP 8.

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
| M03-P01 kart `3.3V` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M03-P01 kart `GND` | ESP32 `GND` | siyah | toprak |
| M03-P01 kart `OUTPUT` | ESP32 `D34` (GPIO 34) | yeşil | analog EKG voltajı |
| M03-P01 kart `LO+` | ESP32 `D32` (GPIO 32) | turuncu | elektrot çıktı uyarısı (+) |
| M03-P01 kart `LO-` | ESP32 `D33` (GPIO 33) | beyaz | elektrot çıktı uyarısı (−) |
| M03-P01 kart `SDN` | bağlanmaz | - | kart açık kalır |
| M03-P02 elektrot kablosu fişi | M03-P01 kart 3,5 mm soketi | - | elektrotlar (ders 6.4, YAP 6) |

## Alarm işaretleri ve onay düğmesi

| Kimden | Kime | Görev |
|---|---|---|
| M06-P01 piezo hoparlör `+` | 100 Ω direnç → ESP32 `D25` (GPIO 25) | sesli işaret |
| M06-P01 piezo hoparlör `−` | ESP32 `GND` | toprak |
| M06-P02 RGB LED kırmızı bacak | 220 Ω direnç → ESP32 `D26` (GPIO 26) | YÜKSEK öncelik (kırmızı) |
| M06-P02 RGB LED yeşil bacak | 220 Ω direnç → ESP32 `D27` (GPIO 27) | ORTA (kırmızı + yeşil = sarı), DÜŞÜK (yeşil + mavi) |
| M06-P02 RGB LED mavi bacak | 220 Ω direnç → ESP32 `D14` (GPIO 14) | DÜŞÜK öncelik (camgöbeği) |
| M06-P02 RGB LED ortak bacak (en uzun) | ESP32 `GND` | ortak katot. Ortak anotlu LED: `3V3` ve config.h `LED_COMMON_ANODE 1` |
| M06-P03 onay düğmesi bir bacak | ESP32 `D13` (GPIO 13) | onay: ses 120 s durur |
| M06-P03 onay düğmesi çapraz bacak | ESP32 `GND` | toprak (iç çekme direnci kullanılır) |

Piezo hoparlör "pasif" tipte olmalıdır (kendi osilatörü yok). Aktif tip sabit tek ses verir (DOĞRULANMADI: satıcının bilgisine bak).

Dört bacaklı düğmede karşılıklı iki bacak her zaman birbirine bağlıdır. Çapraz bacaklar sadece basınca bağlanır. Bu yüzden `D13` ve `GND` çapraz bacaklara gider.

RGB LED bacak sırası ürüne göre değişir (DOĞRULANMADI). Satıcının resmine bak.

## Güç hattı

MODÜL 1 ile aynıdır: `hardware/m01-atesolcer/wiring.md`, "Güç hattı" bölümü.

| Kimden | Kime | Görev |
|---|---|---|
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

Pin numaraları `firmware/m06-monitor/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

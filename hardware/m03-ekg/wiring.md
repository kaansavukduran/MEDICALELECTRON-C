# MODÜL 3 · Kablo tablosu (ders 3.2)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın. Elektrotlar vücutta olmasın.

> UYARI: Elektrotlar vücuttayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

## EKG kartı

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M03-P01 kart `3.3V` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M03-P01 kart `GND` | ESP32 `GND` | siyah | toprak |
| M03-P01 kart `OUTPUT` | ESP32 `D34` (GPIO 34) | yeşil | analog EKG voltajı |
| M03-P01 kart `LO+` | ESP32 `D32` (GPIO 32) | turuncu | elektrot çıktı uyarısı (+) |
| M03-P01 kart `LO-` | ESP32 `D33` (GPIO 33) | beyaz | elektrot çıktı uyarısı (−) |
| M03-P01 kart `SDN` | bağlanmaz | - | kart açık kalır |

GPIO 34 sadece giriştir ve ADC1 kanalına bağlıdır. Bluetooth açıkken ADC2 pinleri çalışmaz. Bu yüzden EKG çıkışı ADC1 pinine gider.

## Ekran

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri |
| C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat |

## Elektrot kablosu

| Fiş ucu | Yer (ders 3.3) | Görev |
|---|---|---|
| RA (sağ kol) | sağ bilek iç yüzü veya sağ köprücük kemiğinin altı | ölçüm (−) |
| LA (sol kol) | sol bilek iç yüzü veya sol köprücük kemiğinin altı | ölçüm (+) |
| RL (sağ bacak) | sağ ayak bileği veya sağ alt karın | referans (sağ bacak sürücüsü) |

Kablo renkleri satıcıya göre değişir (DOĞRULANMADI). Her ucun etiketini oku. Etiket yoksa kartın şemasına bak.

## Güç hattı

MODÜL 1 ile aynıdır: `hardware/m01-atesolcer/wiring.md`, "Güç hattı" bölümü.

| Kimden | Kime | Görev |
|---|---|---|
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

Pin numaraları `firmware/m03-ekg/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

# MODÜL 5 · Kablo tablosu (ders 5.2)

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Manşon koldayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2).

## Basınç sensörü (HX710B)

HX710B iki tel kullanır. `SCK` saat darbelerini taşır. `OUT` her darbede bir bit gönderir. Veri hazır olunca `OUT` LOW olur.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M05-P03 sensör `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| M05-P03 sensör `GND` | ESP32 `GND` | siyah | toprak |
| M05-P03 sensör `OUT` | ESP32 `D19` (GPIO 19) | yeşil | veri (`HX_DOUT_PIN`) |
| M05-P03 sensör `SCK` | ESP32 `D18` (GPIO 18) | sarı | saat (`HX_SCK_PIN`) |

Kartta `OUT` yerine `DT` veya `DOUT` yazabilir.

## Pompa ve valf (MOSFET sürücü kartı)

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M05-P06 kanal 1 sinyal girişi | ESP32 `D25` (GPIO 25) | turuncu | pompa açık/kapalı (`PUMP_PIN`; HIGH = çalışır) |
| M05-P06 kanal 2 sinyal girişi | ESP32 `D26` (GPIO 26) | mor | valf (`VALVE_PIN`; HIGH = valf kapalı) |
| M05-P06 sinyal toprağı | ESP32 `GND` | siyah | ortak toprak |
| M05-P06 yük beslemesi (+) | C-P15 buck `OUT+` (5,0 V) | kırmızı | pompa ve valf beslemesi |
| M05-P06 yük beslemesi (−) | C-P15 buck `OUT−` | siyah | toprak |
| M05-P06 kanal 1 yük çıkışı | M05-P01 pompa (kırmızı kablo + uca) | | pompa |
| M05-P06 kanal 2 yük çıkışı | M05-P02 valf | | valf bobini |

Sürücü kartının uç adları karta göre değişir (DOĞRULANMADI). Ders 5.2, YAP 4'te yazdığın kâğıda bak.

Valf normalde açık (NO) tiptir. ESP32 pini LOW iken veya elektrik yokken valf açıktır ve manşon boşalır.

## Düğme

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M05-P08 düğme uç 1 | ESP32 `D27` (GPIO 27) | beyaz | başlat/durdur (`BUTTON_PIN`; iç çekme direnci) |
| M05-P08 düğme uç 2 | ESP32 `GND` | siyah | toprak |

## Ekran

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri (`SDA_PIN`) |
| C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat (`SCL_PIN`) |

## Güç hattı

MODÜL 1 ile aynıdır: `hardware/m01-atesolcer/wiring.md`, "Güç hattı" bölümü.

| Kimden | Kime | Görev |
|---|---|---|
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

## Hava hattı

```
pompa ──> T1 ──> T2 ──> T3 ──> rakor ──> manşon
          │      │      │
        valf  emniyet  sensör
              valfi
```

| Kimden | Kime | Hortum |
|---|---|---|
| M05-P01 pompa çıkışı | T1 | 5 cm |
| T1 | M05-P02 valf girişi | 5 cm |
| T1 | T2 | 5 cm |
| T2 | M05-P04 emniyet valfi | doğrudan |
| T2 | T3 | 5 cm |
| T3 | M05-P03 sensör ağzı | ince hortum, yaklaşık 20 cm |
| T3 | kutunun sağ duvarındaki rakor (iç uç) | kısa hortum |
| rakor (dış uç) | M05-P05 manşon hortumu | manşonun kendi hortumu |

Pin numaraları `firmware/m05-tansiyon/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

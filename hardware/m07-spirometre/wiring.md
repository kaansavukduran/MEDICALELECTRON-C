# MODÜL 7 · Kablo tablosu

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Ağızlık ağızdayken USB kablosu bilgisayara takılı olmaz. Model sadece pil ile çalışır (B1 kural 1 ve 2). Veri Bluetooth ile gider.

> UYARI: Her kişi yeni, tek kullanımlık ağızlık filtresi kullanır. Filtre olmadan üfleme.

Bu tablo `firmware/m07-spirometre/include/config.h` dosyasından yazıldı. Parça kodları modül yazılınca eklenir.

## Diferansiyel basınç sensörü (SDP810-500Pa, I2C)

Sensör ve ekran aynı I2C hattını kullanır. Sensörün adresi 0x25, ekranın adresi 0x3C'dir (DOĞRULANMADI; ders 7.2'de I2C taramasıyla denetle).

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| sensör `VDD` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| sensör `GND` | ESP32 `GND` | siyah | toprak |
| sensör `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri (`SDA_PIN`) |
| sensör `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat (`SCL_PIN`) |

Sensörün uç sırası karta göre değişir (DOĞRULANMADI). Kartın üstündeki yazıya bak. Bazı kartlarda I2C çekme dirençleri yoktur. O zaman SDA ve SCL'den 3V3'e birer 4,7 kΩ direnç (C-P12) bağla (ÖNERİ).

## Düğmeler

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| TEST düğmesi uç 1 | ESP32 `D27` (GPIO 27) | beyaz | test başlat/iptal (`BUTTON_PIN`; iç çekme direnci) |
| TEST düğmesi uç 2 | ESP32 `GND` | siyah | toprak |
| KALİBRASYON düğmesi uç 1 | ESP32 `D14` (GPIO 14) | turuncu | şırınga kalibrasyonu (`CAL_PIN`; iç çekme direnci) |
| KALİBRASYON düğmesi uç 2 | ESP32 `GND` | siyah | toprak |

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
ağızlık filtresi ──> akış borusu (elek) ──> açık uç (oda havası)
                       │        │
                     ağız 1   ağız 2
                       │        │
                    sensör +  sensör −
```

| Kimden | Kime | Hortum |
|---|---|---|
| akış borusu ağız 1 (filtre tarafı, eleğin önü) | sensör `+` ağzı | ince silikon hortum, yaklaşık 15 cm |
| akış borusu ağız 2 (eleğin arkası) | sensör `−` ağzı | ince silikon hortum, aynı boy |

Üfleyince ağız 1'deki basınç büyük olur. Ekranda akış eksi çıkarsa iki hortumu yer değiştir.

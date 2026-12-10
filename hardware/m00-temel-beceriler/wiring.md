# MODÜL 0 · Kablo tablosu (ders 0.4)

> UYARI: Kabloları takarken USB kablosu takılı olmasın.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| C-P13 potansiyometre dış bacak 1 | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P13 potansiyometre dış bacak 2 | ESP32 `GND` | siyah | toprak |
| C-P13 potansiyometre orta bacak | ESP32 `D34` (GPIO 34) | sarı | ölçülen voltaj (ADC girişi) |

Kartın üstündeki LED GPIO 2'ye bağlıdır. LED için kablo gerekmez.

Pin numaraları `firmware/m00-ilk-program/include/config.h` dosyasındadır. Tablo ile dosya aynı olmalıdır.

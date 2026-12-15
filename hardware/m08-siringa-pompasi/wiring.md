# MODÜL 8 · Kablo tablosu

EĞİTİM MODELİ – TANI İÇİN DEĞİL

> UYARI: Kabloları takarken pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

> UYARI: Şırıngada sadece su olur. Hortum insana bağlanmaz (B1 kural 5). Hortumun ucu terazideki bardağa akar.

> UYARI: Elektronik parçaları suyun altına koyma. Kutuyu şırınganın üstüne değil, yanına yerleştir.

> UYARI: Motor sürücüsü çalışırken motor kablosunu çıkarma veya takma. Sürücü bozulabilir (DOĞRULANMADI, çoğu sürücü kartının belgesinde yazar).

Bu tablo `firmware/m08-siringa-pompasi/include/config.h` dosyasından yazıldı. Parça kodları `visuals/src/parts.mjs` dosyasındadır. Malzeme listesi: `bom.csv`. Bağlama sırası: ders 8.2, YAP 3–7 ve YAP 10–14. Motor, yük hücresi ve sınır anahtarları kutunun dışındadır; kutudan arka duvardaki delikten çıkan 11 etiketli uzatma kablosuyla bağlanır (ders 8.2, YAP 7–8).

## Seçilen parçalar ve nedenleri

| Parça | Seçim | Neden |
|---|---|---|
| M08-P02 step motor | NEMA 17, 1,8° (200 adım/tur), 4 kablolu (bipolar) | Yaygın ve ucuzdur. 3B yazıcılarda kullanılır. |
| M08-P06 motor sürücüsü | TMC2209 kartı, STEP/DIR kipi (UART kullanılmaz) | Besleme aralığı yaklaşık 4,75–29 V'tur (DOĞRULANMADI). 2 × 18650 paketi (6,0–8,4 V) ile doğrudan çalışır. A4988 ve DRV8825 en az yaklaşık 8 V ister (DOĞRULANMADI); bu paket boşaldıkça o sınırın altına iner. TMC2209 düşük hızda sessiz ve düzgün döner. |
| M08-P03 mil | M6 dişli çubuk ve M6 somun (adım 1,0 mm) | Her nalburda bulunur. İnce adım, küçük hacim adımı verir (20 mL şırıngada 89,5 nL). ÖNERİ: daha düzgün akış için T8 vidalı mil (adım 2 mm) ve pirinç somun; `LEAD_MM` değerini değiştir. |
| M08-P03 kaplin | 5 mm – 6 mm esnek kaplin | Motor mili (5 mm) ile çubuğu (6 mm) birleştirir. Küçük eksen kaymasını tolere eder. |
| M08-P07 ve M08-P08 kuvvet sensörü | Çubuk yük hücresi (5 kg) + HX711 kartı | Tıkanmayı ucuz ve doğrudan ölçer. Motor takılmasını beklemek işe yaramaz: mil, eşikten en az 15 kat büyük basınç üretir (notebook bölüm 6). |
| M08-P09 sınır anahtarları | 2 adet kollu mikro anahtar (ARKA ve ÖN) | ARKA: konumun sıfırı. ÖN: şırınga boş; motor aynı kesmede durur. |
| M08-P10 düğmeler | 3 adet basmalı düğme | BAŞLAT/DUR, HIZ +, HIZ −. |
| M08-P11 ses | Pasif piezo buzzer + 100 Ω direnç | Alarm sesi. |
| C-P14 ekran | 1,3" OLED | Hız, durum, hacim, basınç ve uyarı yazısı. |
| C-P03, C-P04, C-P15 güç | 2 × 18650 + yuva, BMS, buck | Pil paketi motoru doğrudan, buck ESP32'yi besler. Model vücuda dokunmaz; yine de pil kullanılır (taşınabilir, prizden yalıtılmış). |

## Motor sürücüsü (M08-P06, TMC2209) ve motor (M08-P02)

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M08-P06 TMC2209 `STEP` | ESP32 `D25` (GPIO 25) | sarı | adım darbesi (`STEP_PIN`) |
| TMC2209 `DIR` | ESP32 `D26` (GPIO 26) | turuncu | yön (`DIR_PIN`). Motor ters dönerse `DIR_FORWARD` değerini 0 yap. |
| TMC2209 `EN` | ESP32 `D33` (GPIO 33) | beyaz | LOW = motor açık (`EN_PIN`) |
| TMC2209 `VIO` (bazı kartlarda `VDD`) | ESP32 `3V3` | kırmızı | mantık beslemesi |
| TMC2209 `GND` (mantık tarafı) | ESP32 `GND` | siyah | toprak |
| TMC2209 `MS1` | ESP32 `3V3` | kırmızı | mikro adım seçimi |
| TMC2209 `MS2` | ESP32 `3V3` | kırmızı | mikro adım seçimi. MS1 = MS2 = HIGH: 1/16 (DOĞRULANMADI; kartının belgesine bak) |
| TMC2209 `VM` | pil paketi `+` (anahtardan sonra, BMS çıkışı) | kırmızı, kalın | motor beslemesi 6,0–8,4 V |
| TMC2209 `GND` (güç tarafı) | pil paketi `−` (BMS çıkışı) | siyah, kalın | motor toprağı |
| M08-P06 100 µF elektrolitik kondansatör `+` / `−` | TMC2209 `VM` / `GND`, karta en yakın | – | gerilim dalgalanmasını söndürür. Bacak yönüne dikkat et. |
| TMC2209 `A1` `A2` `B1` `B2` | uzatma kablosu → M08-P02 motorun dört kablosu | motor kablosu | A sargısı ve B sargısı (sargı çiftini multimetre C-P08 ile bul: aynı sargının iki ucu düşük direnç gösterir) |

Motor akımı kart üstündeki küçük potansiyometre ile ayarlanır (Vref; ders 8.2, YAP 7). Değeri kartın belgesinden hesapla; motorun etiketindeki akımın yaklaşık %70'i ile başla (ÖNERİ, DOĞRULANMADI). `PDN_UART` ucunu boş bırak.

Bütün topraklar (pil `−`, buck `OUT−`, ESP32 `GND`, sürücü `GND`) birleşir.

## Kuvvet sensörü (M08-P07 yük hücresi + M08-P08 HX711)

Yük hücresi itici blok ile piston tablası arasındadır. Piston tablasına basan bir ucu, iticiye vidalı diğer ucu vardır.

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M08-P07 yük hücresi kırmızı | uzatma kablosu → HX711 `E+` | kırmızı | köprü beslemesi |
| M08-P07 yük hücresi siyah | uzatma kablosu → HX711 `E−` | siyah | köprü toprağı |
| M08-P07 yük hücresi beyaz | uzatma kablosu → HX711 `A−` | beyaz | sinyal |
| M08-P07 yük hücresi yeşil | uzatma kablosu → HX711 `A+` | yeşil | sinyal |
| M08-P08 HX711 `VCC` | ESP32 `3V3` | kırmızı | besleme |
| HX711 `GND` | ESP32 `GND` | siyah | toprak |
| HX711 `DT` (DOUT) | ESP32 `D32` (GPIO 32) | mavi | veri (`HX_DT_PIN`) |
| HX711 `SCK` | ESP32 `D4` (GPIO 4) | mor | saat (`HX_SCK_PIN`) |

Yük hücresi kablo renkleri üreticiye göre değişir (DOĞRULANMADI). İtince kuvvet eksi görünürse `LOAD_SIGN` değerini -1 yap. HX711 kartının `RATE` ucu GND'ye bağlıysa saniyede 10 örnek verir (DOĞRULANMADI). Model 10 örnek/s için yazıldı.

## Sınır anahtarları (M08-P09)

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M08-P09 ARKA anahtar `COM` | uzatma kablosu → ESP32 `D18` (GPIO 18) | yeşil | itici en geride (`HOME_SW_PIN`; iç çekme direnci) |
| M08-P09 ARKA anahtar `NO` | uzatma kablosu → ESP32 `GND` | siyah | basılınca LOW |
| M08-P09 ÖN anahtar `COM` | uzatma kablosu → ESP32 `D19` (GPIO 19) | kahverengi | şırınga boş (`END_SW_PIN`; iç çekme direnci) |
| M08-P09 ÖN anahtar `NO` | aynı GND uzatma kablosu | siyah | basılınca LOW |

ÖN anahtarı, piston şırınganın dibine değdiğinde basılacak biçimde konumla. Bu konumun ARKA anahtardan uzaklığı `EMPTY_MM` değeridir (ders 8.3, YAP 6).

## Düğmeler ve ses

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| M08-P10 BAŞLAT/DUR düğmesi uç 1 | ESP32 `D13` (GPIO 13) | beyaz | başlat, dur, alarm onayı (`BTN_START_PIN`) |
| M08-P10 HIZ + düğmesi uç 1 | ESP32 `D14` (GPIO 14) | gri | hız artır (`BTN_UP_PIN`) |
| M08-P10 HIZ − düğmesi uç 1 | ESP32 `D27` (GPIO 27) | gri | hız azalt; 2 s basılı: itici geri (`BTN_DOWN_PIN`) |
| Üç düğmenin uç 2 | ESP32 `GND` | siyah | toprak |
| M08-P11 piezo `+` | M08-P11 100 Ω direnç → ESP32 `D23` (GPIO 23) | kırmızı | alarm sesi (`BUZZER_PIN`) |
| M08-P11 piezo `−` | ESP32 `GND` | siyah | toprak |

## Ekran

| Kimden | Kime | Kablo rengi (öneri) | Görev |
|---|---|---|---|
| C-P14 ekran `VCC` | ESP32 `3V3` | kırmızı | 3,3 V besleme |
| C-P14 ekran `GND` | ESP32 `GND` | siyah | toprak |
| C-P14 ekran `SDA` | ESP32 `D21` (GPIO 21) | mavi | I2C veri (`SDA_PIN`) |
| C-P14 ekran `SCL` | ESP32 `D22` (GPIO 22) | sarı | I2C saat (`SCL_PIN`) |

## Güç hattı

```
2 × 18650 (C-P03) ─ BMS (C-P04) ─ anahtar ─┬─> TMC2209 VM (6,0–8,4 V) + 100 µF
                                            └─> buck (C-P15) IN ─ OUT 5,0 V ─> ESP32 VIN
```

| Kimden | Kime | Görev |
|---|---|---|
| C-P04 BMS `P+` (anahtardan sonra) | TMC2209 `VM` ve C-P15 buck `IN+` | motor ve kart beslemesi |
| C-P04 BMS `P−` | TMC2209 `GND` ve C-P15 buck `IN−` | toprak |
| C-P15 buck `OUT+` (5,0 V) | ESP32 `VIN` | kart beslemesi |
| C-P15 buck `OUT−` | ESP32 `GND` | toprak |

Buck çıkışını ESP32'ye bağlamadan önce multimetre (C-P08) ile 5,0 V olduğunu ölç (MODÜL 1 ile aynı). Program yüklerken USB kablosu takılı olabilir; bu model vücuda bağlanmaz. Yine de USB takılıyken pil anahtarını kapalı tut (ÖNERİ: iki kaynak aynı anda VIN'e gelmesin).

## Sıvı yolu

```
M08-P05 şırınga (su) ── Luer kilitli uzatma hortumu (yaklaşık 150 cm, 1 mm iç çap) ── klemp ── bardak (M08-P12 terazide)
```

Tıkanma denemesinde hortumu klemp ile kapat. Hortum ucuna iğne takma. Bardağın üstünü kapat (buharlaşma).

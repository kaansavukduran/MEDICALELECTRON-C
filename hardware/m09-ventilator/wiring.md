# MODÜL 9 · Test balonu tezgâhı

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Yalnız masaüstü test balonu kullan. Yüz maskesi veya insan bağlantısı kullanma. Önerilen çalışma bölgesi ve alarm eşikleri yalnız bu tezgâh içindir. Başlangıçta fan beslemesini ayır.

| Bağlantı | Uç | Denetim |
|---|---|---|
| Balon ağzındaki gösterge basıncı | SDP810-500Pa, SDA D21, SCL D22 | Yüksek port balona, düşük port atmosfere gider. Sensör kartı 3,3 V ile uyumlu olmalı. |
| Akış direnci üstündeki basınç farkı | İkinci SDP810-500Pa, SDA D32, SCL D33 | Ayrı I2C veri yolu aynı adresli sensörleri ayırır. Akış balona doğruyken fark pozitif olur. |
| 5 V fan sürücüsü | D25 PWM, sürücü ve ESP32 ortak GND | Fanı GPIO üzerinden besleme. Sürücü ve pil regülatörü fanın kalkış akımına uygun olmalı. |
| Çalıştırma anahtarı | D27–GND | Açıkken fan durur. Basınç veya sensör hatasından sonra anahtarı aç. |
| Mod anahtarı | D14–GND | Açık: basınç. Kapalı: hacim hedefli dolum. |
| Alarm LED'i | D26, seri 330 Ω, GND | Sensör yokken yanar. |
| Grafik çıkışı | USB seri, 115200 | Seri çizicide P_Pa, Q_mL_s ve Alarm alanlarını seç. |

Hava yolu: fan → atmosfere sürekli açık tahliye kolu olan T bağlantısı → akış direnci → balon.
Balondan çıkan hava da aynı dirençten ters yönde geçer. Tahliye kolunu kapatma. Ölçüm uçlarını ayrı bağla. Basınç sensörü akışın tamamını taşımaz.

Önce fan ayrıyken iki sensörün sıfırını kontrol et. Bilinen bir hava hacmini dirençten bilinen sürede geçir. Direnci ΔP / Q ile hesapla. Birkaç akışta ve iki yönde tekrarla. Oran sabit kalmıyorsa doğrusal katsayıyı o aralıkta kullanma. Fark basıncı okumaları ve ölçümlerin sınırları MODÜL 7 ile aynı ilkeye dayanır.

Fan ve tahliye ile hedefe ulaşılamıyorsa deneyi durdur. Çıkışı kapatarak veya basınç sınırını yükselterek telafi etme. Yalnız ölçülen, düzenekte doğrulanmış aralığı kullan.

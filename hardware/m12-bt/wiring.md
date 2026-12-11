# Optik tabla ve ışık yolu

| Birim | Bağlantı | İşlev |
|---|---|---|
| 28BYJ-48 + ULN2003 | GPIO 16, GPIO 17, GPIO 18, GPIO 19 → IN1–IN4 | Tam adımla döndürür. Sürücü için ayrı 5 V ve ortak GND kullan. |
| 74HC4051 (3,3 V) | S0–S2 → GPIO 25, GPIO 26, GPIO 27. EN ve VEE → GND | Sekiz kanalı sırayla seçer. |
| 4051 ortak uç | GPIO 34 | Analog giriş 0–3,3 V aralığında kalır. |
| Sekiz fototransistör | Kolektör 3,3 V. Her emiterden GND'ye 10 kΩ. Emiterler sırasıyla X0–X7 | Işık arttıkça okuma artar. Kararlı doğrusal bölgeyi kontrol et. |
| LED sırası | Her LED için 5 V üzerinden kendi 330 Ω direnci | Karşılıklı siyah delikli maske sekiz yaklaşık paralel yol tanımlar. |

Tablaya bir işaret koy. Boş bir tam tur sonunda kaymayı ölç ve stepsPerTurn değerini düzelt. Numune diziden dar olmalı. Boş düzende LED'leri kapatıp D gönder. LED'leri açıp B gönder. Numuneyi merkeze koyup S gönder. Seri çıktısını CSV olarak kesit laboratuvarına aktar. Doymuş ya da taban gürültüsüne inen kanalları düzeltip ölçümü tekrarla.

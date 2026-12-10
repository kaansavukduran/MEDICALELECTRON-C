# 1.2 · Devreyi kur

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu derste ateşölçer modelinin devresini kutuya kurarsın. Model pil ile çalışır. Model kimsenin derisine değmez.

> UYARI: Bütün adımlarda pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

3B görünüm: yapım atölyesi, MODÜL 1. Her parçaya tıkla; birleştirme adımı ve uyarısı görünür. "Adım adım kur" düğmesi sırayı gösterir.

## Parçalar

Tam liste: `hardware/m01-atesolcer/bom.csv`.

| Kod | Parça | Görev |
|---|---|---|
| M01-P01 | MLX90614 sensör kartı (GY-906) | kızılötesi ışınımı ölçer |
| C-P01 | ESP32 DevKit V1 | sensörü okur, hesaplar, ekrana yazar |
| C-P14 | 1,3" OLED ekran (I2C) | sonucu ve uyarı yazısını gösterir |
| C-P03 | 2'li 18650 pil ve yuvası | tek güç kaynağı |
| C-P04 | pil koruma kartı (BMS) 2S | hücreleri korur |
| C-P15 | buck dönüştürücü | pil voltajını 5 V'a indirir |
| C-P05, C-P06 | breadboard ve jumper kablo | lehimsiz bağlantı |

Sensör kartını seçerken: kartın üstündeki çip kodunu oku. "BAA" 90° görüş alanıdır; hedefe 1–2 cm yaklaşman gerekir. "DCI" dar görüşlü ve tıbbi doğruluklu sürümdür (ÖNERİ). Görüş alanı değeri: DOĞRULANMADI; satıcının veri sayfasını oku.

## YAP 1: buck çıkışını ayarla

> UYARI: Hücreleri yuvaya + işaretine göre tak. Hücre uçlarını birbirine değdirme.

GEREKENLER
- C-P03 pil ve yuvası, C-P04 koruma kartı, C-P15 buck, açma-kapama anahtarı
- C-P08 multimetre, küçük düz tornavida
- süre: 30 dakika

1. Pil yuvasının kablolarını koruma kartına bağla: `+` → `B+`, orta bağlantı → `BM`, `−` → `B−`.
2. Koruma kartının `P+` ucunu anahtarın orta bacağına bağla.
3. Anahtarın yan bacağını buck kartının `IN+` ucuna bağla.
4. Koruma kartının `P−` ucunu buck kartının `IN−` ucuna bağla.
5. Hücreleri yuvaya tak.
6. Multimetreyi DC voltaj (V⎓) konumuna getir.
7. Anahtarı aç.
8. Multimetre uçlarını buck kartının `OUT+` ve `OUT−` uçlarına değdir.
9. Ayar vidasını yavaşça çevir. Ekranda 5,0 V görünce dur.
10. Anahtarı kapat.

BAŞARI KONTROLÜ
- Buck çıkışı 4,9–5,1 V arasındadır.
- Anahtar kapalıyken çıkış 0 V'tur.

OLMAZSA
1. Çıkış 0 V ise koruma kartı uyku durumunda olabilir. Hücreleri çıkar ve yeniden tak.
2. Vida çevirince voltaj değişmezse vidayı 10–20 tur çevir. Bazı kartların vidası çok turludur.
3. Hücre voltajını ölç. Her hücre en az 3,3 V olmalıdır. Düşükse hücreyi şarj et.

NEDEN
- ESP32'nin `VIN` girişi 5 V bekler. Pil tam doluyken yaklaşık 8,4 V verir. Ayarsız buck kartı bozabilir.

## YAP 2: sensör ve ekranı bağla

> UYARI: Pil anahtarı kapalı olsun. USB kablosu takılı olmasın.

GEREKENLER
- ESP32 breadboard üstünde (MODÜL 0 ders 0.4'teki gibi)
- M01-P01 sensör kartı, C-P14 ekran, jumper kablolar
- `hardware/m01-atesolcer/wiring.md` tablosu (yazdır ve yanına koy)
- süre: 30 dakika

1. Sensör kartını breadboard'un sağ ucuna bas. Metal göz dışarı baksın.
2. Sensörün `VIN` bacağını ESP32 `3V3` bacağına bağla.
3. Sensörün `GND` bacağını ESP32 `GND` bacağına bağla.
4. Sensörün `SDA` bacağını ESP32 `D21` bacağına bağla.
5. Sensörün `SCL` bacağını ESP32 `D22` bacağına bağla.
6. Ekranın arkasındaki pin etiketlerini oku. `GND` ve `VCC` sırası kartlara göre değişir.
7. Ekranın dört bacağını aynı tabloya göre bağla: `VCC` → `3V3`, `GND` → `GND`, `SDA` → `D21`, `SCL` → `D22`.
8. Her kabloyu taktıktan sonra tablodaki satırı işaretle.

BAŞARI KONTROLÜ
- Tabloda sekiz satırın hepsi işaretlidir.
- Multimetrenin süreklilik (bip) konumunda sensör `SDA` bacağı ile ekran `SDA` bacağı arasında bip sesi gelir.
- `3V3` ile `GND` arasında bip sesi gelmez. Bip gelirse kısa devre vardır.

OLMAZSA
1. Bip gelmeyen kabloyu çıkar ve aynı sıraya yeniden tak.
2. `3V3` ile `GND` arasında bip gelirse bütün kırmızı ve siyah kabloları tek tek çıkar. Her çıkarmada tekrar ölç.

NEDEN
- I2C hattında her cihazın adresi farklıdır (sensör 0x5A, ekran 0x3C). Bu yüzden iki cihaz aynı iki kabloyu paylaşır.

## YAP 3: gücü bağla ve kutuyu kapat

> UYARI: USB kablosu takılıyken pil anahtarını açma. İki kaynak aynı anda karta bağlanmaz.

GEREKENLER
- YAP 1'de ayarladığın güç hattı
- kutu tabanı ve şeffaf kapak (3B baskı veya plastik saklama kutusu)
- süre: 20 dakika

1. Buck kartının `OUT+` ucunu ESP32 `VIN` bacağına bağla.
2. Buck kartının `OUT−` ucunu ESP32 `GND` bacağına bağla.
3. Kutunun sağ duvarına sensör gözü için 10 mm çaplı bir delik aç.
4. Sensör kartını duvarın iç yüzüne yasla. Metal gözü delikten dışarı çıkar.
5. Ekranı kapağın alt yüzüne, pencerenin altına sabitle.
6. Kapağı kapat.

BAŞARI KONTROLÜ
- Sensörün metal gözü duvardan dışarı bakar. Gözün önünde engel yoktur.
- Kablolar kapak kapanınca gerilmez.

OLMAZSA
1. Kapak kapanmazsa kabloları breadboard'a daha yakın kıvır.
2. Delik küçükse yuvarlak eğe ile genişlet. Sensör gözüne dokunma.

NEDEN
- Sensör gözü kutunun içinde kalırsa duvarın ışınımını ölçer. Göz dışarıda olmalıdır.
- Yağlı parmak izi pencereden geçen ışınımı azaltır. Pencereyi sadece kuru, temiz bir bezle sil.

Sonraki ders: [1.3 Programı yükle ve ilk ölçümü al](03-yap-kod.md).

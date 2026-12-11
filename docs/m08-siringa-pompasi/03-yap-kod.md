# 8.3 · Firmware ve durum kaydı

> UYARI: Yükleme sırasında motorun pil beslemesini kapat. Motor sürücüsü enerjiliyken motor soketini çıkarma.

GEREKENLER · ESP32 DevKit V1, USB veri kablosu, PlatformIO ve MODÜL 8 projesi.

1. PlatformIO ile `firmware/m08-siringa-pompasi` klasörünü aç.
2. Kartındaki pin adlarını bağlantı tablosu ve `include/config.h` ile karşılaştır.
3. Proje klasöründe `pio run` komutuyla derle.
4. Pil kapalıyken kartı USB ile bağla. `pio run -t upload` ile yükle.
5. Kayıtta durum, kuvvet ve alarm alanlarını bul. Veri klasöründeki kod tablosuyla karşılaştır.

BAŞARI KONTROLÜ · Bir alarm kodu ile pompanın çalışma durumunu ayrı alanlardan okuyabilirsin.

OLMAZSA · Derleme için kart seçimini ve yükleme için USB veri kablosunu kontrol et. Sensör alarmında bağlantı tablosuna dön.

NEDEN · Ekranda çalışma durumunun görünmesi akış doğruluğunu kanıtlamaz. Hacmi ayrıca su deneyiyle ölçersin.

// MODÜL 1 · Dijital ateşölçer modeli · ayarlar
// Okuyucu sadece bu dosyadaki sayıları değiştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL
#pragma once

// ---------- Bağlantı ----------
// I2C hattı: sensör ve ekran aynı iki kabloyu paylaşır.
#define SDA_PIN 21          // ESP32 D21
#define SCL_PIN 22          // ESP32 D22
// MLX90614 en çok 100 kHz ile çalışır. Bu sayıyı büyütme.
#define I2C_HZ 100000
// MLX90614 adresi. Fabrika değeri 0x5A.
#define MLX_ADDR 0x5A

// ---------- Ölçüm ----------
// Bir ölçüm alma aralığı (milisaniye).
#define SAMPLE_MS 250
// Ortalama alınan ölçüm sayısı. 8 x 250 ms = 2 saniyelik pencere.
#define AVG_N 8
// Penceredeki en büyük ve en küçük değer farkı bu sayıdan küçükse ölçüm SABİT sayılır (°C).
#define STABLE_BAND_C 0.10f

// Yayınım katsayısı (emisivite): yüzeyin ne kadar iyi ışınım yaydığı. 0,10 ile 1,00 arası.
// Siyah boyalı kap (siyah cisim kabı): 0.98. İnsan derisi: yaklaşık 0.98. Su yüzeyi: yaklaşık 0.96.
// Sensörün kendi ayarı 1,00 kalır. Düzeltmeyi bu program yapar.
#define EMISSIVITY 0.98f

// ---------- Kalibrasyon ----------
// Su banyosu ölçümünden sonra notebook bu iki sayıyı verir (docs/m01-atesolcer/04-kalibrasyon.md).
// Düzeltilmiş sıcaklık = CAL_GAIN x ölçülen + CAL_OFFSET
#define CAL_GAIN 1.000f
#define CAL_OFFSET 0.00f

// ---------- Veri gönderme ----------
// Bluetooth adı. Telefonda veya pildeki dizüstü bilgisayarda bu adla görünür.
#define BT_NAME "Atesolcer-Egitim"
// 1 = Bluetooth açık, 0 = kapalı.
#define BT_ON 1
// Seri port hızı (baud). Seri monitör aynı sayıyı kullanır.
#define SERIAL_BAUD 115200

# 0.4 · ESP32'ye ilk program

EĞİTİM MODELİ – TANI İÇİN DEĞİL

ESP32: Wi-Fi ve Bluetooth içeren küçük bir bilgisayar kartı. Bu depoda her cihaz modelinin beynidir. Kart adı: ESP32 DevKit V1 (C-P01).

Bu derste kart USB ile bilgisayara bağlanır. Bu derste kart vücuda bağlanmaz.

> UYARI (her vücut modülü için kural): Program yüklerken sensörler ve elektrotlar vücuttan ayrıdır. Vücuda bağlıyken USB kablosu bilgisayara takılı olmaz. (PLAN.md B1 kural 2, F8 K3.)

## Kavramlar

- **Firmware** (gömülü yazılım): kartın içinde çalışan program.
- **PlatformIO**: firmware'i derleyen ve karta yükleyen araç. VS Code (ücretsiz kod düzenleyici) içinde eklenti olarak çalışır.
- **Derlemek**: insanın yazdığı kodu kartın anladığı makine koduna çevirmek.
- **GPIO** (genel amaçlı giriş/çıkış): kartın bacaklarından biri. Program bu bacağı açar, kapatır veya okur.
- **ADC** (analogdan sayısala çevirici): bacaktaki voltajı sayıya çeviren devre. ESP32'de 0–3,3 V, 0–4095 sayısına karşılık gelir.
- **Seri port**: kart ile bilgisayar arasında USB üstünden yazı gönderen kanal.

## YAP 1: araçları kur

GEREKENLER
- bilgisayar (Windows, macOS veya Linux), internet
- ESP32 DevKit V1 (C-P01), veri taşıyan USB kablo (C-P02)
- süre: 30–45 dakika

1. `code.visualstudio.com` adresinden VS Code'u indir ve kur.
2. VS Code'u aç.
3. Sol çubukta dört kareli "Extensions" (Eklentiler) simgesine tıkla.
4. Arama kutusuna `PlatformIO IDE` yaz.
5. "PlatformIO IDE" eklentisinde "Install" düğmesine tıkla.
6. Kurulum bitince VS Code'u kapat ve yeniden aç.

BAŞARI KONTROLÜ
- Sol çubukta karınca başı şeklinde PlatformIO simgesi görünür.

OLMAZSA
1. İnternet bağlantını kontrol et. PlatformIO ilk açılışta paket indirir.
2. Alttaki durum çubuğunda kurulum mesajı varsa bitmesini bekle.

## YAP 2: depoyu indir ve projeyi aç

1. Bu deponun GitHub sayfasında yeşil "Code" düğmesine tıkla.
2. "Download ZIP" seçeneğine tıkla.
3. ZIP dosyasını bir klasöre çıkar.
4. VS Code'da "File > Open Folder" seç.
5. `firmware/m00-ilk-program` klasörünü seç ve aç.

BAŞARI KONTROLÜ
- Sol tarafta `platformio.ini`, `include/config.h` ve `src/main.cpp` görünür.

## YAP 3: devreyi kur

> UYARI: Devreyi kurarken USB kablosu takılı olmasın.

1. ESP32'yi breadboard'un ortasındaki kanalın iki yanına tak.
2. 10 kΩ potansiyometrenin (C-P13: döndürünce direnci değişen ayarlı direnç) üç bacağını breadboard'a tak.
3. Bir dış bacağı ESP32'nin `3V3` bacağına bağla.
4. Diğer dış bacağı ESP32'nin `GND` (toprak: devrenin eksi ucu) bacağına bağla.
5. Orta bacağı ESP32'nin `D34` (GPIO 34) bacağına bağla.

Kablo tablosu: `hardware/m00-temel-beceriler/wiring.md`.

BAŞARI KONTROLÜ
- Multimetre süreklilik testinde her kablo öter.

## YAP 4: programı yükle

1. USB kablosunu karta ve bilgisayara tak.
2. VS Code'un altındaki mavi çubukta sağ ok (→) simgesine tıkla. Adı "Upload".
3. PlatformIO programı derler ve karta yükler. İlk seferde birkaç dakika sürer.
4. "SUCCESS" yazısını bekle.
5. Alttaki çubukta fiş simgesine tıkla. Adı "Serial Monitor".

BAŞARI KONTROLÜ
- Karttaki mavi LED saniyede bir yanıp söner.
- Seri monitörde her satırda üç sayı görünür: zaman, ham değer, voltaj.
- Potansiyometreyi çevirince voltaj 0,00 ile yaklaşık 3,30 arasında değişir.

OLMAZSA
1. "Connecting..." yazısında takılırsa karttaki `BOOT` düğmesini basılı tut. "Writing" yazısı görünce bırak.
2. Port bulunamazsa başka bir USB kablosu dene. Bazı kablolar sadece şarj eder, veri taşımaz.
3. Windows port görmüyorsa kartın USB çipinin sürücüsünü kur (CP210x veya CH340; kartın üstündeki çip adına bak).
4. Voltaj hep 0 ise orta bacak kablosunu kontrol et.

NEDEN
- Bu program her modülün iskeletidir: sabit hızla ölç (örnekleme), sonucu gönder, ekranda göster.
- `SAMPLE_HZ` örnekleme frekansıdır. Ders 0.6'da bu kavram açıklanır.

## YAP 5: config.h ile oyna

1. `include/config.h` dosyasını aç.
2. `BLINK_MS` değerini `500` yerine `100` yap.
3. Dosyayı kaydet. Programı yeniden yükle.

BAŞARI KONTROLÜ
- LED daha hızlı yanıp söner.

NEDEN
- Bu depoda okuyucu kodu değiştirmez. Sadece `config.h` içindeki sayıları değiştirir (PLAN.md E2).

## Kendini sına

1. Firmware nedir?
2. ESP32'nin ADC'si 3,3 V için hangi sayıyı verir?
3. Ham değer 2048 ise voltaj yaklaşık kaçtır?
4. Program yüklenirken neden sensör vücuttan ayrı olmalıdır?
5. `SAMPLE_HZ = 50` ne demektir?

Cevap anahtarı
1. Kartın içinde çalışan programdır.
2. 4095.
3. 2048 × 3,3 / 4095 ≈ 1,65 V.
4. USB kablosu bilgisayarı ve dolayısıyla şebekeyi devreye bağlar. Arızada akım vücuda ulaşabilir.
5. Kart saniyede 50 ölçüm alır.

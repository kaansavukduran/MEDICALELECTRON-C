# 0.5 · Python kurulumu ve ilk grafik

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Python: bu depoda sinyalleri işlemek ve simülasyon yapmak için kullanılan programlama dili. Kodu sen yazmazsın. Hazır notebook dosyalarını çalıştırırsın.

## Kavramlar

- **Paket**: Python'a yeni yetenek ekleyen hazır kod. Bu depoda: numpy (sayı dizileri), scipy (filtre ve bilimsel hesap), matplotlib (grafik), jupyterlab (notebook programı).
- **Notebook** (`.ipynb`): kod hücreleri ve açıklama hücreleri olan dosya. Her hücre tek tek çalışır.
- **Terminal**: bilgisayara yazıyla komut verdiğin pencere.

## YAP 1: Python'u kur

GEREKENLER
- bilgisayar, internet
- süre: 20 dakika

1. `python.org/downloads` adresini aç.
2. En yeni Python 3 sürümünü indir.
3. Windows'ta kurulumun ilk ekranında "Add python.exe to PATH" kutusunu işaretle.
4. "Install Now" düğmesine tıkla.
5. Kurulum bitince bir terminal aç. Windows'ta Başlat menüsünde `cmd` yaz. macOS'ta "Terminal" uygulamasını aç.
6. Şu komutu yaz ve Enter'a bas: `python --version`

BAŞARI KONTROLÜ
- Terminal `Python 3.` ile başlayan bir sürüm yazar.

OLMAZSA
1. macOS ve Linux'ta `python3 --version` komutunu dene. Bu durumda aşağıdaki komutlarda `python` yerine `python3` yaz.
2. Windows'ta "bulunamadı" hatası çıkarsa kurulumu yeniden çalıştır. "Add to PATH" kutusunu işaretle.

## YAP 2: paketleri kur

1. Terminalde depo klasörüne git. Örnek: `cd Downloads/tibbi-cihaz-atolyesi`
2. Şu komutu yaz: `python -m pip install -r notebooks/requirements.txt`
3. Kurulumun bitmesini bekle.

BAŞARI KONTROLÜ
- Son satırda "Successfully installed" yazar. Kırmızı hata satırı yoktur.

## YAP 3: ilk notebook'u aç

1. Şu komutu yaz: `python -m jupyter lab`
2. Tarayıcıda JupyterLab açılır.
3. Sol tarafta `notebooks` klasörüne çift tıkla.
4. `m00-sinyal.ipynb` dosyasına çift tıkla.
5. Üst menüde "Run > Run All Cells" seç.

BAŞARI KONTROLÜ
- Grafikler görünür.
- Son hücrenin çıktısında `KABUL ÖLÇÜTÜ GEÇTİ` yazar.

OLMAZSA
1. `ModuleNotFoundError` hatası paket eksik demektir. YAP 2'yi yeniden yap.
2. Tarayıcı açılmazsa terminaldeki `http://localhost:8888/...` adresini kopyala ve tarayıcıya yapıştır.

NEDEN
- Her modülde gerçek veya örnek sinyal bu yolla işlenir. Notebook'ta gördüğün hesap, sitedeki simülatörde ve ESP32 kodunda aynıdır.

## Donanımsız yol

Python kurmak istemezsen sitedeki "Sinyal laboratuvarı" simülatörünü kullan. Simülatör aynı sinyali ve aynı filtreleri tarayıcıda çalıştırır (PLAN.md E7).

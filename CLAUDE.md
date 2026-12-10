# CLAUDE.md · Tıbbi Cihaz Atölyesi · Claude Code kuralları

Bu dosya Claude Code için çalışma kurallarıdır. Tam plan `PLAN.md` içindedir. Çelişki olursa `PLAN.md` geçerlidir.

## 1. Proje

- Ad: Tıbbi Cihaz Atölyesi.
- Hedef okuyucu: elektronik ve kodlama bilgisi sıfır olan, tıbba ilgili bir yetişkin. Okuyucunun yanında öğretmen yoktur (PLAN.md E6).
- Amaç: hastane cihazlarının çalışma ilkesini güvenli eğitim modelleri yaparak öğretmek.
- Bu depodaki hiçbir model tıbbi cihaz değildir. Modeller tanı, tedavi veya izleme için kullanılmaz.
- Çalışma biçimi: modüller sırayla yapılır. Her modül bitince sürüm yükselir, commit atılır ve yayınlanır. Kullanıcı 2026-12-10'da planın sonuna kadar sormadan devam edilmesini istedi (PLAN.md F9).

## 2. Değişmez kural

Bölüm B kararlarını ve B1 güvenlik kurallarını değiştirme. Değiştirmen gerekirse önce kullanıcıya sor. Yorum notları PLAN.md F8'de, karar kaydı F9'dadır.

## 3. Güvenlik kuralları (PLAN.md B1, değişmez)

1. Vücuda dokunan her devre sadece pil ile çalışır. Pil en çok 2 adet 18650 veya 4 adet AA olur.
2. Vücuda bağlıyken USB kablosu bilgisayara takılı olmaz. Veri Bluetooth veya Wi-Fi ile gider. Alternatif: dizüstü bilgisayar prizden çıkarılmış ve pilde olur.
3. Vücuda elektrik akımı veya enerji veren hiçbir model yapılmaz. Örnek: şok, elektrikle uyarım, ısıtma, lazer. (Yorum K1: sensörün kendi düşük güçlü ölçüm ışığı bu kapsamda değildir. Yorum K4: EKG ön ucunun RLD ve elektrot denetim ölçüm akımı bu kapsamda değildir.)
4. İyonlaştırıcı radyasyon (röntgen, radyoaktif kaynak) kullanılmaz. Bu cihazlar simülasyon veya görünür ışık modeli ile öğrenilir.
5. Ventilatör ve pompa modelleri sadece test balonu ve su ile çalışır. İnsana bağlanmaz.
6. Tansiyon modelinde manşon basıncı yazılımla 200 mmHg, mekanik emniyet valfiyle 250 mmHg üstüne çıkamaz. Ölçüm 60 saniyeden uzun sürmez.
7. Modelin sonucu ile kendine veya başkasına tanı koyulmaz. Her ekranda "EĞİTİM MODELİ – TANI İÇİN DEĞİL" yazısı olur.
8. Yüksek voltaj (60 V DC üstü) kullanan tek modül Ultrason II'dir. Bu modül isteğe bağlıdır ve kapalı kutu içinde çalışır.

## 4. Yazım kuralları (PLAN.md Bölüm A)

1. Rehber dili Türkçe. ASD-STE100 tarzı yaz.
   - Talimat cümlesi en çok 20 sözcük. Açıklama cümlesi en çok 25 sözcük.
   - Bir cümlede bir talimat. Etken çatı kullan.
   - Deyim, mecaz, şaka ve emoji kullanma.
   - Aynı şey için her yerde aynı terimi kullan.
2. Her teknik terimi ve kısaltmayı ilk kullanımda tanımla.
3. Her modül şu bölümlerden oluşur: a. KLİNİKTE, b. FİZİK VE FİZYOLOJİ, c. GERÇEK CİHAZIN ANATOMİSİ, d. YAP, e. KOD, f. GERÇEK CİHAZLA FARK, g. STANDART VE MEVZUAT, h. KENDİNİ SINA (5 soru + cevap).
4. YAP bölümündeki her adım: `GEREKENLER` > numaralı adımlar > `BAŞARI KONTROLÜ` > `OLMAZSA` > `NEDEN`.
5. Güvenlik uyarısını ilgili adımın başına koy.
6. Fiyat, link, standart sürümü ve stok bilgisi uydurma. Emin değilsen `DOĞRULANMADI` yaz. Kendi önerini `ÖNERİ` ile işaretle.
7. Açık veri kullanınca lisansı `data/<ad>/LICENSE.md` dosyasına yaz.
8. Claude Code donanımı ölçemez. Donanım ölçütünü "OKUYUCU DOĞRULAMASI BEKLİYOR" olarak işaretle.

## 5. Teknik kurallar (PLAN.md F3, F4)

- Firmware: PlatformIO + Arduino framework, `board = esp32doit-devkit-v1`, klasör `firmware/m<NN>-<ad>/`. Okuyucu sadece `include/config.h` sayılarını değiştirir.
- Analiz: Python (numpy, scipy, matplotlib), `notebooks/m<NN>-<ad>.ipynb`. Notebook baştan sona hatasız çalışır.
- Figür: `anatomy` kiti (`visuals/kit/`, MIT lisansı). Üretim betikleri `visuals/src/`. Figürler izometrik, katı ve etkileşimlidir. Fare parçanın üstüne gelince ad ve görev görünür.
- 3B: ana arayüz Three.js ile 3B sanal hastanedir (`site/app/`: `hospital.js` odalar, `devices.js` cihazlar ve parçalar, `main.js` sahne). Her cihaz parçalara ayrılır. Her ekran "EĞİTİM MODELİ – TANI İÇİN DEĞİL" gösterir.
- Yapım atölyesi: `site/yap.html` (motor `site/app/yap.js`, veri `site/app/kits.js`). Her modül yazılınca o modülün kiti kesinleşir: parça, kod, `step` (birleştirme adımı), `warn` (güvenlik uyarısı). `durum: "oneri"` kaldırılır.
- Parça kodu: `M<NN>-P<NN>` (modül parçası), `C-P<NN>` (ortak parça). Tek kaynak: `visuals/src/parts.mjs`.
- Site: `node tools/build-site.mjs` komutu `site/` klasörünü üretir. Sayfalar düz HTML'dir. Simülatörler `site/sim/` içinde saf JavaScript'tir.
- Denetim: `node tools/check.mjs` (kod tutarlılığı, bağlantılar), `node tools/smoke.mjs` (Playwright: her sayfa açılır, konsol hatası yok) ve `node tools/physics.mjs` (exploded-3d fizik denetimi: iç içe geçme, havada kalan parça, zemin, denge, ayrılma yolu; `three-mesh-bvh` gerekir). Fizik denetimi hatasız geçmeyen model yayınlanmaz. Denetimi susturmak için `floating` veya `allowOverlap` kullanma; gerçek delik veya esnek kablo için nedeniyle yaz. `node tools/check-models.mjs` simülatör (JS), firmware (C++) ve notebook (Python) hesabını aynı referans tablosuyla karşılaştırır (`site/sim/*-ref.json`). `node tools/camera.mjs` kamera sınırlarını dener: kamera modelin içine girmez, dönme merkezi modelden kaçmaz, uzun dokunmatik ekran tek sütunlu düzeni alır.

## 6. Modül bitirme listesi

1. Değişen dosyaları listele.
2. Kabul ölçütlerini tek tek kontrol et.
3. `pio run` (firmware), notebook'u çalıştır, `node tools/build-site.mjs`, `node tools/check.mjs`, `node tools/check-models.mjs`, `node tools/smoke.mjs`, `node tools/physics.mjs`, `node tools/camera.mjs` çalıştır.
4. README.md modül tablosunda durumu güncelle.
5. Commit at.

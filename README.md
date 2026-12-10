# Tıbbi Cihaz Atölyesi

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu depo hastane cihazlarını sıfırdan, yaparak öğretir. Her cihazın çalışma ilkesini küçük ve güvenli bir eğitim modeliyle kurarsın. Sonra gerçek cihazla farkı ve gerçek üretimin standartlarını öğrenirsin.

Bu depodaki hiçbir model tıbbi cihaz değildir. Modeller tanı, tedavi veya izleme için kullanılmaz.

## Kimin için

- Elektronik ve kodlama bilgisi sıfır olan, tıbba ilgili bir yetişkin için.
- Tüm kod hazırdır. Sen kod yazmazsın. Sen parçaları alırsın, kurarsın ve kodu yüklersin.
- Donanım almadan da öğrenebilirsin. Her cihazın tarayıcı simülatörü vardır.

## Nasıl başlanır

1. Siteyi aç: `https://kaansavukduran.github.io/MEDICALELECTRON-C/`. Site 3B sanal hastanedir.
2. Hastaneyi sürükleyerek döndür. Tekerlekle veya iki parmakla yakınlaştır.
3. Ön sağdaki "Klinik mühendislik atölyesi" odasına tıkla.
4. Bir cihaza tıkla. Cihaz döner tabla üstünde tek başına açılır.
5. "Parçala" kaydırıcısını sağa çek. Parçalar ayrılır. Bir parçaya tıkla. Adı ve görevi görünür.
6. Cihaz panelindeki "Eğitim modelini parça parça kur (3B)" bağlantısına tıkla. Yapım atölyesi açılır.
7. Yapım atölyesinde "Adım adım kur" düğmesine bas. Model sıfırdan, parça parça birleşir. Her adımda ne yapacağın yazar.
8. MODÜL 0 ile başla. Dersleri sırayla izle.
9. Bir modülün kabul ölçütü geçmeden sonrakine geçme.

## Güvenlik kuralları (değişmez)

1. Vücuda dokunan her devre sadece pil ile çalışır.
2. Vücuda bağlıyken USB kablosu bilgisayara takılı olmaz.
3. Vücuda elektrik akımı veya enerji veren hiçbir model yapılmaz.
4. İyonlaştırıcı radyasyon kullanılmaz.
5. Ventilatör ve pompa modelleri sadece test balonu ve su ile çalışır.
6. Tansiyon modelinde basınç yazılımla 200 mmHg, emniyet valfiyle 250 mmHg üstüne çıkamaz. Ölçüm 60 saniyeden uzun sürmez.
7. Modelin sonucu ile tanı koyulmaz.
8. 60 V üstü voltaj sadece isteğe bağlı Ultrason II modülünde, kapalı kutuda kullanılır.

Tam metin: `PLAN.md` B1.

## Modüller

| No | Modül | Oda | Durum |
|---|---|---|---|
| 0 | Temel beceriler ve sinyal işleme | Klinik mühendislik atölyesi | Yazıldı |
| 1 | Dijital ateşölçer | Poliklinik | Yazıldı |
| 2 | Nabız oksimetre | Poliklinik | Bekliyor |
| 3 | EKG | Acil servis | Bekliyor |
| 4 | Elektronik steteskop | Poliklinik | Bekliyor |
| 5 | Otomatik tansiyon aleti | Poliklinik | Bekliyor |
| 6 | Hasta başı monitörü | Yoğun bakım | Bekliyor |
| 7 | Spirometre | Solunum laboratuvarı | Bekliyor |
| 8 | Şırınga pompası | Yoğun bakım | Bekliyor |
| 9 | Ventilatör modeli | Yoğun bakım | Bekliyor |
| 10 | Defibrilatör (yazılım) | Acil servis | Bekliyor |
| 11 | Ultrason | Görüntüleme | Bekliyor |
| 12 | BT, görünür ışıkla | Görüntüleme | Bekliyor |
| 13 | MRI | Görüntüleme | Bekliyor |
| 14 | Nükleer tıp ve PET | Nükleer tıp | Bekliyor |
| 15 | Ameliyathane ve laboratuvar | Ameliyathane, laboratuvar | Bekliyor |
| 16 | Kalite ve mevzuat | Klinik mühendislik atölyesi | Bekliyor |

## Depo yapısı

```
README.md      bu dosya
CLAUDE.md      Claude Code çalışma kuralları
PLAN.md        tam plan, güvenlik kuralları, kararlar
docs/          rehber (her modül bir klasör)
visuals/       izometrik figürler (anatomy kiti) ve üretim betikleri
hardware/      alışveriş listesi (bom.csv) ve kablo tabloları
firmware/      ESP32 programları (PlatformIO)
notebooks/     Python sinyal işleme ve simülasyon
data/          açık veri setleri ve lisansları
dhf/           MODÜL 16 tasarım dosyası
site/          GitHub Pages sitesi (üretilmiş)
tools/         site üretimi ve denetimler
```

## Geliştirici komutları

Node.js 18 veya üstü gerekir.

```
node visuals/src/build-hastane.mjs          Şekil 0, koyu tema
node visuals/src/build-hastane.mjs --light  Şekil 0, açık tema
node tools/build-site.mjs                   site/ klasörünü üretir
node tools/check.mjs                        tutarlılık denetimi
node tools/smoke.mjs                        her sayfayı tarayıcıda açar (Playwright gerekir)
node tools/physics.mjs                      yapım modellerinin fizik denetimi (Playwright ve three-mesh-bvh gerekir)
node tools/camera.mjs                       kamera testi: çok yakınlaştırma ve kaydırmadan sonra model görünür kalır
node tools/check-models.mjs                 hesap denetimi: simülatör, firmware ve notebook aynı sonucu verir
```

## Lisanslar

- Figür kiti: `visuals/kit/` MIT lisansı (`visuals/kit/LICENSE-anatomy-kit`).
- 3B kütüphane: Three.js 0.187.0, `site/vendor/three/` MIT lisansı (`site/vendor/three/LICENSE`).
- Açık veri setleri: her biri kendi `data/<ad>/LICENSE.md` dosyasında.

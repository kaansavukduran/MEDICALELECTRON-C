# Sürüm geçmişi

## 0.3.1 · 2026-12-10

Hata: telefonda yapım atölyesi görünümü bozuluyordu. Kamera modelin içine giriyordu. Mavi sensör kartı titreşen desenle görünüyordu.

- Nedenler:
  1. En yakın kamera uzaklığı çok küçüktü (model yarıçapının 0,35 katı). Dar ve uzun ekranda kamera modelin içine giriyordu.
  2. Kaydırma, dönme merkezini sınırsız taşıyordu. Model ekrandan çıkıyordu.
  3. MLX90614 sensör kartı kutu duvarının içine gömülüydü. Kart ile duvar aynı düzlemdeydi. Bu durum titreşen desen (z-fighting) verir.
  4. Masaüstü görünümündeki telefon, üç sütunlu düzeni alıyordu. 3B alan çok dar ve uzun kalıyordu.
- Düzeltmeler:
  - En yakın kamera uzaklığı ekranın en/boy oranına göre hesaplanır.
  - Dönme merkezi modelin sınır kutusunda kalır. Kutu, ayırma oranıyla büyür. Sanal hastanede de aynı sınır vardır.
  - Sensör kartı duvarın iç yüzüne oturur. Metal göz duvardaki delikten dışarı çıkar.
  - Dikey dokunmatik ekran tek sütunlu düzeni alır.
  - Yeni test: `node tools/camera.mjs`. Test eski kodda 3 hata buldu, yeni kodda geçti.

## 0.3.0 · 2026-12-10

- Yapım atölyesi modelleri exploded-3d skill'in yeni sürümüne yükseltildi.
- Fizik denetimi eklendi: `node tools/physics.mjs`. Denetim beş kuralı ölçer: iç içe geçme, zemin, havada kalan parça, denge ve ayrılma yolu.
- 13 modelin ilk denetiminde 143 hata vardı. Şimdi hata sayısı 0.
- Düzeltmeler:
  - Pil, koruma kartı ve buck kutu tabanının üstüne oturdu.
  - Ekranlar kapağın altına düz vidalandı.
  - Kablolar esnek sayıldı.
  - Breadboard kutunun ortasına alındı.
  - Kapak üstündeki parçalar kapaktan önce sökülüyor.
  - Spirometre borusuna iki kelepçe ayağı eklendi.
  - Şırınga gövdesine iki yatak eklendi.
  - Sonar için servo tutucusu eklendi.
  - Test balonu masaya yatırıldı.
- Her parçaya tahmini kütle yazıldı. Denge payı her modelde 2,6 cm veya daha fazla.
- Yayın akışı fizik denetiminden geçmeyen modeli yayınlamaz.

## 0.2.0 · 2026-12-10

- 3B sanal hastane: 9 oda, 25 cihaz, parçalara ayırma.
- Yapım atölyesi: 13 eğitim modeli, renk kodu, adım adım birleştirme.
- GitHub Pages yayını.

## 0.1.0 · 2026-12-10

- Plan, MODÜL 0 (temel beceriler), sinyal laboratuvarı, ilk ESP32 programı.

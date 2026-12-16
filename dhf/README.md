# Tasarım dosyası · eğitim tipi nabız oksimetresi

EĞİTİM MODELİ – TANI İÇİN DEĞİL

**Dosya OX-E01, revizyon 1.** Kapsam, MODÜL 2'nin optik ölçüm zinciridir. Bu dosya bir eğitim örneğidir. Klinik kullanım, klinik performans iddiası ve uygunluk beyanı kapsam dışındadır.

## Kullanım amacı ve ihtiyaç

Bir tıp öğrencisi atımlı ışık sinyalinin nasıl oluştuğunu, mühendislik öğrencisi kırmızı ve kızılötesi kanallardan R oranının nasıl hesaplandığını inceler. Öğretim tezgâhında önce sentetik sinyal kullanılır. Kullanıcı modeli izlem veya tedavi amacıyla kullanmaz.

| İhtiyaç | Tasarım girdisi | Çıktı | Kanıt veya beklenen doğrulama |
|---|---|---|---|
| U1. Ölçülen ve hesaplanan büyüklüğü ayır | G1. Kanalları, nabzı ve eğitim SpO₂ değerini ayırt et | MAX30102, PPG hesaplama, eğitim etiketi | V1. Sentetik dalgada iki kanalı ve R'yi göster. |
| U2. Okunamayan sinyali tanı | G2. Zayıf ve düz sinyalde güvenilir sayı gösterme | Kalite kontrolü ve durum mesajı | V2. Prob yok ve hareket senaryolarının çıktılarını kaydet. |
| U3. Elektriksel bağlantıyı güvenle yönet | G3. Temasta yalnız pil ve kablosuz aktarım | Besleme ve veri yolu bağlantı rehberi | V3. USB çıkarma görevini bağımsız gözlemciye göster. |
| U4. Deneyi tekrarla | G4. Örnekleme hızını, kartı ve yazılım sürümünü kaydet | Firmware, simülatör, CSV ve notebook | V4. Aynı kayıt ve sürümle ölçümleri yeniden hesapla. |

## Dosya bölümleri

- [Risk yönetim kaydı](riskler.md)
- [Doğrulama ve kalite planı](dogrulama.md)
- [Klinik değerlendirme, mevzuat ve meslekler](mevzuat.md)

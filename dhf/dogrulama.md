# Doğrulama, yazılım ve üretim · OX-E01

EĞİTİM MODELİ – TANI İÇİN DEĞİL

| Test | Yöntem ve kabul | Kanıt durumu |
|---|---|---|
| V1 · hesap | Bilinen sentetik frekanstan nabız ve iki kanaldan R üret. Notebook ve simülatörün referans farkını yaz. | Mevcut otomatik model denetimi ve MODÜL 2 notebook'u hesap kanıtıdır. |
| V2 · geçersiz girdi | Düz, doygun, hareketli, düşük genlikli ve bağlantısı kopmuş girişte sayının ve durumun davranışını kaydet. Tutulmayan gereksinim için hata aç. | Tam arıza matrisi ve fiziksel prob testi açık. |
| V3 · besleme | Kurulum yapan kişi, temastan önce USB'yi ayırır. Bağımsız gözlemci güç ve veri yolunu izler. | Gözlem ve elektriksel ölçüm açık. |
| V4 · tekrar | Aynı giriş, sürüm ve örnekleme hızıyla R ve nabız sonuçlarını tekrar üret. Eksik kayıtları ayrı say. | Sentetik karşılaştırma var. Gerçek tezgâh serisi açık. |
| V5 · donanım | Kutu, polarite, akım koruma ve kablo sabitlemesini çizimle karşılaştır. | Üretilmiş numune incelemesi açık. |
| V6 · kullanılabilirlik | Tıp öğrencisi sinyal kalitesini açıklar. Mühendislik öğrencisi probu ve gücü bağlar. Kritik hataları, süreyi ve düzeltmeyi kaydet. | Kullanıcı oturumu açık. |
| V7 · veri | CSV şemasında kimlik alanı bulunmadığını ve ders dışı verilerin dışa aktarılmadığını incele. | Kayıt incelemesi planlandı. |

## IEC 62304 ve değişiklik kaydı

Zincir, sensör edinimi → örnekleme → filtre → atım ve R → gösterim ve kayıt adımlarından oluşur. Yazılım güvenlik sınıfı amaçlanan kullanım ve zarar analiziyle gerekçelendirilir. Ders örneğine bir klinik sınıf atanmamıştır. Algoritma değişikliğinde etkilenen risk ve testleri listele. Örneğin R katsayısı değişirse G1, R12–R13 ve V1 yeniden ele alınır. Sürüm, kaynak kod, bağımlılıklar, sorun kaydı ve yeniden üretim komutunu sakla.

## ISO 13485 ve üretim kayıtları

Tedarikçi ve kart revizyonunu kaydet. Girişte pin dizilimini, optik pencereyi ve bileşen kimliğini doğrula. Montajda lehim, kablo sabitlemesi ve optik hizalamayı incele. Ürün ağacı, değişiklik onayı ve test kaydı aynı sürüme bağlanır. Uygunsuzlukta partiyi ayır, kök nedeni ve düzeltici faaliyetin etkinliğini kaydet.

## Elektriksel güvenlik, EMC ve arayüz

IEC 60601-1 için normal ve tek hata koşulları, ayrım, sıcaklık ve mekanik riskler değerlendirilir. IEC 60601-1-2 için bağışıklık ve emisyon testlerinde izlenecek temel performans önceden tanımlanır. IEC 62366-1 kullanım senaryosu ile tasarım girdisini ve gözlenen kullanım hatasını ilişkilendirir. Bu eğitim kaydında akredite laboratuvar sonucu veya uygunluk belgesi bulunmaz.

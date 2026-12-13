# Tıbbi Cihaz Atölyesi

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu depo hastane cihazlarını sıfırdan, yaparak öğretir. Cihazların parçalarını üç boyutlu eğitim modellerinde birleştirirsin. Her parçanın görevini, üretim örneğini ve kullanımda nelere dikkat edileceğini öğrenirsin.

Bu depodaki hiçbir model tıbbi cihaz değildir. Modeller tanı, tedavi veya izleme için kullanılmaz.

## Kimin için

- Elektronik ve kodlama bilgisi sıfır olan, tıbba ilgili bir yetişkin için.
- Tüm kod hazırdır. Sen kod yazmazsın. Sen parçaları alırsın, kurarsın ve kodu yüklersin.
- Donanım almadan da öğrenebilirsin. Tüm cihazları tarayıcıda inceleyebilirsin. Seçili derslerde ayrıca elektronik kit ve sayısal simülasyon vardır.

## 3.0.0 ile sanal hastanede öğrenme

90 kullanım ve atölye dersindeki 613 adım boyunca model görünür kalır. [Oksimetrede](https://kaansavukduran.github.io/MEDICALELECTRON-C/cihaz/oksimetre.html#kullanim) parmağın konumunu incele, sinyali zayıflat ve dalgayı karşılaştır. Manşet ve spirometre derslerinde de ölçümü etkileyen durumları etkileşimli şemayla görebilirsin. [İçerik incelemesi](docs/klinik-inceleme.md) hangi örneklerin uzman değerlendirmesi beklediğini açıklar.

[Burun kanülünü](https://kaansavukduran.github.io/MEDICALELECTRON-C/cihaz/konsantrator.html#kullanim) yana çevirip hortumun kulak üzerinden nasıl döndüğünü incele. [EKG örneğinde](https://kaansavukduran.github.io/MEDICALELECTRON-C/cihaz/ekg.html#kullanim) her elektrotun kablosunu ayrı bir sokete kadar takip edebilirsin. Renkler çizgileri ayırt etmek içindir. Bu örnek elektrot yerleşim kılavuzu değildir.

Her cihazın **Kullanım** sekmesi hareketli bir örnekle başlar. [Manşetin üst kolu nasıl sardığını](https://kaansavukduran.github.io/MEDICALELECTRON-C/cihaz/tansiyon.html#kullanim) veya [BT masasının hareketini](https://kaansavukduran.github.io/MEDICALELECTRON-C/cihaz/bt.html#kullanim) incele. Modeli sürükleyerek döndürebilir, animasyonu duraklatabilir, çubukla geri sarabilir ve **Tekrar** ile baştan izleyebilirsin. Hareketi azaltma tercihin açıksa son poz görünür. **Sonraki adım** ile parçaların görevlerine geçersin.

Konumlar ve hareketler şematiktir. Bazı örnekler yalnızca dış arayüzü veya odadaki yerleşimi gösterir. Tezgâh araçları için görevli ile çalışma yüzeyini görürsün. Bu sahneler klinik uygulama eğitiminin yerini tutmaz.

## Her katta 9 oda, toplam 36 oda

[Kat planında](https://kaansavukduran.github.io/MEDICALELECTRON-C/harita.html) odaları bul. [Kullanım derslerinde](https://kaansavukduran.github.io/MEDICALELECTRON-C/kullanim.html) cihaz, bölüm, kat veya kullanım alanı ara. Örneğin `3. kat diyaliz` yaz.

| Kat | Odalar | Hastane cihazı |
| --- | --- | ---: |
| [Giriş](https://kaansavukduran.github.io/MEDICALELECTRON-C/#kat-0) | Elektronik atölyesi dahil ilk dokuz oda | 22 |
| [1. kat](https://kaansavukduran.github.io/MEDICALELECTRON-C/#kat-1) | Muayene, temel ölçüm, hava yolu, solunum desteği, kardiyoloji, efor testi, nöroloji, uyku laboratuvarı, dermatoloji | 20 |
| [2. kat](https://kaansavukduran.github.io/MEDICALELECTRON-C/#kat-2) | Kritik bakım, ECMO ünitesi, röntgen, mamografi, girişimsel görüntüleme, mikroskopi, klinik analiz, sterilizasyon, mikrocerrahi | 18 |
| [3. kat](https://kaansavukduran.github.io/MEDICALELECTRON-C/#kat-3) | Yenidoğan, kadın doğum, diyaliz, cerrahi donanım, diş hekimliği, göz, KBB, fizik tedavi, estetik ve plastik cerrahi | 26 |

86 hastane cihazı ve dört atölye aracı için toplam 90 ders var. Üst katlardaki 64 cihazın 264 parçası işlevsel alt sistemleri temsil eder. Küçük araçlar odada görülebilmeleri için büyütülmüştür. Ölçüler, bağlantılar, malzemeler ve ekran izleri şematiktir. Bunlar üretici tarafından doğrulanmış montaj veya klinik kullanım talimatı değildir. Gerçek cihazlarda üreticinin güncel kılavuzu, kurum protokolleri ve yetkili eğitim esas alınır.

[Estetik ve plastik cerrahi odasını aç](https://kaansavukduran.github.io/MEDICALELECTRON-C/#oda-estetik). Cerrahi lup, baş lambası, dijital kumpas ve 3B yüz tarayıcıdan birini seç. **Parçalar** bölümünde bir parça seçince önce görevini öğrenirsin. **İleri** ile tek tek bağlantı, üretim ve kontrol konularını incele. Turun sonunda sıradaki parçaya geç. Seçili cihazların ilk parçasında **Şemada dene** ile bir koşulu değiştirip etkisini izle.

## Nasıl başlanır

1. [Sanal hastanede](https://kaansavukduran.github.io/MEDICALELECTRON-C/) oda adına dokun. Oda yakınlaşınca cihazı veya üstündeki adı seç. Cihazı sürükleyerek döndürebilirsin. Soldaki okla odaya dön.
2. Sıfırdan ilerlemek için hastane ekranındaki **Birlikte kur** bağlantısını aç. Boş numune kabını üç adımda tanı.
3. **Birlikte kur** ile sıradaki parçanın yerini gör. Modelde parçaya veya **+** işaretine dokun. Yerleşen parçanın bağlantısını ve üretim örneğini incele. **Sonraki adım** ile parçaları sırayla ekle. **Malzeme** sekmesinden parça kartına bakıp kaldığın adıma dön.
4. **Kullanıma geç** ile cihazın hangi ortamda ne işe yaradığını karşılaştır. Adımlarda ilgili parçayı model üzerinde bul.
5. **Örneği gör** ile kullanım sırasında karşılaşılabilecek bir durumu ve açıklamasını oku. **Özet** adımından **Sıradaki ders** ile devam et.
6. Yalnızca kullanım çalışmak için [Kullanım dersleri](https://kaansavukduran.github.io/MEDICALELECTRON-C/kullanim.html) sayfasından başla. Elektronik atölyesi ayrı bir dizidir.

Telefonda uzun içerikler ekran boyuna göre sayfalara ayrılır. **Devam** aynı adımın kalanını gösterir. **Sonraki adım** derste ilerletir. Parça kartındaki **Liste** ile geldiğin sayfaya, **Montaja dön** veya **Kullanıma dön** ile kaldığın derse dönersin. Renk ve etiket ayarları 3B modelin tam ekran görünümündedir.

**Dersi bul ve sürdür**

- Kullanım derslerinde cihaz adı veya kullanım alanı ara. Örneğin `yogun bakim` yazınca yoğun bakımda kullanılan cihazları görürsün. Montaj kitlerini de ad veya modül numarasıyla arayabilirsin.
- Telefon ekranındaki **Parçaları ayır** ile modeli aç. **Birleştir** ile kapat. Sabit parçanın adımında ayırma düğmesi devre dışı kalır.
- Sol üstteki ok, derse geldiğin cihazı veya arama sonuçlarını açar. Hastane girişindeki **Devam et** son çalıştığın adımı ve bölümü açar.
- Uygulama her cihazın kullanım ve montaj adımını ayrı ayrı, yerleştirilen parçaları ve sonuna kadar okunan dersleri bu tarayıcıda saklar. Konum başka bir cihaza aktarılmaz. Tarayıcının site verilerini temizlersen bu kayıt silinir. Depolama kapalıysa dersler çalışır, girişte devam bağlantısı görünmez.

- **Parçalar** bölümünde bir parça seçince görevi, üretim örneği, kalite kontrolü ve bağlantıları sırayla gösterilir. Model klavye odağındayken E parçaları ayırır, R görünümü sıfırlar.
- [Ölçümün sınırları](https://kaansavukduran.github.io/MEDICALELECTRON-C/olcum.html) sayfasında sensör verisi ve hesaplanan sonuç arasındaki ilişkiyi dört örnekte incele. Derslerin tamamlanması klinik yetkinlik belgesi sağlamaz.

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
| 2 | Nabız oksimetre | Poliklinik | Yazıldı |
| 3 | EKG | Acil servis | Yazıldı |
| 4 | Elektronik steteskop | Poliklinik | Yazıldı |
| 5 | Otomatik tansiyon aleti | Poliklinik | Yazıldı |
| 6 | Hasta başı monitörü | Yoğun bakım | Yazıldı |
| 7 | Spirometre | Solunum laboratuvarı | Yazıldı |
| 8 | Şırınga pompası | Yoğun bakım | Dersler ve simülatör hazır; su deneyi okuyucuya ait |
| 9 | Ventilatör modeli | Yoğun bakım | Ders ve simülasyon hazır; balon deneyi okuyucuya ait |
| 10 | Defibrilatör (yazılım) | Acil servis | Sekiz gerçek VFDB kaydı ve hata raporu hazır |
| 11 | Ultrason | Görüntüleme | Havada tarama ve simülatör hazır |
| 12 | BT, görünür ışıkla | Görüntüleme | Optik tarama, sinogram ve kesit hazır |
| 13 | MRI | Görüntüleme | T1/T2 ve k-uzayı simülasyonu hazır |
| 14 | Nükleer tıp ve PET | Nükleer tıp | Gama kamera ve PET simülasyonu hazır |
| 15 | Ameliyathane ve laboratuvar | Ameliyathane, laboratuvar | Üç masa dersi ve ısı deneyi hazır |
| 16 | Kalite ve mevzuat | Klinik mühendislik atölyesi | 17 risk ve yedi test içeren örnek dosya hazır |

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

### Manken ve animasyon

Blender 4.3 ile yüz, saç ve giysi yüzeylerini üretmek için `blender -b --factory-startup -P tools/blender/patient.py` çalıştır. Web uygulaması üretilmiş geometriyi kullanır. Esnek hatlarda uçların konumu her karede belirlenir. Serbest kıvrım, hat uzunluğu sabit kalacak biçimde hesaplanır. Bu yöntem malzeme, kuvvet veya akış simülasyonu yapmaz.

Tam `tools/physics.mjs` çalışması montaj denetiminden önce kullanım sahnelerini de tarar. 20 kablolu sahne ve 11 ek temas sahnesi için hareket boyunca 121 konum örneklenir. Hat yarıçapı, manken yüzeyleri, kablolar arası uzaklık ve uzunluk değişimi kontrol edilir. Tek bir sahneyi incelemek ve altı kullanım örneğini Blender'a aktarmak için proje kökünde `three` ve `three-mesh-bvh` kurulu olmalıdır.

```sh
node tools/check-sequences.mjs
node tools/check-cables.mjs konsantrator
node tools/blender/bake.mjs /tmp/lesson.json
blender -b --factory-startup -P tools/blender/lesson.py -- /tmp/lesson.json /tmp/lesson.blend
```

Blender dosyası dört gösterge görselini kendi içinde saklar. Görselleri yenilemek için Playwright ve Chromium kurulu olmalı. `site/` dizinini yerelde sunarken `node tools/blender/screens.mjs http://127.0.0.1:8000/` komutuna o sunucunun adresini ver ve aktarımı tekrarla.

## Lisanslar

- Figür kiti: `visuals/kit/` MIT lisansı (`visuals/kit/LICENSE-anatomy-kit`).
- 3B kütüphane: Three.js 0.187.0, `site/vendor/three/` MIT lisansı (`site/vendor/three/LICENSE`).
- Açık veri setleri: her biri kendi `data/<ad>/LICENSE.md` dosyasında.

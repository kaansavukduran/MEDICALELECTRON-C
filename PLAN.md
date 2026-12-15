# Tıbbi Cihaz Atölyesi · Yaparak Öğrenme · Claude Code İçin Aşamalı Plan

Bu dosya Claude Code için bir iş planıdır. Claude Code bu plana göre bir GitHub deposu kurar. Depo, hastane cihazlarını sıfırdan, yaparak öğretir.

Amaç: her cihazın çalışma ilkesini küçük, güvenli bir eğitim modeli yaparak öğrenmek. Sonra gerçek cihazla farkı ve gerçek üretim için gereken standartları öğrenmek.

Bu depodaki hiçbir model tıbbi cihaz değildir. Modeller tanı, tedavi veya izleme için kullanılmaz.

Kullanım:

1. Yeni bir boş GitHub deposu aç. Örnek ad: `tibbi-cihaz-atolyesi`.
2. Bu dosyayı depoya `PLAN.md` adıyla koy.
3. Claude Code'a önce "BÖLÜM A · Ana prompt" metnini gönder.
4. Sonra modülleri sırayla gönder: "MODÜL N'i yap. PLAN.md tanımına uy."
5. Bir modülün kabul ölçütleri geçmeden sonrakine geçme.

---

## 3B STANDARDI (2026-12-10, kullanıcı kararı; bütün 3B işler için geçerlidir)

Bu bölüm planın geri kalanından önce okunur. 3B veya döndürülebilir görsel üreten her adım bu kurallara uyar.

1. Her 3B model, her döndürülebilir görsel ve her "parçaları göster" işi `exploded-3d-q` skill ile yapılır (`.claude/skills/exploded-3d-q`).
2. Her parçada `make` alanı olur: kendin yap / hazırı uyarla / hazır al (`diy` / `mod` / `buy`), malzeme, araç, adımlar, doğru oldu mu testi, piyasadaki adı, satıcı türü, nasıl bağlanır ve güvenlik.
3. Sayfada üç sekme olur: Parça, Malzeme listesi, Montaj sırası.
4. Montaj sırası sekmesi, o modülün rehberindeki YAP adımlarıyla aynı sırada olur.
5. `anatomy` skill sadece düz, sabit açılı SVG figür için kalır. 3B istenen yerde anatomy kullanılmaz.
6. Mağaza adı, fiyat ve bağlantı uydurulmaz (skill `references/making.md`). Satıcı türü yazılır.
7. `floating` veya `allowOverlap` sadece gerçek delik, geçme veya serbest nesne için, nedeniyle yazılır. Denetimi susturmak için kullanılmaz.

Kabul ölçütleri (her 3B sayfa için; `node tools/physics.mjs`):

- audit hatası 0 (fizik: iç içe geçme, havada parça, zemin, denge, ayrılma yolu),
- içerik hatası 0 (make ve source alanları),
- konsol hatası 0,
- 7 ekran görüntüsü denetlendi (kartta boş bölüm yok, telefonda yatay taşma yok).

Denetimden geçmeyen model yayınlanmaz.

3B sayfalar:

| Sayfa | Ne gösterir | Durum |
|---|---|---|
| `site/yap/m00.html` … `site/yap/m15.html` (13 kit) | eğitim modelinin parçaları, malzeme listesi, montaj sırası | revize edildi: 139504d (m00), 3b0bf4c (m01), 04c336a (m02), 2d5a7d5 (m03), d13a7bd (m04), e967baf (m05), ec09851 (m07), 3f71818 (m08), 87f274f (m09), f8fff0f (m10), 3847bb1 (m11), 845e71f (m12), e53b0a4 (m15) |
| `site/cihaz/<id>.html` (25 hastane cihazı) | gerçek cihazın parçaları; evde yapılamayan parçanın nedeni ve eğitim modelindeki karşılığı | revize edildi: 03c0be7 (yapı + ateşölçer); diğer cihazlar: anestezi e081bd4, ateşölçer 460a270, defibrilatör d393beb, EKG 7525230, elektrokoter b687a5a, endoskop 0d0090d, gama kamera 0866113, havya 2446c9c, monitör 229bc3c, oksimetre a97ce57, otoklav 2f6f27f, pompa 6a8b311, tansiyon 30cd1a3, ultrason 16586cb, ventilatör 3d6115c; ölçek düzeltmesi 2256f8c |
| `site/index.html` (sanal hastane) | gezinme sahnesi: odalar ve cihazlar. Cihazın parçaları `site/cihaz/<id>.html` sayfasında açılır | gezinme sahnesi olarak kalır |
| `site/harita.html`, `visuals/00-hastane*.html` | düz izometrik kat planı | anatomy (düz SVG) olarak kalır |

---

## BÖLÜM A · Ana prompt (ilk mesaj)

```text
Bu depoda bir öğrenme rehberi ve yazılım projesi kuracaksın: "Tıbbi Cihaz Atölyesi".
Hedef okuyucu: elektronik ve kodlama bilgisi sıfır olan, tıbba ilgili bir yetişkin.
Amaç: hastane cihazlarının çalışma ilkesini güvenli eğitim modelleri yaparak öğretmek.
PLAN.md dosyasını oku. BÖLÜM B'deki güvenlik kurallarını ve sabit kararları değiştirme. Değiştirmen gerekirse önce bana sor.

Kurallar:
1. Rehber dili Türkçe. ASD-STE100 tarzı yaz: kısa cümle, bir cümlede bir talimat, edilgen yok, deyim yok, emoji yok.
2. Her teknik terimi ve kısaltmayı ilk kullanımda tanımla.
3. Her modül şu bölümlerden oluşsun:
   a. KLİNİKTE: cihaz hastanede ne için, kim tarafından kullanılır.
   b. FİZİK VE FİZYOLOJİ: çalışma ilkesi, formüllerle ve basit dille.
   c. GERÇEK CİHAZIN ANATOMİSİ: exploded-3d-q ile döndürülebilir, parçalara ayrılan 3B model (`site/cihaz/<id>.html`). Kabul: 3B standardı ölçütleri. Düz, sabit açılı bir figür gerekirse anatomy kullanılır.
   d. YAP: GEREKENLER > numaralı adımlar > BAŞARI KONTROLÜ > OLMAZSA > NEDEN.
   e. KOD: test programı ve sinyal işleme (ESP32 + Python).
   f. GERÇEK CİHAZLA FARK: model nerede yetersiz, gerçek cihaz bunu nasıl çözer.
   g. STANDART VE MEVZUAT: ilgili standart, ne ister, neden ister.
   h. DERS ÖZETİ: dersin ana fikirleri ve okuyucu doğrulaması bekleyen ölçütler (soru yok; F9, 2026-12-15).
4. Güvenlik uyarısını ilgili adımın başına koy.
5. Fiyat, link, standart sürümü ve stok bilgisi uydurma. Emin değilsen "DOĞRULANMADI" yaz.
6. Donanım kodu: PlatformIO + Arduino framework, ESP32. Analiz ve simülasyon: Python (numpy, scipy, matplotlib), Jupyter notebook.
7. Gerçek sinyal yoksa, PhysioNet gibi açık veri setlerinden örnek sinyal kullan. Veri lisansını yaz.
8. Her modülün sonunda: değişen dosyaları listele, kabul ölçütlerini kontrol et, commit at.

Şimdi sadece MODÜL 0'ı yap.
```

---

## BÖLÜM B · Sabit kurallar ve kararlar

### B1. Güvenlik kuralları (değişmez)

1. Vücuda dokunan her devre sadece pil ile çalışır. Pil en çok 2 adet 18650 veya 4 adet AA olur.
2. Vücuda bağlıyken USB kablosu bilgisayara takılı olmaz. Veri Bluetooth veya Wi-Fi ile gider. Alternatif: dizüstü bilgisayar prizden çıkarılmış ve pilde olur.
3. Vücuda elektrik akımı veya enerji veren hiçbir model yapılmaz. Örnek: şok, elektrikle uyarım, ısıtma, lazer.
4. İyonlaştırıcı radyasyon (röntgen, radyoaktif kaynak) kullanılmaz. Bu cihazlar simülasyon veya görünür ışık modeli ile öğrenilir.
5. Ventilatör ve pompa modelleri sadece test balonu ve su ile çalışır. İnsana bağlanmaz.
6. Tansiyon modelinde manşon basıncı yazılımla 200 mmHg, mekanik emniyet valfiyle 250 mmHg üstüne çıkamaz. Ölçüm 60 saniyeden uzun sürmez.
7. Modelin sonucu ile kendine veya başkasına tanı koyulmaz. Her ekranda "EĞİTİM MODELİ – TANI İÇİN DEĞİL" yazısı olur.
8. Yüksek voltaj (60 V DC üstü) kullanan tek modül Ultrason II'dir. Bu modül isteğe bağlıdır ve kapalı kutu içinde çalışır.

### B2. Ortak donanım

- ESP32 DevKit V1 (Bluetooth ve Wi-Fi için).
- Pil, pil koruma kartı, buck (voltaj düşürücü).
- Breadboard, jumper kablo, delikli pertinaks.
- Multimetre, havya, lehim seti (örümcek robot rehberindeki lehim dersi kullanılır).
- 1,3" OLED veya 2,8" TFT ekran.

### B3. Depo yapısı

```
README.md
CLAUDE.md
PLAN.md
docs/            (her modül bir klasör: teori, yapım, fark, standart, sınav)
visuals/         (anatomy skill: sadece düz, sabit açılı SVG figürler; 3B işler exploded-3d-q ile site/ içinde)
hardware/        (BOM, kablo tabloları, OpenSCAD kutular, STL)
firmware/        (her modül için PlatformIO projesi)
notebooks/       (Python sinyal işleme, simülasyon)
data/            (açık veri setleri, lisans notlarıyla)
dhf/             (MODÜL 16 için tasarım dosyası)
site/            (GitHub Pages: rehber + 3B modeller)
```

---

## BÖLÜM C · Modüller (sırayla)

Her modülde Claude Code, A3'teki a–h bölümlerini üretir. Aşağıda her modülün içeriği ve kabul ölçütü var.

### MODÜL 0 · Depo ve temel beceriler

- Yap: B3 yapısını kur. `CLAUDE.md` içine Bölüm A kurallarını ve B1 güvenlik kurallarını yaz.
- Temel dersler: elektrik (voltaj, akım, direnç), multimetre, lehim, ESP32'ye ilk program, Python kurulumu, ilk grafik.
- Temel sinyal işleme dersi: örnekleme, gürültü, filtre (alçak geçiren, yüksek geçiren, çentik filtre), FFT (frekans analizi).
- Kabul ölçütü: okuyucu bir sinüs sinyalini Python'da üretir, gürültü ekler, filtreler ve grafiğini çizer.

### MODÜL 1 · Dijital ateşölçer

- Model: MLX90614 kızılötesi sensör + ESP32 + ekran.
- Öğrenilen: kızılötesi ışınım, yayınım katsayısı (emisivite), kalibrasyon.
- Gerçek cihazla fark: klinik kalibrasyon, kulak ve alın ölçüm farkı.
- Standart: ISO 80601-2-56.
- Kabul ölçütü: model, referans termometreye göre su banyosunda ±0,3 °C içinde ölçer.

### MODÜL 2 · Nabız oksimetre

- Model: MAX30102 sensör + ESP32.
- Öğrenilen: PPG (fotopletismografi: ışıkla kan hacmi değişimini ölçme), kırmızı ve kızılötesi ışık, Beer-Lambert yasası, R oranı, SpO2 hesabı.
- Gerçek cihazla fark: klinik kalibrasyon tablosu, hareket artefaktı, deri rengi etkisi.
- Standart: ISO 80601-2-61.
- Kabul ölçütü: nabız değeri, saatle elle sayılan nabızla ±5 atım/dk içinde. SpO2 değeri "eğitim" etiketiyle gösterilir.

### MODÜL 3 · EKG

- Model: AD8232 modülü + 3 elektrot + ESP32, sadece pil ile.
- Öğrenilen: kalbin elektriksel iletimi, derivasyon (elektrot dizilimi), enstrümantasyon yükselteci, 50 Hz şebeke gürültüsü, R dalgası bulma (Pan-Tompkins algoritması).
- Ek: PhysioNet MIT-BIH verisiyle aritmi örneklerini Python'da işleme.
- Gerçek cihazla fark: 12 derivasyon, hasta izolasyonu, defibrilasyon koruması, kaçak akım sınırları.
- Standart: IEC 60601-1 (temel güvenlik), IEC 60601-2-27 (EKG monitörü).
- Kabul ölçütü: ekranda P-QRS-T dalgası görünür. Kod kalp hızını hesaplar.

### MODÜL 4 · Elektronik steteskop

- Model: steteskop başlığı + MEMS mikrofon (INMP441) + ESP32.
- Öğrenilen: kalp sesleri (S1, S2), solunum sesleri, ses filtreleme, spektrogram.
- Gerçek cihazla fark: akustik tasarım, ortam gürültüsü bastırma.
- Kabul ölçütü: S1 ve S2 sesleri spektrogramda ayrılır.

### MODÜL 5 · Otomatik tansiyon aleti

- Model: kol manşonu + mini pompa + solenoid valf + basınç sensörü + mekanik emniyet valfi.
- Güvenlik: B1 kural 6 zorunlu. Önce sadece manşonu bir şişe etrafında test et.
- Öğrenilen: osilometrik yöntem, sistolik ve diastolik basınç tahmini, kontrollü basınç boşaltma.
- Gerçek cihazla fark: klinik doğrulama protokolü, aşırı basınç güvenliği.
- Standart: IEC 80601-2-30, ISO 81060-2.
- Kabul ölçütü: basınç eğrisi ve salınım zarfı grafikte görünür. Basınç sınırı testi geçer.

### MODÜL 6 · Hasta başı monitörü (entegrasyon)

- Model: MODÜL 1–5 tek kutu ve tek ekranda.
- Öğrenilen: çok parametreli izleme, alarm tasarımı (öncelik, ses, renk), alarm yorgunluğu.
- Standart: IEC 60601-1-8 (alarm sistemleri).
- Kabul ölçütü: üç öncelik seviyesinde alarm çalışır. Telefon sayfasında canlı eğriler görünür.

### MODÜL 7 · Spirometre

- Model: 3B baskı akış borusu + diferansiyel basınç sensörü + tek kullanımlık ağızlık filtresi.
- Öğrenilen: akış-hacim eğrisi, FEV1, FVC, solunum fizyolojisi.
- Gerçek cihazla fark: kalibrasyon şırıngası, sıcaklık ve nem düzeltmesi.
- Standart: ISO 26782.
- Kabul ölçütü: model, bilinen hacimli bir şırıngayla ±%5 içinde hacim ölçer.

### MODÜL 8 · Şırınga (infüzyon) pompası

- Model: step motor + mil + 3B baskı gövde. Sadece su.
- Öğrenilen: dozaj hesabı (mL/saat), hassas hareket kontrolü, tıkanma (oklüzyon) alarmı.
- Gerçek cihazla fark: ilaç kütüphanesi, çift kontrol, hava kabarcığı algılama.
- Standart: IEC 60601-2-24.
- Kabul ölçütü: 10 mL/saat ayarında, 30 dakikada hacim hatası %5'ten az (terazi ile ölçülür).

### MODÜL 9 · Ventilatör modeli

- Model: test balonu (yapay akciğer) + körük veya fan + basınç ve akış sensörü. İnsana bağlanmaz.
- Öğrenilen: basınç kontrollü ve hacim kontrollü mod, PEEP (ekspirasyon sonu pozitif basınç), kompliyans (akciğer esnekliği), alarmlar.
- Gerçek cihazla fark: oksijen karıştırma, nemlendirme, yedek sistemler.
- Standart: ISO 80601-2-12.
- Kabul ölçütü: basınç-zaman ve akış-zaman eğrileri ekranda görünür. Balon kaçağında alarm çalışır.

### MODÜL 10 · Defibrilatör (sadece yazılım ve düşük voltaj)

- Model: yüksek voltaj yok. ESP32 + ekran + LED "şarj" göstergesi. Kalp ritmi PhysioNet verisinden okunur.
- Öğrenilen: VF (ventrikül fibrilasyonu) ve VT ritimleri, ritim tanıma algoritması, bifazik dalga şekli, enerji (joule) hesabı simülasyonu.
- Gerçek cihazla fark: kondansatör şarjı, hasta empedansı ölçümü, operatör güvenliği.
- Standart: IEC 60601-2-4.
- Kabul ölçütü: algoritma, test veri setinde şoklanabilir ritimleri ayırır. Duyarlılık ve özgüllük raporlanır.

### MODÜL 11 · Ultrason

- Ultrason I (zorunlu): havada 40 kHz sonar. Tek ölçüm = A-mod. Servo ile tarama = B-mod (2B görüntü).
- Öğrenilen: yankı süresi, ses hızı, akustik empedans, çözünürlük, frekans-derinlik ilişkisi.
- Ultrason II (isteğe bağlı, ileri): su tankında 1–5 MHz tek elemanlı prob + açık kaynak ultrason kartı (örnek: un0rick, echOpen). B1 kural 8 geçerli.
- Gerçek cihazla fark: dizi (array) prob, hüzme yönlendirme (beamforming), Doppler.
- Standart: IEC 60601-2-37.
- Kabul ölçütü: Ultrason I, masa üstündeki nesnelerin 2B haritasını çizer.

### MODÜL 12 · BT (tomografi) modeli · görünür ışıkla

- Model: LED + ışık sensörü + döner tabla (step motor) + yarı saydam nesne. Radyasyon yok.
- Öğrenilen: projeksiyon, sinogram, filtrelenmiş geri izdüşüm (filtered back-projection), Hounsfield birimi kavramı.
- Python: aynı algoritmayı sentetik "Shepp-Logan" görüntüsüyle uygula.
- Gerçek cihazla fark: X-ışını tüpü, dedektör dizisi, doz yönetimi, radyasyon güvenliği.
- Standart: IEC 60601-2-44.
- Kabul ölçütü: model, basit bir nesnenin kesit görüntüsünü yeniden oluşturur.

### MODÜL 13 · MRI

- MRI I (zorunlu): Python simülasyonu. Bloch denklemleri, T1 ve T2 gevşeme, gradyan, k-uzayı, Fourier dönüşümü ile görüntü.
- MRI II (isteğe bağlı): pusula + bobin ile manyetik alan ve rezonans deneyleri. Tam NMR gerekmez.
- MRI III (ileri, isteğe bağlı): kalıcı mıknatıslı masaüstü düşük alan NMR projeleri incelenir. Güvenlik: güçlü mıknatıs, metal nesne, kalp pili.
- Gerçek cihazla fark: süperiletken mıknatıs, sıvı helyum, SAR (dokuda ısınma) sınırları.
- Standart: IEC 60601-2-33.
- Kabul ölçütü: simülasyon, k-uzayı verisinden görüntü üretir. T1 ve T2 ağırlıklı görüntü farkı gösterilir.

### MODÜL 14 · Nükleer tıp ve PET (sadece simülasyon)

- Model: Python ile radyoaktif bozunma, gama kamera ve PET çakışma algılama simülasyonu.
- Öğrenilen: yarı ömür, izleyici madde, sintilasyon dedektörü, görüntü yeniden oluşturma.
- Kabul ölçütü: simülasyon, sentetik bir tümör bölgesini görüntüde gösterir.

### MODÜL 15 · Ameliyathane ve laboratuvar (kesit görseller + küçük modeller)

- Gerçek cihaz modelleri: anestezi makinesi, elektrokoter, endoskop, otoklav. exploded-3d-q ile (`site/cihaz/<id>.html`); kabul: 3B standardı ölçütleri.
- Küçük modeller: USB kamera ile endoskop modeli, kapaklı mini santrifüj, sıcaklık kontrollü inkübatör (PID kontrol dersi).
- Kabul ölçütü: inkübatör 37 °C'yi ±0,5 °C içinde 1 saat tutar.

### MODÜL 16 · Gerçek üretime köprü: kalite ve mevzuat

- Yap: MODÜL 2 (nabız oksimetre) için örnek bir tasarım dosyası (`dhf/`).
- İçerik:
  1. Kullanım amacı ve kullanıcı ihtiyaçları.
  2. Risk analizi (ISO 14971).
  3. Yazılım yaşam döngüsü (IEC 62304).
  4. Kalite yönetim sistemi özeti (ISO 13485).
  5. Elektriksel güvenlik ve EMC (IEC 60601-1, IEC 60601-1-2).
  6. Kullanılabilirlik (IEC 62366-1).
  7. Klinik değerlendirme mantığı.
  8. AB MDR (Tıbbi Cihaz Tüzüğü), CE işareti ve Türkiye'de TİTCK süreci.
- Kariyer bölümü: biyomedikal mühendislik, klinik mühendislik, hekim-mühendis iş birliği, tıbbi cihaz girişimciliği.
- Kabul ölçütü: risk tablosunda en az 15 tehlike, her biri için risk kontrol önlemi var.

---

## BÖLÜM D · Senin kontrol listen

- [ ] MODÜL 0'ı atlama. Sonraki tüm modüller ona dayanır.
- [ ] Vücuda bağlanan her modülde B1 kural 1 ve 2'yi kendin kontrol et.
- [ ] Her modülde "GERÇEK CİHAZLA FARK" bölümünü oku. Uzmanlaşma bu bölümden gelir.
- [ ] Standart numaralarının güncel sürümünü bir kez doğrula.

---

## BÖLÜM E · Kullanıcının ek istekleri (2026-12-10, plan aşamasında eklendi)

Bu bölüm, ilk konuşmadaki ek istekleri kayda alır. Bölüm B kararlarını değiştirmez. Sadece C modüllerinin çıktısına şart ekler.

- E1. Proje, `temizrobot` (Örümcek Temizlik Robotu) deposunun yöntemini izler: parça parça anlatım, sabit parça kodları, izometrik figürler, her adımda başarı kontrolü.
- E2. Tüm kodu Claude Code yazar: firmware, Python notebook, site, figür üretim betikleri. Okuyucu kodu yükler ve sadece `config.h` sayılarını değiştirir.
- E3. Rehber GitHub Pages ile yayınlanır. Site etkileşimlidir. Okuyucu hastanenin bölümlerini ve her cihazın parçalarını sitede gezer.
- E4. Gerçek cihaz kesitleri `anatomy` skill ile izometrik, etkileşimli SVG olarak üretilir. Fare bir parçanın üstüne gelince parçanın adı ve görevi görünür. Yöntem `temizrobot` ve `ibmpc` depolarındaki figürlerle aynıdır. (2026-12-10 güncellemesi: 3B ve döndürülebilir kesitler exploded-3d-q ile yapılır; bkz. 3B STANDARDI. anatomy sadece düz figür içindir.)
- E5. Hastanedeki tüm cihaz grupları sitede yer alır. Yapılabilir olan cihazın modeli yapılır. Yapılamayan cihaz kesit figürü ve tarayıcı simülasyonu ile öğretilir.
- E6. Kullanıcı kararları Claude Code'a bıraktı (2026-12-10): "sen karar ver". Okuyucunun yanında bir öğretmen veya denetçi yoktur. Bu yüzden rehber tek başına yeterli olur: her adım sıfır bilgiyle izlenebilir, her güvenlik kuralı adımın içinde tekrar yazılır.
- E7. Okuyucu donanım almasa bile site öğretir. Her cihaz sayfasında tarayıcı simülatörü zorunludur. Donanım yolu ek bir yoldur.

---

## BÖLÜM F · Uygulama planı (Claude Code kararı, 2026-12-10)

Bu bölüm, Bölüm C modüllerinin nasıl üretileceğini anlatır. Kullanıcı kararları Claude Code'a bıraktı (E6). F1–F7 sabittir. Değişiklik F9 karar kaydına yazılır.

### F1. Sonuç

Okuyucu sitede bir "sanal hastane" açar. Hastane 3B (üç boyutlu) bir modeldir. Okuyucu modeli fareyle veya parmakla her açıdan döndürür. Ayrıca 2B izometrik kat planı vardır (`site/harita.html`). Okuyucu bir odaya tıklar. Odadaki cihazlar görünür. Okuyucu bir cihaza tıklar. Cihaz sayfası açılır. Sayfada dört katman vardır:

1. 3B cihaz modeli: gerçek cihazın içi, parça parça. exploded-3d-q ile (`site/cihaz/<id>.html`): Parça, Malzeme listesi ve Montaj sırası sekmeleri; kabul: 3B standardı ölçütleri.
2. Canlı simülatör: cihazın çalışma ilkesi tarayıcıda çalışır. Örnek: EKG eğrisi, filtre kaydırıcısı, R dalgası işaretleri.
3. Eğitim modelinin 3B yapım sayfası: exploded-3d-q ile (`site/yap/m<NN>.html`); montaj sırası rehberin YAP adımlarıyla aynıdır; kabul: 3B standardı ölçütleri.
4. Rehber: A3'teki a–h bölümleri (KLİNİKTE … DERS ÖZETİ).

Her ekranda "EĞİTİM MODELİ – TANI İÇİN DEĞİL" bandı durur (B1 kural 7).

### F2. Sanal hastane haritası (oda → cihaz → modül)

| Oda | Cihazlar | Modül | Biçim |
|---|---|---|---|
| Poliklinik / triyaj | ateşölçer, nabız oksimetre, steteskop, tansiyon aleti | 1, 2, 4, 5 | model + figür + simülatör |
| Acil servis | EKG, defibrilatör | 3, 10 | model + figür + simülatör |
| Yoğun bakım | hasta başı monitörü, ventilatör, şırınga pompası | 6, 9, 8 | model + figür + simülatör |
| Solunum laboratuvarı | spirometre | 7 | model + figür + simülatör |
| Radyoloji | ultrason, BT, MRI | 11, 12, 13 | model (US I, BT ışık) + figür + simülatör |
| Nükleer tıp | gama kamera, PET | 14 | figür + simülatör (model yok, B1 kural 4) |
| Ameliyathane | anestezi makinesi, elektrokoter, endoskop | 15 | figür; endoskop modeli |
| Laboratuvar / sterilizasyon | santrifüj, inkübatör, otoklav | 15 | figür; santrifüj ve inkübatör modeli |
| Mühendislik ofisi | tasarım dosyası, risk tablosu, kariyer | 0, 16 | atölye masası figürü + belge |

Elektrokoter ve defibrilatörün enerji veren kısmı sadece figür ve simülasyondur (B1 kural 3).

### F3. Teknik mimari

| Katman | Seçim | Neden |
|---|---|---|
| 3B model | exploded-3d-q skill (`.claude/skills/exploded-3d-q`), şablon `tools/q-template.html`, denetim `tools/physics.mjs` | fiziğe uygun, parça başına yapım ve temin bilgisi |
| Düz figür | `anatomy` kit (`visuals/kit/`, MIT lisansı) + `visuals/src/build-*.mjs` | sadece sabit açılı SVG |
| Parça kaydı | `visuals/src/parts/<modül>.mjs` | Tek kaynak: kod, ad, görev. Site, rehber ve BOM buradan okur |
| Site | Node betiği (`tools/build-site.mjs`) düz HTML üretir, `site/` içine yazar | Paket kurulumu yok; okuyucu sadece tarayıcı kullanır |
| Simülatör | `site/src/sim/<cihaz>.js`, Canvas 2D | Notebook algoritmasının JS kopyası; aynı test verisiyle karşılaştırılır |
| Firmware | PlatformIO, `board = esp32doit-devkit-v1`, `firmware/m<NN>-<ad>/` | Bölüm A kural 6 |
| Analiz | `notebooks/m<NN>-*.ipynb` (numpy, scipy, matplotlib) | Bölüm A kural 6 |
| Yayın | `.github/workflows/pages.yml`: `main` dalına push → `site/` klasörü Pages'e yüklenir | `ibmpc` deposundaki akış |
| Denetim | `tools/check.mjs`, `tools/smoke.mjs` (Playwright: her sayfa açılır, konsol hatası yok), `tools/physics.mjs` (exploded-3d-q: fizik, içerik, konsol, 7 görüntü) | Kod tutarlılığı, kırık sayfa ve 3B model kontrolü |

Parça kodu biçimi: `M<modül>-P<NN>`. Örnek: `M03-P02` = AD8232 modülü. Ortak parçalar `C-P<NN>` alır. Örnek: `C-P01` = ESP32 DevKit V1.

### F4. Modül başına teslimat şablonu

Her modül (N) bitince şu dosyalar vardır:

```
docs/m<NN>-<ad>/README.md          a–h bölümleri
site/app/dev/<id>.js              gerçek cihaz 3B modeli ve parça yapım verisi (exploded-3d-q; sayfa site/cihaz/<id>.html)
site/app/kits.js + make.js         eğitim modeli 3B kiti (exploded-3d-q; sayfa site/yap/m<NN>.html)
hardware/m<NN>-<ad>/bom.csv        parça, adet, alternatif, "satın alırken kontrol et"
hardware/m<NN>-<ad>/wiring.md      pin tablosu
firmware/m<NN>-<ad>/               PlatformIO projesi (derlenir)
notebooks/m<NN>-<ad>.ipynb         analiz; çalışır ve grafik üretir
site/sim/<ad>.html                 simülatör
```

Modül kabulü: (1) PLAN.md Bölüm C kabul ölçütünün yazılım tarafı geçer. (2) `pio run` hatasız derler. (3) Notebook baştan sona hatasız çalışır. (4) Smoke testi geçer. (4a) Modülün 3B sayfaları exploded-3d-q denetiminden geçer: audit 0, içerik 0, konsol 0 hata, 7 görüntü denetlendi. (5) Donanım ölçütü okuyucu ölçümüne bağlıysa durum "OKUYUCU DOĞRULAMASI BEKLİYOR" olarak yazılır. Claude Code donanımı ölçemez.

### F5. İş sırası

| Sıra | İş paketi | Çıktı | Önkoşul |
|---|---|---|---|
| 1 | MODÜL 0a · iskelet | B3 klasörleri, `CLAUDE.md`, `README.md`, kit kopyası, site üretim betiği, Pages akışı | plan onayı |
| 2 | MODÜL 0b · sanal hastane haritası | `site/index.html`: izometrik kat planı, 9 oda, odalarda "yakında" kartları | 1 |
| 3 | MODÜL 0c · temel dersler | elektrik, multimetre, lehim (aşağıdaki not), ESP32 blink, Python kurulumu | 1 |
| 4 | MODÜL 0d · sinyal işleme | `notebooks/m00-sinyal.ipynb` + site simülatörü: sinüs, gürültü, filtre, FFT | 1 |
| 5 | MODÜL 1–5 | poliklinik ve acil cihazları | 0 |
| 6 | MODÜL 6 | monitör entegrasyonu, telefon sayfası | 1–5 |
| 7 | MODÜL 7–10 | solunum, pompa, ventilatör, defibrilatör | 0 (6'dan bağımsız) |
| 8 | MODÜL 11–14 | görüntüleme | 0 |
| 9 | MODÜL 15 | ameliyathane, laboratuvar | 0 |
| 10 | MODÜL 16 | `dhf/` | 2 |

Bir mesajda bir modül yapılır. Sonraki modüle kendiliğinden geçilmez.

Lehim dersi notu: B2, "örümcek robot rehberindeki lehim dersi"ne yönlendirir. `temizrobot` deposunda bu ders (AŞAMA 4) henüz yazılmadı (durum: Bekliyor, 2026-12-10 okuması). ÖNERİ: MODÜL 0c kısa bir lehim dersini bu depoda yazar.

### F6. Açık veri (lisans doğrulanacak)

| Modül | Veri | Kaynak | Lisans |
|---|---|---|---|
| 3 | MIT-BIH Arrhythmia Database | PhysioNet | DOĞRULANMADI |
| 4 | kalp sesi kayıtları (örnek: PhysioNet/CinC Challenge 2016) | PhysioNet | DOĞRULANMADI |
| 10 | CU Ventricular Tachyarrhythmia DB, MIT-BIH Malignant Ventricular Ectopy DB | PhysioNet | DOĞRULANMADI |
| 12 | Shepp-Logan fantomu | kodla üretilir | veri lisansı gerekmez |
| 13, 14 | sentetik fantom | kodla üretilir | veri lisansı gerekmez |

Her veri seti indirilmeden önce PhysioNet sayfasındaki lisans okunur ve `data/<ad>/LICENSE.md` dosyasına yazılır.

### F7. Riskler

| Risk | Etki | Önlem |
|---|---|---|
| Claude Code donanımı ölçemez | donanım kabul ölçütleri doğrulanamaz | ölçütü "OKUYUCU DOĞRULAMASI BEKLİYOR" olarak işaretle; ölçüm tablosu şablonu ver |
| Standart sürümleri değişir | yanlış sürüm numarası | sürüm yanına erişim tarihi yaz; doğrulanmazsa DOĞRULANMADI |
| Pages akışı yalnız belirli dallarda çalışır | çalışma dalı canlıda görünmez | akış `main` ve çalışma dalında çalışır; Pages kaynağı "GitHub Actions" olmalı |
| Simülatör ile notebook ayrışır | farklı sonuç | aynı test sinyaliyle iki çıktıyı karşılaştıran test |
| Kesit figürü gerçek cihazdan sapar | yanlış anatomi | figür "şematik, ölçeksiz" etiketi taşır; kaynak belge listesi |

### F8. Bölüm B yorumları (karar verildi, 2026-12-10)

Bu notlar B1 ve B2'yi değiştirmez. Sadece uygulamayı netleştirir.

- K1 (B1 kural 3): sensörün kendi düşük güçlü ölçüm ışığı "vücuda enerji vermek" sayılmaz. Örnek: MAX30102 LED'i, MLX90614 (bu sensör ışık vermez, sadece ışınım okur). Lazer, ısıtıcı, elektrot akımı ve uyarıcı yine yasaktır.
- K2 (B2 lehim dersi): `temizrobot` deposundaki lehim dersi henüz yazılmadı. Lehim dersi bu depoda, `docs/m00-temel-beceriler/04-lehim.md` dosyasında yazılır.
- K3 (B1 kural 2): okuyucu USB ile program yüklerken elektrotlar ve sensörler vücuttan ayrıdır. Her vücut modülünde bu kural adımın başında tekrar yazılır.
- K4 (B1 kural 3, MODÜL 3): EKG ön ucunun (AD8232) sağ bacak sürücüsü (RLD) ve elektrot çıktı algılama devresi ölçümün parçasıdır. Bu devreler ortak gürültüyü bastırmak ve elektrodu denetlemek için çok küçük, kart üstündeki dirençlerle sınırlı bir akım kullanır (değer: DOĞRULANMADI, kartın şemasına bakılır). K1'deki "elektrot akımı" yasağı uyarım ve tedavi akımı içindir; bu ölçüm devresini kapsamaz. Kartın devresi değiştirilmez; akımı artıran ek devre kurulmaz. Model sadece pil ile çalışır.

### F9. Karar kaydı

| Tarih | Karar | Neden |
|---|---|---|
| 2026-12-10 | Site Vite yerine Node betiğiyle düz HTML olarak üretilir | paket bağımlılığı yok; Pages akışı basit |
| 2026-12-10 | K4 kabul edildi: EKG ön ucunun RLD ve elektrot denetim akımı ölçümün parçasıdır | MODÜL 3 planı AD8232 ve 3 elektrot ister; K1 metni ile çelişki vardı. Kullanıcı K4'ü seçti |
| 2026-12-10 | K1, K2, K3 kabul edildi | kullanıcı kararı Claude Code'a bıraktı (E6) |
| 2026-12-10 | Her cihaz sayfasında simülatör zorunlu (E7) | okuyucu donanımsız da öğrenir |
| 2026-12-10 | Ana arayüz Three.js 0.187.0 ile 3B sanal hastanedir (`site/app/`). Kütüphane `site/vendor/three/` içinde, MIT lisansı. 2B anatomy figürleri ikinci görünümdür | kullanıcı ibmpc projesindeki gibi her açıdan dönen, parçalara ayrılan 3B model istedi |
| 2026-12-10 | Yapım atölyesi (`site/yap.html`, `site/app/kits.js`, `site/app/yap.js`): her eğitim modeli patlatılmış 3B model olarak gösterilir. Renk kodu, etiket, seçim ve adım adım birleştirme sırası vardır. Yazılmamış modüllerin parça listesi ÖNERİ'dir | kullanıcı modelin hangi parçalarla birleştirildiğini 3B görmek istedi (exploded-3d skill) |
| 2026-12-10 | Sürüm 0.3.0: exploded-3d skill'in fizik denetimi eklendi (`tools/physics.mjs`). 13 model hatasız geçer. Yayın akışı denetimden geçmeyen modeli yayınlamaz | skill'in yeni sürümü fiziğe uygunluğu zorunlu kılar; yanlış model yanlış öğretir |
| 2026-12-10 | Kullanıcı isteği: plan sonuna kadar sormadan, modül modül uygulanır. Her modül bir sürüm (0.4.0 = MODÜL 1). F5 "bir mesajda bir modül" kuralının yerine geçer. B1 güvenlik kuralları değişmez | kullanıcı "planı sonuna kadar uygula, adım adım sürüm yükselt, bana sorma" dedi |
| 2026-12-10 | Her modülün hesabı üç dilde aynıdır: `notebooks/lib/<model>.py` referans tabloyu üretir (`site/sim/<model>-ref.json`); `tools/check-models.mjs` JS ve C++ hesabını bu tabloyla karşılaştırır. CI her firmware'i derler ve her notebook'u çalıştırır | F7 riski "simülatör ile notebook ayrışır" için önlem |
| 2026-12-10 | Cihaz sayfası (F4 `site/devices/<ad>.html`) yerine: 3B hastane cihaz paneli + `site/sim/<ad>.html` simülatörü + modül rehberi. 2B anatomy kesit figürleri (F4 `visuals/m<NN>-*-kesit.html`) ertelendi; gerçek cihazın anatomisi 3B modelde parça parça anlatılır | F9'daki 3B kararıyla aynı içerik iki kez üretilmez |
| 2026-12-10 | Bluetooth kullanan firmware `huge_app.csv` bölüm tablosunu kullanır (3 MB program alanı) | Bluetooth kütüphanesi varsayılan 1,25 MB alanın %86'sını doldurur |
| 2026-12-10 | Pages akışı `ccr-93646321-ok5b1f` dalında da çalışır; kökteki `index.html` `site/` klasörüne yönlendirir | depoda `main` dalı yok; varsayılan dal çalışma dalıdır |
| 2026-12-10 | 3B STANDARDI: bütün 3B işler exploded-3d-q ile yapılır. 13 kit (`site/yap/m<NN>.html`) ve 25 hastane cihazı (`site/cihaz/<id>.html`) bu skill ile yeniden kuruldu. Eski `site/app/yap.js` ve `tools/physics-audit.js` kaldırıldı. Sanal hastane gezinme sahnesi olarak kalır; cihaz panelinden cihaz sayfasına bağlantı verilir | kullanıcı isteği: her 3B model, döndürülebilir görsel ve "parçaları göster" işi exploded-3d-q ile; her parçada make alanı ve üç sekme |
| 2026-12-10 | Yukarıdaki iki satır (Three.js yapım atölyesi ve exploded-3d fizik denetimi, 0.3.0) 3B STANDARDI ile güncellendi: denetim artık skill'in kendi `scripts/check.mjs` betiğidir | tek denetim kaynağı |
| 2026-12-11 | Arayüz (arayuz-tasarim-sorgu skill'i): ton sakin, klinik, öğretici; font Atkinson Hyperlegible Next ve Mono (OFL 1.1, sitede barınır); tek vurgu rengi camgöbeği-yeşil; tokenlar `tools/tokens.mjs`. Varlık lisansları `CREDITS.md` | kullanıcı kararı; kontrast en az 4.5:1 ölçüldü |
| 2026-12-11 | Varsayılan tema karanlık. Açık tema üst menüdeki düğmeyle seçilir; seçim tarayıcıda saklanır | kullanıcı kararı |
| 2026-12-11 | Sarı uyarı şeridi kaldırıldı. "EĞİTİM MODELİ – TANI İÇİN DEĞİL" yazısı her ekranın üst menüsünde etiket olarak kalır (B1 kural 7 değişmedi) | kullanıcı isteği; B1 kural 7 korunur |
| 2026-12-15 | A3 h bölümü "KENDİNİ SINA (5 soru + cevap)" yerine "DERS ÖZETİ" olur. 2.3.0 sürümündeki sınamasız ders kararı kalıcıdır | kullanıcı kararı: özet kalsın, soru olmasın |

## 0.11.0 · Hastane atölyesinde öğrenme yolu

| Aşama | Öğrencinin işi | Kabul ölçütü |
|---|---|---|
| Oryantasyon | Hastanede odayı seç veya üç parçalı numune kabıyla başla. | İlk montaja ana sayfadan tek bağlantıyla ulaşılır. |
| Parçayı tanı | Modelde parçayı seç, görevini oku, bağlı olduğu parçayı bul. | Model üzerindeki ad, kart ve parça listesi aynı seçimi gösterir. |
| Hazırlık | Malzeme listesinden parçanın adını, miktarını ve temin yolunu bul. | Klavyeyle malzeme adından karta geçilebilir. |
| Montaj | İleri ve geri düğmeleriyle sırayı izle. | Yalnız takılan parçalar görünür. Adım, bağlantı ve varsa güvenlik uyarısı birlikte okunur. |
| Temelden sisteme | MODÜL 0 devresinden sensörlere, ardından monitör ve pompa modellerine geç. | Aynı montaj denetimleri her kitte çalışır. |
| Uygulama | Tıp öğrencisi cihazın kullanım amacını ve sınırlarını açıklar. Mühendislik öğrencisi bağlantıyı simülasyonla sınar. | Örneğin pompada pistonun hesaplanan hacmi ile hortumun çıkış hacmi ayırt edilir. |
| Gelecek modüller | Mevcut 9–16 sırasını izle. Her yeni kitte üretim veya temin, bağlantı, kontrol ve kaynak bilgisini tamamla. | Öneri durumunu ancak rehber, fizik ve işlev denetimleri tamamlandığında kaldır. |

Yayın kontrolü: kaynak şablondan Pages sayfalarını üret. Mobilde sayfa taşmasını, model seçiminde kamera konumunu ve doğrudan montaj adreslerini kontrol et. Yeni geometrilerde ayrılma, temas, destek ve denge denetimini çalıştır. Donanım kabulünü fiziksel ölçümle kaydet.

### İçerik sırası ve kalan işler

1. **Mekanik bağlantı.** Numune kabında önce gövdeyi seç. Kapağı kaldırınca etiketin neden gövdede kaldığını açıkla. Öğrenci birleştirme sırasını üç adımda görebilir.
2. **Tek ölçüm.** MODÜL 0–2 içinde taşıyıcı, besleme, algılayıcı ve göstergeyi tanıt. Ateşölçerde öğrenciden sensörü ve ekrana giden veri yolunu bulmasını iste.
3. **Sinyal ve birden çok ölçüm.** MODÜL 3–7 içinde EKG, steteskop, tansiyon aleti, monitör ve spirometreyi izle. Rehberdeki kullanım amacı ile simülatörde değiştirilen büyüklüğü eşleştir.
4. **Hareket ve geri bildirim.** MODÜL 8 giriş dersinden sonra su düzeneğinin fiziksel ölçümlerini kaydet. MODÜL 9 için test balonunda ölçüm doğrulaması planla.
5. **İleri klinik sistemler.** MODÜL 10–15 için her cihazın klinik amacını, öğretilecek alt sistemi ve izin verilen eğitim biçimini mevcut oda kaydından al. Gerçek cihazın şematik montajını eğitim kitinin yapım adımlarından ayır.
6. **Yeni cihaz kabulü.** Önce mevcut modellerin hangi öğrenme hedefini karşılamadığını yaz. Parça ve bağlantı iddialarını üretici belgeleriyle doğrula. Geometrinin temaslarını, sökme yolunu ve klinik kullanım sınırını incele.
7. **Yayın ve izleme.** Her sürümde bir tıp öğrencisine parçanın görevini buldur. Bir mühendislik öğrencisine malzeme listesinden başlayarak bağlantıyı gösterme görevi ver. İkisi için de takıldıkları adımı kaydet. Bu kullanıcı çalışması henüz yapılmadı.

### Modül kabul kayıtları · 0.19 serisi

| Modül | Okuyucunun tamamlayabildiği deney | Doğrulama ve sınırı |
|---|---|---|
| 9 | Test balonunda basınç ve akış eğrileri, kaçak alarmı | Simülasyon ve sayısal karşılaştırma. Fiziksel balon kaydı bekleniyor. |
| 10 | Etiketli dört saniyelik pencereleri ve iki fazlı göstergeyi inceleme | VFDB 418–425, 3.142 pencere. Duyarlılık %98,1, özgüllük %30,7. |
| 11 | Servo açısı ve yankıdan masa haritası | Sentetik tarama ve CSV içe aktarımı. Fiziksel tarama bekleniyor. |
| 12 | Optik sinogramdan kesit | Shepp–Logan fantomu ve sayısal korelasyon deneyi. Fiziksel optik numune bekleniyor. |
| 13 | T1/T2 kontrastını ve eksik k-uzayı satırlarını karşılaştırma | Tam veri ters dönüşümünde sayısal hata ve kontrast yönü denetlendi. |
| 14 | Gama görüntüsü ve PET odak sayımı | Sabit tohumlu Monte Carlo deneyinde odak/arka plan oranı sınandı. |
| 15 | Nesne kamerası, dengeli rotor ve boş hazne | Kapalı ve açılmış hazne için sayısal sonuç var. Fiziksel bir saatlik referans ölçümü bekleniyor. |
| 16 | İhtiyaçtan risk kontrolüne, oradan teste geçiş | 17 tehlikeli durum ve kontrolü, yedi doğrulama kaydı. Klinik kanıt ve fiziksel testler açık. |

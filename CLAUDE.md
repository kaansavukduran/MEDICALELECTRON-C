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
3. Her modül şu bölümlerden oluşur: a. KLİNİKTE, b. FİZİK VE FİZYOLOJİ, c. GERÇEK CİHAZIN ANATOMİSİ, d. YAP, e. KOD, f. GERÇEK CİHAZLA FARK, g. STANDART VE MEVZUAT, h. DERS ÖZETİ (soru yok; PLAN.md F9, 2026-12-15).
4. YAP bölümündeki her adım: `GEREKENLER` > numaralı adımlar > `BAŞARI KONTROLÜ` > `OLMAZSA` > `NEDEN`.
5. Güvenlik uyarısını ilgili adımın başına koy.
6. Fiyat, link, standart sürümü ve stok bilgisi uydurma. Emin değilsen `DOĞRULANMADI` yaz. Kendi önerini `ÖNERİ` ile işaretle.
7. Açık veri kullanınca lisansı `data/<ad>/LICENSE.md` dosyasına yaz.
8. Claude Code donanımı ölçemez. Donanım ölçütünü "OKUYUCU DOĞRULAMASI BEKLİYOR" olarak işaretle.

## 5. Teknik kurallar (PLAN.md F3, F4)

- Firmware: PlatformIO + Arduino framework, `board = esp32doit-devkit-v1`, klasör `firmware/m<NN>-<ad>/`. Okuyucu sadece `include/config.h` sayılarını değiştirir.
- Analiz: Python (numpy, scipy, matplotlib), `notebooks/m<NN>-<ad>.ipynb`. Notebook baştan sona hatasız çalışır.
- Figür: `anatomy` kiti (`visuals/kit/`, MIT lisansı) sadece düz, sabit açılı SVG figür içindir. Üretim betikleri `visuals/src/`. 3B istenen yerde anatomy kullanılmaz.
- 3B standardı (PLAN.md "3B standardı"): her 3B model, her döndürülebilir görsel ve her "parçaları göster" işi `exploded-3d-q` skill ile yapılır (`.claude/skills/exploded-3d-q`). Her parçada `make` alanı olur. Sayfada üç sekme olur: Parça, Malzeme listesi, Montaj sırası. Sanal hastane sahnesi (`site/app/`: `hospital.js`, `main.js`) bir gezinme sahnesidir; cihazın parçaları exploded-3d-q sayfasında gösterilir. Her ekran "EĞİTİM MODELİ – TANI İÇİN DEĞİL" gösterir.
- Yapım atölyesi: `site/yap.html` (liste) ve `site/yap/<kit>.html` (exploded-3d-q sayfası). Şablon `tools/q-template.html` (skill'in `assets/starter.html` dosyasından). Veri: `site/app/kits.js` (geometri, `step`, `warn`) ve `site/app/make.js` (yapım ve temin). Her modül yazılınca o modülün kiti kesinleşir ve `durum: "oneri"` kaldırılır. Montaj sırası (`order`) rehberin YAP adımlarıyla aynı sırada olur.
- Parça kodu: `M<NN>-P<NN>` (modül parçası), `C-P<NN>` (ortak parça). Tek kaynak: `visuals/src/parts.mjs`.
- Site: `node tools/build-site.mjs` komutu `site/` klasörünü üretir. Sayfalar düz HTML'dir. Simülatörler `site/sim/` içinde saf JavaScript'tir.
- Denetim: `node tools/check.mjs` (kod tutarlılığı, bağlantılar), `node tools/smoke.mjs` (Playwright: her sayfa açılır, konsol hatası yok, telefonda yatay taşma yok) ve `node tools/physics.mjs` (exploded-3d-q denetimi: skill'in `scripts/check.mjs` betiğini her 3B sayfada çalıştırır; önce `mkdir -p /tmp/e3 && cd /tmp/e3 && npm i three three-mesh-bvh playwright-core`). Kabul: audit hatası 0, içerik hatası 0, konsol hatası 0, 7 görüntü denetlendi. Denetimden geçmeyen model yayınlanmaz. Denetimi susturmak için `floating` veya `allowOverlap` kullanma; gerçek delik veya esnek kablo için nedeniyle yaz. Mağaza adı, fiyat ve bağlantı uydurma. `node tools/check-models.mjs` simülatör (JS), firmware (C++) ve notebook (Python) hesabını aynı referans tablosuyla karşılaştırır (`site/sim/*-ref.json`). `node tools/camera.mjs` kamera sınırlarını dener: kamera modelin içine girmez, dönme merkezi modelden kaçmaz.

## 6. Modül bitirme listesi

1. Değişen dosyaları listele.
2. Kabul ölçütlerini tek tek kontrol et.
3. `pio run` (firmware), notebook'u çalıştır, `node tools/build-site.mjs`, `node tools/check.mjs`, `node tools/check-models.mjs`, `node tools/smoke.mjs`, `node tools/physics.mjs`, `node tools/camera.mjs` çalıştır.
4. README.md modül tablosunda durumu güncelle.
5. Commit at.

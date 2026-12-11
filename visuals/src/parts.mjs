// Parça kodları için tek kaynak. Kod biçimi: C-P<NN> (ortak), M<NN>-P<NN> (modül parçası).
// PLAN.md F3. Bir kodu değiştirme; yeni parça yeni kod alır.

export const COMMON = [
  { kod: "C-P01", ad: "ESP32 DevKit V1 (38 pin)", gorev: "Her modelin beyni: ölçer, hesaplar, Wi-Fi ve Bluetooth ile gönderir." },
  { kod: "C-P02", ad: "USB veri kablosu", gorev: "Program yükleme. Vücuda bağlıyken takılı olmaz (B1 kural 2)." },
  { kod: "C-P03", ad: "18650 Li-ion hücre ve 2'li yuva", gorev: "Vücuda dokunan modellerin tek güç kaynağı (B1 kural 1)." },
  { kod: "C-P04", ad: "Pil koruma kartı (BMS)", gorev: "Lityum hücreyi aşırı şarj, aşırı deşarj ve kısa devreden korur." },
  { kod: "C-P05", ad: "Breadboard 830 delik", gorev: "Lehimsiz deneme devresi kurma tahtası." },
  { kod: "C-P06", ad: "Jumper kablo seti", gorev: "Breadboard üstünde bağlantı." },
  { kod: "C-P07", ad: "Delikli pertinaks 7x9 cm", gorev: "Kalıcı lehimli devre tahtası." },
  { kod: "C-P08", ad: "Dijital multimetre", gorev: "Voltaj, direnç ve süreklilik ölçer." },
  { kod: "C-P09", ad: "Sıcaklık ayarlı havya ve stand", gorev: "Lehim yapar." },
  { kod: "C-P10", ad: "Kurşunsuz lehim teli 0,8 mm", gorev: "Lehim alaşımı ve reçine." },
  { kod: "C-P11", ad: "5 mm LED", gorev: "İlk devre ve durum göstergesi." },
  { kod: "C-P12", ad: "Direnç seti", gorev: "Akımı sınırlar." },
  { kod: "C-P13", ad: "10 kΩ potansiyometre", gorev: "Ayarlanabilir voltaj: ilk analog sinyal." },
  { kod: "C-P14", ad: "1,3\" OLED ekran (I2C)", gorev: "Ölçüm sonucunu ve 'EĞİTİM MODELİ – TANI İÇİN DEĞİL' yazısını gösterir." },
  { kod: "C-P15", ad: "Buck dönüştürücü (voltaj düşürücü)", gorev: "Pil voltajını kartın istediği voltaja indirir." },
  { kod: "C-P16", ad: "Erkek pin header şeridi", gorev: "Modülleri breadboard'a takmak için lehimlenir." },
  { kod: "C-P17", ad: "Koruyucu gözlük", gorev: "Lehim ve kesim sırasında gözü korur." },
  { kod: "C-P18", ad: "Duman emici fan", gorev: "Lehim dumanını çeker." },
  { kod: "C-P19", ad: "4'lü AA pil yuvası (anahtarlı)", gorev: "Vücuda dokunan modeller için alternatif güç (B1 kural 1)." },
  { kod: "C-P20", ad: "2'li AA pil yuvası", gorev: "İlk LED devresi." },
  { kod: "C-P21", ad: "Havya ucu temizleyici", gorev: "Havya ucunu temiz ve parlak tutar." },
  { kod: "C-P22", ad: "Yan keski", gorev: "Bacak ve kablo keser." },
];

// Modül parçaları. Kod biçimi: M<NN>-P<NN>.
export const MODULE_PARTS = [
  // MODÜL 1 · Dijital ateşölçer
  { kod: "M01-P01", ad: "MLX90614 kızılötesi sıcaklık sensörü kartı (GY-906)", gorev: "Cismin yaydığı kızılötesi ışınımı ölçer. Ortam ve cisim sıcaklığını I2C ile verir." },
  { kod: "M01-P02", ad: "Referans termometre (dijital, prob uçlu, 0,1 °C çözünürlük)", gorev: "Su banyosunun gerçek sıcaklığını ölçer. Kalibrasyonun ölçütüdür." },
  { kod: "M01-P03", ad: "Siyah cisim kabı (ince metal bardak, içi mat siyah)", gorev: "Su banyosunda yüzer. İçi ε ≈ 1 olan bir yüzey gibi davranır." },
  { kod: "M01-P04", ad: "Mat siyah sprey boya", gorev: "Kabın içini mat siyah yapar. Parlak yüzey ışınımı yansıtır." },
  { kod: "M01-P05", ad: "Yalıtımlı su kabı (strafor kutu veya geniş ağızlı termos, 2–3 L)", gorev: "Su banyosunun sıcaklığını ölçüm boyunca sabit tutar." },
  // MODÜL 2 · Nabız oksimetre
  { kod: "M02-P01", ad: "MAX30102 nabız ve SpO2 sensör kartı (kırmızı + IR LED, fotodiyot)", gorev: "Parmağa kırmızı ve kızılötesi ışık verir. Dönen ışığı ölçer ve I2C ile verir." },
  { kod: "M02-P02", ad: "Parmak klipsi (tahta mandal veya 3B baskı klips)", gorev: "Parmağı sensörün üstünde hafif baskıyla sabit tutar." },
  { kod: "M02-P03", ad: "Siyah elektrik bandı veya siyah kumaş kılıf", gorev: "Dış ışığı keser. Oda ışığı ölçümü bozar." },
  // MODÜL 3 · EKG
  { kod: "M03-P01", ad: "AD8232 EKG ön uç kartı (3,5 mm elektrot soketli)", gorev: "Elektrotlar arasındaki milivolt düzeyindeki farkı yükseltir ve süzer. Analog voltaj verir." },
  { kod: "M03-P02", ad: "3 uçlu EKG elektrot kablosu (3,5 mm fişli, çıtçıtlı)", gorev: "Elektrotları karta bağlar." },
  { kod: "M03-P03", ad: "Tek kullanımlık jelli EKG elektrodu (çıtçıtlı)", gorev: "Cilde yapışır. Jel, cilt ile metal arasındaki direnci düşürür." },
  { kod: "M03-P04", ad: "Alkollü pamuk veya temizleme mendili", gorev: "Elektrot yerindeki yağı ve kiri siler. Temas direnci düşer." },
  // MODÜL 4 · Elektronik steteskop
  { kod: "M04-P01", ad: "INMP441 MEMS mikrofon kartı (I2S, sayısal çıkış)", gorev: "Sesi 24 bit sayıya çevirir ve I2S hattıyla ESP32'ye gönderir." },
  { kod: "M04-P02", ad: "Steteskop göğüs başlığı (diyaframlı, ucuz eğitim steteskobu)", gorev: "Göğüs duvarının titreşimini toplar ve hava odasına iletir." },
  { kod: "M04-P03", ad: "Silikon hortum parçası (yaklaşık 5 cm, başlığın borusuna uyan)", gorev: "Başlığın ses çıkışını mikrofona hava kaçırmadan bağlar." },
  { kod: "M04-P04", ad: "Sıcak silikon veya hamur yapıştırıcı", gorev: "Mikrofonu hortumun ucuna hava sızdırmaz biçimde yapıştırır." },
  // MODÜL 5 · Otomatik tansiyon aleti
  { kod: "M05-P01", ad: "Mini diyafram hava pompası (pil hattına uyan gerilim)", gorev: "Manşonu havayla şişirir." },
  { kod: "M05-P02", ad: "Mini solenoid hava valfi, normalde açık (NO)", gorev: "Ölçümde havayı yavaşça boşaltır. Enerji kesilince kendiliğinden açılır." },
  { kod: "M05-P03", ad: "Basınç sensörü kartı (MPS20N0040D + HX710B, 0–40 kPa)", gorev: "Manşon basıncını 24 bit sayıya çevirir." },
  { kod: "M05-P04", ad: "Mekanik emniyet (tahliye) valfi, 250 mmHg (yaklaşık 33 kPa)", gorev: "Yazılım arızasında basıncı kendisi boşaltır." },
  { kod: "M05-P05", ad: "Yedek tansiyon manşonu (yetişkin, tek hortumlu)", gorev: "Şişince sarıldığı yüzeyi sıkar. Basınç salınımını hortuma iletir." },
  { kod: "M05-P06", ad: "2 kanallı MOSFET sürücü kartı (mantık düzeyli, flyback diyotlu)", gorev: "ESP32'nin 3,3 V sinyaliyle pompa ve valf akımını açıp kapatır." },
  { kod: "M05-P07", ad: "T bağlantı parçası ve ince silikon hortum seti", gorev: "Pompa, valf, sensör, emniyet valfi ve manşonu tek hava hattında birleştirir." },
  { kod: "M05-P08", ad: "Basmalı düğme (başlat/durdur)", gorev: "Ölçümü başlatır. Ölçüm sırasında basılırsa valfi hemen açar." },
  { kod: "M05-P09", ad: "Referans manometre (elle pompalı aneroid tansiyon aleti, en az 300 mmHg ölçekli)", gorev: "Modelin basınç ölçeğini ve emniyet valfinin açılma basıncını sınamak için karşılaştırma değeri verir." },
  // MODÜL 6 · Hasta başı monitörü (MODÜL 1–3 sensörleri de kullanılır: M01-P01, M02-P01–P03, M03-P01–P03)
  { kod: "M06-P01", ad: "Pasif piezo hoparlör (buzzer) ve 100 Ω direnç", gorev: "Alarm önceliğine göre farklı sayıda bip sesi verir." },
  { kod: "M06-P02", ad: "RGB LED, 5 mm, ortak katot, ve 3 adet 220 Ω direnç", gorev: "Alarm önceliğine göre renk ve yanıp sönme hızı gösterir." },
  { kod: "M06-P03", ad: "Basmalı düğme (alarm onayı)", gorev: "Alarm sesini 120 saniye susturur. Işıklı uyarı sürer." },
  { kod: "M07-P01", ad: "Akış borusu, 3B baskı, ortası paslanmaz elekli, iki ölçüm ağızlı", gorev: "Akışı küçük bir basınç farkına çevirir (pnömotakograf)." },
  { kod: "M07-P02", ad: "Diferansiyel basınç sensörü Sensirion SDP810-500Pa (I2C) ve 2 ince silikon hortum", gorev: "Eleğin iki yanındaki basınç farkını ölçer." },
  { kod: "M07-P03", ad: "Tek kullanımlık spirometre filtresi ve ağızlık", gorev: "Kişiler arası bulaşmayı önler. Her kişi yenisini kullanır." },
  { kod: "M07-P04", ad: "Basmalı düğme (TEST)", gorev: "Sıfır basıncı alır ve üfleme testini başlatır." },
  { kod: "M07-P05", ad: "Basmalı düğme (KALİBRASYON)", gorev: "3 L şırınga vuruşuyla kazancı ölçer ve kaydeder." },
  { kod: "M07-P06", ad: "3 L kalibrasyon şırıngası (spirometri için)", gorev: "Bilinen hacmi boruya iterek hacim ölçümünü sınar." },
  { kod: "M08-P01", ad: "Pompa gövdesi, 3B baskı (motor yatağı, mil yatağı, şırınga yatağı)", gorev: "Motoru, mili ve şırıngayı aynı eksende tutar." },
  { kod: "M08-P02", ad: "NEMA 17 step motor (1,8°, turda 200 adım)", gorev: "Mili küçük ve eşit adımlarla döndürür." },
  { kod: "M08-P03", ad: "M6 vidalı mil (1,0 mm adım), M6 somun, esnek kaplin, 2 kılavuz çubuk", gorev: "Dönmeyi düz itmeye çevirir." },
  { kod: "M08-P04", ad: "İtici blok, 3B baskı", gorev: "Mil üstünde kayar ve yük hücresi üstünden pistonu iter." },
  { kod: "M08-P05", ad: "20 mL iğnesiz Luer kilitli şırınga ve uzatma hortumu (sadece su)", gorev: "İtilen pistonla suyu bardağa iletir." },
  { kod: "M08-P06", ad: "TMC2209 step motor sürücü kartı ve 100 µF kondansatör", gorev: "Adım sinyalini motor akımına çevirir." },
  { kod: "M08-P07", ad: "Çubuk tipi yük hücresi, 5 kg", gorev: "Piston kuvvetini ölçer; tıkanmayı algılar." },
  { kod: "M08-P08", ad: "HX711 yük hücresi yükselteç kartı", gorev: "Yük hücresi sinyalini yükseltir ve sayıya çevirir." },
  { kod: "M08-P09", ad: "Kollu mikro anahtar (2 adet)", gorev: "Bloğun başlangıç yerini ve şırınganın boşaldığını bildirir." },
  { kod: "M08-P10", ad: "Basmalı düğme (3 adet: BAŞLAT/DUR, HIZ +, HIZ −)", gorev: "Pompayı başlatır, durdurur ve hızı ayarlar." },
  { kod: "M08-P11", ad: "Pasif piezo buzzer ve 100 Ω direnç", gorev: "Tıkanma ve şırınga alarmlarında ses verir." },
  { kod: "M08-P12", ad: "Hassas terazi (0,01 g okumalı) ve su bardağı", gorev: "Pompanın verdiği suyu tartarak hacim hatasını ölçer." },
];
export const ALL_PARTS = [...COMMON, ...MODULE_PARTS];
export const byCode = (kod) => ALL_PARTS.find((p) => p.kod === kod);

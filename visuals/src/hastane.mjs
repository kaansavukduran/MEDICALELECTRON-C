// Sanal hastane: oda, cihaz ve modül kaydı. Tek kaynak.
// Site (tools/build-site.mjs) ve figür (visuals/src/build-hastane.mjs) bu dosyayı okur.
// durum: "hazir" = modül yazıldı, "yakinda" = modül henüz yazılmadı.

export const MODULES = [
  { no: 0, slug: "m00-temel-beceriler", ad: "Temel beceriler ve sinyal işleme", durum: "hazir" },
  { no: 1, slug: "m01-atesolcer", ad: "Dijital ateşölçer", durum: "hazir" },
  { no: 2, slug: "m02-nabiz-oksimetre", ad: "Nabız oksimetre", durum: "hazir" },
  { no: 3, slug: "m03-ekg", ad: "EKG", durum: "hazir" },
  { no: 4, slug: "m04-steteskop", ad: "Elektronik steteskop", durum: "hazir" },
  { no: 5, slug: "m05-tansiyon", ad: "Otomatik tansiyon aleti", durum: "hazir" },
  { no: 6, slug: "m06-hasta-basi-monitoru", ad: "Hasta başı monitörü", durum: "hazir" },
  { no: 7, slug: "m07-spirometre", ad: "Spirometre", durum: "hazir" },
  { no: 8, slug: "m08-siringa-pompasi", ad: "Şırınga (infüzyon) pompası", durum: "hazir" },
  { no: 9, slug: "m09-ventilator", ad: "Ventilatör modeli", durum: "yakinda" },
  { no: 10, slug: "m10-defibrilator", ad: "Defibrilatör (yazılım)", durum: "yakinda" },
  { no: 11, slug: "m11-ultrason", ad: "Ultrason", durum: "yakinda" },
  { no: 12, slug: "m12-bt", ad: "BT (tomografi), görünür ışıkla", durum: "yakinda" },
  { no: 13, slug: "m13-mri", ad: "MRI", durum: "yakinda" },
  { no: 14, slug: "m14-nukleer-tip", ad: "Nükleer tıp ve PET (simülasyon)", durum: "yakinda" },
  { no: 15, slug: "m15-ameliyathane-laboratuvar", ad: "Ameliyathane ve laboratuvar", durum: "yakinda" },
  { no: 16, slug: "m16-kalite-mevzuat", ad: "Kalite ve mevzuat", durum: "yakinda" },
];

// col: x ekseni (0 = arka sol), row: y ekseni (0 = arka sağ). Oda planı 130 x 100 birim.
// bicim: "model" = okuyucu eğitim modeli yapar; "figur" = sadece kesit figürü ve simülatör.
export const ROOMS = [
  {
    id: "goruntuleme", ad: "Görüntüleme (radyoloji)", col: 0, row: 0,
    ozet: "Vücudun içini kesmeden gösteren cihazlar.",
    cihazlar: [
      { id: "ultrason", ad: "Ultrason", modul: 11, bicim: "model" },
      { id: "bt", ad: "BT (bilgisayarlı tomografi)", modul: 12, bicim: "model" },
      { id: "mri", ad: "MRI (manyetik rezonans görüntüleme)", modul: 13, bicim: "simulasyon" },
    ],
  },
  {
    id: "nukleer", ad: "Nükleer tıp", col: 1, row: 0,
    ozet: "Vücuda verilen izleyici maddenin yaydığı ışınımı ölçen cihazlar. Bu depoda sadece simülasyon (B1 kural 4).",
    cihazlar: [
      { id: "gamaKamera", ad: "Gama kamera", modul: 14, bicim: "simulasyon" },
      { id: "pet", ad: "PET (pozitron emisyon tomografisi)", modul: 14, bicim: "simulasyon" },
    ],
  },
  {
    id: "ameliyathane", ad: "Ameliyathane", col: 2, row: 0,
    ozet: "Ameliyat sırasında kullanılan cihazlar. Enerji veren cihazlar sadece figür ile anlatılır (B1 kural 3).",
    cihazlar: [
      { id: "anestezi", ad: "Anestezi makinesi", modul: 15, bicim: "figur" },
      { id: "elektrokoter", ad: "Elektrokoter", modul: 15, bicim: "figur" },
      { id: "endoskop", ad: "Endoskop", modul: 15, bicim: "model" },
    ],
  },
  {
    id: "laboratuvar", ad: "Laboratuvar ve sterilizasyon", col: 0, row: 1,
    ozet: "Kan ve doku örneklerini işleyen, aletleri temizleyen cihazlar.",
    cihazlar: [
      { id: "numunekabi", ad: "Numune taşıma kabı", modul: 15, bicim: "model" },
      { id: "santrifuj", ad: "Santrifüj", modul: 15, bicim: "model" },
      { id: "inkubator", ad: "İnkübatör (PID sıcaklık kontrolü)", modul: 15, bicim: "model" },
      { id: "otoklav", ad: "Otoklav", modul: 15, bicim: "figur" },
    ],
  },
  {
    id: "yogun-bakim", ad: "Yoğun bakım", col: 1, row: 1,
    ozet: "Hastanın yaşamsal değerlerini sürekli izleyen ve destekleyen cihazlar.",
    cihazlar: [
      { id: "monitor", ad: "Hasta başı monitörü", modul: 6, bicim: "model" },
      { id: "ventilator", ad: "Ventilatör (test balonu ile)", modul: 9, bicim: "model" },
      { id: "pompa", ad: "Şırınga pompası (sadece su)", modul: 8, bicim: "model" },
    ],
  },
  {
    id: "acil", ad: "Acil servis", col: 2, row: 1,
    ozet: "Hızlı karar için kalp ritmini okuyan ve ritmi düzelten cihazlar.",
    cihazlar: [
      { id: "ekg", ad: "EKG", modul: 3, bicim: "model" },
      { id: "defibrilator", ad: "Defibrilatör (sadece yazılım)", modul: 10, bicim: "simulasyon" },
    ],
  },
  {
    id: "solunum", ad: "Solunum laboratuvarı", col: 0, row: 2,
    ozet: "Akciğerin hava hacmini ve akışını ölçen cihazlar.",
    cihazlar: [{ id: "spirometre", ad: "Spirometre", modul: 7, bicim: "model" }],
  },
  {
    id: "poliklinik", ad: "Poliklinik ve triyaj", col: 1, row: 2,
    ozet: "Hastanın ilk muayenesinde kullanılan temel ölçüm cihazları.",
    cihazlar: [
      { id: "atesolcer", ad: "Dijital ateşölçer", modul: 1, bicim: "model" },
      { id: "oksimetre", ad: "Nabız oksimetre", modul: 2, bicim: "model" },
      { id: "steteskop", ad: "Elektronik steteskop", modul: 4, bicim: "model" },
      { id: "tansiyon", ad: "Otomatik tansiyon aleti", modul: 5, bicim: "model" },
    ],
  },
  {
    id: "atolye", ad: "Klinik mühendislik atölyesi", col: 2, row: 2,
    ozet: "Cihazların bakımını, onarımını ve güvenlik testini yapan ekibin odası. Öğrenme buradan başlar.",
    cihazlar: [
      { id: "esp32", ad: "ESP32 DevKit V1 kartı", modul: 0, bicim: "model" },
      { id: "breadboard", ad: "Breadboard", modul: 0, bicim: "model" },
      { id: "multimetre", ad: "Multimetre", modul: 0, bicim: "model" },
      { id: "havya", ad: "Havya istasyonu", modul: 0, bicim: "model" },
      { ad: "Tasarım dosyası, risk analizi, mevzuat", modul: 16, bicim: "belge" },
    ],
  },
];

export const BICIM = {
  model: "eğitim modeli + figür + simülatör",
  simulasyon: "figür + simülatör (model yok)",
  figur: "kesit figürü",
  belge: "belge",
};

export const moduleOf = (no) => MODULES.find((m) => m.no === no);

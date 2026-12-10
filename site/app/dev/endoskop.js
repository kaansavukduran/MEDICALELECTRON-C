// MODÜL 15 · Video endoskop sistemi.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Kule: tekerlekler, taban levhası, 2 arka dikme ve 3 raf. Işık kaynağı alt rafa, video işlemci orta rafa, ekran ayağı üst rafa oturur.
// Kontrol gövdesi üst rafın sağındaki çatal tutucuda durur. Esnek tüp tutucudan aşağı sarkar ve ucu taban levhasında yatar.
// Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, tube, wheels, screen, part, grp, rotZ } from "./lib.js";

export const info = { ad: "Video endoskop sistemi", modul: 15, klinikte: "Ucunda kamera olan esnek bir tüple mide ve bağırsak içini görüntüler.", parts: {
  kule: ["Kule", "Sistemi taşır."], isik_kaynagi: ["Işık kaynağı", "Ucu aydınlatan ışığı üretir."], video_islemci: ["Video işlemci", "Kamera görüntüsünü işler."],
  ekran: ["Ekran", "Canlı görüntüyü gösterir."], kontrol_govdesi: ["Kontrol gövdesi", "Hekimin tuttuğu sap. Tekerlekler ucu büker."],
  esnek_tup: ["Esnek tüp", "Vücut içine giren tüp. İçinden ışık lifi, kamera kablosu ve çalışma kanalı geçer."], uc_kamera_isik: ["Uç: kamera ve ışık", "Görüntüyü alır ve alanı aydınlatır."] } };

const PL = 0.14, S1 = 0.44, S2 = 0.6, S3 = 0.76; // taban levhası üstü ve raf üst yüzleri
const HX = 0.32, HZ = 0.15;                       // kontrol gövdesinin ekseni
// Düz levha, yüzü 4x4 bölmeli. Şekil box() ile aynıdır. Neden: denetimdeki BVH yakınlık sorgusu tek düğümlü (12 üçgenli)
// bir kutuyu, üstüne oturan silindir veya boruyla değmiyor sayabiliyor. Bölmeli yüz bu yanlış "havada" sonucunu önler.
function slab(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 4, 1, 4), mat);
  m.castShadow = true; m.receiveShadow = true; m.position.set(x, y, z);
  return m;
}

export function build() {
  const g = new THREE.Group();
  const shelf = (yTop) => box(0.44, 0.02, 0.44, M.grey, 0, yTop - 0.01, -0.01);
  part(g, "kule", grp(wheels(0.4, 0.4), slab(0.46, 0.04, 0.46, M.grey, 0, PL - 0.02, 0),
    box(0.03, S3 - PL, 0.03, M.zinc, -0.2, (PL + S3) / 2, -0.22), box(0.03, S3 - PL, 0.03, M.zinc, 0.2, (PL + S3) / 2, -0.22),
    shelf(S1), shelf(S2), shelf(S3),
    // Çatal tutucu: üst raftan sağa uzanan kol ve iki yan çubuk. Önü açıktır.
    box(0.13, 0.02, 0.03, M.zinc, 0.285, S3 - 0.01, 0.115), box(0.02, 0.02, 0.06, M.zinc, 0.3, S3 - 0.01, 0.16), box(0.02, 0.02, 0.06, M.zinc, 0.34, S3 - 0.01, 0.16)), [0, 0, 0]);
  part(g, "isik_kaynagi", box(0.4, 0.12, 0.4, M.white, 0, S1 + 0.06, 0), [0, 0, 0.35]);
  part(g, "video_islemci", box(0.4, 0.12, 0.4, M.white, 0, S2 + 0.06, 0), [0, 0, 0.45]);
  part(g, "ekran", grp(box(0.04, 0.3, 0.04, M.zinc, 0, S3 + 0.15, -0.15), box(0.5, 0.32, 0.04, M.dark, 0, S3 + 0.28 + 0.16, -0.15, 0.01), screen(0.46, 0.28, "us", 0, S3 + 0.44, -0.1295)), [0, 0.25, 0]);
  part(g, "kontrol_govdesi", grp(box(0.05, 0.16, 0.05, M.dark, HX, S3 + 0.08, HZ), rotZ(cyl(0.025, 0.025, 0.012, M.grey, HX - 0.031, S3 + 0.11, HZ, 18))), [0, 0.25, 0]);
  // Esnek tüp: kontrol gövdesinin altından çatalın açıklığından geçer, aşağı sarkar ve taban levhasında yatar.
  const ty = PL + 0.0068; // eğri düz kısma inerken 0,6 mm sarkar; bu pay tüpü levhanın üstünde tutar.
  part(g, "esnek_tup", tube([[HX, S3, HZ], [HX, S3 - 0.04, HZ], [HX + 0.01, 0.55, 0.2], [0.31, 0.35, 0.22], [0.27, 0.22, 0.2], [0.21, ty + 0.01, 0.185], [0.15, ty, 0.18], [0.08, ty, 0.18], [0.0, ty, 0.18]], 0.006, M.black, 96), [0, 0, 0.3]);
  part(g, "uc_kamera_isik", grp(rotZ(cyl(0.0065, 0.0065, 0.02, M.steel, -0.0102, PL + 0.0066, 0.18, 12)), box(0.004, 0.006, 0.004, M.ledBlue, -0.0222, PL + 0.0066, 0.18)), [0, 0, 0.45]);
  return g;
}

const SVC = "Medikal cihaz yetkili servisi";
const ALT = "Bu depoda endoskop kiti yoktur. ÖNERİ: hazır USB veya Wi-Fi endoskop kamerasıyla ilke bir boru içinde gözlenebilir.";
export const q = {
  kule: { group: "Taşıyıcı", color: "#adb5bd", mass: 25, like: "Raflı tekerlekli televizyon sehpası.", without: "Cihazlar üst üste durmaz. Sistem ameliyat masasına götürülemez.",
    make: { mode: "buy", difficulty: 1, time: "1 saat montaj", qty: 1,
      why: "Endoskopi kulesi cihazlarla birlikte gelir. Yük ve devrilme testinden geçer.",
      joins: "Cihazlar raflara oturur ve kayışla sabitlenir. Kontrol gövdesi sağdaki çatal tutucuya asılır.", connects: ["isik_kaynagi", "video_islemci", "ekran", "kontrol_govdesi", "esnek_tup"],
      source: { names: ["Endoskopi kulesi", "Endoscopy cart"], spec: "Raf genişliği cihazlarla uyumlu olmalı. Tekerlekte fren olmalı.", search: ["endoscopy cart", "endoskopi arabası"],
        where: [SVC, "Medikal mobilya satıcısı"], alt: ALT },
      safety: "Tekerlek frenlerini kilitle. Ağır cihazı alt rafa koy." } },
  isik_kaynagi: { group: "Görüntü zinciri", color: "#ffb703", mass: 8, stage: 0, like: "Projektör lambası.", without: "Vücut içi karanlık kalır. Kamera görüntü alamaz.",
    detail: "Işık bir lif demetiyle tüpün ucuna taşınır. Kaynak LED veya ksenon lamba olabilir.",
    make: { mode: "buy", difficulty: 3, time: "20 dk takma", qty: 1,
      why: "Medikal ışık kaynağı çok parlak ışık üretir ve ısısını denetler. Evde yapılamaz.",
      joins: "Alt rafa oturur. Esnek tüpün ışık fişi ön sokete takılır.", connects: ["kule", "esnek_tup"],
      source: { names: ["Endoskop ışık kaynağı", "Endoscope light source"], spec: "Fiş tipi endoskopla aynı marka olmalı.", search: ["endoscope light source"], where: [SVC], alt: ALT },
      safety: "Işık kaynağının çıkışına bakma; göz zarar görür. Işık lifinin ucu ısınır; ucu örtüye değdirme." } },
  video_islemci: { group: "Görüntü zinciri", color: "#4895ef", mass: 7, stage: 0, like: "Kamera ile televizyon arasındaki kutu.", without: "Kamera sinyali görüntüye çevrilmez.",
    make: { mode: "buy", difficulty: 4, time: "20 dk takma", qty: 1,
      why: "Görüntü işleme kartı özel tasarımdır ve medikal onay ister.",
      joins: "Orta rafa oturur. Esnek tüpün kamera fişi ve ekran kablosu arka yüze takılır.", connects: ["kule", "ekran", "esnek_tup"],
      source: { names: ["Video işlemci", "Video processor (endoscopy)"], spec: "Endoskopla aynı marka ve seri olmalı.", search: ["endoscopy video processor"], where: [SVC], alt: ALT },
      safety: "Kasayı açmadan önce şebeke fişini çek. İçini sadece yetkili servis açar." } },
  ekran: { group: "Görüntü zinciri", color: "#9b5de5", mass: 6, stage: 0, like: "Televizyon.", without: "Hekim vücut içini göremez.",
    make: { mode: "buy", difficulty: 1, time: "20 dk takma", qty: 1,
      why: "Ekran paneli fabrikada üretilir. Evde yapılamaz.",
      joins: "Ayağı üst rafa 4 vidayla bağlanır. Görüntü kablosu video işlemciye gider.", connects: ["kule", "video_islemci"],
      source: { names: ["Medikal monitör", "LCD monitör"], spec: "Görüntü girişi video işlemciyle uyumlu olmalı.", search: ["medical display VESA", "LCD monitör"], where: [SVC, "Bilgisayar mağazası"] },
      safety: "Ekran camını bükme; kırılan cam keser." } },
  kontrol_govdesi: { group: "Endoskop", color: "#e76f51", mass: 0.6, stage: 0, like: "Oyun kolunun sapı.", without: "Uç bükülemez. Hekim yön değiştiremez.",
    detail: "Tekerlekler tüp içindeki telleri çeker. Teller ucu yukarı, aşağı, sağa ve sola büker.",
    make: { mode: "buy", difficulty: 5, time: "Sadece yetkili servis", qty: 1,
      why: "Gövde, tüp ve uç tek parça üretilir. Sızdırmazlık ve temizlik testinden geçer.",
      joins: "Kuledeki çatal tutucuya asılır. Esnek tüp alt ucundan çıkar.", connects: ["kule", "esnek_tup"],
      source: { names: ["Video endoskop (gastroskop, kolonoskop)", "Video endoscope"], spec: "Video işlemciyle aynı marka ve seri olmalı.", search: ["video gastroscope service"], where: [SVC], alt: ALT },
      safety: "Gövdeyi düşürme. Her kullanımdan sonra yetkili personel temizler ve dezenfekte eder." } },
  esnek_tup: { group: "Endoskop", color: "#2a9d8f", mass: 0.8, stage: 1, like: "Bükülebilir bir pipet.", without: "Uç vücut içine ulaşmaz. Işık ve görüntü taşınmaz.",
    make: { mode: "buy", difficulty: 5, time: "Endoskopla birlikte gelir", qty: 1,
      why: "Tüp içinde ışık lifi, kamera kablosu, bükme telleri ve çalışma kanalı vardır. Evde yapılamaz.",
      joins: "Bir ucu kontrol gövdesine sabittir. Ucu kamera ve ışık başlığını taşır.", connects: ["kontrol_govdesi", "uc_kamera_isik", "isik_kaynagi", "video_islemci"],
      source: { names: ["Endoskop ekleme tüpü", "Insertion tube"], spec: "Sadece üretici değiştirir.", search: ["endoscope insertion tube repair"], where: [SVC], alt: ALT },
      safety: "Tüpü keskin açıyla bükme; lifler kırılır. Eğitim kamerasını vücut içine sokma." } },
  uc_kamera_isik: { group: "Endoskop", color: "#ef476f", mass: 0.01, stage: 0, like: "Telefonun ön kamerası ve flaşı.", without: "Görüntü alınmaz; alan aydınlanmaz.",
    detail: "Uçta çok küçük bir görüntü sensörü ve iki ışık penceresi vardır. Çalışma kanalının ağzı da uçtadır.",
    make: { mode: "buy", difficulty: 5, time: "Endoskopla birlikte gelir", qty: 1,
      why: "Milimetre boyutunda kamera ve mercek fabrikada üretilir. Evde yapılamaz.",
      joins: "Esnek tüpün ucuna fabrikada yapıştırılır.", connects: ["esnek_tup"],
      source: { names: ["Endoskop distal ucu", "Distal tip"], spec: "Sadece üretici değiştirir.", search: ["endoscope distal tip"], where: [SVC], alt: ALT },
      safety: "Ucun camını sert yüzeye çarpma. Eğitim kamerasını vücut içine sokma." } },
};

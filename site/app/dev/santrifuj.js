// MODÜL 15 · Masa üstü santrifüj.
// Geometri birimi metre (sayfada cm'ye büyütülür). Parça bilgisi: info.parts. exploded-3d-q alanları: q.
// Gövde içi boş bir silindir kabuktur: taban, yan duvar ve ortası delik bir ara kat. Motor tabanda durur; mili ara kattaki
// delikten geçer ve rotoru taşır. Kapak üstten, kilit önden, rotor ve motor yukarıdan çıkar. Kütleler tahminidir.
import * as THREE from "three";
import { M, box, cyl, shell, part, grp } from "./lib.js";

export const info = { ad: "Laboratuvar santrifüjü", modul: 15, klinikte: "Kan örneğini hızla döndürür. Ağır hücreler dibe, plazma üste ayrılır.", parts: {
  govde: ["Gövde", "Motoru ve kartı taşır."], kapak: ["Kapak", "Dönme sırasında kapalı ve kilitli kalır."], rotor_ve_tupler: ["Rotor ve tüpler", "Tüpleri açılı tutar ve döndürür."],
  motor: ["Motor", "Rotoru dakikada binlerce tur döndürür."], kilit: ["Kapak kilidi", "Rotor dururken kapağın açılmasını önler."] } };

const R = 0.17, H = 0.2;
// Eksen y yönünde içi boş halka.
const ring = (rOut, rIn, h, y, mat) => { const m = shell(rOut, rIn, h, mat); m.rotation.x = 0; m.position.y = y; return m; };

export function build() {
  const g = new THREE.Group();
  part(g, "govde", grp(ring(R, R - 0.01, H, H / 2, M.white), cyl(R - 0.0102, R - 0.0102, 0.01, M.grey, 0, 0.005, 0, 40),
    ring(R - 0.0102, 0.056, 0.01, 0.095, M.grey)), [0, 0, 0]);
  // Kapak: gövdenin üst kenarına oturan şeffaf disk ve tutamak.
  part(g, "kapak", grp(cyl(R, R, 0.015, M.clear, 0, H + 0.0075, 0, 40), cyl(0.04, 0.04, 0.02, M.grey, 0, H + 0.025, 0, 20)), [0, 0.3, -0.36]);
  // Rotor: mile oturan koni. Tüpler 0,6 rad açıyla rotorun içine gömülüdür (aynı parça).
  const rotor = new THREE.Group();
  rotor.add(cyl(0.11, 0.07, 0.05, M.steel, 0, 0.17, 0, 32));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, t = cyl(0.008, 0.006, 0.07, M.clear, Math.cos(a) * 0.085, 0.163, Math.sin(a) * 0.085, 10);
    t.rotation.z = Math.cos(a) * 0.6; t.rotation.x = -Math.sin(a) * 0.6; rotor.add(t);
  }
  part(g, "rotor_ve_tupler", rotor, [0, 0.3, 0]);
  // Motor: tabana oturan gövde + rotoru taşıyan mil.
  part(g, "motor", grp(cyl(0.05, 0.05, 0.08, M.dark, 0, 0.05, 0, 24), cyl(0.008, 0.008, 0.055, M.steel, 0, 0.1175, 0, 12)), [0, 0.2, 0]);
  // Kilit: ön duvarın dışına vidalı mandal kutusu. Kapağın kenarını tutar.
  part(g, "kilit", box(0.04, 0.03, 0.016, M.red, 0, 0.185, R + 0.0082, 0.003), [0, 0, 0.08]);
  return g;
}

const ELEK = "Elektronik komponent satıcısı", LAB = "Laboratuvar cihazı yetkili satıcısı";
const DONER = "Rotor dönerken kapağı açma. Tüpleri her zaman karşılıklı ve eşit dolulukta yerleştir. Dengesiz rotor sarsılır ve kırılabilir.";

export const q = {
  govde: { group: "Gövde", color: "#adb5bd", mass: 4.5, order: 0,
    like: "Çamaşır makinesinin dış kazanı.", without: "Motor ve rotor açıkta kalır. Kırılan tüp parçaları çevreye savrulur.",
    detail: "Gövde içi boş bir kazandır. Ara kat motoru rotordan ayırır. Duvarlar kopan bir rotor parçasını içeride tutacak kalınlıktadır.",
    make: { mode: "buy", qty: 1, why: "Gerçek santrifüjün gövdesi kopan rotoru tutacak biçimde test edilir. Evde bu dayanım sağlanamaz.",
      joins: "Motor tabana 4 vidayla bağlanır. Kapak arka menteşeye, kilit ön duvara bağlanır.", connects: ["motor", "kapak", "kilit"],
      source: { names: ["Masa üstü santrifüj", "Laboratuvar santrifüjü (benchtop centrifuge)"], spec: "Rotor tipi ve tüp boyu laboratuvarın tüpüne uymalı. Kapak kilidi ve dengesizlik algılama olmalı.", search: ["masa üstü santrifüj", "laboratuvar santrifüjü"], where: [LAB, "Medikal cihaz yetkili servisi"], alt: "MODÜL 15'te santrifüj yapılmaz. Santrifüj ilkesi bu 3B model ve simülasyonla öğrenilir." },
      safety: DONER } },
  kapak: { group: "Güvenlik", color: "#4895ef", mass: 0.6, stage: 0,
    like: "Düdüklü tencerenin kapağı: kapanmadan çalışmaz.", without: "Dönen rotora el değebilir. Kırılan tüpün parçaları ve kan damlacıkları dışarı savrulur.",
    detail: "Kapak arkadan menteşelidir. Şeffaf pencere dönüşü açmadan izlemeyi sağlar. Kapak kapanmadan motor çalışmaz.",
    make: { mode: "buy", qty: 1, why: "Kapak darbe testinden geçmiş plastik veya metaldir. Gövdeyle birlikte gelir.",
      joins: "Arka kenardan menteşeyle gövdeye bağlanır. Ön kenarı kilide oturur.", connects: ["govde", "kilit"],
      source: { names: ["Santrifüj kapağı (yedek parça)"], spec: "Sadece aynı model santrifüjün yedek parçasını kullan.", search: ["santrifüj kapak yedek parça"], where: ["Medikal cihaz yetkili servisi"], alt: "Eğitimde bu parça sadece 3B modelde incelenir." },
      safety: "Kapağı sadece rotor tam durunca aç. Kapak kilidini zorlama." } },
  kilit: { group: "Güvenlik", color: "#ef476f", mass: 0.15, stage: 0,
    like: "Asansör kapısının kilidi: kabin durmadan kapı açılmaz.", without: "Rotor dönerken kapak açılabilir. Bu, el yaralanmasına ve örnek saçılmasına yol açar.",
    detail: "Kilit bir elektromıknatıs veya motorlu mandaldır. Kart rotorun durduğunu ölçünce kilidi bırakır. Kapak açıksa motor çalışmaz.",
    make: { mode: "buy", qty: 1, why: "Kilit cihazın güvenlik parçasıdır. Üretici testinden geçmiş olmalıdır.",
      joins: "Ön duvarın dışına vidalanır. Kartın kilit çıkışına kabloyla bağlanır.", connects: ["govde", "kapak"],
      source: { names: ["Santrifüj kapak kilidi (yedek parça)", "Kapak kilit anahtarı (lid lock)"], spec: "Sadece aynı model cihazın yedek parçası takılır.", search: ["santrifüj kapak kilidi"], where: ["Medikal cihaz yetkili servisi"], alt: "Kilit mantığı MODÜL 15'te yazılımla öğrenilebilir: kapak sensörü açıksa çıkış kapalı kalır." },
      safety: "Kilidi devre dışı bırakma. Kilitsiz santrifüj kullanılmaz." } },
  rotor_ve_tupler: { group: "Dönen kısım", color: "#e76f51", mass: 1.2, stage: 1,
    like: "Dönme dolap: tüpler kabinler gibi çevrede durur.", without: "Tüpler dönemez. Kan bileşenlerine ayrılmaz.",
    detail: "Sabit açılı rotor tüpleri yaklaşık 35° eğik tutar. Dönmede ağır hücreler tüpün dış dibine iner. Bağıl merkezkaç kuvveti (RCF) devir hızına ve yarıçapa bağlıdır.",
    make: { mode: "buy", qty: 1, why: "Rotor çok yüksek devirde döner. Malzemesi ve dengesi üreticinin testinden geçmiş olmalıdır.",
      joins: "Motor milinin ucuna oturur. Üstten bir somunla sıkılır.", connects: ["motor", "govde"],
      source: { names: ["Santrifüj rotoru (sabit açılı)", "Santrifüj tüpü (15 mL veya 50 mL)"], spec: "Rotor sadece aynı model cihaza takılır. Tüp boyu rotor yuvasına uymalı.", search: ["santrifüj tüpü 15 ml", "sabit açılı rotor"], where: [LAB], alt: "Eğitimde tüp dengesi ağırlıkla denenebilir: karşılıklı tüpler aynı kütlede olmalı." },
      safety: DONER } },
  motor: { group: "Dönen kısım", color: "#f4a261", mass: 2.0, stage: 2,
    like: "Matkap motoru, ama dikey ve çok hızlı.", without: "Rotor dönmez.",
    detail: "Motor fırçasız DC motordur. Kart devir hızını sensörle ölçer ve ayarlar. Dengesizlik sensörü sarsıntıda motoru durdurur.",
    make: { mode: "buy", qty: 1, why: "Yüksek devirli motor ve sürücüsü üretici tarafından dengelenir. Kendi yapımı motor rotoru güvenle döndüremez.",
      joins: "Gövde tabanına 4 vidayla bağlanır. Mili ara kattaki delikten geçer ve rotoru taşır.", connects: ["govde", "rotor_ve_tupler"],
      source: { names: ["Fırçasız DC motor (BLDC)"], spec: "Santrifüj motoru sadece aynı model cihazın yedek parçasıyla değiştirilir.", search: ["santrifüj motoru yedek parça"], where: ["Medikal cihaz yetkili servisi", ELEK], alt: "MODÜL 15 bu cihazı yapmaz. Devir ölçümü ve motor sürme ilkesi MODÜL 15 kitindeki fanla denenir." },
      safety: "Motorun bakımını sadece yetkili servis yapar. Cihazı açmadan önce fişini çek." } },
};

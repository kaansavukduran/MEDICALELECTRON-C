// Örnek süreçler. Aynı kimlik farklı işlevler için kullanıldığında cihaz öncelikli.
import { additions } from "./wards/index.js";
import { fabrication } from "./wards/materials.js";
const processes = new Map();
for(const item of additions) for(const p of item.parts) processes.set(item.id+"."+p.key,fabrication(p.shape));
function group(keys, process, check) {
  for (const key of keys.split(" ")) {
    if (processes.has(key)) throw Error("Üretim örneği tekrarlı: "+key);
    processes.set(key,{process,check});
  }
}
group("govde kapak kabuk_sol kabuk_sag bas alt_govde ust_kapak kasa on_kapak gantri_kapagi arka_kapak dis_kapak ust_bas_kasasi bas_kapagi kontrol_govdesi arka_kasa on_panel kilif lid clip object",
  "Bir polimer kalıpta şekillenir. Duvar kalınlığı soğuma sırasında parçanın eğilmesini etkiler.",
  "Kenarlar düzgün mü, eşleşen yüzeyler aralık bırakmadan oturuyor mu?");
group("etiket alt_bant donus_elektrodu",
  "Esnek taşıyıcı tabakaya yapışkan kaplanır. Tabaka kesilerek koruyucu yüzeyle birleştirilir.",
  "Kırışma, hava kabarcığı veya kenar kalkması var mı?");
group("ekran oled",
  "Cam veya polimer üzerindeki piksel dizisi sürücü devresine bağlanır. Koruyucu katman görüntüyü dış etkilerden korur.",
  "Örnek desende tüm rakamlar ve simgeler eksiksiz görünüyor mu?");
group("kart izolasyon_karti yukselteç olcum_modulleri yuksek_gerilim_karti guc_karti modul kontrolcu isleme_unitesi video_islemci esp32 bms buck ad8232 hx711 driver drv mosfet",
  "Yalıtkan plaka üzerindeki bakır yollar sinyali taşır. Otomatik dizgi makinesi bileşenleri kart üzerindeki temas alanlarına yerleştirir.",
  "Optik incelemede ters bileşen veya komşu uçları birleştiren lehim var mı?");
group("pil guc_ve_pil pil_ve_sigorta cells",
  "Üretici, hücreleri yalıtılmış bir paket ya da pil yuvasıyla bütünleştirir. Temas yüzeyleri enerji aktarımını sağlar.",
  "Üretim kaydında hücre tipi ve koruma değerleri tasarımla eşleşiyor mu? Paketi açma.");
group("tetik tus_takimi dugme enerji_dugmesi kontrol_paneli dugmeler doner_anahtar sicaklik_ayari pot sw ack btest bcal buttons limits",
  "Kalıplanmış bir kumanda yüzeyi, mekanik hareketi elektriksel değişime dönüştüren anahtara veya algılayıcıya bağlanır.",
  "Deneme düzeneğinde her konum beklenen komutu üretiyor mu?");
group("led alarm_isigi isik_kaynagi uc_kamera_isik rgb leds",
  "Işık yayan yarı iletken, taşıyıcıya bağlanıp optik bir kılıfla korunabilir. Kılıf ışığın yayılma açısını etkiler.",
  "Örnek ışık dağılımı tasarlanan görüş alanına uyuyor mu?");
group("mercek fotodiyot termopil dedektor_dizisi mlx max array",
  "Optik yüzey taşıyıcıdaki referans noktalarına göre hizalanır. Yüzey ve açıklık, algılayıcıya ulaşan ışığı etkiler.",
  "Sabit bir referans kaynağıyla bakıldığında hizalama hatası veya gölgelenme var mı?");
group("elektrot_kablolari hasta_kablolari prob_kablosu kalem_kablosu problar kablo wires leads usb",
  "İnce metal teller bükülerek esnek bir iletken oluşturur. Yalıtkan kılıf ve uç desteği bükülme yükünü dağıtır.",
  "Kabloyu bükme deneyinden sonra yalıtım ve iletim sürekliliği korunuyor mu?");
group("yay guc_raylari metal_klipsler usb_soketi pinler soketler",
  "Metal şerit ya da tel şekillendirilir. Alaşım ve kesit, parçanın temas kuvvetini ve esnekliğini etkiler.",
  "Tekrarlı kullanım deneyinde kalıcı eğilme veya gevşeme oluyor mu?");
group("ust_yastik alt_yastik diyafram kulaklik korukler test_akcigeri lung",
  "Esnek polimer kalıpta şekillendirilir. Kalınlık ve sertlik, kuvvet kalkınca parçanın ilk biçimine dönmesini etkiler.",
  "Tekrarlı esnemeden sonra çatlak veya kalıcı biçim değişikliği var mı?");
group("hortum hasta_devresi esnek_tup circuit akis_borusu",
  "Polimer bir kalıptan sürekli geçirilerek içi boş boru üretilir. Katmanlar ve duvar kalınlığı bükülme davranışını belirler.",
  "Kesit boyunca iç çap tutarlı mı, bükümde geçiş daralıyor mu?");
group("manset cuff",
  "Dokuma dış kılıf, esnek bir hava kesesini sarar. Dikişler ve kapatma yüzeyleri yükü dağıtır.",
  "Deneme kalıbında kılıf kayıyor mu, bağlantı yerleri hava kaçırıyor mu?");
group("siringa piston syringe",
  "Kalıplanmış gövde ve hareketli piston birbirine uygun ölçülerde üretilir. Yüzey düzgünlüğü sürtünmeyi etkiler.",
  "Test düzeneğinde piston kesintisiz ilerliyor mu, sızdırmazlık korunuyor mu?");
group("basinc_sensoru kuvvet_sensoru akis_sensoru sicaklik_sensoru basinc_gostergesi akis_olcerler load psensor dp temp sensors",
  "Algılayıcı eleman bir gövdeye yerleştirilir. Montaj gerilimi bile okumanın sıfır noktasını değiştirebilir.",
  "Bilinen birkaç referans değerde sapma ve tekrarlanabilirlik nasıl değişiyor?");
group("pompa valf emniyet_valfi inspirasyon_valfi ekspirasyon_valfi buharlastirici pump valve relief",
  "Akış kanalları işlenir ve uygun conta yüzeyleri oluşturulur. Yüzey kusurları sızdırmazlığı etkiler.",
  "Fabrika raporunda kaçak ve akış deneyleri tasarım sınırlarını karşılıyor mu?");
group("elek agizlik_filtresi co2_emici filter",
  "Gözenekli yapı bir taşıyıcıyla desteklenir. Açıklıkların büyüklüğü ve dağılımı akış direncini etkiler.",
  "Referans akışında basınç farkı öngörülen aralıkta mı?");
group("kol araba kaide ayak masa kule kabin cerceve dis_kasa raflar stand istasyon ana_unite jenerator santrifuj.govde otoklav.kapak chamber",
  "Taşıyıcı gövde, şekillendirilmiş sac veya profillerden birleştirilebilir. Büküm ve takviye parçaları rijitliği artırır.",
  "Öngörülen yük altında sehim, dengesizlik veya bağlantılarda gevşeme oluşuyor mu?");
group("gogus_basligi itici_blok mil kelepce kilit screw pusher head",
  "Parçanın oturma ve kılavuz yüzeylerine hassas işleme ile son ölçü verilir. Küçük çapaklar bile hizayı bozabilir.",
  "Eşleşen yüzeylerde sıkışma ya da tasarım dışı boşluk var mı?");
group("turbin fan rotor_ve_tupler doner_halka fanI table",
  "Dönen parçanın kütle dağılımı üretim sırasında dengelenir. Eksen dışındaki kütle titreşime neden olabilir.",
  "Fabrika testinde titreşim ve eksen kaçıklığı kabul sınırlarında mı?");
group("motor step_motor servo gradyan_bobini rf_bobini superiletken_miknatis",
  "İletken sargılar geometrisini koruyan bir taşıyıcıya sabitlenir. Sargıların konumu manyetik alan dağılımını etkiler.",
  "Yetkili üreticinin ölçümünde sargı yerleşimi ve elektriksel yalıtım uygun mu?");
group("mikrofon hoparlor mic buzzer sonar prob",
  "Titreşen eleman gövdeye bağlanır. Gövde ve temas katmanı sesin aktarımını etkiler.",
  "Referans sinyalle ölçülen frekans yanıtında beklenmeyen kayıp var mı?");
group("kristal sintilator_halkasi",
  "Işıldayan kristal blokların yüzeyleri işlenip optik algılayıcıyla eşleştirilir. Arayüzde ışık kaybı oluşabilir.",
  "Referans görüntüde komşu kanallar benzer yanıt veriyor mu?");
group("kolimator",
  "Yoğun bir malzemede belirli yönleri seçen açıklıklar oluşturulur. Geometri, geçirilecek ışının yönünü sınırlar.",
  "Üretim ölçümünde açıklıkların hizası ve genişliği çizime uyuyor mu?");
group("xray_tupu fotocogaltici_tupler",
  "İç elemanları taşıyan kapalı tüpte vakum korunur. Sızdırmazlık elektronların tüp içindeki hareketi için önemlidir.",
  "Üreticinin vakum bütünlüğü ve yalıtım kayıtları geçerli mi? Tüpü açma.");
group("soguk_kafa gaz_tupleri basinc_haznesi su_tanki",
  "Haznenin gövdesi ve bağlantı ağızları birlikte tasarlanır. Malzemenin çalışma ortamına uygunluğu belirleyicidir.",
  "Yetkili üreticinin sızdırmazlık ve dayanım kayıtları parçayla eşleşiyor mu?");
group("kondansator",
  "İletken yüzeyler yalıtkan bir katmanla ayrılır. Dielektrik katman yük depolama özelliğini etkiler.",
  "Üretici ölçümünde kapasite ve kaçak akım sınırlar içinde mi? Enerji depolayan parçaya dokunma.");
group("isitici heater havya_kalemi aktif_kalem",
  "İletken elemanlar ile tutulan ya da taşınan yüzeyler arasında yalıtım sağlanır. Katmanlar elektriksel ve ısıl davranışı belirler.",
  "Üreticinin yalıtım ve yüzey sıcaklığı testleri uygun mu?");
group("bb orta_kanal breadboard.govde",
  "Delik ve kanal dizisi yalıtkan bir gövdede kalıplanır. Düzenli aralık, bileşen bacaklarının hizalanmasını sağlar.",
  "Delik aralıkları örnek bağlantı parçasına uyuyor mu?");
group("tray tube frame",
  "Üç boyutlu yazıcı polimeri katmanlar halinde biriktirir. Baskı yönü dayanımı ve yüzey pürüzlülüğünü etkiler.",
  "Baskı çizimle aynı ölçüde mi, katmanlar arasında ayrılma var mı?");
group("usb_cipi regulator",
  "Yarı iletken yonga, dış bağlantı uçlarına bağlanarak paketlenir. Paket yongayı korur ve ısı aktarımını etkiler.",
  "Paket yönü ve uç dizilimi kart çizimiyle uyumlu mu?");
group("anten",
  "Bakır iz şekillendirilerek baskı devre üzerinde anten oluşturulabilir. Yakındaki metal parçalar alanı etkiler.",
  "Bitmiş kutuyla yapılan haberleşme deneyinde sinyal yeterli mi?");
group("cam_kapi",
  "Saydam panel kesilir, kenarları düzeltilir ve çerçeveye alınır. Uygun boşluk, panel kenarındaki gerilimi azaltır.",
  "Kapanırken kenarlar bir noktada sıkışıyor mu?");
group("uc_temizleyici",
  "Kıvrılmış metal teller gevşek bir demet oluşturabilir. Yumuşak tel yüzeydeki kalıntıları toplar.",
  "Temizleme malzemesi uç kaplamasıyla uyumlu mu?");
group("yazici",
  "Termal yazıcıda küçük ısıtıcılar bir sıra boyunca dizilir. Silindir, kâğıdı bu sıranın önünden geçirir.",
  "Örnek çıktıda eksik çizgi veya düzensiz ilerleme var mı?");
group("kaşıklar",
  "İletken temas yüzeyi yalıtılmış bir sapla birleştirilir. Malzemeler farklı elektriksel işlevlere sahiptir.",
  "Üreticide sap yalıtımı ve yüzey bütünlüğü doğrulanmış mı?");
export function production(device, part) {
  return processes.get(device+"."+part) || processes.get(part);
}

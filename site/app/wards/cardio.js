import {ward,instrument as device} from "./catalog.js";
export default [
ward(1,"kardiyo","Kardiyoloji",
device("holter","Ritim Holteri",[["Kardiyoloji","Gündelik yaşam sırasında uzun süreli EKG kaydeder."],["Ritim kliniği","Çarpıntı zamanıyla ritim kaydını eşleştirmeye yardım eder."]],[
 ["Kayıtçı","case",7,10,2.5,null,"Elektriksel kalp sinyalini zaman bilgisiyle saklar.","Sanal dosyadaki hasta koduyla kayıt saatini karşılaştır."],
 ["Elektrot girişi","ports",6,2,2,"T 1","Cilt elektrotlarından gelen sinyali alır.","Kaydın başlangıcında her kanaldaki sinyal kalitesini incele."],
 ["Durum ekranı","wave",5,3,.6,"F 1 0 2","Kayıt durumunu ve sinyal izini gösterir.","Örnek dalga kaybolduğunda bağlantı uyarısını kontrol et."],
 ["Olay düğmesi","button",2,2,.4,"F 1 0 -2","Belirti anına zaman işareti ekler.","Günlükteki çarpıntı saatiyle olay işaretini eşleştir."]],[4,"Günlük saati kayıtçıdan farklı. Neyi araştırırsın?","Saat farkını","Kılıf rengini",0,"Zaman farkı yanlış ritim kesitinin yorumlanmasına yol açabilir."],
 ["Kısa aralıklı çarpıntıda uzun kaydın yararı nedir?","Basınç ölçer","Geçici olayı yakalayabilir",1,"Belirti kısa EKG sırasında ortaya çıkmayabilir."]),
device("efor","Efor testi sistemi",[["Kardiyoloji","Egzersiz sırasında EKG ve belirtileri izlemeyi destekler."],["Rehabilitasyon","Uzman gözetiminde efor yanıtı değerlendirilir."]],[
 ["Yürüyüş bandı","tread",76,17,165,null,"Kontrollü hareketli yüzey sağlar.","Eğitim odasında güvenli çevreyi ve görevli ekibi belirle."],
 ["Destek direği","column",14,94,12,"T 1 0 -65","Kumandaları kişinin erişiminde tutar.","Ekranla durdurma kumandasının konumunu karşılaştır."],
 ["Kontrol paneli","console",55,27,15,"T 2","Test evresini ve bant durumunu bildirir.","Örnek raporda belirtilerin hangi evrede başladığını işaretle."],
 ["Acil durdurma","stop",9,7,4,"F 3 0 -5","Bandı durdurma komutunu iletir.","Uyarı durumunda testi yöneten ekibe hemen haber ver."]],[3,"Simülasyonda yeni göğüs ağrısı bildirildi. Ne yapılır?","Sonraki evreye geçilir","Test durdurulur ve ekip değerlendirir",1,"Yeni belirti güvenlik açısından hemen değerlendirilmelidir."],
 ["Hareketten kaynaklanan parazit neyi etkiler?","EKG yorumunu","Bant uzunluğunu",0,"Kas etkinliği ve elektrot hareketi dalga biçimini değiştirebilir."]),
device("eko","Ekokardiyografi sistemi",[["Kardiyoloji","Ultrason ile kalp boşluklarını ve hareketini gösterir."],["Kapak kliniği","Doppler ile kan akımının değerlendirilmesini destekler."]],[
 ["Tekerlekli konsol","cart",60,18,64,null,"Görüntüleme birimini taşır.","Maket tekerleklerinin sabit konumunu kontrol et."],
 ["İşlemci gövdesi","vent",45,74,48,"T 1","Dönen yankıları zaman ve derinlikle eşler.","Kurgusal incelemede hasta kodu ve kalp önayarını karşılaştır."],
 ["Kumanda tablası","keyboard",58,9,46,"T 2","Görüntü ve Doppler kiplerini seçtirir.","Hareket görüntüsü ile akım bilgisini ayır."],
 ["Görüntü ekranı","scan",50,36,8,"T 3 0 -17","Kalbin hareketini kesitler halinde sunar.","Kaydın tek kare mi, birden çok kalp döngüsü mü içerdiğini kontrol et."],
 ["Sektör probu","probe",6,9,16,"R 2 8 21","Dar bir pencereden ses gönderip yankı alır.","Probun sağlamlığını ve uygun temizlik kaydını incele."]],[4,"Kapak hareketi değerlendirilecek. Hangisi daha bilgilendirici?","Döngü kaydı","Tek kare",0,"Kapak açıklığı kalp döngüsüyle değişir."],
 ["Akım yönü ve hızı için hangi bilgi kullanılır?","Ekran parlaklığı","Doppler kayması",1,"Hareketli kan hücreleri dönen sesin frekansını etkiler."]),
device("abpm","Ambulatuvar tansiyon cihazı",[["Hipertansiyon","Gündüz ve gece aralıklı basınç ölçümleri kaydeder."],["Poliklinik","Klinik ölçümlerle günlük yaşam kayıtlarının karşılaştırılmasını sağlar."]],[
 ["Taşınabilir kayıtçı","case",9,13,4,null,"Ölçüm planını ve zaman damgalarını saklar.","Sanal takip süresini ve cihaz saatini kontrol et."],
 ["Hava bağlantısı","valve",2,2,2,"T 1","Manşet ile pompa arasındaki hava yolunu bağlar.","Hortumun bükülmesiyle oluşabilecek hata işaretini bul."],
 ["Manşet","cuff",13,14,13,"T 2","Koldaki basınç değişimlerini iletir.","Örnek kol çevresini manşetin işaretli aralığıyla karşılaştır."],
 ["Kayıt ekranı","meter",7,5,.8,"F 1 0 2","Başarılı ve hatalı kayıtları gösterir.","Günlüğe göre uyanık ve uyunan saatleri ayır."]],[4,"Gece kayıtlarının çoğu eksik. Rapor nasıl ele alınır?","Tam gün sayılır","Eksikler bildirilir",1,"Eksik kayıtlar gece ortalamasının temsil gücünü sınırlar."],
 ["Ritim Holteri ile temel farkı nedir?","Manşetle basınç izler","Kalbin elektrik sinyalini kaydeder",0,"Her ikisi de taşınabilir. Kaydettikleri büyüklük farklıdır."])),
ward(1,"noroloji","Nöroloji",
device("eeg","Elektroensefalografi (EEG)",[["Nöroloji","Saçlı derideki elektriksel potansiyel farklarını kaydeder."],["Uyku laboratuvarı","Uyku evrelerinin değerlendirilmesine yardım eder."]],[
 ["Yükselteç","case",31,13,23,null,"Küçük gerilim farklarını ölçülebilir hale getirir.","Örnek kaydın doğru kişiye ait olduğunu doğrula."],
 ["Elektrot girişleri","ports",26,8,3,"F 1","Bağlantıları ayrı kanallara yönlendirir.","Kanal adları ile örnek baş haritasını eşleştir."],
 ["Elektrot başlığı","cap",22,12,23,"T 1","Algılayıcıları belirli konumlarda taşır.","Simülasyonda temas kalitesi düşük olan bölgeyi işaretle."],
 ["Dalga göstergesi","wave",23,15,5,"R 1 0 2","Kanalların zamanla değişimini gösterir.","Göz kırpma işaretini dalga değişimiyle karşılaştır."]],[4,"Büyük dalga göz kırpmayla eşzamanlı. Neyi düşünürsün?","Göz kaynaklı paraziti","Kesin nöbeti",0,"Göz hareketleri de elektrotlarda elektriksel değişime neden olur."],
 ["EEG doğrudan ne kaydeder?","Beyin görüntüsü","Gerilim farkı",1,"Başlık elektriksel etkinliğin zamansal izini taşır."]),
device("emg","Elektromiyografi (EMG)",[["Nöroloji","Kasların elektriksel etkinliğini inceler."],["Rehabilitasyon","Yüzey kaydıyla hareket sırasında kas katılımını karşılaştırır."]],[
 ["Kayıt ünitesi","console",28,14,20,null,"Kas sinyalini yükseltir ve sayısallaştırır.","Bu modelde yalnız örnek yüzey kayıtları kullanılır."],
 ["Kanal kutusu","ports",15,6,10,"T 1 -5","Elektrot çiftlerinden gelen bilgiyi ayırır.","Sağ ve sol kas etiketlerini kayıttaki kanallarla eşleştir."],
 ["Yüzey elektrot grubu","lead",8,2,5,"T 2","Deri yüzeyindeki potansiyel farkını algılar.","Örnek kayıtta kablo hareketi işaretini bul."],
 ["Sinyal ekranı","wave",24,17,6,"B 1 0 2","Etkinlik örüntüsünü zaman ekseninde gösterir.","Dinlenme ve hareket aralıklarını karşılaştır."]],[3,"Sinyal kablo çekilince değişiyor. Önce neyi değerlendirirsin?","Kas gücünü","Hareket parazitini",1,"Kablo hareketi elektrot temasını bozabilir."],
 ["EMG genliği tek başına doğrudan kuvvet midir?","Hayır","Evet",0,"Genlik elektrot konumu ve kayıt koşullarından da etkilenir."]),
device("uykutesti","Polisomnografi",[["Uyku laboratuvarı","Solunum, beyin etkinliği ve oksijenlenmeyi birlikte izler."],["Göğüs hastalıkları","Uyku sırasında solunum olaylarını değerlendirmeye yardım eder."]],[
 ["Çok kanallı kayıtçı","case",22,12,16,null,"Sinyalleri ortak zaman tabanında saklar.","Örnek gece kaydının başlangıç saatini doğrula."],
 ["Solunum kemeri","belt",20,6,16,"T 1","Göğüs veya karın hareketini izler.","Efor izini hava akımıyla birlikte oku."],
 ["Oksimetre kanalı","ports",8,6,3,"F 1 -5","Oksijen doygunluğu eğilimini alır.","Kayıp sinyal ile gerçek düşüşü ayırmak için kaliteye bak."],
 ["Kayıt göstergesi","wave",9,6,2,"F 1 5","Birden fazla izin zaman ilişkisini gösterir.","Uyku evresi ve olay işaretlerinin hizasını kontrol et."]],[2,"Efor kanalı kesilmiş. Solunum olayı nasıl raporlanır?","Kanal kaybı belirtilir","Efor yok sayılır",0,"Kayıp kanal fizyolojik hareketsizlik kanıtı değildir."],
 ["Neden ortak zaman kullanılır?","Grafik rengini belirlemek için","Eşzamanlı değişimleri karşılaştırmak için",1,"Olaylar farklı sinyallerde gecikmeli görünebilir."]))
];

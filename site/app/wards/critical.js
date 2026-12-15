import {ward,instrument as device} from "./catalog.js";
export default [
ward(2,"kritik","Kritik bakım",
device("kapnograf","Kapnograf",[["Ameliyathane","Soluk boyunca karbondioksit değişimini gösterir."],["Yoğun bakım","Ventilasyondaki değişimlerin izlenmesine yardım eder."]],[
 ["Analizör","case",23,15,12,null,"Kızılötesi soğurmayı gaz derişimiyle ilişkilendirir.","Sanal cihazda ölçüm birimini ve hazır durumunu doğrula."],
 ["Örnekleme girişi","valve",4,4,4,"T 1 -7","Yan akım modelinde gazı algılayıcıya iletir.","Akış kesildi uyarısıyla gerçek fizyolojik değişimi ayırt et."],
 ["Kapnogram ekranı","wave",17,11,1,"F 1 -1","Karbondioksit dalgasını zamana göre gösterir.","Soluk sonundaki değeri, dalga biçimi ve sürekliliğiyle birlikte incele."]],[3,"Soluk dalgası kaybolduğunda","Hasta güvenliği önceliklidir. Örnekleme sorunu da sinyali kesebilir. Klinikte ekip önce hastayı değerlendirir."],
 "EtCO₂ soluk sonu karbondioksit düzeyini ifade eder."),
device("yuksekakis","Yüksek akışlı oksijen sistemi",[["Solunum servisi","Isıtılmış ve nemlendirilmiş gazı nazal arayüze iletir."],["Yoğun bakım","Seçilmiş hastalarda gözetim altında solunum desteği sağlar."]],[
 ["Akış ünitesi","vent",30,19,25,null,"Gaz akımını düzenler.","Örnek ekranda akış ve oksijen oranının farklı birimlerini bul."],
 ["Nemlendirme haznesi","bottle",13,13,13,"T 1 -7","Gazın nem kazanmasını sağlar.","Sanal ekranda hazne durum uyarısını bul. Klinikte set uygunluk kaydını ekip kontrol eder."],
 ["Isıtılmış hat çıkışı","valve",5,6,5,"T 2","Şartlandırılan gazı hasta arayüzüne yöneltir.","Sanal hatta yoğuşma uyarısını bul. Klinikte bu uyarıyı sorumlu ekip değerlendirir."],
 ["Kontrol ekranı","meter",14,7,2,"F 1 1 4","Sıcaklık, akış ve oksijen oranını ayrı gösterir.","Hedefle ölçümü ayırt et. Ayar değişiklikleri yetkili ekibe aittir."]],[4,"Aynı akışta farklı oksijen oranları","Gaz akış hızı ve gazdaki oksijen oranı farklı büyüklüklerdir."],
 "Gaz haznede nem kazanır."),
device("volumetrik","Volumetrik infüzyon pompası",[["Servis","Uygun infüzyon seti üzerinden sıvı iletimini kontrol eder."],["Onkoloji","Yetkili ekip programlanmış infüzyonu izler."]],[
 ["Pompa kasası","case",19,26,16,null,"Sürücü ve kontrol devresini barındırır.","Sanal örnekte doğru cihaz, istem ve hasta kodunu eşleştir."],
 ["Set kanalı","pump",11,12,4,"F 1 0 -6","Hareketli mekanizma esnek set üzerinden akışı düzenler.","Üreticinin uyumlu set tanımını kontrol et. Gerçek sıvı bağlantısı yapma."],
 ["Kontrol ekranı","meter",16,8,1,"F 1 0 6","Hedef hacmi ve hızı ayrı alanlarda gösterir.","Örnek istemdeki birimleri ekranla karşılaştır."],
 ["Alarm ışığı","button",6,2,4,"T 1","Etkin uyarıya dikkat çeker.","Modelde alarm ışığını bul. Klinikte ekip alarm nedenini çözmeden pompayı yeniden başlatmaz."]],[3,"Hacim ve süre","Aynı hacim daha uzun sürede iletilirse ortalama akış hızı azalır."],
 "Bu model sıvı setine kuvvet uygulayan mekanizmayı gösterir.")),
ward(2,"ecmo-unitesi","ECMO ünitesi",
device("ecmo","ECMO sistemi",[["Yoğun bakım","Vücut dışında gaz alışverişini destekler."],["Kalp cerrahisi","Bazı yapılandırmalarda dolaşıma da destek verir."]],[
 ["Taşıma arabası","cart",76,18,62,null,"Alt birimleri tek platformda taşır.","Bu görünüm yalnız işlev şemasıdır. Devre bağlantısı ve klinik işletim gösterilmez."],
 ["Kontrol konsolu","console",62,42,47,"T 1","Akış ve sistem uyarılarını sunar.","Sanal devir kaydında aktif uyarı ve zaman damgasını bul."],
 ["Pompa başlığı","pump",26,26,24,"T 2 -16","Devrede kanın hareketine katkı verir.","Pompa hızını ölçülen akımdan ayır."],
 ["Oksijenatör","tank",23,39,23,"T 2 15","Zar üzerinden oksijen ve karbondioksit değişimine olanak verir.","Şemada gaz alışverişinin yapıldığı birimi tanı. Klinikte uyarıları uzman ekip değerlendirir."]],[3,"Pompa hızı ve akış","Pompa devri değişmese de devredeki direnç değişirse akış farklı olabilir. İki gösterge birlikte izlenir."],
 "Gaz geçişi oksijenatörün zar yüzeyinde gerçekleşir."))
];

import {ward,instrument as device} from "./catalog.js";
export default [
ward(2,"kritik","Kritik bakım",
device("kapnograf","Kapnograf",[["Ameliyathane","Soluk boyunca karbondioksit değişimini gösterir."],["Yoğun bakım","Ventilasyondaki değişimlerin izlenmesine yardım eder."]],[
 ["Analizör","case",23,15,12,null,"Kızılötesi soğurmayı gaz derişimiyle ilişkilendirir.","Sanal cihazda ölçüm birimini ve hazır durumunu doğrula."],
 ["Örnekleme girişi","valve",4,4,4,"T 1 -7","Yan akım modelinde gazı algılayıcıya iletir.","Akış kesildi uyarısıyla gerçek fizyolojik değişimi ayırt et."],
 ["Kapnogram ekranı","wave",17,11,1,"F 1 -1","Karbondioksit dalgasını zamana göre gösterir.","Soluk sonundaki değeri, dalga biçimi ve sürekliliğiyle birlikte incele."]],[3,"Dalga aniden kayboldu. İlk değerlendirme neyi kapsar?","Yalnız renk ayarını","Hastayı ve ölçüm yolunu",1,"Hasta güvenliği önceliklidir. Örnekleme sorunu da sinyali kesebilir. Ekibi hemen uyar."],
 ["EtCO₂ hangi gazla ilgilidir?","Karbondioksit","Oksijen",0,"EtCO₂ soluk sonu karbondioksit düzeyini ifade eder."]),
device("yuksekakis","Yüksek akışlı oksijen sistemi",[["Solunum servisi","Isıtılmış ve nemlendirilmiş gazı nazal arayüze iletir."],["Yoğun bakım","Seçilmiş hastalarda gözetim altında solunum desteği sağlar."]],[
 ["Akış ünitesi","vent",30,19,25,null,"Gaz akımını düzenler.","Örnek ekranda akış ve oksijen oranının farklı birimlerini bul."],
 ["Nemlendirme haznesi","bottle",13,13,13,"T 1 -7","Gazın nem kazanmasını sağlar.","Hazne durum uyarısını ve kurumun set uygunluk kaydını kontrol et."],
 ["Isıtılmış hat çıkışı","valve",5,6,5,"T 2","Şartlandırılan gazı hasta arayüzüne yöneltir.","Sanal hatta yoğuşma uyarısı varsa sorumlu ekibe bildir."],
 ["Kontrol ekranı","meter",14,7,2,"F 1 1 4","Sıcaklık, akış ve oksijen oranını ayrı gösterir.","Hedefle ölçümü ayırt et. Ayar değişiklikleri yetkili ekibe aittir."]],[4,"Akış değeri sabit. Oksijen yüzdesi de biliniyor mu?","Ayrı gösterge gerekir","Evet, akış yeterli",0,"Gaz akış hızı ve gazdaki oksijen oranı farklı büyüklüklerdir."],
 ["Hazne neyi destekler?","Nemlendirmeyi","Kalp ritmi kaydını",0,"Gaz haznede nem kazanır."]),
device("volumetrik","Volumetrik infüzyon pompası",[["Servis","Uygun infüzyon seti üzerinden sıvı iletimini kontrol eder."],["Onkoloji","Yetkili ekip programlanmış infüzyonu izler."]],[
 ["Pompa kasası","case",19,26,16,null,"Sürücü ve kontrol devresini barındırır.","Sanal örnekte doğru cihaz, istem ve hasta kodunu eşleştir."],
 ["Set kanalı","pump",11,12,4,"F 1 0 -6","Hareketli mekanizma esnek set üzerinden akışı düzenler.","Üreticinin uyumlu set tanımını kontrol et. Gerçek sıvı bağlantısı yapma."],
 ["Kontrol ekranı","meter",16,8,1,"F 1 0 6","Hedef hacmi ve hızı ayrı alanlarda gösterir.","Örnek istemdeki birimleri ekranla karşılaştır."],
 ["Alarm ışığı","button",6,2,4,"T 1","Etkin uyarıya dikkat çeker.","Alarm nedenini ekibe ilet. Nedeni çözmeden yeniden başlatma."]],[3,"İstemde hacim var, süre bilgisi eksik. Ne yapılır?","Önceki program kullanılır","İstem yetkili ekiple doğrulanır",1,"Hacim tek başına birim zamandaki akışı belirlemez."],
 ["Şırınga pompasından farkı nedir?","Esnek set üzerinden çalışır","Şırınga pistonunu iter",0,"Bu model sıvı setine kuvvet uygulayan mekanizmayı gösterir."]),
device("ecmo","ECMO sistemi",[["Yoğun bakım","Vücut dışında gaz alışverişini destekler."],["Kalp cerrahisi","Bazı yapılandırmalarda dolaşıma da destek verir."]],[
 ["Taşıma arabası","cart",76,18,62,null,"Alt birimleri tek platformda taşır.","Bu görünüm yalnız işlev şemasıdır. Devre bağlantısı ve klinik işletim gösterilmez."],
 ["Kontrol konsolu","console",62,42,47,"T 1","Akış ve sistem uyarılarını sunar.","Sanal devir kaydında aktif uyarı ve zaman damgasını bul."],
 ["Pompa başlığı","pump",26,26,24,"T 2 -16","Devrede kanın hareketine katkı verir.","Pompa hızını ölçülen akımdan ayır."],
 ["Oksijenatör","tank",23,39,23,"T 2 15","Zar üzerinden oksijen ve karbondioksit değişimine olanak verir.","Şemada gaz alışverişinin yapıldığı birimi tanı. Uyarıları uzman ekibe ilet."]],[3,"Pompa hızı sabit. Akışın aynı olduğu söylenebilir mi?","Hayır, ölçüm gerekir","Evet, hız yeterli",0,"Akış devre koşullarından da etkilenir."],
 ["Gaz değişiminin gerçekleştiği bölüm hangisi?","Kontrol ekranı","Oksijenatör",1,"Gaz geçişi oksijenatörün zar yüzeyinde gerçekleşir."]))
];

# MODÜL 11 · Havada yankı haritası

EĞİTİM MODELİ – TANI İÇİN DEĞİL

## a. KLİNİKTE

Ultrason cihazı dokudaki sınırların gönderdiği yankıları kullanır. Burada havadaki masa nesnelerinin ilk görünen yüzlerini haritalarsın.

## b. FİZİK VE FİZYOLOJİ

Uzaklık, ses hızı ile yankı süresinin çarpımının yarısıdır. İkiye bölme gidiş ve dönüş yolunu ayırır. Akustik empedans farkı yansımayı etkiler. Aynı ortamda frekans yükselince dalga boyu kısalır. Gerçek çözünürlük darbe süresi ve hüzme genişliğine de bağlıdır.

## c. GERÇEK CİHAZIN ANATOMİSİ

Prob ses gönderir ve yankı alır. Klinik B-mod görüntüde parlaklık yankı genliğine bağlıdır. HC-SR04 yalnız ilk yankının süresini bildirir. Tek açıdaki mesafe A-mod ilkesini, açı taraması kesit oluşturma ilkesini örnekler. Gerçek genlik profili ölçülmez.

## d. YAP

GEREKENLER · Servo, sonar, düz levha ve bağlantı tablosu. Önce tarayıcıda sentetik taramayı dene.

1. Levhayı masaya dik yerleştir. Sensörün merkezini levhaya yönelt.
2. Seri ekrandan bir tarama boyunca açı ve süreleri kaydet.
3. Simülatörde kendi kaydını aç. Noktaları merkez çizgisine göre incele.
4. Levhanın önüne küçük bir kutu koy. Yeni taramayı öncekiyle karşılaştır.

BAŞARI KONTROLÜ · Daha yakın nesnenin ön yüzü haritada başlangıç noktasına yaklaşır.

OLMAZSA · Önce merkez açısında yankı aldığını kontrol et. Eğik bir yüzey yankıyı başka yöne yansıtabilir.

NEDEN · Her yankı bir açı ve bir mesafe sağlar. İkisi birlikte düzlemde bir noktayı belirler.

## e. KOD

Firmware açı ve mikrosaniye kaydeder. Notebook x = r sin(a) ve y = r cos(a) ile noktaları yerleştirir. Sıfır süreleri geçersiz say. Havadaki ses hızı için 343 m/s yaklaşımı kullanılır.

## f. GERÇEK CİHAZLA FARK

Klinik cihazda dizi prob, elektronik hüzme yönlendirme ve Doppler ölçümü bulunabilir. Masa deneyi tek verici ve konuma dönen servo kullanır. Su tankı ileri ve isteğe bağlı bir inceleme konusudur. Yüksek gerilimli prob sürücüsü bu yapım çalışmasının kapsamı dışındadır.

## g. STANDART VE MEVZUAT

PLAN.md IEC 60601-2-37'yi listeler. Buradaki yazılım mesafe geometrisini doğrular. Akustik çıkışın klinik uygunluğu ölçülmez.

## h. KENDİNİ SINA

1. Yankı neden iki yolu kapsar? Ses hedefe gidip geri döner.
2. Sıfır süre kaydı nasıl yorumlanır? Zaman aşımıdır.
3. Açı neden gereklidir? Mesafenin hangi yönde olduğunu gösterir.
4. Gölgede kalan yüzey neden görünmez? İlk yansıtıcı önce yankı verir.
5. Metal veya yumuşak yüzey aynı yankıyı verir mi? Yansıma ve soğurma özellikleri farklıdır.

Gerçek masa taraması okuyucu doğrulaması bekliyor.

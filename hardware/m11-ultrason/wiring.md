# Havada sonar · bağlantı

HC-SR04 5 V ve GND uçlarını uygun regülatöre bağla. TRIG D25'ten gider. ECHO hattını doğrudan ESP32 girişine bağlama. ECHO → 1 kΩ → D26 düğümü → 1,8 kΩ → GND. 5 V girişte düğüm yaklaşık 3,21 V olur. Kart modelinin özelliklerini kontrol et.

Servo sinyali D27, güç regülatörden, GND ortak. Servoyu ESP32'nin 3,3 V çıkışından besleme. Sensörü servo koluna sabitle. Kabloları hareketli koldan uzak tut. Merkez ve uç açıları bir iletkiyle ölç; tezgâha göre config ve açı eşlemesini ayarla. İnsan veya hayvan üzerinde kullanma.

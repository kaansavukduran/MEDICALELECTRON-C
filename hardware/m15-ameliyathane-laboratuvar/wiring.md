# Boş ısı haznesinin bağlantıları

| Parça | Bağlantı | Kontrol |
|---|---|---|
| TMP117 (adres 0x48) | 3,3 V ve GND, SDA GPIO 21, SCL GPIO 22 | Adres ucunu GND'ye al. Merkezde havayı ölç. |
| 3,3 V uyumlu MOSFET girişli DC sürücü | GPIO 25, ortak GND, girişte 10 kΩ aşağı çekme | Kart sıfırlanırken çıkış kapalı olmalı. Güç akımını breadboard üzerinden geçirme. |
| Korumalı 5 V besleme, hazır düşük güçlü PTC plaka | Sigorta ve bağımsız normalde kapalı termostat ısıtıcıyla seri | Güç sınırı 5 W. Termostat ve sigortayı bileşen etiketlerine göre seç. Isı ve elektrik terminallerini muhafaza et. |
| 5 V fan ve koruyucu ızgara | Sürekli besleme | Haznede akış varken bağımsız termometreyle farkı ölç. |

Kapağı, kablo geçişini ve ısıya uygun yanmaz iç yüzeyi kontrol et. İlk açılışta çıkışa ısıtıcı yerine gösterge bağla. Sensör sökülünce STOP satırı ve kapalı çıkış görülmeli. Kilit, arıza giderilip kart yeniden başlatılana kadar kalır. Tezgâh ölçümünde bağımsız termometrenin kalibrasyon tarihini ve çözünürlüğünü kaydet.

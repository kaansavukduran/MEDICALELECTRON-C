# Ritim tanıma deneyi

Kaynak: Greenwald SD, MIT-BIH Malignant Ventricular Ectopy Database. PhysioNet, MIT-BIH Malignant Ventricular Ectopy Database, sürüm 1.0.0. Kaynak sayfası: https://physionet.org/content/vfdb/1.0.0/

Deney iki sınıfı karşılaştırır. VF, VFIB, VFL ve VT ritim etiketleri pozitif sınıfa, N ve NSR negatif sınıfa girer. Diğer dönemler ve geçiş içeren pencereler değerlendirilmez. Bir VT etiketi nabız veya klinik şok kararı bildirmez.

Kayıtlar 418–425, ilk kanal, 4 saniyelik örtüşmeyen pencereler. Eşikler test kaydı seçimine göre ayarlanmaz. Aynı hastanın ardışık pencereleri bağımsız hasta sayılmaz. Veri biçimi WFDB'dir. Tarayıcı raporunda ilk uygun normal ve ventriküler pencereler bulunur. Her örneğin kayıt numarası ve başlangıç indeksi rapordadır.

Ham kayıtların bulunduğu klasörü değerlendir:

```
python data/m10-defibrilator/evaluate_vfdb.py /path/to/vfdb site/sim/vfdb-report.json
```

Çıktıda kayıt başına ve toplam doğru pozitif, doğru negatif, yanlış pozitif ve yanlış negatif sayıları bulunur. Duyarlılık = TP/(TP+FN). Özgüllük = TN/(TN+FP). Sentetik dalga denemeleri bu paydalara katılmaz.

Birincil kaynak PhysioNet VFDB 1.0.0 sayfasıdır: [physionet.org/content/vfdb/1.0.0](https://physionet.org/content/vfdb/1.0.0/). Ham kayıtları bu sayfadan indir. Dosya biçimi, lisans ve SHA-256 manifesti bu sayfadadır.

İkincil not: Bu depodaki değerlendirmede kullanılan 24 dosya bir [arşiv kopyasından](https://github.com/Martin837/Arrythmia_detection/tree/eb31f621cdcdce88f03fceb86df9689b85ed7ee9/datasets/mit-bih-mve) alındı. Her dosyanın SHA-256 özeti PhysioNet dağıtım manifestiyle karşılaştırıldı. Kopyayı kullanırsan bu karşılaştırmayı kendin tekrarla.

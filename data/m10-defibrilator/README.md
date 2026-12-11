# Ritim tanıma deneyi

Kaynak: PhysioNet, MIT-BIH Malignant Ventricular Ectopy Database, sürüm 1.0.0. Kaynak sayfası: https://physionet.org/content/vfdb/1.0.0/

Deney iki sınıfı karşılaştırır. VF, VFIB, VFL ve VT ritim etiketleri pozitif sınıfa, N ve NSR negatif sınıfa girer. Diğer dönemler ve geçiş içeren pencereler değerlendirilmez. Bir VT etiketi nabız veya klinik şok kararı bildirmez.

Kayıtlar 418–425, ilk kanal, 4 saniyelik örtüşmeyen pencereler. Eşikler test kaydı seçimine göre ayarlanmaz. Aynı hastanın ardışık pencereleri bağımsız hasta sayılmaz. Veri biçimi WFDB'dir. Depoda hasta dalga biçimi dağıtılmaz.

Ham kayıtların bulunduğu klasörü değerlendir:

```
python data/m10-defibrilator/evaluate_vfdb.py /path/to/vfdb site/sim/vfdb-report.json
```

Çıktıda kayıt başına ve toplam doğru pozitif, doğru negatif, yanlış pozitif ve yanlış negatif sayıları bulunur. Duyarlılık = TP/(TP+FN). Özgüllük = TN/(TN+FP). Sentetik dalga denemeleri bu paydalara katılmaz.

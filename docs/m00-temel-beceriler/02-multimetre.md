# 0.2 · Multimetre ile ölçme

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Multimetre (çok ölçer): voltaj, akım ve direnci ölçen el aleti. Her modülde ilk hata arama aracıdır.

## Multimetrenin parçaları

- **Ekran**: ölçülen sayıyı gösterir.
- **Döner anahtar**: ölçüm türünü seçer. V⎓ (doğru voltaj), V~ (alternatif voltaj), Ω (direnç), A (akım), ses simgesi (süreklilik).
- **COM soketi**: siyah prob buraya takılır. COM = ortak uç.
- **VΩ soketi**: kırmızı prob voltaj ve direnç için buraya takılır.
- **A soketi**: kırmızı prob sadece akım ölçerken buraya takılır.

> UYARI: Prizde ölçüm yapma. Bu depodaki hiçbir ders priz ölçümü istemez.

> UYARI: Kırmızı prob A soketinde iken voltaj ölçme. Bu kısa devredir. Multimetrenin sigortası atar.

## YAP 1: pil voltajını ölç

GEREKENLER
- multimetre (C-P08), 1 adet AA pil
- süre: 5 dakika

1. Siyah probu COM soketine tak.
2. Kırmızı probu VΩ soketine tak.
3. Döner anahtarı V⎓ konumuna, 20 V aralığına getir. Otomatik aralıklı multimetrede sadece V⎓ seç.
4. Siyah probun ucunu pilin düz (−) ucuna değdir.
5. Kırmızı probun ucunu pilin çıkıntılı (+) ucuna değdir.
6. Ekrandaki sayıyı oku.

BAŞARI KONTROLÜ
- Yeni AA pil yaklaşık 1,5–1,6 V gösterir.

OLMAZSA
1. Sayının önünde eksi işareti varsa probları ters değdirdin. Probları değiştir.
2. Ekran "1" veya "OL" gösteriyorsa aralık küçük. Daha büyük aralık seç.

NEDEN
- Her modülde ilk kontrol "kart doğru voltajı alıyor mu?" sorusudur.

## YAP 2: direnç ölç

1. Döner anahtarı Ω konumuna getir.
2. 220 Ω direncin iki bacağına probları değdir. Parmağınla iki bacağa birden dokunma.
3. Ekranı oku.

BAŞARI KONTROLÜ
- Ekran 209–231 Ω arasında bir değer gösterir. (Direnç toleransı %5 ise.)

NEDEN
- Parmak da bir dirençtir. İki bacağa birden dokunursan ölçüme vücut direnci karışır.

## YAP 3: süreklilik testi

Süreklilik testi: iki nokta arasında kesintisiz bağlantı var mı? Varsa multimetre öter.

1. Döner anahtarı ses simgesine getir.
2. İki probun uçlarını birbirine değdir. Multimetre öter.
3. Bir jumper kablonun iki ucuna probları değdir.

BAŞARI KONTROLÜ
- Sağlam kablo öter. Kopuk kablo ötmez.

NEDEN
- Lehim ve kablo hatalarının çoğu bu testle bulunur. Devreye güç vermeden önce bu testi yap.

## Kendini sına

1. Siyah prob hangi sokete takılır?
2. Ekranda "−1,52" yazıyor. Bu ne demek?
3. Direnç ölçerken iki bacağa parmakla dokunursan ne olur?
4. Süreklilik testinde devreye güç verilir mi?
5. Akım ölçerken prob hangi sokettedir ve neden bu durum tehlikelidir?

Cevap anahtarı
1. COM soketi.
2. Voltaj 1,52 V'tur. Problar ters değmiştir.
3. Vücut direnci ölçüme karışır. Ölçülen değer düşer.
4. Hayır. Güç kapalı iken yapılır.
5. A soketinde. Bu soket çok düşük dirençlidir. Voltaj ölçmeye çalışırsan kısa devre olur.

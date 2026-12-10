# 0.1 · Elektriğin üç sayısı: voltaj, akım, direnç

EĞİTİM MODELİ – TANI İÇİN DEĞİL

Bu ders bir pil, bir direnç ve bir LED ile yapılır. Devre vücuda dokunmaz.

## Kavramlar

Elektrik devresini su borusuna benzet. Bu benzetme sadece başlangıç içindir.

| Sayı | Sembol | Birim | Su borusunda karşılığı | Ne demek |
|---|---|---|---|---|
| Voltaj (gerilim) | V | volt (V) | su basıncı | İki nokta arasındaki elektrik "itme" farkı |
| Akım | I | amper (A) | saniyede akan su miktarı | Bir kablodan saniyede geçen yük miktarı |
| Direnç | R | ohm (Ω) | borunun darlığı | Akıma karşı koyma miktarı |

**Ohm yasası**: V = I × R. Voltajı direnç ile böl, akımı bulursun: I = V / R.

Örnek: 3 V pil ve 1000 Ω (1 kΩ) direnç. I = 3 / 1000 = 0,003 A = 3 mA (miliamper: amperin binde biri).

**Güç**: P = V × I. Birimi watt (W). Direnç bu gücü ısıya çevirir.

**Devre**: akımın pilin artı (+) ucundan çıkıp eksi (−) ucuna döndüğü kapalı yol. Yol açıksa akım akmaz.

**Kısa devre**: artı ve eksi ucun direnç olmadan birleşmesi. Akım çok büyür. Pil ısınır, kablo erir, lityum pil yanabilir.

## Vücut neden önemli

İnsan derisi kuru iken direnci yüksektir. Islak deride ve elektrot jelinde direnç düşer. Kalp, küçük bir akımla bile ritmini bozabilir. Bu yüzden bu depoda:

- vücuda dokunan devre sadece pil ile çalışır (PLAN.md B1 kural 1),
- vücuda bağlıyken USB kablosu bilgisayara takılı olmaz (B1 kural 2),
- vücuda hiçbir model akım vermez (B1 kural 3).

Prizdeki voltaj (Türkiye'de 230 V, 50 Hz) öldürür. Bu depoda hiçbir adımda prize dokunan bir devre kurulmaz.

## YAP: ilk devre (LED yak)

> UYARI: Pilin iki ucunu bir kablo ile doğrudan birleştirme. Bu kısa devredir.

GEREKENLER
- 2 adet AA pil ve pil yuvası (C-P20)
- 1 adet 5 mm LED (C-P11)
- 1 adet 220 Ω direnç (C-P12)
- breadboard (C-P05), 2 adet jumper kablo (C-P06)
- süre: 15 dakika

1. LED'in iki bacağına bak. Uzun bacak artı (+) uçtur. Adı anot.
2. Kısa bacak eksi (−) uçtur. Adı katot.
3. LED'i breadboard'a tak. İki bacak farklı sıralarda olsun.
4. Direncin bir bacağını LED'in uzun bacağıyla aynı sıraya tak.
5. Direncin diğer bacağını boş bir sıraya tak.
6. Pil yuvasının kırmızı kablosunu direncin boştaki sırasına tak.
7. Pil yuvasının siyah kablosunu LED'in kısa bacağının sırasına tak.
8. Pilleri yuvaya tak.

BAŞARI KONTROLÜ
- LED yanar.
- Hesap: I = (3 V − 2 V) / 220 Ω ≈ 4,5 mA. (Kırmızı LED üstünde yaklaşık 2 V düşer.)

OLMAZSA
1. LED'i ters çevir. Uzun bacak direnç tarafında olmalıdır.
2. Breadboard'da bacakların aynı sırada olup olmadığına bak.
3. Pillerin yönünü kontrol et.

NEDEN
- Direnç akımı sınırlar. Direnç olmadan LED çok akım çeker ve bozulur.
- Bu devre, her modüldeki "güç → direnç → yük → dönüş" yolunun en basit hâlidir.

## Kendini sına

1. 9 V pil ve 1 kΩ direnç ile akım kaç mA olur?
2. Kısa devre neden tehlikelidir?
3. Islak derinin direnci kuru deriye göre nasıl değişir?
4. Vücuda dokunan devrede neden USB kablosu bilgisayara takılı olmaz?
5. Direnç 2 katına çıkarsa, aynı voltajda akım ne olur?

Cevap anahtarı
1. 9 / 1000 = 0,009 A = 9 mA.
2. Akım sınırsız büyür. Kablo ısınır, pil zarar görür ve yangın çıkabilir.
3. Direnç düşer. Aynı voltajda daha çok akım akar.
4. Bilgisayar şebekeye bağlıdır. Bir arıza olursa şebeke akımı kablo üstünden vücuda ulaşabilir.
5. Akım yarıya iner (I = V / R).

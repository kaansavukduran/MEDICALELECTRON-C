# visuals · Figürler

Figürler `anatomy` kiti ile üretilir: izometrik, katı SVG çizim, HTML kart içinde. Fare bir parçanın üstüne gelince adı ve görevi görünür.

| Dosya | İçerik |
|---|---|
| `00-hastane.html`, `00-hastane-acik.html` | Şekil 0 · Sanal hastane maketi (koyu ve açık tema). Odanın üstüne gelince oda aydınlanır. |
| `src/hastane.mjs` | Oda, cihaz ve modül kaydı. Site ve figür buradan okur. |
| `src/parts.mjs` | Parça kodları (C-P..). Tek kaynak. |
| `src/build-hastane.mjs` | Şekil 0 üretim betiği. |
| `kit/` | anatomy çizim kiti (MIT lisansı). |

Yeniden üretmek için:

```
node visuals/src/build-hastane.mjs
node visuals/src/build-hastane.mjs --light
```

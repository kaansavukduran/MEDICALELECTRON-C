# Varlıklar ve lisanslar

Bu dosya sitede ve depoda kullanılan dış varlıkları listeler. Kontrol tarihi: 2026-12-10.
Bu liste yasal güvence değildir. Ticari kullanımdan önce lisansları bir uzmana denetlet.

| Varlık | Kaynak | Yazar | Lisans | Koşul | Kullanıldığı yer |
|---|---|---|---|---|---|
| Atkinson Hyperlegible Next (400, 700; latin, latin-ext) | npm paketi `@fontsource/atkinson-hyperlegible-next` 5.3.1; proje: https://github.com/googlefonts/atkinson-hyperlegible-next | The Atkinson Hyperlegible Next Project Authors | SIL Open Font License 1.1 | Lisans metni fontla birlikte dağıtılır (`site/assets/fonts/OFL-atkinson-hyperlegible-next.txt`). Değiştirilirse ayrılmış ad kullanılmaz. Font tek başına satılmaz. | Bütün sayfaların gövde ve başlık metni |
| Atkinson Hyperlegible Mono (400; latin, latin-ext) | npm paketi `@fontsource/atkinson-hyperlegible-mono` 5.3.1; proje: https://github.com/googlefonts/atkinson-hyperlegible-next-mono | The Atkinson Hyperlegible Mono Project Authors | SIL Open Font License 1.1 | Lisans metni: `site/assets/fonts/OFL-atkinson-hyperlegible-mono.txt`. Koşullar üstteki satırla aynı. | Kod, ölçü, simülatör sayıları |
| three.js r187 | `site/vendor/three/` | three.js authors | MIT | Telif ve lisans metni korunur (`site/vendor/three/LICENSE`). | 3B sahneler |
| anatomy kiti | `visuals/kit/` | Ryan | MIT | Telif ve lisans metni korunur (`visuals/kit/LICENSE-anatomy-kit`). | Düz SVG figürler, sayfa renk değişkenleri |
| MIT-BIH Arrhythmia Database | PhysioNet | MIT-BIH ve PhysioNet | DOĞRULANMADI (bkz. `data/m03-ekg/LICENSE.md`) | Atıf ister. Kullanmadan önce PhysioNet sayfasını oku. | MODÜL 3 notebook (isteğe bağlı) |

## Notlar

- Fontlar sitenin kendi sunucusunda durur. Sayfalar dış font sunucusuna istek göndermez.
- Font dosyalarında →, µ ve Ω işaretleri yoktur. Tarayıcı bu işaretleri sistem fontuyla gösterir.
- Sitede marka logosu, maskot ve yapay zekâ ile üretilmiş fotoğraf yoktur. 3B modeller kodla üretilir.
- Tasarım kararları ve renk tokenları: `tools/tokens.mjs`.
- 0.11.0 sürümündeki numune kabı ve eğitim etiketi, Codex ile proje için yazılan Three.js geometrisi ve Canvas çizimidir. Tarayıcı simgesi aynı sürümde proje için çizildi.

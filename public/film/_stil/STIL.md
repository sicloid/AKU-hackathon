# AKU stil kilidi

Tüm klipler tek film gibi görünmeli. Bu dosya ve yanındaki `referans.png` tek kaynaktır.

## Ortak stil cümlesi

Her görsel ve video promptu **kelimesi kelimesine** bu cümleyle başlar:

```
Stylized 3D render in a clean Blender look, simple low-detail forms, matte materials, soft natural daylight, gentle shadows, a consistent earthy palette that moves from concrete grey through soil brown to fresh green with a single tomato-red accent, 16:9 horizontal frame, no text, no logos, no subtitles, slow smooth camera moving in one direction only, not photorealistic.
```

Türkçesi: stilize 3B render (Blender görünümü), sade formlar, mat malzemeler, yumuşak gün ışığı, griden kahverengiye ve yeşile giden tutarlı palet, tek vurgu rengi domates kırmızısı, 16:9 yatay, yazı / logo / altyazı yok, yavaş ve tek yöne ilerleyen kamera, fotogerçekçi değil.

## Referans görsel

`public/film/_stil/referans.png` dosyasını Şükrü üretip koyar (`ortak.blend` içinden bir render). Her ChatGPT anahtar karesi bu görsel yüklenerek üretilir. Dosya gelene kadar anahtar kare üretme.

## Palet

| Renk | Hex | Filmde nerede |
|---|---|---|
| Moloz grisi | `#8a8f98` | Beton, moloz, yol, tesis |
| Toprak kahvesi | `#5b3a24` | Toprak, kompost |
| Yeşil | `#2e7d32` | Fide, tarla, tır dorsesi, atık kovası |
| Domates kırmızısı | `#d9381e` | Sadece domatesler ve tuğla tonu; başka yerde kullanma |
| Kum | `#f6f1e7` | Gökyüzü, laboratuvar, açık yüzeyler |

## Araçlar (her sahnede aynı model, aynı renk)

| Araç | Tarif (prompta aynen ekle) |
|---|---|
| Kepçe | `a yellow tracked excavator with a dark grey boom and bucket, rounded simple shapes, no branding` |
| Kamyon | `a white-cab dump truck with an orange tipper body, six wheels, no branding` |
| Tır | `a white-cab semi truck with a long dark green box trailer, no branding` |
| Dron | `a small white quadcopter drone with four dark grey rotors` |

## Karakterler (her sahnede aynı görünüm)

| Karakter | Tarif (prompta aynen ekle) |
|---|---|
| Bilim insanı | `a woman in her thirties with dark hair tied back, white lab coat, clear safety glasses` |
| Öğrenci | `a young man in his twenties with short dark hair, navy hoodie, grey backpack` |
| Çiftçi | `a man in his fifties with a straw hat, olive green shirt, brown work trousers` |

Karakterler stilize: sade yüz, mat ten, gerçekçi cilt dokusu yok.

## Kamera dili

- Yavaş, akıcı, sahne boyunca **tek yöne** ilerleyen hareket (dolly, takip, yükselme).
- Sarsıntı, hızlı kesme, ani zoom yok.
- Zincir sahnesinde kamera önceki sahnenin bıraktığı yönde devam eder.

## Kaynak dağılımı

| Kaynak | Sahneler |
|---|---|
| Blender (Eevee, 1600×900, 24 fps, ~120 kare) | 01, 02, 03, 04, 08, 09, 11 |
| ChatGPT anahtar karesi + Gemini (Veo) klibi | 05, 06, 07, 10, 12 |

Başka araç kullanılmaz.

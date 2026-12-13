# AKU marka kılavuzu

Sitede, panelde, sunumda ve videoda aynı görünmek için tek kaynak. Bir şey burada yoksa yenisini uydurma; Şükrü'ye sor.

## Ad

- **AKU**: takımın ve markanın adı. Her zaman büyük harf.
- **Atıktan Kaynağa**: projenin adı ve AKU'nun açılımı gibi kullanılır. İlk geçtiği yerde ikisi birlikte: "AKU, Atıktan Kaynağa".
- Slogan: **Molozdan domatese.**
- Tek cümle: *Bir atık toprağı zehirledi. Başka bir atık onu iyileştirecek.*

## Logo

İşaret, döngünün iki yarısı ve ortasındaki üründür: gri yay moloz hattı, yeşil yay toprak hattı, ortadaki kırmızı nokta ikisinin buluştuğu tarladaki domates.

- Kod: `src/components/Logo.tsx` → `<Logo />` (işaret + AKU yazısı) ve `<Isaret />` (sadece işaret).
- Dosya: `src/app/icon.svg` (koyu zeminli kare; sekme simgesi, sunum ve video için).
- İşaretin renkleri değişmez; koyu ve açık zeminde aynı kullanılır. Döndürme, gölge, degrade, çerçeve yok.
- Çevresinde en az işaretin yarısı kadar boşluk bırak. 20 pikselden küçük kullanma.

## Renk

Yedi renk; başka renk ve hex yok. Sayfa koyudan açığa ve yeşile ilerler, tıpkı tarla gibi.

| Ad | Hex | Anlamı | Nerede |
|---|---|---|---|
| `aku-ink` | `#1c1917` | Gece, zemin | Koyu bölümler, metin |
| `aku-rubble` | `#8a8f98` | Moloz | Moloz hattı, soluk öğeler |
| `aku-soil` | `#5b3a24` | Toprak, kompost | Toprak hattı |
| `aku-green` | `#2e7d32` | Bitki | Yapay zekanın devrede olduğu her yer, panel butonları |
| `aku-green-dark` | `#1b5e20` | Tarla | Kapanış bölümü, hover |
| `aku-tomato` | `#d9381e` | Ürün | Sadece ana eylem butonu ve logodaki nokta |
| `aku-sand` | `#f6f1e7` | Gün ışığı | Açık bölümler, panel zemini |

Kural: **kırmızı az kullanılır.** Bir ekranda tek bir kırmızı öğe olur; o da tıklanacak şeydir.

## Yazı

| Rol | Yazı tipi | Kullanım |
|---|---|---|
| Başlık | **Big Shoulders**, ekstra kalın, büyük harf (`font-display`) | Sayfa ve bölüm başlıkları, logo yazısı, araç adları |
| Metin | **Geist** (`font-sans`) | Paragraf, form, düğme |
| Sayı | **Geist Mono** (`font-mono`) | Sadece ölçüm ve sonuç sayıları (panelde) |

- Başlıklar kısa: en fazla altı kelime, sonunda nokta.
- Başlığın üstüne küçük etiket konmaz. Tek kelimeyi renklendirmek, italik yapmak yok.

## Görsel dil

- **Tek dünya:** bütün görseller aynı tarladan gelir. Düz ufuk, geniş açı, gerçekçi fotoğraf görünümü; kapalı gri gökyüzünden altın saate.
- Kaynak: ana sayfadaki dönüşüm klibi ve ondan alınan kareler (`public/film/`, `public/gorsel/`); tek istisna sorun bölümündeki gerçek moloz fotoğrafıdır. Yeni görsel gerekiyorsa aynı tarlada, aynı ışıkta üretilir.
- Görselde insan, araç, yazı ve logo yok.
- Çizim, ikon seti illüstrasyonu, 3B karakter, stok fotoğraf kullanılmaz. İkon sadece işlev için ve sadece `lucide-react`.
- Görselin üstüne yazı gelecekse alttan yukarı koyu karartma kullanılır; bulanıklık ve cam efekti yok.

Gemini için hazır istem kalıbı (klipteki dünyayla aynı):

> Wide 16:9 photorealistic photograph. On the same flat farm field, [KONU]. Flat horizon in the upper third, soft overcast sky, muted natural colors, cinematic. No people, no vehicles, no text, no logos.

## Biçim

- Köşeler `rounded-xl` (düğme, giriş) ve `rounded-2xl` (görsel, kart). Gölge en fazla `shadow-sm`.
- Bölümler ince çizgiyle ayrılır; kart ızgarası yapılmaz.
- Hareket öne çıkar ama az ve anlamlıdır: ana sayfanın açılışında kendi kendine akan, kaydırınca hızlanan film; bölümlerde görünüme girince bir kez çalışan yumuşak giriş, sayı sayacı ve dolan çubuk; simülasyonda kamera ve bitki hareketi. Zıplayan, dönen, parlayan efekt yok. Filmde durdur/başlat düğmesi yok. Ana sayfadaki hareket cihazın az hareket ayarına bakmaz; demo her makinede aynı görünür.

## Ses

- Kısa, kendinden emin, somut. "Çözüm sunuyoruz" değil, "Moloz kalkar, ürüne dönüşür."
- Rakam ancak kaynağı varsa yazılır. Sitedeki bütün sayılar tek örnek tarladan gelir (`src/lib/ornek-dongu.ts`).
- Her ekranda başlık, sayı ve tek eylem. Açıklama cümlesi, dipnot, "yapay zeka şunu yapar" anlatımı ve modelin yazdığı metin gösterilmez.
- Güvenlik iddiası yok: "asbest yok" denmez. Sitede asbest ölçümü ve etiketi gösterilmez.
- Düğme ne yapacağını söyler: "Molozu analiz et", "Yapay zekayı dene".

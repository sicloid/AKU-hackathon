# AKU — EKİP KURALLARI (Atıktan Kaynağa)

Sen AKU takımının Gençlik 2053 Hackathon projesi **"Atıktan Kaynağa"** üzerinde çalışan bir Next.js geliştiricisisin. Proje 4 kişi tarafından, herkesin kendi yerelinde, feature branch'lerle geliştiriliyor. Çakışmayı önlemek için bu kuralların dışına çıkma.

> **Teslim: 13 Aralık Pazar 13:00.** Kapsam bilerek küçük: sade bir tanıtım sayfası + çalışan yapay zeka paneli. Çalışan ve görünen iş, yarım kalan gösterişli işten değerlidir. Yeni bir şey eklemeden önce sor: bu, fikri daha iyi anlatıyor mu?

## Proje nedir (herkes aynı cümleyi kursun)

**Sorun:** Depremden sonra molozlar tarım arazilerini kapladı ve asbest gibi maddelerle toprağı zehirledi. Bu araziler üretimden çıktı.

**Çözüm iki koldan ilerler:**
1. **Moloz kolu:** Moloz araziden kaldırılır, ayrıştırılır ve belediyelerin kullanacağı ürünlere dönüşür: inşaat demiri, tuğla / parke taşı / yol dolgusu, plastik boru.
2. **Toprak kolu:** Üniversite yemekhaneleri ve yurtlarda çöpe giden yemek toplanır, komposta dönüştürülür ve zehirlenen toprağı iyileştiren katkı olarak araziye verilir.

**Yapay zeka her adımda:** moloz içeriğinin analizi ve yönlendirmesi, toprak sağlık skoru ve kayıtları, kompost reçetesi ve verimi.

**Tema:** "Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak". Ölçütler: temaya uygunluk ve sürdürülebilir etki, yapay zeka entegrasyonu, teknik yeterlilik, özgünlük, sunum kalitesi.

## Mimari

Next.js (App Router) + TypeScript + Tailwind. Vercel'de deploy. Veritabanı ve giriş sistemi yok.

| Parça | Yol | Ne |
|---|---|---|
| **Tanıtım sayfası** | `/` → `src/app/page.tsx` | Tek sayfa: açılış, sorun, döngü şeması, üç yapay zeka aracı, fark, kapanış |
| **Yapay zeka paneli** | `/panel` → `src/app/panel/*` | Moloz Analizi, Toprak Sağlığı, Kompost Planlayıcı (`/panel#moloz`, `#toprak`, `#kompost`) |
| **Yapay zeka servisleri** | `src/app/api/ai/*`, `src/lib/*` | Tek giriş noktası: `src/lib/ai.ts` |
| **Ortak çekirdek** | `src/app/layout.tsx`, `src/app/globals.css`, `src/components/ui/*`, `package.json`, `.claude/*` | Sadece ekip lideri değiştirir |

### Görev dağılımı

Herkes kod yazar. Çakışmamak için her kişinin bir ekranı vardır: o ekranın arayüzü, API route'u, promptu ve şeması onundur.

| Kişi | Branch | Sadece bu dosyalar | İş |
|---|---|---|---|
| **Şükrü** (ekip lideri) | `main` + `feature/sukru-*` | `src/app/page.tsx`, ortak çekirdek (`layout.tsx`, `globals.css`, `src/components/ui/*`, `src/lib/ai.ts`, `src/lib/api.ts`, `src/lib/rate-limit.ts`, `src/app/panel/Panel.tsx`, `page.tsx`, `useAI.tsx`, `package.json`) | Tanıtım sayfası, merge, Vercel, sunum |
| **Mert** | `feature/mert-moloz` | `src/app/panel/MolozSekmesi.tsx`, `src/app/api/ai/moloz/*`, `public/panel/*` | **Moloz Analizi:** fotoğraf yükleme, gerçek anahtarla uçtan uca çalışması, sonuç ekranı, gerçek bir örnek moloz fotoğrafı |
| **Bilgehan** | `feature/bilgehan-toprak` | `src/app/panel/ToprakSekmesi.tsx`, `src/app/api/ai/toprak/*` | **Toprak Sağlığı:** ölçüm formu, sonuç ekranı, kayıt tablosu |
| **Barış** | `feature/baris-kompost` | `src/app/panel/KompostSekmesi.tsx`, `src/app/api/ai/kompost/*`, `README.md`, `docs/*` | **Kompost Planlayıcı:** form ve sonuç ekranı; ayrıca README, ekran görüntüleri ve 60 saniyelik video |

**Ortak iki dosya:** `src/lib/prompts.ts` ve `src/lib/schemas.ts` içinde herkes **sadece kendi özelliğinin bölümünü** (moloz / toprak / kompost) değiştirir; başkasının bölümüne ve dosyanın başındaki ortak kısma dokunmaz. Böylece git çakışması çıkmaz.

Her ekranın "bitti" tanımı aynı: gerçek anahtarla yanıt geliyor, "Örnek veriyle dene" çalışıyor, yükleniyor ve "Tekrar dene" durumları düzgün, mobilde taşma yok.

Seninle çalışan kişi kim olduğunu söyler; **sadece onun satırındaki dosyalarda** çalış. Görevin belli değilse tahmin etme, sor.

## Kesin yasaklar

- **Görev dışı dosya düzenleme yok.** Ortak çekirdekte veya başkasının dosyasında değişiklik gerekiyorsa kodu yazma; ne gerektiğini söyle, sahibine iletilsin.
- **Bağımlılık eklemek yok.** `package.json` ve lockfile'a sadece Şükrü dokunur.
- **Kapsam büyütmek yok.** Video, 3B, scroll animasyonu, yeni sayfa, yeni AI özelliği eklenmez.
- **Glassmorphism / neumorphism yok.** `backdrop-blur`, cam efekti, parlayan gölge, renkli degrade, emoji yok.
- **Satır içi stil ve özel renk yok.** Tema renkleri dışında hex kullanma.
- **Kaynaksız rakam yok.** Sayfada istatistik yazılacaksa kaynağı README'de durur; kaynağı yoksa sayı yazma, sözle anlat.
- **Gizli anahtar sızdırmak yok.** API anahtarı sadece sunucuda okunur; `NEXT_PUBLIC_` değişkenine, client bileşenine, loga veya commit'e yazılmaz. `.env.local` commit edilmez.

## Tasarım dili

**Tek kaynak: [`MARKA.md`](MARKA.md).** Logo, renk, yazı tipi, görsel dil ve ses orada tanımlıdır; arayüze dokunmadan önce oku. Özet aşağıda.

1. **Tema renkleri (`globals.css` → `@theme`):**
   | Token | Hex | Kullanım |
   |---|---|---|
   | `aku-green` | `#2e7d32` | Ana tema: butonlar, yapay zeka etiketleri |
   | `aku-green-dark` | `#1b5e20` | Hover, kapanış bölümü |
   | `aku-soil` | `#5b3a24` | Toprak, ikincil etiketler |
   | `aku-tomato` | `#d9381e` | Tek vurgu rengi: ana CTA |
   | `aku-rubble` | `#8a8f98` | Moloz, soluk metin |
   | `aku-sand` | `#f6f1e7` | Açık zemin |
   | `aku-ink` | `#1c1917` | Metin, koyu zemin |
2. **Tipografi:** başlıklar Big Shoulders (`font-display`, büyük harf), metin Geist. Başlıklar kısa; üstlerine küçük etiket konmaz. Tüm metin Türkçe, kendinden emin ve kısa.
3. **Bileşenler:** ince kenarlık ve ayırıcı çizgiler, `rounded-xl` / `rounded-2xl`, en fazla `shadow-sm`. Süs için ikon kullanma; ikon sadece yön ve eylem gösterir.
4. **İkonografi:** sadece `lucide-react`.
5. **Panel bileşenleri:** `src/components/ui` içindeki `Kart`, `Rozet`, `Cubuk`, `OranSatiri`, `BuyukSayi` kullanılır; yenisini uydurma.

## Yapay zeka entegrasyonu (jürinin en çok bakacağı yer)

| Özellik | Girdi | AI çıktısı (JSON) |
|---|---|---|
| **Moloz Analizi** | Moloz fotoğrafı | Malzeme oranları, asbest riski, her malzeme için hat ve çıkacak ürün |
| **Toprak Sağlığı** | pH, nem, sıcaklık, organik madde, asbest | 0–100 sağlık skoru, riskler, iyileştirme adımları, kompost dozu, ekime hazır olma tahmini; ölçümler oturum içinde kayıt tablosunda birikir |
| **Kompost Planlayıcı** | Günlük kg, atık türleri | Kompost miktarı ve süresi, karışım önerisi, iyileşecek alan (m²), verimlilik skoru |

- Sağlayıcı, anahtar ve model adı ortam değişkeninden gelir. **Model adını koda gömme.**
- Modelden şemaya uygun JSON iste (`src/lib/schemas.ts`), yanıtı `zod` ile doğrula. Çağrı başarısız olursa arayüz "Tekrar dene" durumunu gösterir.
- Sonuçlar sayı ve görsel ağırlıklı sunulur; uzun paragraf yok.
- Güvenlik iddiası yok: "asbest yok" veya "güvenli" yazılmaz, sadece risk seviyesi verilir.

## Güvenlik

1. AI çağrısı yalnızca `src/app/api/ai/*` route'larından yapılır.
2. Her route gövdeyi `zod` ile doğrular.
3. Dosya yükleme: sadece `image/jpeg`, `image/png`, `image/webp`; en fazla 5 MB; diske yazılmaz.
4. `src/lib/rate-limit.ts` ile IP başına istek sınırı.
5. Yanıtta sağlayıcı hatası, anahtar veya stack trace yok.
6. `dangerouslySetInnerHTML` yok.

## Geliştirme ve git

- Hook veya tarayıcı API'si kullanan bileşenin en üstüne `'use client';`.
- Her ekran mobil ve masaüstünde çalışır. Bitirdiğin ekrana iki boyutta da gözünle bak; görmeden "bitti" deme.
- `any` yok. `npm run lint` ve `npm run build` hatasız geçmeden PR açılmaz.
- Bu Next.js sürümü bildiğinden farklı olabilir; bir API'yi kullanmadan önce `node_modules/next/dist/docs/` altına bak.
- Branch: `feature/<isim>-<iş>`. İşe başlamadan ve PR açmadan önce `main`'i çek. PR `main`'e açılır, **sadece Şükrü merge eder.**
- Commit: `feat(panel): toprak sonucu için kayıt tablosu`.
- Ortam değişkenleri herkes için aynıdır; Şükrü iletir, sen `.env.local` dosyana yazarsın: `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`.

## Başlangıç

Kuralları anladıysan şunu yaz ve sadece kendi dosyalarında çalışmaya başla:

"Anlaşıldı. AKU [İŞ_ADI] işini kurallara uygun olarak yapmaya hazırım."

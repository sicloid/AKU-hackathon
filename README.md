# Atıktan Kaynağa

**Deprem molozunu belediye ürünlerine, yemekhane atığını toprağı iyileştiren komposta dönüştüren ve her adımı yapay zekayla yöneten döngü.**

Takım AKU · Gençlik 2053 Hackathon · Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*

- **Canlı demo:** _eklenecek (Vercel)_
- **Tanıtım videosu:** _eklenecek_

<!-- Ekran görüntüsü / GIF: docs/ altına koyup buraya bağla -->
> _Ekran görüntüsü / GIF yeri_

---

## 1. Sorun ve çözüm

**Sorun.** Depremden sonra molozlar tarım arazilerini kapladı ve asbest gibi maddelerle toprağı zehirledi. Bu araziler üretimden çıktı.

**Çözüm iki koldan ilerler ve aynı tarlada buluşur:**

| Kol | Girdi | Süreç | Çıktı |
|---|---|---|---|
| **Moloz** | Araziyi kaplayan enkaz | Kaldırma, yapay zekayla ayrıştırma | İnşaat demiri, tuğla / parke taşı / yol dolgusu, plastik boru |
| **Toprak** | Üniversite yemekhanelerinde çöpe giden yemek | Toplama, kompostlama | Zehirlenen toprağı iyileştiren toprak katkısı |

Site bu hikâyeyi 12 sahnelik, scroll ile kare kare oynayan bir filmle anlatır: gri molozdan yeşil domates tarlasına.

## 2. Temaya uygunluk ve sürdürülebilir etki

- **İki atık, sıfır çöp.** Moloz düzenli depolamaya değil üretim hattına; yemek atığı çöpe değil toprağa gider.
- **Kaybedilen tarım arazisi geri kazanılır.** Hedef ölçüt tek ve somut: arazi yeniden ekilebilir hale geldi mi?
- **Yerel döngü.** Belediye kendi molozundan kendi altyapı malzemesini, kampüs kendi atığından çevresindeki toprağın gübresini üretir.
- **Ölçülebilir.** Toprak sağlık skoru, asbest değeri ve kompost verimi sürekli kaydedilir; iyileşme tahmin değil veridir.

> Filmdeki sayaç ve gösterge değerleri hikâyeyi anlatan temsili değerlerdir; saha ölçümü değildir.

## 3. Yapay zeka entegrasyonu

### a) Üründe: üç çalışan özellik (`/panel`)

| Özellik | Girdi | Yapay zekanın çıktısı |
|---|---|---|
| **Moloz Analizi** | Moloz fotoğrafı | Malzeme oranları, asbest riski, her malzeme için üretim hattı ve çıkacak ürün |
| **Toprak Sağlığı** | pH, nem, sıcaklık, organik madde, asbest | 0–100 sağlık skoru, riskler, iyileştirme adımları, kompost dozu, ekime hazır olma tahmini; ölçümler oturum boyunca kayıt tablosunda birikir |
| **Kompost Planlayıcı** | Günlük atık (kg), atık türleri | Kompost miktarı ve süresi, karışım önerisi, iyileştirilecek alan (m²), verimlilik skoru |

```mermaid
flowchart LR
  K[Kullanıcı /panel] -->|fotoğraf veya form| R["/api/ai/* route"]
  R --> L[Rate limit<br/>IP başına 10 istek/dk]
  L --> Z1[zod: girdi doğrulama]
  Z1 --> A["src/lib/ai.ts<br/>generateStructured"]
  A -->|sistem talimatı + JSON şeması| M[(Görsel destekli<br/>dil modeli)]
  M -->|JSON| Z2[zod: çıktı doğrulama]
  Z2 -->|skor, oran, rozet| K
  Z2 -. hata .-> T[Tekrar dene durumu]
```

- Tüm çağrılar tek giriş noktasından geçer: [`src/lib/ai.ts`](src/lib/ai.ts). Sağlayıcı, anahtar ve model adı ortam değişkenidir; model adı koda gömülü değildir.
- Modelden şemaya uygun JSON istenir ([`src/lib/schemas.ts`](src/lib/schemas.ts)), yanıt `zod` ile doğrulanır. Şemaya uymayan yanıt kullanıcıya gösterilmez.
- Talimatlar: [`src/lib/prompts.ts`](src/lib/prompts.ts).

### b) Üretimde: sitenin kendisi yapay zekayla üretildi

- **Film:** araç ve tesis sahneleri (01–04, 08, 09, 11) Blender + MCP ile yapay zekaya kurdurulan 3B sahnelerden; insanlı sahneler (05, 06, 07, 10, 12) ChatGPT anahtar karesi + Gemini (Veo) klibinden.
- **Stil tutarlılığı:** tek stil cümlesi ve tek referans görsel: [`public/film/_stil/STIL.md`](public/film/_stil/STIL.md).
- **Promptlar açık:** her sahnenin görsel ve video promptu kendi klasöründe.
  [01](src/scenes/01-kepce/PROMPTS.md) · [02](src/scenes/02-yukleme/PROMPTS.md) · [03](src/scenes/03-yol/PROMPTS.md) · [04](src/scenes/04-uretim-bandi/PROMPTS.md) · [05](src/scenes/05-laboratuvar/PROMPTS.md) · [06](src/scenes/06-yemekhane/PROMPTS.md) · [07](src/scenes/07-israf/PROMPTS.md) · [08](src/scenes/08-tasima/PROMPTS.md) · [09](src/scenes/09-kompost-dokum/PROMPTS.md) · [10](src/scenes/10-dikim/PROMPTS.md) · [11](src/scenes/11-dron/PROMPTS.md) · [12](src/scenes/12-domates-tarlasi/PROMPTS.md)
- **Kod:** Claude Code ile, ekip kuralları ([`AKU_SYSTEM_PROMPT.md`](AKU_SYSTEM_PROMPT.md)) altında yazıldı.

## 4. Teknik mimari

### Film motoru nasıl çalışır

1. Her sahne bir kliptir. `npm run film:kareler` klibi ~120 WebP karesine ayırır (masaüstü 1600 px, mobil 800 px) ve `manifest.json` yazar.
2. [`FilmStage`](src/components/film/FilmStage.tsx) sayfaya yapışık tam ekran bir `canvas` çizer. Toplam scroll uzunluğu sahnelerin `scrollUzunlugu` değerlerinden hesaplanır.
3. Scroll konumu → aktif sahne + kare numarası. Kare `object-fit: cover` mantığıyla çizilir.
4. Bellek: yalnızca aktif sahne ile komşuları yüklü tutulur; uzaktaki sahneler bırakılır.
5. Geçişler: `zincir` sahnelerde efekt yoktur (bir klibin son karesi sonrakinin ilk karesidir); `kesme` sahnelerde kısa çapraz geçiş.
6. Metin, sayaç ve HUD filmin **üstünde kodla** çizilir: her sahne, kendi scroll aralığına (0 → 1) bağlı bir GSAP timeline alır (`useSceneTimeline`).
7. Kareleri henüz olmayan sahnede motor yer tutucu çizer; ekip klip beklemeden paralel çalışır.
8. `prefers-reduced-motion` açıksa film yerine sade, alt alta bir sayfa gösterilir.

### Klasör yapısı

```
src/
  app/
    page.tsx            film sayfası
    panel/              yapay zeka paneli (üç sekme)
    api/ai/             moloz, toprak, kompost route'ları
  components/
    film/               film motoru (FilmStage, SceneOverlay, FilmProgress, SmoothScroll)
    ui/                 panel bileşenleri (skor, çubuk, rozet)
  scenes/NN-slug/       scene.ts · Overlay.tsx · PROMPTS.md
  lib/                  ai.ts · prompts.ts · schemas.ts · rate-limit.ts
public/film/NN/         masaustu/ · mobil/ · manifest.json · son-kare.png
public/film/_stil/      STIL.md · referans.png
blender/                ortak.blend ve sahne dosyaları
scripts/                film-kareler · film-kontrol · film-kayit
```

### Teknolojiler

Next.js (App Router) · TypeScript · Tailwind CSS · GSAP + ScrollTrigger · Lenis · zod · Google Gen AI SDK · lucide-react · Playwright (görsel kontrol ve kayıt) · ffmpeg (kare çıkarma) · Vercel

### Güvenlik önlemleri

- API anahtarı yalnızca sunucuda okunur; istemci paketinde, `NEXT_PUBLIC_` değişkeninde veya logda yoktur.
- Yapay zeka çağrısı yalnızca `src/app/api/ai/*` route'larından yapılır.
- Her route gövdeyi `zod` ile doğrular; IP başına dakikada 10 istek sınırı vardır.
- Görsel yükleme: yalnızca JPEG / PNG / WebP, en fazla 5 MB, diske yazılmaz.
- Yanıtlarda sağlayıcı hatası, anahtar veya stack trace yoktur; kullanıcı sade bir "Tekrar dene" durumu görür.
- Kullanıcı girdisi modele veri olarak verilir; talimat olarak işlenmez.

## 5. Özgünlük

Moloz geri dönüşümü ve gıda atığından kompost ayrı ayrı bilinen işlerdir. Bizim yaptığımız, **iki atık akışını tek döngüde birleştirmek**: molozun zehirlediği toprağı, başka bir atıkla iyileştirmek. Biri sorunu kaldırır, diğeri hasarı onarır; ikisi aynı tarlada buluşur. Yapay zeka bu döngünün her halkasında karar verir: moloz nereye gidecek, toprak ne durumda, ne kadar kompost gerekli.

Sunum da ürünün parçası: anlatılan dönüşümü, izleyicinin kendi scroll'uyla ilerlettiği bir film olarak yaşatıyoruz.

## 6. Kurulum

Gereksinim: Node.js 22+, kare çıkarmak için `ffmpeg`. Araç kurulumu: [`KURULUM.md`](KURULUM.md).

```bash
npm install
cp .env.example .env.local   # AI_PROVIDER, AI_API_KEY, AI_MODEL
npm run dev                  # http://localhost:3000
```

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` · `npm run lint` | Derleme ve kod kontrolü |
| `npm run film:kareler -- 03 klip.mp4` | Klibi (veya PNG klasörünü) sahne 03'ün kare setine çevirir |
| `npm run film:kontrol` | Her sahnenin %0, %50, %100 noktalarında masaüstü ve mobil ekran görüntüsü alır (`kontrol/`) |
| `npm run film:kayit` | Siteyi baştan sona scroll ederek 1080p video kaydeder |

## 7. Takım AKU

| | |
|---|---|
| **Şükrü** | Ekip lideri: filmin tüm görsel üretimi (Blender, ChatGPT, Gemini), merge ve deploy |
| **Mert** | Yapay zeka paneli ve API, film motoru, README ve teslim videosu |
| **Bilgehan** | Sahne katmanları 01–06 |
| **Barış** | Sahne katmanları 07–12 |

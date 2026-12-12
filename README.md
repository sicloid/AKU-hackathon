# Atıktan Kaynağa

**Deprem molozunu belediye ürünlerine, yemekhane atığını toprağı iyileştiren komposta dönüştüren ve her adımı yapay zekayla yöneten döngü.**

Takım AKU · Gençlik 2053 Hackathon · Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*

- **Canlı demo:** https://aku-hackathon.vercel.app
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

## 2. Temaya uygunluk ve sürdürülebilir etki

- **İki atık, sıfır çöp.** Moloz düzenli depolamaya değil üretim hattına; yemek atığı çöpe değil toprağa gider.
- **Kaybedilen tarım arazisi geri kazanılır.** Hedef ölçüt tek ve somut: arazi yeniden ekilebilir hale geldi mi?
- **Yerel döngü.** Belediye kendi molozundan kendi altyapı malzemesini, kampüs kendi atığından çevresindeki toprağın gübresini üretir.
- **Ölçülebilir.** Toprak sağlık skoru, asbest değeri ve kompost verimi kaydedilir; iyileşme tahmin değil veridir.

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

### b) Üretimde: sitenin kendisi de yapay zekayla üretildi

- **Açılış filmi:** ana sayfada scroll ile oynayan dönüşüm klibi Gemini ile üretildi, 160 kareye ayrıldı ve `canvas` üzerinde kare kare oynatılıyor. Kullanılan istem:

  > Time-lapse, static wide shot of a farm field, camera never moves. The field starts covered with piles of grey concrete debris and bricks under an overcast sky. The debris clears away, dark brown compost spreads over the soil, rows of green seedlings sprout and grow into tall tomato plants full of ripe red tomatoes in warm golden light. No people, no text. Photorealistic, cinematic.

- **Kod:** tamamı Claude Code ile, ortak ekip kuralları ([`AKU_SYSTEM_PROMPT.md`](AKU_SYSTEM_PROMPT.md)) altında yazıldı: dört kişi, aynı tasarım dili ve güvenlik kurallarıyla, birbirinin dosyasına dokunmadan çalıştı.

## 4. Teknik mimari

```
src/
  app/
    page.tsx            tanıtım sayfası (sorun, döngü, araçlar)
    panel/              yapay zeka paneli (üç sekme)
    api/ai/             moloz, toprak, kompost route'ları
  components/ui/        panel bileşenleri (skor, çubuk, rozet)
  lib/                  ai.ts · prompts.ts · schemas.ts · rate-limit.ts
```

- Tanıtım sayfası statik üretilir. Açılıştaki sahne (`src/components/Donusum.tsx`) sayfaya yapışık bir `canvas`tır: scroll konumu kare numarasına çevrilir, kareler `object-fit: cover` mantığıyla çizilir. Yeni klip `npm run kareler -- klip.mp4` ile takılır.
- Panel tek sayfadır; sekmeler adresle açılır (`/panel#moloz`, `#toprak`, `#kompost`).
- Veritabanı ve giriş sistemi yoktur; toprak kayıtları oturum içinde tutulur.

**Teknolojiler:** Next.js (App Router) · TypeScript · Tailwind CSS · zod · OpenAI uyumlu model API'si (DeepSeek) · lucide-react · Vercel

**Güvenlik önlemleri**

- API anahtarı yalnızca sunucuda okunur; istemci paketinde, `NEXT_PUBLIC_` değişkeninde veya logda yoktur.
- Yapay zeka çağrısı yalnızca `src/app/api/ai/*` route'larından yapılır.
- Her route gövdeyi `zod` ile doğrular; IP başına dakikada 10 istek sınırı vardır.
- Görsel yükleme: yalnızca JPEG / PNG / WebP, en fazla 5 MB, diske yazılmaz.
- Yanıtlarda sağlayıcı hatası, anahtar veya stack trace yoktur; kullanıcı sade bir "Tekrar dene" durumu görür.
- Kullanıcı girdisi modele veri olarak verilir; talimat olarak işlenmez.

## 5. Özgünlük

Moloz geri dönüşümü ve gıda atığından kompost ayrı ayrı bilinen işlerdir. Bizim yaptığımız, **iki atık akışını tek döngüde birleştirmek**: molozun zehirlediği toprağı, başka bir atıkla iyileştirmek. Biri sorunu kaldırır, diğeri hasarı onarır; ikisi aynı tarlada buluşur. Yapay zeka bu döngünün her halkasında karar verir: moloz nereye gidecek, toprak ne durumda, ne kadar kompost gerekli.

## 6. Kurulum

Gereksinim: Node.js 22+. Ayrıntı: [`KURULUM.md`](KURULUM.md).

```bash
npm install
cp .env.example .env.local   # AI_PROVIDER, AI_BASE_URL, AI_API_KEY, AI_MODEL
npm run dev                  # http://localhost:3000
```

## 7. Takım AKU

| | |
|---|---|
| **Şükrü** | Ekip lideri: tanıtım sayfası, ortak çekirdek, deploy, sunum |
| **Mert** | Moloz Analizi |
| **Bilgehan** | Toprak Sağlığı |
| **Barış** | Kompost Planlayıcı, README ve tanıtım videosu |

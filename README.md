# AKU, Atıktan Kaynağa

**Bir atık toprağı zehirledi. Başka bir atık onu iyileştirecek.**

6 Şubat depremlerinin molozu Hatay'da tarlaları kapladı; toprak üretimden çıktı. AKU iki atığı aynı tarlada buluşturur: moloz ayrıştırılıp belediyenin kullanacağı ürüne döner, üniversite yemekhanelerinin mutfak artığı kompost olup o toprağı onarır. Molozu tanıyan, toprağı puanlayan ve kompostu planlayan bir yapay zeka döngüyü yönetir.

Takım AKU · Gençlik 2053 Hackathon · Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*

- **Canlı demo:** https://aku-hackathon.vercel.app
- **Tanıtım videosu:** [60 saniyelik AKU demosu](docs/aku-tanitim.mp4)

| Sayfa | Adres | Ne gösterir |
|---|---|---|
| Tanıtım | [`/`](https://aku-hackathon.vercel.app) | Açılış filmi, sorun ve "Molozdan domatese dört adım" |
| Tarla paneli | [`/panel`](https://aku-hackathon.vercel.app/panel) | Yapay zeka döngüsü: moloz analizi, toprak ölçümü, kompost planı, döngü özeti |
| Simülasyon | [`/simulasyon`](https://aku-hackathon.vercel.app/simulasyon) | Kompostun toprağa etkisi: canlı tarla kamerası, önce ve sonra |

---

## 1. Sorun ve çözüm

**Sorun.** Moloz kalksa da toprak iyileşmiyor: tarlalar üretimden çıktı. Aynı şehirde üniversite yemekhanelerinin sebze-meyve artığı her gün çöpe gidiyor; toprağın ihtiyacı olan organik madde o artıkta.

**Çözüm: iki hat, tek tarla.**

| Hat | Girdi | Süreç | Çıktı |
|---|---|---|---|
| **Moloz hattı** | Tarlayı kaplayan enkaz | Fotoğraftan malzeme tanıma, hatlara ayırma | Belediyeye ürün: inşaat demiri, parke taşı, yol dolgusu, plastik boru |
| **Kampüs hattı** | Üniversite yemekhanelerinin mutfak artığı | Kaynağında toplama, kompostlama | Tarlaya serilen kompost |

İki hat aynı tarlada buluşur: molozun kalktığı toprağı kampüs kompostu onarır, tarla yeniden ekime açılır.

### Örnek tarla

Üç sayfa da aynı örnek tarlayı gösterir ([`src/lib/ornek-dongu.ts`](src/lib/ornek-dongu.ts)).

| | |
|---|---|
| Tarla | 5 dönüm, 400 ton moloz |
| Belediyeye ürün | 332 ton (%83 geri kazanım) |
| Toprak sağlığı | 20 → 94 / 100 |
| Tarlaya kompost | 2.500 ton (500 ton/dönüm) |
| Kaynak | 10 kampüs yemekhanesi, günde 18,5 ton artık, 387 toplama günü |
| Ekime kalan | 2,5 yıl |

## 2. Temaya uygunluk ve sürdürülebilir etki

- **İki atık, tek tarla.** Moloz üretim hattına, mutfak artığı kompost hattına gider; ikisi de çöp olmaktan çıkar.
- **Toprak geri kazanılır.** Hedef, depremin üretimden çıkardığı tarlayı yeniden ekilebilir yapmaktır.
- **Yerel döngü.** Belediye kendi molozundan kendi altyapı malzemesini, kampüs kendi artığından çevresindeki toprağın kompostunu üretir.
- **Ölçülebilir.** Her adım bir sayıyla biter: ton ürün, toprak sağlık skoru, ton kompost, ekime kalan süre.

## 3. Yapay zeka entegrasyonu

### a) Üründe: tek tıkla çalışan döngü (`/panel`)

Panel kayıtlı örnek döngüyle dolu açılır. **Yapay zekayla canlı çalıştır** düğmesi dört adımı gerçek modelle sırayla yürütür; moloz adımında kendi fotoğrafınızı da yükleyebilirsiniz.

| Adım | Girdi | Yapay zekanın çıktısı |
|---|---|---|
| **1. Moloz analizi** | Moloz fotoğrafı | Malzeme oranları (beton, tuğla, demir, plastik, ahşap), her malzemenin gideceği hat ve ürün |
| **2. Toprak ölçümü** | pH, nem, sıcaklık, organik madde | 0–100 toprak sağlık skoru, kompost dozu, ekime kalan süre |
| **3. Kompost planı** | Kampüs yemekhanelerinin günlük artığı, toprağın istediği doz | Karışım ve olgunlaşma süresi; toplama günü ve katman kalınlığı |
| **4. Döngü özeti** | Kompost sonrası ölçüm | Yeni toprak sağlık skoru; iki hattın sonucu yan yana |

Tonaj, toplama günü ve katman kalınlığı modelin verdiği oran ve dozdan kodda hesaplanır ([`src/app/panel/hesap.ts`](src/app/panel/hesap.ts)).

```mermaid
flowchart LR
  K[Kullanıcı /panel] -->|fotoğraf veya ölçüm| R["/api/ai/* route"]
  R --> L[Rate limit<br/>IP başına 10 istek/dk]
  L --> Z1[zod: girdi doğrulama]
  Z1 --> A["src/lib/ai.ts<br/>generateStructured"]
  A -->|sistem talimatı + JSON şeması| M[(Görsel destekli<br/>dil modeli)]
  M -->|JSON| Z2[zod: çıktı doğrulama]
  Z2 -->|oran, skor, doz| K
  Z2 -. hata .-> T[Tekrar dene]
```

- Tüm çağrılar tek giriş noktasından geçer: [`src/lib/ai.ts`](src/lib/ai.ts). Sağlayıcı, anahtar ve model adı ortam değişkenidir.
- Modelden şemaya uygun JSON istenir ([`src/lib/schemas.ts`](src/lib/schemas.ts)), yanıt `zod` ile doğrulanır. Şemaya uymayan yanıt kullanıcıya gösterilmez.
- Talimatlar: [`src/lib/prompts.ts`](src/lib/prompts.ts).

### b) Üretimde: sitenin kendisi de yapay zekayla üretildi

- **Açılış filmi ve görseller:** Gemini ile, tek bir tarlanın dünyasında üretildi: moloz kalkar, kompost serilir, fideler büyür, domates olgunlaşır. Sorun bölümündeki dron fotoğrafı gerçektir.
- **Kod:** Claude Code ile, ortak ekip kuralları ([`AKU_SYSTEM_PROMPT.md`](AKU_SYSTEM_PROMPT.md)) ve marka kılavuzu ([`MARKA.md`](MARKA.md)) altında yazıldı.

## 4. Etkileşim ve hareket

- **Açılış filmi** (`src/components/Donusum.tsx`): 150 karelik film kendi kendine döngüyle akar; kaydırmak filmi ileri-geri iter. Alt yazılar filmin aşamasını izler.
- **Sayaçlar ve çubuklar** (`src/components/Gorunur.tsx`): sayılar görünüme girince sayar, çubuklar dolar.
- **Tarla kamerası** (`src/app/simulasyon/TarlaKamerasi.tsx`): rüzgârda sallanan fide, kompostla yükselen toprak katmanı. "Moloz sonrası" ve "Kompost sonrası" arasında iki saniyede geçer; "Araziyi tara" önce ve sonrayı tek tıkla oynatır.
- **Canlı akış** (`/panel`): her adım yapay zekadan yanıt geldikçe dolar, döngü bitince özet açılır.

## 5. Teknik mimari

```
src/
  app/
    page.tsx            tanıtım sayfası (film, sorun, dört adım, kapanış)
    panel/              tarla paneli: adımlar, döngü özeti, hesaplar (hesap.ts)
    simulasyon/         kompost simülasyonu ve tarla kamerası (model.ts)
    api/ai/             moloz, toprak, kompost route'ları
  components/           Donusum (film) · Gorunur (sayaç, çubuk) · UstCubuk · Logo · ui
  lib/                  ai.ts · prompts.ts · schemas.ts · rate-limit.ts · ornek-dongu.ts
scripts/                kareler.mjs (açılış filminin karelerini üretir)
docs/                   tanıtım videosu
public/film/            açılış filminin kareleri
```

- Tanıtım sayfası ve simülasyon statik üretilir; yapay zeka yalnızca panelin canlı akışında çağrılır.
- Panel tek sayfadır; adımlar adresle açılır (`/panel#moloz`, `#toprak`, `#kompost`, `#dongu`).
- Veritabanı ve giriş sistemi yoktur; ölçümler oturum içinde tutulur.

**Teknolojiler:** Next.js (App Router) · TypeScript · Tailwind CSS · zod · OpenAI uyumlu model API'si (DeepSeek) · lucide-react · Vercel

**Güvenlik önlemleri**

- API anahtarı yalnızca sunucuda okunur; istemci paketinde, `NEXT_PUBLIC_` değişkeninde veya logda yoktur.
- Yapay zeka çağrısı yalnızca `src/app/api/ai/*` route'larından yapılır.
- Her route gövdeyi `zod` ile doğrular; IP başına dakikada 10 istek sınırı vardır.
- Görsel yükleme: yalnızca JPEG / PNG / WebP, en fazla 4 MB, diske yazılmaz.
- Yanıtlarda sağlayıcı hatası, anahtar veya stack trace yoktur; kullanıcı sade bir "Tekrar dene" durumu görür.
- Kullanıcı girdisi modele veri olarak verilir; talimat olarak işlenmez.

## 6. Özgünlük

Moloz geri dönüşümü de kompost da yeni değil. Yeni olan, ikisini aynı tarlada buluşturmak: molozun açtığı toprağı kampüs yemekhanelerinin artığı onarır ve tarlanın yeniden ekilebilir olup olmadığını her ölçümdeki skor söyler.

## 7. Kurulum

Gereksinim: Node.js 22+. Ayrıntı: [`KURULUM.md`](KURULUM.md).

```bash
npm install
cp .env.example .env.local   # yalnızca AI_API_KEY satırını doldurun
npm run dev                  # http://localhost:3000
```

Anahtar olmadan da tanıtım sayfası, simülasyon ve panelin kayıtlı örnek döngüsü çalışır; anahtar yalnızca canlı akış için gerekir.

## 8. Takım AKU

| | |
|---|---|
| **Şükrü** | Ekip lideri: tanıtım sayfası, ortak çekirdek, yayın, sunum |
| **Mert** | Moloz analizi, panel ve simülasyon |
| **Bilgehan** | Toprak ölçümü |
| **Barış** | Kompost planı, README ve tanıtım videosu |

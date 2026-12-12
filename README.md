# Atıktan Kaynağa

**Deprem molozunun geri kazanımını, yemekhane hazırlık artıklarından kompost üretimini ve toprak ölçümlerinin değerlendirilmesini bir araya getiren yapay zeka prototipi.**

Takım AKU · Gençlik 2053 Hackathon · Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*

- **Canlı demo:** https://aku-hackathon.vercel.app
- **Tanıtım videosu:** [60 saniyelik AKU demosu](docs/aku-tanitim.mp4)

![Kompost Planlayıcı masaüstü örnek sonucu](docs/kompost-masaustu.png)

[Mobil ekran görüntüsü](docs/kompost-mobil.png)

---

## 1. Sorun ve çözüm

**Sorun.** Deprem enkazı tarım arazilerinin kullanımını engelleyebilir. Asbest şüphesi olan sahaların yeniden kullanımı uzman incelemesi gerektirir. Yemekhanelerde ise ayrı toplanabilen organik atıklar düzenli olarak oluşur. [Toprakta asbest yönetimi](https://www.epa.nsw.gov.au/Your-environment/Contaminated-land/other-contamination-issues/managing-asbestos-in-and-on-land) · [KTÜ kampüs uygulaması](https://dents.ktu.edu.tr/surdurulebilirlik/kampus-gida-atiklarinin-takibi-2025)

**Çözüm iki koldan ilerler ve aynı tarlada buluşur:**

| Kol | Girdi | Süreç | Çıktı |
|---|---|---|---|
| **Moloz** | Araziyi kaplayan enkaz | Fotoğrafla ön sınıflandırma, uzman incelemesi ve tesiste ayrıştırma | Geri kazanıma uygun metal ve agrega |
| **Toprak** | Üniversite yemekhanelerinden ayrılan hazırlık artığı | Kaynağında toplama ve kompostlama | Analiz sonrası uygun arazide kullanılabilecek toprak katkısı |

## 2. Temaya uygunluk ve sürdürülebilir etki

- **İki atık akışı.** Geri kazanıma uygun moloz üretim hattına, ayrıştırılmış hazırlık artığı kompost hattına yönlendirilir.
- **Arazinin yeniden kullanımı.** Hedef, araziyi yeniden kullanıma hazırlamaktır. Ekim uygunluğunu sahada yapılan analiz ve uzman değerlendirmesi belirler.
- **Yerel döngü.** Belediye kendi molozundan kendi altyapı malzemesini, kampüs kendi atığından çevresindeki toprağın gübresini üretir.
- **Ölçülebilir.** Toprak ölçümleri oturumda kayıt altına alınır. Kompost miktarı ve uygulama alanı, açık varsayımlarla hesaplanan senaryo tahminleridir.

## 3. Yapay zeka entegrasyonu

### a) Üründe: üç çalışan özellik (`/panel`)

| Özellik | Girdi | Yapay zekanın çıktısı |
|---|---|---|
| **Moloz Analizi** | Moloz fotoğrafı | Malzeme oranları, asbest riski, her malzeme için üretim hattı ve çıkacak ürün |
| **Toprak Sağlığı** | pH, nem, sıcaklık, organik madde, asbest | 0–100 sağlık skoru, riskler, iyileştirme adımları, kompost dozu, ekime hazır olma tahmini; ölçümler oturum boyunca kayıt tablosunda birikir |
| **Kompost Planlayıcı** | Günlük ayrılmış mutfak artığı (kg), aylık toplama günü, atık türleri | Modelden başlangıç karışımı, olgunlaşma süresi ve karışım verimi (0–100, model değerlendirmesi). Sunucuda hesaplanan aylık kompost (ton) ve uygulanabilecek alan (dönüm) aralıkları. |

#### Kompost demosu ve varsayımları

1. [Kompost Planlayıcı](https://aku-hackathon.vercel.app/panel#kompost) sekmesinde **Örnek veriyle dene** düğmesi, günlük 1.850 kg sebze-meyve hazırlık artığı ve çay-kahve posası ile ayda 22 toplama günü olan sentetik bir senaryoyu gerçek model çağrısıyla planlar. Model yanıt vermezse yalnızca bu örnekte kayıtlı bir öneri döner ve ekranda kayıtlı olarak işaretlenir; elle girilen kayıtta böyle bir yedek yoktur.
2. Sunucu aylık atığı günlük kg ile toplama gününü çarparak bulur. Örnek %30–40 dönüşüm oranıyla ayda **12,2–16,3 ton** kompost öngörülür. Bu aralığı, toprak ölçümünün önerdiği doz yoksa 2–4 ton/dönüm uygulama dozu varsayımıyla birleştirince **3,1–8,1 dönüm** elde edilir; toprak ölçümü varsa alan o dozla hesaplanır. Bu katsayılar demo girdileridir. Bir kampüsün gerçek verimi için giren atık, eklenen kuru malzeme ve çıkan kompost ayrı ayrı tartılır. [Kampüs kompostu kütle dengesi çalışması](https://www.ukm.my/jsm/pdf_files/SM-PDF-44-4-2015/06%20Chee%20Guan%20Ng.pdf)
3. **Kompostu planla** düğmesi canlı modelden karışım, tahmini olgunlaşma süresi ve karışım verimi ister. Bu değer model değerlendirmesidir. Yöntem, nem ve havalandırma olgunlaşma süresini etkiler. Pişmiş yemek ve tabak artığı komposta girmez, ayrı tesise gider. [Üniversiteler İçin Sıfır Atık Uygulama Kılavuzu](https://webdosya.csb.gov.tr/db/tuca/duyurular/un-vers-teler-ic-n-sifir-atik-yonet-m-s-stem--uygulama-kilavuzu-20240313084724.pdf#page=18) · [KTÜ kampüs uygulaması](https://dents.ktu.edu.tr/surdurulebilirlik/kampus-gida-atiklarinin-takibi-2025)
4. Uygulama dozu toprak ve kompost analizine göre belirlenir. Asbest şüphesi olan bir arazinin yönetimi uzman incelemesi gerektirir. [Kompost uygulama rehberi](https://extension.illinois.edu/sites/default/files/2025-05/accessibledocuments/how-use-compost.pdf#page=2) · [Toprakta asbest yönetimi](https://www.epa.nsw.gov.au/Your-environment/Contaminated-land/other-contamination-issues/managing-asbestos-in-and-on-land)

`/api/ai/kompost` belgelenen senaryoda `{ "ornek": true }` ile de modeli çağırır; model hata verirse bu istekte `kaynak: "kayitli"` ile sabit öneri döner. Elle girilen kayıtta `gunlukKg`, `atikTurleri` ve isteğe bağlı `toplamaGunu` ile `dozTonDonum` (ton/dönüm) kullanılır.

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

- **Açılış filmi:** gerçek bir moloz sahası fotoğrafından Gemini ile üretildi. Aynı yer, aynı açı: moloz kalkar, toprak koyulaşır, yamaç ekili tarlaya ve zeytinliğe döner.
- **Görseller:** ürünler ve yemekhane görselleri Gemini ile, filmle aynı görsel dünyada üretildi. Sorun bölümündeki moloz sahası fotoğrafı gerçektir.
- **Kod:** tamamı Claude Code ile, ortak ekip kuralları ([`AKU_SYSTEM_PROMPT.md`](AKU_SYSTEM_PROMPT.md)) altında yazıldı: dört kişi, aynı tasarım dili ve güvenlik kurallarıyla, birbirinin dosyasına dokunmadan çalıştı.

## 4. Teknik mimari

```
src/
  app/
    page.tsx            tanıtım sayfası (sorun, döngü, araçlar)
    panel/              yapay zeka paneli (moloz, toprak, kompost adımları ve döngü özeti)
    simulasyon/         tarla kamerası simülasyonu
    api/ai/             moloz, toprak, kompost route'ları
  components/ui/        panel bileşenleri (skor, çubuk, rozet)
  lib/                  ai.ts · prompts.ts · schemas.ts · rate-limit.ts
scripts/                kareler.mjs (açılış filminin karelerini üretir)
docs/                   tanıtım videosu ve ekran görüntüleri
public/film/            açılış filminin kareleri
```

- Tanıtım sayfası statik üretilir. Açılıştaki sahne (`src/components/Donusum.tsx`) scroll ile ileri-geri oynayan bir kare dizisidir (`npm run kareler -- klip.mp4` ile üretilir); kimse dokunmazsa üç saniye sonra film kendi kendine sonuna kadar akar, ilk dokunuşta denetim kullanıcıya geçer ve sahnedeki düğmeyle akış durdurulabilir. Az hareket tercih edenlerde film yalnızca scroll ile ilerler.
- Panel tek sayfadır; sekmeler adresle açılır (`/panel#moloz`, `#toprak`, `#kompost`, `#dongu`).
- Veritabanı ve giriş sistemi yoktur; toprak kayıtları oturum içinde tutulur.

**Teknolojiler:** Next.js (App Router) · TypeScript · Tailwind CSS · zod · OpenAI uyumlu model API'si (DeepSeek) · lucide-react · Vercel

**Güvenlik önlemleri**

- API anahtarı yalnızca sunucuda okunur; istemci paketinde, `NEXT_PUBLIC_` değişkeninde veya logda yoktur.
- Yapay zeka çağrısı yalnızca `src/app/api/ai/*` route'larından yapılır.
- Her route gövdeyi `zod` ile doğrular; IP başına dakikada 10 istek sınırı vardır.
- Görsel yükleme: yalnızca JPEG / PNG / WebP, en fazla 4 MB, diske yazılmaz.
- Yanıtlarda sağlayıcı hatası, anahtar veya stack trace yoktur; kullanıcı sade bir "Tekrar dene" durumu görür.
- Kullanıcı girdisi modele veri olarak verilir; talimat olarak işlenmez.

## 5. Özgünlük

Prototip, **iki atık akışını aynı panelde** ele alır. Yapay zeka molozun görünen içeriğini sınıflandırır, toprak ölçümlerini yorumlar ve kompost için başlangıç karışımı önerir. Tesis kabulü, tehlikeli atık işlemleri ve tarımsal uygulama kararları ilgili uzmanların değerlendirmesine dayanır.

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

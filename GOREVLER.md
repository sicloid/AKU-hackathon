# AKU görevler

> **GÜNCEL SAHİPLİK (13 Aralık 02:50, Şükrü'nün kararı)**
> **Yapay zeka sayfalarının tamamı Mert'te:** `src/app/panel/**` (Panel.tsx, tarla.tsx, useAI.tsx, sekmeler, page.tsx dahil), `src/app/simulasyon/**`, `src/app/api/ai/**`, `src/lib/prompts.ts`, `src/lib/schemas.ts`. Hedef: panel, projede planladığımız akışın (moloz kalkar → toprak ölçülür → kompost planlanır → toprak yeniden ölçülür → tarla ekime açılır) kendisi olsun.
> **Şükrü:** ana sayfa (`src/app/page.tsx`, `src/components/Donusum.tsx`, `Logo.tsx`), `src/lib/ai.ts`, `api.ts`, `rate-limit.ts`, PR birleştirme, yayın. `src/components/ui` ortak: panel için değişmesi gerekirse Mert değiştirir, PR'da belirtir.
> **main'e yalnızca Şükrü birleştirir.** Vercel her birleşmeyi kendiliğinden yayınlıyor; PR'da lint ve build temiz olmalı.
>
> **Durum (02:45, yerelde gerçek modelle denendi):** PR #8, #10 ve #11 birleşince "Örnek tarlayla başla" döngüyü yaklaşık 70 saniyede baştan sona yürüttü: 360 ton ürüne, skor 18 → 92, 40 ton kompost, ekime 19 hafta. Dört adım da "tamam" oldu.
>
> **Panelde açık kalanlar (Mert için bulgular; sıra ve çözüm Mert'in):**
> 1. Sayfa simülasyonla açılıyor ("Tarlayı canlı izle"); asıl akış ekranın altında kalıyor. Planlanan akış ilk ekranda görünmeli.
> 2. Simülasyon "canlı" ve kamera gibi sunuluyor; ölçüm, kamera ya da yapay zeka değil. Adı ve etiketi bunu açıkça söylemeli; döngüdeki tarlanın değerlerinden beslenirse akışın parçası olur.
> 3. Otomatik akış bitince sayfa Moloz adımında kalıyor; "Döngü özeti"ne kendiliğinden geçmiyor ve o anda ne olduğunu söyleyen bir satır yok.
> 4. İkinci ölçümde skor 18'den 92'ye çıkıyor; jüri "tek kompostla bu kadar mı" diye sorar. Örnek değerler ve "asbesti temizlik düşürdü, kalanını kompost düzeltti" açıklaması özet ekranında net olmalı.
> 5. Sayfa başlığı ve sekme adı hâlâ "Yapay Zeka Paneli"; ürünün adı bu değil.
> 6. `GOREVLER.md` içindeki sekme temizlik listelerinden (MS, TS, KS) uygulanmayanlar.
> 7. Demo riski: dört model çağrısı art arda gidiyor; sağlayıcı sınırı dakikada 10 istek ve yanıtlar 10–25 sn. Bir adım hata verirse akış orada kalıyor mu, "Tekrar dene" ile sürüyor mu, denenmeli.

Güncelleyen: Şükrü. Kaynak: 13 Aralık gecesi yapılan üç denetim (hikâye, yapay zeka arayüzleri, teknik). Teslim **13:00**; kod donması **11:30**.

Kurallar değişmedi: `AKU_SYSTEM_PROMPT.md` ve `MARKA.md`. Herkes yalnızca kendi dosyasında çalışır, `main`'e PR açar, Şükrü birleştirir.

## Neyi düzeltiyoruz

Panel bugün birbirinden habersiz üç form. Projenin iddiası ise **tek döngü**: moloz kalkar, toprak ölçülür, toprağın istediği kompost planlanır, toprak yeniden ölçülür, tarla ekime açılır. Hedef: jüri "Örnek tarlayla başla"ya basar ve 90 saniyede bu döngüyü baştan sona yürür.

- **Ortak nesne bir tarla** (alan ve üzerindeki moloz; "Örnek tarla" diye etiketli, değiştirilebilir).
- **Model karar verir, kod hesaplar.** Model: malzeme tanıma, skor ve doz, karışım ve süre. Kod: çarpma, toplama, ton, gün, dönüm.
- **Tek ölçüt:** toprak sağlık skoru. Diğer büyük sayılar ona hizmet eder.

## Sıra

```
Ş1 ortak sözleşme (Şükrü, yapılıyor)
 ├─ M1  B1  K1  Ş2      Ş1 main'e girince, paralel
 ├─ M2  B2  K2  Ş4      ardından
 └─ Ş5                   en son: ana sayfa sayıları canlı döngüyle eşitlenir
```

**Ş1 main'e girene kadar** aşağıda "şimdi başla" yazan işler yapılabilir; onlar sözleşmeye bağlı değil.

Ş1 şunu getirir: `src/app/panel/tarla.tsx` içinde `useTarla()` (tarla durumu; `molozKaydet`, `olcumEkle`, `kompostKaydet`, `git`), hazır hesaplar (`urunTonlari`, `kompostIhtiyaciTon`, `gerekliToplamaGunu`, `ekimeKalanHafta`) ve `useAI.tsx`'te iki ek: `useAI(yol, adim)` ile `SonucAlani`'na `sonraki` ve `kaynak` prop'ları. Kesin imzalar Ş1 birleşince bu dosyaya eklenecek.

---

## Mert · `feature/mert-moloz`

Dosyalar: `src/app/panel/MolozSekmesi.tsx`, `src/app/api/ai/moloz/*`, `public/panel/*`

| # | İş | Ne zaman | Efor |
|---|---|---|---|
| M0 | **Örnek fotoğrafın kaynağını yaz.** `ornek-moloz.jpg` nereden alındı? Kaynağı ve kullanım hakkını Şükrü'ye bildir; ana sayfada "gerçek görüntü" diye kullanılıyor ve altına kaynak yazılacak. Kaynak belirsizse söyle, görseli değiştirelim. | **şimdi başla** | S |
| M1 | Sonucu tarlaya yaz: `useAI('/api/ai/moloz', 'moloz')`, sonuç gelince `molozKaydet`. `tarla.otomatik` açıksa ve moloz sonucu yoksa örnek kendiliğinden çalışsın. Sonucun sonunda `sonraki={{ etiket: 'Toprağı ölç', adim: 'toprak' }}`. | Ş1'den sonra | S |
| M2 | **Tonlar.** `urunTonlari(tarla)` ile "Belediyeye giden" listesi (hat, ürün, ton) ve bertaraf tonu; üstünde "Tarla temizlendi". Asbest riski için tek satır: "Toprak ölçümünde öncelik". Route değişmez. | M1'den sonra | M |

Bitti: "Örnek tarlayla başla" moloz sonucunu tarlaya yazıyor; ton toplamı tarladaki moloz tonuna eşit; mobilde taşma yok.

## Bilgehan · `feature/bilgehan-toprak`

Dosyalar: `src/app/panel/ToprakSekmesi.tsx`, `src/app/api/ai/toprak/*`, `prompts.ts` ve `schemas.ts` içinde yalnızca toprak bölümü

| # | İş | Ne zaman | Efor |
|---|---|---|---|
| B0 | **Asbest atfını düzelt.** "Kompost sonrası" senaryosunda asbest 0,8'den 0,08'e düşüyor; bu, kompostun asbesti temizlediğini söyler ve yanlıştır. Asbesti uzman temizliği kaldırır; kompost organik maddeyi, nemi ve pH'ı düzeltir. Senaryoyu "uzman temizliği ve kompost sonrası" diye adlandır ya da asbest düşüşünü ayrı bir "temizlik sonrası" adımına taşı; ekranda hangi değeri neyin değiştirdiği yazsın. | **şimdi başla** | S |
| B0b | Hatadan sonra kayıt tablosundaki "Göster" düğmeleri kilitleniyor (`disabled={durum.tur !== 'sonuc'}`); kilidi kaldır. | **şimdi başla** | S |
| B1 | Ölçümleri tarlaya taşı: yerel `kayitlar` yerine `tarla.olcumler` ve `olcumEkle({ asama, girdi, sonuc })`; `useAI(..., 'toprak')`. Otomatik: ölçüm yoksa "moloz sonrası" gönder; kompost planı var ve "kompost sonrası" ölçümü yoksa ikinci senaryoyu gönder. | Ş1'den sonra | M |
| B2 | "Yeniden üret" yeni kayıt eklemesin (`olcumEkle(..., yerine)`); aynı girdiyle çıkan sahte "+N puan" kalksın. Sonuçta "Bu tarla için: doz × alan = N ton kompost" (`kompostIhtiyaciTon`) ve `sonraki={{ etiket: 'Kompostu planla', adim: 'kompost' }}`. Moloz sonucu varsa asbest risk bandını göster. Kayıt tablosunun adı "Tarla izleme". | B1'den sonra | M |

Bitti: iki ölçüm tarla tablosunda; skorun ilk ölçümden ikinciye yükseldiği görülüyor; aynı girdi tabloya ikinci satır eklemiyor.

## Barış · `feature/baris-kompost`

Dosyalar: `src/app/panel/KompostSekmesi.tsx`, `src/app/api/ai/kompost/*`, `prompts.ts` ve `schemas.ts` içinde yalnızca kompost bölümü, `README.md`, `docs/*`

| # | İş | Ne zaman | Efor |
|---|---|---|---|
| K0 | **Sabit yanıt "yapay zeka" diye görünmesin.** "Örnek veriyle dene" modeli çağırmıyor, sabit `ORNEK_ONERI` dönüyor; ekranda ise "Yapay zeka 0,5 saniyede yanıtladı" yazıyor. `ornek: true` gerçek model çağrısı yapsın (1.850 kg, sebze-meyve ve çay-kahve). Sabit yanıt yalnızca model hata verirse, `kaynak: 'kayitli'` ile dönsün. | **şimdi başla** | S |
| K0b | **README** kodla uyuşsun: açılış filmi, klasör yapısı, kaldırılan özellikler (kare seti, 12 sahne, Blender). Tabak artığı ve asbest konusunda aşağıdaki "Ortak kararlar"a uy. | **şimdi başla** | S |
| K1 | Form tarladan dolu gelsin: "Bu tarlanın ihtiyacı: N ton (Toprak Sağlığı'ndan)". `useAI(..., 'kompost')`, sonuç gelince `kompostKaydet`. Otomatik: ilk ölçüm var ve plan yoksa çalış. Sonuçta alan **dönüm** cinsinden, `gerekliToplamaGunu` ve "kompost hazır" günü; `sonraki={{ etiket: 'Kompost sonrası ölçüm', adim: 'toprak' }}`. `kaynak` prop'unu `SonucAlani`'na geçir. | Ş1'den sonra | M |
| K2 | `kompostGirdiSchema`'ya isteğe bağlı `dozTonDonum` ekle; route alanı sabit 2–4 ton yerine toprağın önerdiği dozla hesaplasın ve `alanDonumAylik` döndürsün. | K1 ile birlikte | S |

Bitti: örnek ve gerçek yanıt ekranda ayırt ediliyor; alan dönümde ve toprağın dozuyla hesaplanıyor; README'de koda uymayan cümle yok.

## Şükrü · `main`

Dosyalar: `src/app/page.tsx`, `src/components/*`, `src/app/panel/Panel.tsx`, `tarla.tsx`, `useAI.tsx`, `page.tsx`, `src/lib/ai.ts`, yayın

| # | İş | Durum |
|---|---|---|
| Ş0 | Açılış filmi: scroll ile oynar, dokunulmazsa kendi kendine akar | yapılıyor |
| Ş1 | Ortak tarla sözleşmesi | yapılıyor |
| Ş2 | Döngü şeridi (4 istasyon), tarla girdileri, tek kırmızı "Örnek tarlayla başla", numaralı adımlar | Ş1'den sonra |
| Ş3 | Ana sayfa metin düzeltmeleri (aşağıdaki ortak kararlar, ilk ekranda ad ve yer, üç role bağlantı, kırmızının azaltılması) | Ş0'dan sonra |
| Ş4 | Döngü özeti: önce ve sonra skor, ürün tonları, uygulanan kompost, ekime kalan hafta | Ş2'den sonra |
| Ş5 | Ana sayfadaki sayıları canlı döngü çıktısıyla eşitle | en son |

## Ortak kararlar (herkes için bağlayıcı)

1. **Komposta ne girer:** mutfakta kaynağında ayrılan sebze-meyve artığı ve çay-kahve posası. "Tabakta kalan yemek" ve "pişmiş yemek" komposta giden atık olarak **yazılmaz**. Pişmiş yemek için tek cümle: "Pişmiş yemek ve tabak artığı ayrı tesise gider."
2. **Asbesti ne giderir:** uzman temizliği. Kompost asbesti düşürmez; organik maddeyi, nemi ve pH'ı düzeltir. Hiçbir ekran asbest düşüşünü komposta bağlamaz.
3. **Birimler:** alan **dönüm**, kompost **ton**, süre **hafta** (olgunlaşma günle söylenebilir). m² ve kg yalnızca girdi alanlarında.
4. **Gerçek ve kayıtlı yanıt ayrılır:** modelden gelmeyen hiçbir şeyin yanında "yapay zeka yanıtladı" yazmaz.
5. **Bekleme:** yanıtlar 10–20 saniye sürüyor. Demo öncesi aynı ağdan tekrar tekrar deneme yapmayın; sağlayıcı sınırı dakikada 10 istek ve anahtar ortak.

---

## Teknik denetim ekleri (13 Aralık, canlı site ve kod)

Genel durum iyi: lint ve build temiz; canlı istemci paketinde anahtar ya da sağlayıcı izi yok; hata yanıtları sızdırmıyor; 360–1440 px arasında yatay taşma yok.

### Mert (ek)

| # | İş | Efor |
|---|---|---|
| M3 | **Dosya içeriğini doğrula.** Route yalnızca istemcinin bildirdiği türe bakıyor; içinde `hello` yazan bir dosya `image/jpeg` diye gönderilince sağlayıcıya gidip kotadan yiyor. Gövdenin ilk baytlarına bak (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF….WEBP`); tutmuyorsa sağlayıcıya gitmeden 400 dön. | S |
| M4 | **Boyut sınırı 4 MB.** Vercel gövde sınırı 4,5 MB; 4,5–5 MB arası küçültülmeyen dosya JSON olmayan 413 alıyor ve kullanıcı yanlış hata görüyor. `GORSEL_SINIRI`'nı 4 MB yap ya da her dosyayı JPEG'e yeniden kodla. | S |
| M5 | Küçükler: yükleme alanına klavye odağı (`focus-within:outline-…`); "Örnek veriyle dene" istek bitene kadar kilitlensin; aynı dosya ikinci kez seçilebilsin (`e.target.value = ''`); önizleme adresini `dosyaAyarla` içinde, eskisi değişirken iptal et. | S |

### Bilgehan (ek)

| # | İş | Efor |
|---|---|---|
| B3 | `toprakGirdiSchema` istemci paketine zod'u taşıyor; formda basit aralık kontrolü yeterli, sunucu zaten doğruluyor. | S |

### Barış (ek)

| # | İş | Efor |
|---|---|---|
| K3 | README'nin en üstündeki görsel, modelin çağrılmadığı hazır kompost örneği. K0'dan sonra gerçek bir sonucun ekran görüntüsüyle değiştir. `docs/` içindeki eski ekran görüntülerini yenile. | S |
| K4 | Model aynı bileşeni ya da öneriyi iki kez döndürürse React anahtarları çakışıyor (`KompostSekmesi.tsx` listeleri); anahtara sıra numarası ekle. | S |

### Şükrü (ek; ajanlarım yapacak)

- Telefonda açılış başlığının ilk satırı kesiliyor ve logo başlığa biniyor (390×664, 360×740).
- `src/lib/ai.ts`: iki deneme toplamı 80 sn, Vercel sınırı 60 sn. İkinci deneme yalnızca 400/422'de yapılacak; 429 ve zaman aşımında yapılmayacak.
- Mobilde seçili panel sekmesi ekran dışında kalıyor.
- 768–1280 px'te büyük başlık ve sayılar sütunundan taşıyor.
- Modelin serbest metinlerinde "güvenli / asbest yok" sunucuda süzülecek.
- Kontrast, landmark yapısı, görsellerin geç yüklenmesi.

### Sunum günü (kod değil)

- **Ağ:** salon Wi-Fi'ında jüri ve sunum bilgisayarı aynı IP'yi paylaşır; IP başına 10 istek sınırı sunumun ortasında dolabilir. Sunumu **mobil veri ya da ayrı hotspot** üzerinden yapın.
- **Hareket ayarı:** Windows'ta "Animasyon efektleri" kapalıysa açılış filmi kendiliğinden oynamaz. Sunum bilgisayarında Ayarlar › Erişilebilirlik › Görsel efektler › Animasyon efektleri **açık** olsun; provada kontrol edin.
- **Yedek:** yapay zeka yanıt vermezse ana sayfadaki kayıtlı gerçek yanıtlar gösterilebilir.

---

## Ş1 birleşti: ortak tarla sözleşmesi

`git pull` ile gelir. M1, B1, K1 artık başlayabilir. Sekme dosyalarınız değişmedi; eskisi gibi derleniyor.

```ts
// src/app/panel/tarla.tsx
export type Adim = 'moloz' | 'toprak' | 'kompost' | 'dongu';
export type OlcumAsamasi = 'moloz-sonrasi' | 'kompost-sonrasi' | 'serbest';
export interface Olcum { no: number; saat: string; asama: OlcumAsamasi; girdi: ToprakGirdi; sonuc: ToprakSonuc }
export interface Tarla {
  ad: string; alanDonum: number; molozTon: number;   // varsayılan: 'Örnek tarla', 5 dönüm, 400 ton
  moloz: MolozSonuc | null;
  olcumler: Olcum[];                                  // en yeni başta
  kompost: KompostSonuc | null;
  otomatik: boolean;                                  // "Örnek tarlayla başla" açar
  durum: Record<'moloz' | 'toprak' | 'kompost', 'bos' | 'calisiyor' | 'hazir' | 'hata'>;
}
const { tarla, molozKaydet, olcumEkle, kompostKaydet, ayarla, ornekBaslat, sifirla, git } = useTarla();
// olcumEkle(o, yerine?)  → yerine: değiştirilecek kaydın no'su ("Yeniden üret" için)

// Hazır hesaplar (kod, yapay zeka değil); girdi eksikse null döner
ilkOlcum(tarla)  sonOlcum(tarla)
urunTonlari(tarla)          // [{ hat, urun, ton }]  molozTon × oran
kompostIhtiyaciTon(tarla)   // ilk ölçümün dozu × alan
gunlukKompostTon(tarla)  gerekliToplamaGunu(tarla)  ekimeKalanHafta(tarla)  donguIlerleme(tarla) // 0–4
```

```tsx
// src/app/panel/useAI.tsx
useAI<T>(yol, adim?)                       // adim verilirse çalışma durumu tarlaya bildirilir
<SonucAlani … sonraki={{ etiket: 'Toprağı ölç', adim: 'toprak' }} kaynak="yz" | "kayitli" />
```

Sekmede kullanım (Moloz örneği):

```tsx
const { tarla, molozKaydet } = useTarla();
const { durum, calistir, tekrar } = useAI<MolozSonuc>('/api/ai/moloz', 'moloz');
const gonder = async (g: FormData) => { const s = await calistir(g); if (s) molozKaydet(s); };

// Otomatik çalışma: setState'i effect gövdesinde çağırma; ref'i yalnızca effect içinde oku
const calisti = useRef(false);
useEffect(() => {
  if (!tarla.otomatik || tarla.moloz || calisti.current) return;
  calisti.current = true;
  void ornek();   // kendi örnek gönderme fonksiyonun
}, [tarla.otomatik, tarla.moloz]);
```

- Toprak: `olcumEkle({ asama: 'moloz-sonrasi', girdi, sonuc })`; "Yeniden üret"te `olcumEkle({ … }, eskiNo)`.
- Kompost: `kompostKaydet(sonuc)`; kayıtlı yanıt gösterirken `kaynak="kayitli"`.
- Kaydetme fonksiyonları adımın durumunu kendisi `hazir` yapar.

---

## Arayüz temizliği: sekme dosyaları (şablon ve "yapay zeka izi" kalıntıları)

Ortak çerçeve temizlendi ve `main`'de. Sizi etkileyen değişiklikler:

- `Kart` artık kutu çizmiyor (kenarlık, zemin, gölge yok); her adımın beyaz yaprağını Panel çiziyor. Sonuç içinde `Kart` yerine düz `div` kullanın.
- `Etiket` artık büyük harfli küçük mono yazı değil, düz bir grup adı.
- `Rozet` tek biçim: ince çerçeveli; durum için **kırmızı yok** (en ağır seviye mürekkep rengi). Rozetin metni seviyeyi de yazsın ("Asbest riski: orta").
- `BuyukSayi` varsayılan olarak küçük; yalnızca toprak sağlık skoruna `ana` verin. Ekranda tek büyük sayı skor olsun.
- Bekleme, hata ve boş durum metinlerini `SonucAlani` çiziyor; sonuç başlığı "Yapay zeka tahmini, N saniyede geldi." Her sonucun altındaki genel uyarı kalktı; sizin alana özgü tek notunuz kalsın.
- Odak halkası koyu yeşil. Uyarı metinlerinde `text-aku-tomato` yerine `text-aku-soil`.

Genel kurallar: süs ikonu yok (ikon yalnızca yön ve eylem için), düğme sonuna ok yok, orta noktayla (`·`) birleştirilmiş meta satırı yok, kesik çizgili boş kutu yok, aynı şeyi iki kez söyleyen yardım cümlesi yok. Satır numaraları yaklaşık; dosyanız değiştiyse metni arayın.

### Mert · `MolozSekmesi.tsx`

| # | Şimdi | Olacak |
|---|---|---|
| MS1 | "Yapay zeka malzemeleri tanır, asbest riskini tahmin eder ve her parçayı doğru hatta yönlendirir." | "Tarladaki molozun net bir fotoğrafını yükle." |
| MS2 | Yükleme alanı: `border-dashed … bg-aku-sand … transition-colors hover:border-aku-green` | `rounded-xl border border-aku-ink/25 bg-white p-4 hover:border-aku-ink/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-aku-green-dark` |
| MS3 | `<Upload … />` ikonu | Sil; "Fotoğraf seç" yazısı yeter |
| MS4 | "JPEG, PNG veya WebP · en fazla 25 MB" | "JPEG, PNG ya da WebP; en fazla 25 MB" (M4'ten sonra sınırı güncelle) |
| MS5 | `<Etiket>Asbest riski</Etiket>` + ikonlu rozet | Tek rozet: `Asbest riski: {seviye adı, küçük harf}`; `ShieldAlert` silinir |
| MS6 | `<Etiket>Malzeme oranları ve yönlendirme</Etiket>` | `<h3 className="font-semibold">Malzeme ve gideceği hat</h3>` |
| MS7 | `{HAT_ADI[m.hat]} <ArrowRight/> {m.urun}` | `<span className="font-medium">{HAT_ADI[m.hat]}:</span> {m.urun}` |
| MS8 | İpucu: "Bir fotoğraf yükle; … burada görünecek." | "Henüz analiz yok. Fotoğraf seç ya da örnek fotoğrafla dene." |
| MS9 | Uyarı `text-aku-tomato` | `text-aku-soil` |
| MS10 | Bekleme adımları (üç adım) | `['Fotoğraf gönderildi', 'Malzemeler tanınıyor; asbest riski ve hatlar belirleniyor']` |
| MS11 | "Örnek görsel yüklenemedi." | "Örnek fotoğraf açılamadı. Sayfayı yenileyip yeniden dene." |
| MS12 | Sonuçta `<Kart className="flex flex-col gap-6">` | `<div className="flex flex-col gap-6">`; laboratuvar notu tek uyarı olarak kalsın |

### Bilgehan · `ToprakSekmesi.tsx`

| # | Şimdi | Olacak |
|---|---|---|
| TS1 | `<BuyukSayi etiket="Toprak sağlık skoru" …>` | `<BuyukSayi ana …>`: projenin tek ölçütü büyük görünsün |
| TS2 | Senaryo "Kompost sonrası", asbest 0,08 | "Temizlik ve kompost sonrası"; seçilince altında: "Asbesti uzman temizliği düşürür; kompost organik maddeyi, nemi ve pH'ı düzeltir." (B0) |
| TS3 | Sonuçta girdileri tekrarlayan beş `bg-aku-sand` kutucuk | Tüm blok silinsin; değerler formda ve tabloda var |
| TS4 | İki `rounded-xl bg-aku-sand p-4` kutu, `Sprout` / `CalendarCheck` ikonlu | İkonsuz iki satır: "Kompost dozu … ton/dönüm", "Ekime hazır … hafta"; üstte ince çizgi, yalnızca sayı mono; notlar altta küçük |
| TS5 | `<Etiket>Kayıt #{no} · {saat}</Etiket>` + "+N puan önceki ölçüme göre" | "Ölçüm {no}, saat {saat}"; fark yalnızca girdi değiştiyse gösterilsin (B2) |
| TS6 | Riskler renkli rozet çipleri | Düz liste: `<li><span className="font-medium">{başlık}</span>, {seviye adı} risk</li>` |
| TS7 | "… yapay zeka sağlık skorunu ve iyileştirme planını çıkarır" + `<Etiket>Hazır aşama seç</Etiket>` | "Tarladan alınan beş ölçümü gir ya da hazır bir aşama seç." + düz "Hazır aşama" |
| TS8 | Düğme "Toprağı değerlendir" | "Ölçümü değerlendir" |
| TS9 | İpucu: "Ölçümü gönder; … burada görünecek." | "Henüz ölçüm yok. Değerleri gir ya da örnek ölçümü gönder." |
| TS10 | "Bu değerlendirme risk tahmini sunar; kesin asbest…" | "Kesin asbest tespiti laboratuvar analizi gerektirir." |
| TS11 | "Ölçüm değerleri geçerli aralıklarda olmalı." (kırmızı) | "pH 0–14, nem ve organik madde %0–100, sıcaklık −20–60 °C arasında olmalı." (`text-aku-soil`) |
| TS12 | Tablo: "Ölçüm kayıtları", `Bu oturum · n kayıt`, çöp kutulu "Temizle", mono büyük harf başlıklar, satırlarda rozet, hover | "Tarla izleme"; "{n} ölçüm"; "Ölçümleri sil" (ikonsuz); başlıklar `text-xs font-medium text-aku-ink/70`; durum düz metin; hover yok; B0b kilidi kalksın |

### Barış · `KompostSekmesi.tsx`

| # | Şimdi | Olacak |
|---|---|---|
| KS1 | "Yemekhane atık kaydı" / "Ayrı toplanan atığı gir…" / "Pişmiş yemek, yağ, et ve süt ürünleri için tesisin kabul koşullarına bak." | Başlık "Mutfak artığı"; yardım: "Yemekhane mutfağında kaynağında ayrılan sebze-meyve artığı ve çay-kahve posası."; not: "Pişmiş yemek ve tabak artığı ayrı tesise gider." |
| KS2 | `<Rozet>Örnek senaryo / Yapay zeka önerisi</Rozet>` + "… kg/gün · ayda N gün" | "Girdi: günde {kg} kg, ayda {gün} toplama günü."; kaynak bilgisi `SonucAlani`'na `kaynak` ile (K0, K1) |
| KS3 | Renkli mono sayılar, kg ve m² | "Aylık kompost: … ton", "Uygulanabilecek alan: … dönüm"; renk yok, yalnızca sayı mono |
| KS4 | İki `BuyukSayi` (olgunlaşma, "Model skoru") + çubuk | "Olgunlaşma: {gün} gün (yaklaşık {hafta} hafta)"; "Karışım verimi: {n} / 100" düz satır, çubuksuz. Skorla yarışan ikinci "skor" olmasın |
| KS5 | `rounded-xl bg-aku-sand p-3 text-xs` varsayım kutusu | Kutusuz küçük yazı: "Hesap: atığın %30–40'ı komposta döner; dönüme 2–4 ton uygulanır. Araziye uygulamadan önce toprak ve kompost analizi yapılır." (K2'den sonra dozu toprağın önerisinden al) |
| KS6 | Düğme "Kompost planı çıkar" | "Kompostu planla" |
| KS7 | "Günlük atık (kg)" / "Aylık toplama günü" | "Günlük mutfak artığı (kg)" / "Ayda kaç gün toplanır" |
| KS8 | İpucu: "Atığı kaydet veya örnek veriyi kullan. … burada görünecek." | "Henüz plan yok. Günlük artığı ve türünü gir ya da örnekle dene." |
| KS9 | `<Etiket>Öneriler</Etiket>` + yeşil `·` işareti + `key={o}` | `<h3 className="font-semibold">Öneriler</h3>` + `<ul className="list-disc pl-5 text-sm marker:text-aku-ink/40">` + `key={`${i}-${o}`}` |
| KS10 | `<Etiket>Başlangıç karışımı</Etiket>`, `key={k.bilesen}` | `<h3 className="font-semibold">Başlangıç karışımı</h3>`, `key={`${i}-${k.bilesen}`}` |
| KS11 | Bekleme adımları (üç adım) | `['Atık bilgisi gönderildi', 'Karışım, miktar ve süre hesaplanıyor']` |
| KS12 | Uyarı `text-aku-tomato` | `text-aku-soil` |

---

## Panel ve simülasyon: yapay zeka izi bulguları (Mert için, 13 Aralık 03:30)

Ana sayfa temizlendi. Aşağıdakiler panel dosyalarında kalanlar; en görünür olan başta. Satır numaraları yaklaşık, metni arayın. Çözüm ve sıra Mert'in.

| # | Yer | Şimdi | Öneri |
|---|---|---|---|
| P1 | `panel/page.tsx:29-38` | Sayfa "Tarlayı canlı izle" simülasyonuyla açılıyor; asıl akış altta | Simülasyon akışın altına insin ya da `/simulasyon`'a bağlantı kalsın; "Bir tarla, tek döngü." sayfanın h1'i olsun |
| P2 | `TarlaKamerasi.tsx:216-218` | Yanıp sönen kırmızı nokta ve "REC · Canlı" | Nokta silinsin; metin "Simülasyon". (Sahte canlı yayın, ikinci kırmızı öğe, ek animasyon) |
| P3 | `TarlaKamerasi.tsx:212-213, 223` | "TARLA-01 · Parsel A", "Kanal 1 · Toprak seviyesi", çalışan saat | Hepsi silinsin: uydurma kamera kimliği ve zaman damgası |
| P4 | `TarlaKamerasi.tsx:209` | Büyük harfli, aralıklı, eşaralıklı küçük etiket | Tek satır düz yazı: "Temsili görüntü: kompost ve sulamaya göre değişir, ölçüm değildir." |
| P5 | `TarlaKamerasi.tsx:227-229` | Vizör köşe çizgileri | Silinsin |
| P6 | `panel/page.tsx:31`, `simulasyon/page.tsx:27` | "Tarlayı canlı izle" / "Yemekhane atığından yapılan kompostu … kamerada gör." | "Kompost toprağı nasıl değiştirir." / "Kompost ve sulama oranını değiştir; nem, organik madde ve sağlık puanı basit bir formülle yeniden hesaplanır. Görüntü temsilidir." |
| P7 | `simulasyon/model.ts:14` | Başlangıç sağlığı 85; panel "87 / 100 İyi" ile açılıyor, oysa hikâyedeki tarla 18–22 | Kompostsuz toprak ön ayarıyla ya da düşük skorla başlasın; mümkünse döngüdeki tarlanın son ölçümünden beslensin |
| P8 | `panel/page.tsx:10` | Sayfa başlığı "Yapay Zeka Paneli" | "Tarla paneli" (ana sayfadaki bağlantıyla aynı) |
| P9 | `simulasyon/page.tsx:8-10` | "Tarla Kamerası Simülasyonu" / "…kamera gibi izle." | "Kompost simülasyonu" / "Kompost ve sulamanın toprağa etkisini gösteren basit, temsili bir model." |
| P10 | `ToprakSekmesi.tsx:588, 608` | "Tarla izleme" / "satır satır izlenir" | "Ölçüm kaydı" / "satır satır görünür" (ölçümler elle giriliyor, sürekli izleme yok) |
| P11 | `TarlaKamerasi.tsx:241, 251` | "Kompost (gübre) seviyesi", "Toprak sağlığı" | "Kompost oranı", "Modelde sağlık puanı" (yapay zekanın toprak sağlık skoruyla karışmasın) |
| P12 | `TarlaKamerasi.tsx:224, 243, 263, 233` | Rüzgâr üç yerde; `Kontroller` küçük etiketi | Rüzgârın akışla ilgisi yok: ya tamamen çıksın ya tek kaydırıcı kalsın; etiket silinsin |
| P13 | `MolozSekmesi.tsx:256`, `ToprakSekmesi.tsx:434` | "Kesin asbest tespiti laboratuvar analizi gerektirir." iki sekmede | Toprak'taki silinsin |
| P14 | `ToprakSekmesi.tsx:124, 494`, `Panel.tsx:485` | "Asbesti uzman temizliği düşürür; kompost …" üç yerde | Yalnızca sonuçtaki (494) kalsın |
| P15 | `KompostSekmesi.tsx:97, 100, 253`, `MolozSekmesi.tsx:149`, `KompostSekmesi.tsx:88` | Aynı adıma farklı adlar: "Toprak Sağlığı", "Toprak adımı", "Moloz fotoğrafı", "Mutfak artığı" | Şeritteki adlar her yerde: "Moloz analizi", "Toprak ölçümü", "Kompost planı" |
| P16 | `KompostSekmesi.tsx:182`, `Panel.tsx:458`, `ToprakSekmesi.tsx:122, 132` | "Kompost sonrası ölçüm" ile "Temizlik ve kompost sonrası" | Tek ad |
| P17 | `panel/page.tsx:45-46` | "Moloz kalkar, toprak ölçülür, toprağın istediği kompost planlanır, tarla ekime açılır." | Yeniden ölçüm eksik: "Moloz kalkar, toprak ölçülür, kompost planlanır, toprak yeniden ölçülür, tarla ekime açılır." |
| P18 | `useAI.tsx:158`; sekmelerdeki ipuçları | "Yeniden üret"; "örnek fotoğrafla dene / örnek ölçümü gönder / örnekle dene" | "Modeli yeniden çağır"; ipuçlarında hep "Örnek veriyle dene" (düğmenin adı) |
| P19 | Sekmelerdeki yardım metinleri | `text-xs` ve `/60` opaklık | `text-sm text-aku-ink/70` |
| P20 | `panel/page.tsx:24`, `simulasyon/page.tsx:22` | Geri okunda `aria-hidden` yok | `aria-hidden` ekle |

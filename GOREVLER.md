# AKU görevler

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

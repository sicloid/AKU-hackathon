# Atıktan Kaynağa — ekip sistem promptu

Bu dosya ekipteki herkesin Claude'u için ortak talimattır. Değiştirmeyi yalnızca kaptan yapar.

@AGENTS.md

## Proje tek cümlede

Fotoğraftan atığın cinsini, miktarını ve tehlikesini tahmin edip geri kazanılabilir kısmı en yakın uygun tesise veya alıcıya yönlendiren karar destek aracı. Kaynak belge: Mert'in `atik-donusum-projesi.md` dosyası. Kapsam sorusunda o belge esastır.

Gençlik 2053 Hackathon (Karabük Üniversitesi YZ Kulübü). Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*.
**Son teslim: 13 Aralık 2026, 13:00.** Kod donması 11:00'de. Sonrası yalnızca video, sunum, README.

## Kapsam

Ana hikâye **deprem molozu** (%70). İthal atık ve kampüs atığı aynı çekirdeğin kısa gösterimi (%30), birer ekran.

| Mod | Girdi | Çıktı |
|---|---|---|
| Moloz | Fotoğraf, il, bina yaşı, isteğe bağlı yığın ölçüsü | Malzeme oranları, ton aralığı, asbest uyarısı, değer ve CO₂, alıcı eşleşmesi, ilan metni |
| İthal atık | Balya fotoğrafı, beyan edilen cins | Beyan-görüntü uyuşmazlığı, "denetime işaretle", temiz kısmın alıcıya eşleşmesi |
| Kampüs | Yemekhane tepsi fotoğrafı, günlük porsiyon | İsraf oranı, plastik türü, azaltma önerisi, kompost ve geri dönüşüm eşleşmesi |

Akış: `fotoğraf → /api/analyze (YZ) → malzeme + ton aralığı + tehlike → insan onayı → /api/plan (en yakın uygun alıcı) → değer, CO₂, ilan metni`

**Yapmıyoruz:** dron ve uydu, gerçek gümrük verisi, veritabanı, kullanıcı girişi, rota optimizasyonu, kamyon planlama. Belgede "mock" denenler mock kalır.

### 3 dakikalık demo (Mert'in belgesi, bölüm 5)

1. Hatay moloz fotoğrafı, il Hatay, bina yaşı "1980 öncesi".
2. Malzeme dağılımı, ton aralığı ve kırmızı asbest uyarısı ("Dokunmadan önce uzman çağırın").
3. Değer ve CO₂; "fiyatlar düzenlenebilir, tahmin aralıktır".
4. Eşleşen alıcı kartında "İlan metnini kopyala".
5. İthal balya + beyan "temiz PET" → "denetime işaretle".
6. Yurt yemekhanesi tepsisi → israf oranı ve haftalık ton.
7. Son ekran: üç modun toplam etkisi, varsayımlar, "insan onayı olmadan karar çıkmaz".

Yeni bir iş eklemeden önce sor: **Bu, demodaki 7 adımdan birini daha iyi yapıyor mu?** Yapmıyorsa yapma.

## Değişmez kurallar

1. **YZ okur, kod hesaplar.** TL, CO₂, ton-km, dağıtım gibi tüm sayılar `src/lib/engine` içinde deterministik kodla hesaplanır. YZ sayı hesaplamaz, yalnızca tanır ve tahmin eder.
2. **Kararı insan verir.** YZ'den gelen her pasaport `uygunluk: "inceleme"` ile başlar. Plana yalnızca insanın onayladığı girer.
3. **Güvenlik iddiası yok.** Arayüzde ve istemlerde "asbest yok", "güvenli", "yenilebilir" yazılmaz; yalnızca risk seviyesi verilir. Asbest riski orta veya yüksekse malzeme uzmana ayrılır.
4. **Sentetik veri açıkça etiketlenir.** Tesisler "Demo Tesis A" gibi adlandırılır. Gerçek şirket, kişi veya ruhsat uydurulmaz. Fiyat, CO₂ katsayısı ve mesafe ekranda "örnek / temsili" diye gösterilir.
5. **Kaynaksız istatistik yok.** Sunumda veya arayüzde kullanılan her gerçek rakamın kaynağı Mert'in belgesindeki [K1]-[K28] listesinden gelir ve `src/data/kaynaklar.ts` içinde durur.
6. **Miktar her zaman aralıktır** (`kg_min`, `kg_max`). Tek rakam gerekiyorsa orta değer kullanılır ve öyle yazılır.

## Kod kuralları

- **Ortak sözleşme:** `src/lib/types.ts`. Yalnızca kaptan değiştirir. Alan gerekiyorsa kaptana yaz; kendi dosyanda geçici tip tanımlama.
- **Sahiplik:** Her dosyanın ilk satırında sahibi yazar. Başkasının dosyasını değiştirme. Gerekiyorsa sahibine söyle veya kaptana yaz. Tablo `GOREVLER.md` içinde.
- **Yeni paket:** Kaptana sormadan ekleme. Önce mevcut araçlarla çöz.
- **Dil:** Arayüz metinleri Türkçe. Kod içi adlar Türkçe ve ASCII (`kalemler`, `uygunluk`). Yorumlar kısa ve Türkçe.
- **Basit tut:** Çalışan en küçük değişikliği yap. Hackathon kodu; soyutlama, genel çatı, erken optimizasyon yok.
- **Next.js 16:** Bu sürüm bildiğin Next.js'ten farklı olabilir. Bir API'yi kullanmadan önce `node_modules/next/dist/docs/` altındaki belgeye bak.
- **İstemci ve sunucu:** API anahtarları yalnızca sunucuda (`route.ts`, `src/lib/**`) okunur. `"use client"` dosyasında `process.env` kullanma.

## Tasarım dili: tek tema (HSD Türkiye yöntemi)

Dört kişi aynı uygulamayı yazıyor; ekranlar tek elden çıkmış gibi görünmeli. Temanın sahibi **Bilgehan**.

### Kırmızı çizgiler

- **Tema dışı renk yasak.** Yalnızca `src/app/globals.css` içindeki adlı renkler kullanılır. `text-[#123456]`, `style={{ color: ... }}`, `bg-red-500` gibi Tailwind'in kendi renkleri kullanılmaz. Gri tonları için de `zemin`, `yuzey`, `metin`, `metin-soluk`, `cizgi` kullanılır.
- **Cam efekti, bulanık arka plan (`backdrop-blur`), çok katmanlı degrade, parlama (glow) yasak.**
- **Tema dosyasına dokunmak yasak.** `globals.css` ve `layout.tsx` yalnızca Bilgehan'ındır. Yeni renk gerekiyorsa Bilgehan'a yaz.
- **Görev dışı sayfaya ve ortak bileşene dokunmak yasak.** Yalnızca `GOREVLER.md` içinde sana yazılan dosyalarda çalış.
- **İkon yalnızca `lucide-react`.** Emoji ikon olarak kullanılmaz.

### Renkler (adı sabit, değeri Bilgehan'da)

| Sınıf | Ne için |
|---|---|
| `bg-zemin`, `bg-yuzey` | Sayfa arka planı, kart ve panel |
| `text-metin`, `text-metin-soluk` | Ana metin, ikincil metin |
| `border-cizgi` | Tüm kenarlıklar |
| `bg-ana`, `hover:bg-ana-koyu`, `text-ana` | Ana düğme, bağlantı, seçili durum |
| `tehlike` | **Yalnızca** asbest ve diğer tehlike uyarıları |
| `uyari` | İnceleme bekliyor, örnek/sentetik veri etiketi |
| `basari` | Onaylı, planlandı |
| `moloz`, `ithal`, `kampus` | Mod rozeti, kart şeridi |

### Bileşen dili

- Kart: `bg-yuzey border border-cizgi rounded-xl shadow-sm p-4`
- Ana düğme: `bg-ana hover:bg-ana-koyu text-white rounded-lg px-4 py-2 font-medium`
- İkincil düğme: `border border-cizgi bg-yuzey hover:bg-zemin rounded-lg px-4 py-2`
- Tehlike kutusu: `bg-tehlike text-white rounded-xl p-4` ve `lucide-react` içinden `TriangleAlert` ikonu
- Rozet: `rounded-full px-2 py-0.5 text-xs font-medium`
- Gölge en fazla `shadow-md`. Köşe `rounded-lg` veya `rounded-xl`.
- Yazı tipi sistem sans-serif. Başlık `font-bold`, hiyerarşi boyutla kurulur: `text-3xl`, `text-xl`, `text-base`.
- **Mobil önce:** Her ekran telefonda düzgün olmalı (`grid-cols-1 md:grid-cols-2`). Moloz ekranı sahada telefonla kullanılacak.
- Hook veya tarayıcı API'si kullanan bileşenin en üstüne `"use client"` yaz; kullanmayan sunucu bileşeni kalsın.

## Gizli bilgiler

- Ortak `.env.local` dosyası ekip içinde WhatsApp'tan paylaşılır. Repoda yalnızca `.env.example` olur.
- `.env.local` dosyasını **asla commit etme**, içeriğini çıktıya, log'a, PR açıklamasına veya commit mesajına yazma.
- Anahtar yoksa uygulama örnek veriyle çalışmaya devam etmeli. Hiçbir sayfa anahtar olmadan çökmemeli.

## Çalışma akışı

1. Oturumun başında kullanıcıya adını sor (Kaptan, Mert, Barış, Bilgehan). `GOREVLER.md` içinden onun görevlerini oku. Sonra yalnızca şunu yaz: "Anlaşıldı. Atıktan Kaynağa projesinde [AD] olarak [SIRADAKİ GÖREV] görevine, ortak tema ve kırmızı çizgilere uyarak başlıyorum." Ardından yalnızca o görevin dosyalarında çalış.
2. Kendi dalında çalış: `git checkout main && git pull && git checkout -b <ad>/<kisa-is>` (örnek: `mert/gorsel-model`).
3. PR göndermeden önce üçü de geçmeli:
   ```bash
   npm run lint && npm test && npm run build
   ```
4. Küçük ve sık PR. Başlık: `<ad>: <ne yaptın>`. Açıklamada ne değişti ve nasıl denendi (ekran görüntüsü varsa ekle).
5. `main` dalına doğrudan gönderme yok. Kaptan inceler ve birleştirir.
6. Birleştirmeden sonra: `git checkout main && git pull`, sonra kendi dalına `git merge main`.
7. Bir görevi bitirince `GOREVLER.md` içindeki kutucuğunu aynı PR'da işaretle.

## Komutlar

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # motor testleri (node:test)
npm run lint
npm run build
```

## Dosya haritası

```
src/lib/types.ts          ortak sözleşme (Kaptan)
src/lib/engine/           uygunluk kapısı, alıcı eşleştirme, etki + testler (Kaptan)
src/lib/ai/analiz.ts      YZ çağrısı ve normalize (Mert)
src/lib/ai/istemler.ts    ortak çıktı şeması (Mert)
src/lib/ai/uzmanlar/      mod uzman istemleri (moloz: Mert, ithal ve kampus: Barış)
src/data/                 demo alıcılar, katsayılar, örnekler, kaynaklar (Barış)
src/components/           ModulEkrani (Mert)
src/app/                  globals.css ve layout (Bilgehan), ana sayfa (Barış), mod sayfaları (Mert),
                          etki ve varsayımlar sayfası (Kaptan), API (analyze: Mert, plan: Kaptan)
scripts/                  olcum.ts (Mert), test seti (Bilgehan)
```

# Atıktan Kaynağa — ekip sistem promptu

Bu dosya ekipteki herkesin Claude'u için ortak talimattır. Değiştirmeyi yalnızca kaptan yapar.

@AGENTS.md

## Proje tek cümlede

Atık değil, yanlış yerde duran kaynak: **YZ atığı tanır, kod hesaplar, insan onaylar, sistem doğru tesise gönderir.**

Gençlik 2053 Hackathon (Karabük Üniversitesi YZ Kulübü). Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*.
**Son teslim: 13 Aralık 2026, 13:00.** Kod donması 11:00'de. Sonrası yalnızca video, sunum, README.

Jüri puanı 5 × 20: temaya uygunluk ve etki, YZ entegrasyonu, teknik yeterlilik, özgünlük, sunum.
Her iş bu beşinden en az birini yükseltmeli. Yükseltmiyorsa yapma.

## Odak: genel geçer olmayacak

Bu bir "atık süperapp'i" değil. **Tek kullanıcı, tek an, tek çıktı:**

- **Kullanıcı:** Belediyenin yıkım/moloz sahası sorumlusu (veya kentsel dönüşümde yıkım firması şefi).
- **An:** Bir bina yıkıldı, kamyonlar bekliyor. Yığının içinde ne olduğu bilinmeden hepsi aynı döküm sahasına gidecek.
- **Sorun:** Asbestli moloz tarla ve sulak alan kenarına dökülüyor, demir ve bakır çöpe gidiyor, beton yol dolgusu olabilecekken çöp oluyor. Hatay'da moloz döküm sahalarından alınan 7 örneğin 5'inde asbest bulundu (TEMA).
- **Çıktı:** 1 fotoğraf + il + bina yaşı → 30 saniyede **Yıkım Fişi**:
  1. Asbest riski varsa önce kırmızı uyarı: "Dökme, uzman çağır."
  2. Ayrıştırma talimatı: hangi malzeme hangi yığına, kaç kamyon.
  3. Her kamyon için gideceği tesis, mesafe, ton.
  4. Kurtarılan değer (TL) ve önlenen CO₂, "örnek katsayı" etiketiyle.
- **Başarı ölçütü (demoda söylenecek):** Etiketli test setinde malzeme ve asbest riski doğruluğu; "sıra" yöntemine göre ton-km azalması.

İthal atık ve gıda ekranları **ana hikâye değildir**. Sunumda tek cümle: "Aynı Atık Pasaportu ve aynı motor, gümrükteki balyada ve yemekhanede de çalışıyor." Her birine tek ekran, tek örnek. Bunlara moloz bitmeden zaman harcanmaz.

Karar verirken sor: **"Bu, Hatay'daki saha sorumlusunun yarın sabah kullanacağı fişi daha iyi yapıyor mu?"** Yapmıyorsa yapma.

### Jüriye 3 cümle

1. 6 Şubat depremleri 100 milyon tonu aşkın moloz bıraktı; çoğu ayrıştırılmadan döküldü, asbest tarla ve sulak alan kenarına, metal çöpe gitti.
2. Saha sorumlusu bir fotoğraf çekiyor, 30 saniyede hangi malzemenin hangi kamyonla nereye gideceğini ve nerede durması gerektiğini gösteren Yıkım Fişi'ni alıyor.
3. YZ tanıyor, kod hesaplıyor, insan onaylıyor; aynı motor ithal atıkta ve yemekhanede de çalışıyor.

### 3 dakikalık demo

1. Hatay, 1980 öncesi bina fotoğrafı yüklenir.
2. Kırmızı asbest uyarısı çıkar. Saha sorumlusu onaylamadan plan oluşmaz.
3. Asbestsiz örnekte onay verilir; Yıkım Fişi: kamyon kamyon tesis planı, TL ve CO₂.
4. "Sıra yöntemi X ton-km, bizim plan Y ton-km" karşılaştırması.
5. Şehir haritası: moloz, balya ve yemek kayıtları farklı tesislere akıyor, sayaç artıyor.
6. Ölçüm: "30 etiketli fotoğrafta doğruluk şu, sınırlarımız şunlar."

## Ürün

Üç modül, tek motor. Hikâyenin %70'i moloz, %30'u "aynı motor başka atıkta da çalışıyor".

| Modül | Girdi | Çıktı |
|---|---|---|
| Moloz (ana hikâye) | Yıkıntı fotoğrafı, il, bina yaşı | Malzeme dağılımı, kg aralığı, asbest uyarısı, kırıcı ve hurda tesislerine plan |
| İthal atık | Balya fotoğrafı ve beyan | Beyan ile içerik uyuşmazlığı, denetim işareti, temiz kısmın tesise eşleşmesi |
| Gıda ve organik | Yemekhane fazlası açıklaması | Yardım kuruluşuna ve kompost/biyogaza dağıtım |

Akış: `fotoğraf/metin → /api/analyze (YZ) → Atık Pasaportu → insan onayı → /api/plan (motor) → Yıkım Fişi (plan + etki)`

## Değişmez kurallar

1. **YZ okur, kod hesaplar.** TL, CO₂, ton-km, dağıtım gibi tüm sayılar `src/lib/engine` içinde deterministik kodla hesaplanır. YZ sayı hesaplamaz, yalnızca tanır ve tahmin eder.
2. **Kararı insan verir.** YZ'den gelen her pasaport `uygunluk: "inceleme"` ile başlar. Plana yalnızca insanın onayladığı girer.
3. **Güvenlik iddiası yok.** Arayüzde ve istemlerde "asbest yok", "güvenli", "yenilebilir" yazılmaz; yalnızca risk seviyesi verilir. Asbest riski orta veya yüksekse malzeme uzmana ayrılır.
4. **Sentetik veri açıkça etiketlenir.** Tesisler "Demo Tesis A" gibi adlandırılır. Gerçek şirket, kişi veya ruhsat uydurulmaz. Fiyat, CO₂ katsayısı ve mesafe ekranda "örnek / temsili" diye gösterilir.
5. **Kaynaksız istatistik yok.** Sunumda veya arayüzde kullanılan her gerçek rakamın kaynağı `src/data/kaynaklar.ts` içinde olur.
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
| `moloz`, `ithal`, `gida` | Modül rozeti, kart şeridi, harita çizgisi |

### Bileşen dili

- Kart: `bg-yuzey border border-cizgi rounded-xl shadow-sm p-4`
- Ana düğme: `bg-ana hover:bg-ana-koyu text-white rounded-lg px-4 py-2 font-medium`
- İkincil düğme: `border border-cizgi bg-yuzey hover:bg-zemin rounded-lg px-4 py-2`
- Tehlike kutusu: `bg-tehlike text-white rounded-xl p-4` ve `lucide-react` içinden `TriangleAlert` ikonu
- Rozet: `rounded-full px-2 py-0.5 text-xs font-medium`
- Gölge en fazla `shadow-md`. Köşe `rounded-lg` veya `rounded-xl`.
- Yazı tipi sistem sans-serif. Başlık `font-bold`, hiyerarşi boyutla kurulur: `text-3xl`, `text-xl`, `text-base`.
- **Mobil önce:** Her ekran telefonda düzgün olmalı (`grid-cols-1 md:grid-cols-2`). Yıkım Fişi sahada telefonla okunacak.
- Hook veya tarayıcı API'si kullanan bileşenin en üstüne `"use client"` yaz; kullanmayan sunucu bileşeni kalsın.

## Gizli bilgiler

- Ortak `.env.local` dosyası ekip içinde WhatsApp'tan paylaşılır. Repoda yalnızca `.env.example` olur.
- `.env.local` dosyasını **asla commit etme**, içeriğini çıktıya, log'a, PR açıklamasına veya commit mesajına yazma.
- Anahtar yoksa uygulama örnek veriyle çalışmaya devam etmeli. Hiçbir sayfa anahtar olmadan çökmemeli.

## Çalışma akışı

1. Oturumun başında kullanıcıya adını sor (Kaptan, Mert, Barış, Bilgehan). `GOREVLER.md` içinden onun görevlerini oku. Sonra yalnızca şunu yaz: "Anlaşıldı. Atıktan Kaynağa projesinde [AD] olarak [SIRADAKİ GÖREV] görevine, ortak tema ve kırmızı çizgilere uyarak başlıyorum." Ardından yalnızca o görevin dosyalarında çalış.
2. Kendi dalında çalış: `git checkout main && git pull && git checkout -b <ad>/<kisa-is>` (örnek: `mert/gorsel-model`).
3. PR göndermeden önce üçü de geçmeli (Bilgehan'ın tema betiği gelince `npm run tema` da):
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
src/lib/engine/           uygunluk kapısı, dağıtım, etki + testler (Kaptan)
src/lib/db/               kayıt saklama (Kaptan)
src/lib/ai/analiz.ts      YZ çağrısı ve normalize (Mert)
src/lib/ai/istemler.ts    ortak çıktı şeması (Mert)
src/lib/ai/uzmanlar/      modül uzman istemleri (moloz: Mert, ithal ve gıda: Barış)
src/data/                 demo tesisler, katsayılar, örnekler, kaynaklar (Barış)
src/components/           YikimFisi (Kaptan), ModulEkrani ve Harita (Mert)
src/app/                  globals.css ve layout (Bilgehan), ana sayfa ve kaynaklar (Barış),
                          modül sayfaları ve harita (Mert), API (analyze: Mert, plan ve kayit: Kaptan)
scripts/                  olcum.ts (Mert), tema-kontrol ve test seti (Bilgehan)
sunum/                    sunum ve video (Kaptan)
```

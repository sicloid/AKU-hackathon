# Görev dağılımı

Ağır kod işleri Kaptan ve Mert'te. Barış ve Bilgehan'ın görevleri daha hafif ve sınırları net.
Sıralama önceliktir: üstteki bitmeden alttakine geçme. Bitirdiğin kutuyu PR'ında işaretle.

**Odak: Yıkım Fişi** (bkz. `CLAUDE.md` → Odak). Önce moloz akışı uçtan uca bitecek. İthal ve gıda ekranlarına moloz bitmeden zaman harcanmaz.

**Kod donması: 13 Aralık 11:00.** Sonrası yalnızca hata düzeltme, video, sunum. **Teslim: 13:00.**

## Kaptan — proje yöneticisi, Yıkım Fişi, sunum (ağır)

Dosyalar: `src/lib/types.ts`, `src/lib/engine/*`, `src/lib/db/*`, `src/app/api/plan/*`, `src/app/api/kayit/*`, `src/components/YikimFisi.tsx`, `sunum/*`, `CLAUDE.md`, `GOREVLER.md`, `README.md`

- [ ] Ortak `.env.local` dosyasını WhatsApp'tan paylaş. Vercel'e de aynı değişkenleri gir.
- [ ] Vercel'e bağla, `main` her birleşmede otomatik yayına çıksın.
- [ ] **Kamyon planı:** Motor her transferi kamyonlara bölsün (kamyon kapasitesi örnek varsayım, ör. 15 ton; ekranda "varsayım" yazsın). Fişte "3 kamyon beton → Demo Kırıcı A, 5 km" gibi görünecek. Test yaz.
- [ ] **Yıkım Fişi ekranı:** `src/components/YikimFisi.tsx`, moloz sayfasında plan sonrası gösterilir. Sırayla: kırmızı asbest uyarısı, ayrıştırma talimatı, kamyon kamyon tesis listesi (tesis adı, km, ton), TL ve CO₂. Telefonda okunur, "Yazdır" düğmesiyle tek sayfa çıkar.
- [ ] **Veritabanı:** `src/lib/db` + `POST/GET /api/kayit`. Onaylanan pasaport ve planlar saklansın. `DATABASE_URL` yoksa bellekte tutsun, çökmesin.
- [ ] **Etki sayacı verisi:** `GET /api/kayit/ozet`. Toplam kurtarılan ton, TL, CO₂, modül bazında. Ana sayfa sayacı ve Mert'in haritası bunu kullanır.
- [ ] **Motor 2:** Çok kaynaklı durumda gerçek en düşük ton-km dağıtımı. "Sıra" yöntemine göre yüzde kaç iyileşme olduğunu döndür. Test yaz.
- [ ] **Motor 1:** Gıdada yardım kuruluşları arasında ihtiyaca orantılı paylaşım. Test yaz.
- [ ] PR'ları incele ve birleştir. Her birleşmeden sonra Vercel'de çalıştığını kontrol et.
- [ ] **Demo provası:** `CLAUDE.md` içindeki 3 dakikalık demoyu Vercel'de baştan sona iki kez çalıştır; takılan adımı sahibine yaz.
- [ ] **Sunum:** 8-10 slayt. Sorun (kaynaklı rakamlar), çözüm, canlı demo akışı, YZ ve motor ayrımı, ölçüm sonucu, sınırlar, sonraki adımlar.
- [ ] **Video:** En fazla 60 saniye. Moloz fotoğrafı → asbest uyarısı → Yıkım Fişi → haritada üç atığın akışı.
- [ ] Proje adı (≤80 karakter), açıklama (≤600 karakter), teslim için 5 ekran görüntüsü.
- [ ] Teslim yüklemesi: repo linki, 5 fotoğraf, video, sunum.

## Mert — fikir sahibi, YZ ve moloz ekranı (ağır)

Dosyalar: `src/lib/ai/analiz.ts`, `src/lib/ai/istemler.ts`, `src/lib/ai/uzmanlar/moloz.ts`, `src/app/api/analyze/*`, `src/components/ModulEkrani.tsx`, `src/components/Harita.tsx`, `src/app/moloz|ithal|gida/*`, `src/app/harita/*`, `scripts/olcum.ts`

- [ ] **Görsel model:** Paylaşılan `.env.local` ile fotoğraftan analizi gerçekten çalıştır. Gerçek bir moloz fotoğrafıyla uçtan uca dene.
- [ ] **Moloz demosunu taşı:** Enkazdan Kaynağa demosundaki istem, normalize kuralları ve malzeme mantığını `istemler.ts`, `uzmanlar/moloz.ts`, `analiz.ts` içine taşı.
- [ ] **Asbest kuralı:** Bina yaşı 1980 öncesi ise risk en az "orta". Sistem asla "asbest yok" demesin.
- [ ] **Ayrıştırma talimatı:** YZ her malzeme için sahada uygulanacak kısa talimat versin ("demiri betondan ayır, ayrı yığına koy"). `oneri` alanını kullan.
- [ ] **Modül ekranı:** `ModulEkrani.tsx`. Malzeme dağılımı çubuk grafik, plan tablosunda tesis adı (id değil), "örnek veri" etiketleri görünür. Moloz sayfasında plan sonrası Kaptan'ın `YikimFisi` bileşenini göster.
- [ ] **Ölçüyle tonaj:** Kullanıcı en-boy-yükseklik girerse tonaj fotoğraf tahmininden değil ölçüden hesaplansın. Tip alanı gerekirse kaptana yaz.
- [ ] **Doğruluk ölçümü:** `scripts/olcum.ts`. Bilgehan'ın `scripts/test-seti.json` dosyasındaki örneklerde malzeme doğruluğu ve asbest yakalama oranı. Sonuç sunuma girecek.
- [ ] **Şehir haritası:** `/harita`. Üç modülün kayıtları haritada; her atık farklı renkli bir çizgiyle gittiği tesise akıyor. Üstte sayaç. Veri: `/api/kayit/ozet`.
- [ ] **Alıcı ilan metni:** Plan sonrası her tesis için kopyalanabilir kısa ilan metni.

## Barış — içerik, veri ve iki sayfa (hafif)

Dosyalar: `src/lib/ai/uzmanlar/ithal.ts`, `src/lib/ai/uzmanlar/gida.ts`, `src/data/*`, `src/app/page.tsx`, `src/app/kaynaklar/*`

- [ ] **Mevzuat dayanağı:** Yıkım öncesi asbest tespitini ve inşaat-yıkıntı atığının ayrıştırılmasını düzenleyen yönetmelikleri bul ve maddesiyle `kaynaklar.ts` içine yaz. Bulamadığını uydurma, "bulunamadı" yaz.
- [ ] **Kaynaklar:** `src/data/kaynaklar.ts`. Doğrulanmış rakamları kaynak linkiyle listele: UNDP moloz tahmini, TEMA asbest örneklemesi, Eurostat ithalat rakamları, gıda israfı. Arayüzde ve sunumda yalnızca buradaki rakamlar kullanılır.
- [ ] **Hatay senaryosu:** Demo için tek bina senaryosu: bina yaşı, kat sayısı, yaklaşık moloz tonu, gerçekçi tesis konumları (adlar "Demo …"). `ornekler.ts` moloz örneğini buna göre güncelle.
- [ ] **Demo tesisleri ve katsayılar:** `tesisler.ts` konum ve kapasiteleri, `katsayilar.ts` fiyat ve CO₂ değerleri kaynaklı olsun; kaynağı yorum satırına yaz.
- [ ] **Ana sayfa:** `src/app/page.tsx`. Sorun cümlesi (README'deki), moloz büyük kart, ithal ve gıda küçük kart, etki sayacı (`/api/kayit/ozet`). Tema kurallarına uy.
- [ ] **Kaynaklar sayfası:** `/kaynaklar`. `kaynaklar.ts` dosyasını listeler.
- [ ] **İthal ve gıda istemleri:** `uzmanlar/ithal.ts` beyan-görüntü uyuşmazlığını, `uzmanlar/gida.ts` porsiyon ve kg ayrımını daha iyi yapsın. Her birini 3 örnekle dene. `ornekler.ts` içine birer demo senaryosu.

## Bilgehan — tema bekçisi, test seti, telefon testi (hafif)

Dosyalar: `src/app/globals.css`, `src/app/layout.tsx`, `scripts/tema-kontrol.mjs`, `scripts/test-seti.json`, `scripts/test-seti/*`, `public/demo/*`

Bilgehan ekran yazmaz. Görevi, herkesin ekranının aynı görünmesini sağlamak ve YZ'yi ölçeceğimiz veriyi hazırlamak.

- [ ] **1. Tema (ilk iş, herkes buna bağlı):** `globals.css` içindeki renk adları sabit ve `CLAUDE.md` içinde listeli; başlangıç değerleri hazır. Yalnızca değerleri netleştir (ana renk, üç modül rengi). `layout.tsx` içindeki üst menüyü tema sınıflarıyla ve `lucide-react` ikonlarıyla düzenle.
  *Bitti sayılır:* Üst menü telefonda tek satır, tema dışı renk yok, PR'da telefon ekran görüntüsü var.
- [ ] **2. Tek seferlik renk temizliği:** İlk PR'ında mevcut ekranlardaki (`ModulEkrani.tsx`, `page.tsx`, modül sayfaları) `zinc`, `red`, `emerald` gibi tema dışı renkleri tema adlarına çevir. Yalnızca renk sınıfı değiştir, başka hiçbir şeye dokunma. Bu tek seferlik izindir; sonrası dosya sahiplerinindir.
- [ ] **3. Tema kontrol betiği:** `scripts/tema-kontrol.mjs` ve `package.json` içine `"tema": "node scripts/tema-kontrol.mjs"`. `src/` altındaki `.tsx` dosyalarında şunları arasın ve bulursa dosya:satır yazıp hata koduyla çıksın: Tailwind'in kendi renkleri (`zinc-`, `slate-`, `gray-`, `red-`, `green-`, `emerald-`, `blue-` vb. sayılı sınıflar), `[#` ile başlayan özel renk, `style={{`, `backdrop-blur`, `bg-gradient`, `shadow-lg` ve üstü. Kaptan bunu PR kontrolüne ekleyecek.
  *Bitti sayılır:* Temizlikten sonra `npm run tema` temiz geçiyor; içine kasıtlı `bg-red-500` koyunca yakalıyor.
- [ ] **4. Test seti (Mert'in ölçümü buna bağlı):** 30 fotoğraf: 20 moloz, 5 balya, 5 yemekhane. Kendi çektiğin veya kullanım izni açık (CC) fotoğraflar; insan yüzü, plaka, kişisel eşya yok. Dosyalar `scripts/test-seti/` içine, etiketler `scripts/test-seti.json` içine:
  ```json
  [{ "dosya": "moloz-01.jpg", "modul": "moloz", "il": "Hatay", "bina_yasi": 45,
     "malzemeler": ["beton", "tugla", "insaat_demiri"], "asbest_riski": "orta",
     "kaynak": "kendi çekimi | CC BY lisans linki", "not": "" }]
  ```
  Malzeme adları yalnızca `src/lib/types.ts` içindeki `MALZEMELER` listesinden. Moloz fotoğraflarının en az 8'i 1980 öncesi bina olsun (asbest riski ölçülsün).
  *Bitti sayılır:* 30 satır, her fotoğrafın kaynağı yazılı, Mert'e haber verildi.
- [ ] **5. Demo fotoğrafları:** `public/demo/` içine 3 fotoğraf: `asbestli.jpg` (1980 öncesi yığma bina molozu), `temiz.jpg` (yeni betonarme moloz, bol demir), `balya.jpg` (karışık plastik balya). Her birini canlı uygulamada çalıştır, sonucu Kaptan'a yaz. Beklenen sonucu vermeyen fotoğrafı değiştir.
- [ ] **6. Telefon testi:** Her birleşmeden sonra Vercel adresini telefonda aç; ana sayfa, moloz, Yıkım Fişi, harita, kaynaklar. Taşan yazı, okunmayan renk, kaybolan düğme görürsen ekran görüntüsüyle GitHub issue aç ve dosya sahibini yaz. Kod donmasından (11:00) önce son tur.

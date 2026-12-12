# Görev dağılımı

Ağır kod işleri Kaptan ve Mert'te. Barış ve Bilgehan'ın görevleri daha hafif; içerik, veri, arayüz ve sunum ağırlıklı.
Sıralama önceliktir: üstteki bitmeden alttakine geçme. Bitirdiğin kutuyu PR'ında işaretle.

**Odak: Yıkım Fişi** (bkz. `CLAUDE.md` → Odak). Önce moloz akışı uçtan uca bitecek. İthal ve gıda ekranlarına moloz bitmeden zaman harcanmaz.

**Kod donması: 13 Aralık 11:00.** Sonrası yalnızca hata düzeltme, video, sunum. **Teslim: 13:00.**

## Kaptan — proje yöneticisi (ağır)

Dosyalar: `src/lib/types.ts`, `src/lib/engine/*`, `src/lib/db/*`, `src/app/api/plan/*`, `src/app/api/kayit/*`, `CLAUDE.md`, `GOREVLER.md`, `README.md`

- [ ] Ortak `.env.local` dosyasını WhatsApp'tan paylaş. Vercel'e de aynı değişkenleri gir.
- [ ] Vercel'e bağla, `main` her birleşmede otomatik yayına çıksın.
- [ ] **Veritabanı:** `src/lib/db` + `POST/GET /api/kayit`. Onaylanan pasaport ve planlar saklansın. `DATABASE_URL` yoksa bellekte tutsun, çökmesin.
- [ ] **Etki sayacı verisi:** `GET /api/kayit/ozet`. Toplam kurtarılan ton, TL, CO₂, modül bazında. Bilgehan'ın sayacı ve Mert'in haritası bunu kullanır.
- [ ] **Kamyon planı:** Motor her transferi kamyonlara bölsün (kamyon kapasitesi örnek varsayım, ör. 15 ton; ekranda "varsayım" yazsın). Fişte "3 kamyon beton → Demo Kırıcı A, 5 km" gibi görünecek. Test yaz.
- [ ] **Motor 1:** Gıdada yardım kuruluşları arasında ihtiyaca orantılı paylaşım (FoodBridge mantığı). Test yaz.
- [ ] **Motor 2:** Çok kaynaklı durumda gerçek en düşük ton-km dağıtımı. "Sıra" yöntemine göre yüzde kaç iyileşme olduğunu döndür. Test yaz.
- [ ] **Demo provası:** `CLAUDE.md` içindeki 3 dakikalık demoyu Vercel'de baştan sona iki kez çalıştır; takılan adımı sahibine yaz.
- [ ] PR'ları incele ve birleştir. Her birleşmeden sonra Vercel'de çalıştığını kontrol et.
- [ ] Proje adı (≤80 karakter) ve açıklama (≤600 karakter). README'de ekip ve çalışma şekli.
- [ ] Teslim yüklemesi: repo linki, 5 fotoğraf, video, sunum.

## Mert — fikir sahibi, YZ ve moloz (ağır)

Dosyalar: `src/lib/ai/analiz.ts`, `src/lib/ai/istemler.ts`, `src/lib/ai/uzmanlar/moloz.ts`, `src/app/api/analyze/*`, `src/components/Harita.tsx`, `src/app/harita/*`, `scripts/*`

- [ ] **Görsel model:** Paylaşılan `.env.local` ile fotoğraftan analizi gerçekten çalıştır. Gerçek bir moloz fotoğrafıyla uçtan uca dene.
- [ ] **Moloz demosunu taşı:** Enkazdan Kaynağa demosundaki istem, normalize kuralları ve malzeme mantığını `istemler.ts`, `uzmanlar/moloz.ts`, `analiz.ts` içine taşı.
- [ ] **Ayrıştırma talimatı:** YZ her malzeme için sahada uygulanacak kısa talimat versin ("demiri betondan ayır, ayrı yığına koy"). `oneri` alanını kullan.
- [ ] **Ölçüyle tonaj:** Kullanıcı en-boy-yükseklik girerse tonaj fotoğraf tahmininden değil ölçüden hesaplansın. Tip alanı gerekirse kaptana yaz.
- [ ] **Asbest kuralı:** Bina yaşı 1980 öncesi ise risk en az "orta". Sistem asla "asbest yok" demesin.
- [ ] **Şehir haritası (oha anı):** `/harita`. Üç modülün kayıtları haritada; her atık farklı renkli bir çizgiyle gittiği tesise akıyor. Üstte sayaç: "Çöpe gitmekten kurtarılan: X ton, Y TL, Z ton CO₂". Veri: `/api/kayit/ozet`.
- [ ] **Doğruluk ölçümü:** `scripts/olcum.ts`. Bilgehan'ın etiketlediği 20-30 örnekte malzeme doğruluğu ve tehlike yakalama oranı. Sonuç sunuma girecek.
- [ ] **Alıcı ilan metni:** Plan sonrası her tesis için kopyalanabilir kısa ilan metni (demodaki gibi).

## Barış — içerik ve veri (hafif)

Dosyalar: `src/lib/ai/uzmanlar/ithal.ts`, `src/lib/ai/uzmanlar/gida.ts`, `src/data/*`

- [ ] **Mevzuat dayanağı:** Yıkım öncesi asbest tespitini ve inşaat-yıkıntı atığının ayrıştırılmasını düzenleyen yönetmelikleri bul ve maddesiyle `kaynaklar.ts` içine yaz. Jüriye "kural var ama sahada hızlı uygulanamıyor, bu araç ön tarama yapıyor" diyebilmeliyiz. Bulamadığını uydurma, "bulunamadı" yaz.
- [ ] **Kaynaklar:** `src/data/kaynaklar.ts`. WasteFlow ve atık belgelerindeki doğrulanmış rakamları kaynak linkiyle listele: UNDP moloz tahmini, TEMA asbest örneklemesi, Eurostat ithalat rakamları, gıda israfı. Arayüzde ve sunumda yalnızca buradaki rakamlar kullanılacak.
- [ ] **Hatay senaryosu:** Demo için gerçekçi tek bina senaryosu: bina yaşı, kat sayısı, yaklaşık moloz tonu, en yakın gerçekçi tesis konumları (adlar "Demo …"). `ornekler.ts` moloz örneğini buna göre güncelle.
- [ ] **İthal atık istemi:** `uzmanlar/ithal.ts`. Beyan ile görüntü uyuşmazlığını daha iyi yakalasın. 3 örnek açıklamayla dene.
- [ ] **Gıda istemi:** `uzmanlar/gida.ts`. Porsiyon, kg ve organik ayrımı daha doğru olsun. 3 örnek açıklamayla dene.
- [ ] **Demo tesisleri:** `tesisler.ts` içindeki demo tesisleri gerçekçi konumlara ve kapasitelere çek. Adlar "Demo …" kalsın.
- [ ] **Katsayılar:** `katsayilar.ts` içindeki fiyat ve CO₂ katsayılarını kaynaklı değerlerle güncelle. Kaynağı yorum satırına yaz.
- [ ] **Örnek senaryolar:** `ornekler.ts`. İthal ve gıda için birer kısa demo senaryosu.

## Bilgehan — arayüz ve sunum (hafif)

Dosyalar: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/moloz|ithal|gida/*`, `src/app/kaynaklar/*`, `src/components/*` (`Harita.tsx` hariç), `sunum/*`

- [ ] **Tema (ilk iş, herkes buna bağlı):** `globals.css` içindeki renk adları sabit ve `CLAUDE.md` içinde listeli; başlangıç değerleri hazır. Renk değerlerini netleştir (ana renk, modül renkleri), `layout.tsx` üst menüyü tema sınıflarıyla ve `lucide-react` ikonlarıyla düzenle, mevcut ekranlardaki `zinc`, `red`, `emerald` gibi tema dışı renkleri tema adlarına çevir. Kural HSD Türkiye'deki gibi: kimse tema dışı renk, `backdrop-blur`, degrade, glow kullanmaz; yeni renk gereken sana yazar, sen eklersin. PR'larda tema dışı renk görürsen kaptana bildir.
- [ ] **Yıkım Fişi ekranı:** `src/components/YikimFisi.tsx`, moloz sayfasında plan sonrası gösterilir. Sırayla: kırmızı asbest uyarısı, ayrıştırma talimatı, kamyon kamyon tesis listesi (tesis adı, km, ton), TL ve CO₂. Telefonda okunur, "Yazdır" düğmesiyle tek sayfa çıkar.
- [ ] **Modül ekranı:** `ModulEkrani.tsx`. Malzeme dağılımı çubuk grafik, plan tablosunda tesis adı (id değil), "örnek veri" etiketleri görünür.
- [ ] **Ana sayfa:** Sorun cümlesi (README'deki), moloz büyük kart, ithal ve gıda küçük kart, etki sayacı (`/api/kayit/ozet`). Mobilde düzgün görünsün.
- [ ] **Kaynaklar sayfası:** `/kaynaklar`. Barış'ın `kaynaklar.ts` dosyasını listeler.
- [ ] **Test fotoğrafları:** İnsan ve kişisel eşya içermeyen, kullanım izni olan 20-30 moloz/balya/yemek fotoğrafı topla ve doğru malzemeleri `scripts/test-seti.json` içine etiketle (Mert ölçümde kullanacak).
- [ ] **Sunum:** 8-10 slayt. Sorun (kaynaklı rakamlar), çözüm, canlı demo akışı, YZ ve motor ayrımı, ölçüm sonucu, sınırlar, sonraki adımlar (Atık İzi, Döngü).
- [ ] **Video:** En fazla 60 saniye. Moloz fotoğrafı → asbest uyarısı → Yıkım Fişi → haritada üç atığın akışı.
- [ ] Teslim için 5 ekran görüntüsü.

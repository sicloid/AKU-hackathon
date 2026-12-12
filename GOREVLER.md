# Görev dağılımı

Kapsam Mert'in `atik-donusum-projesi.md` belgesidir (bkz. `CLAUDE.md` → Kapsam). Belgede olmayan iş eklenmez.
Ağır işler Kaptan ve Mert'te, Barış ve Bilgehan'ınki hafif. Sıra önceliktir. Bitirdiğin kutuyu PR'ında işaretle.

**Kod donması: 13 Aralık 11:00. Teslim: 13:00.**

## Kaptan — motor, etki, sunum (ağır)

Dosyalar: `src/lib/types.ts`, `src/lib/engine/*`, `src/app/api/plan/*`, `src/app/etki/*`, `CLAUDE.md`, `GOREVLER.md`, `README.md`

- [ ] Ortak `.env.local` dosyasını WhatsApp'tan paylaş. Vercel'e bağla, aynı değişkenleri gir.
- [ ] **Eşleştirme puanı** (belge 4.3): alıcı sırası = değer (TL) − nakliye (TL) − tehlike cezası. Nakliye katsayısı ve fiyatlar istekte gönderilebilsin (ekrandan düzenlenebilir). Asbest şüpheli parti alıcıya gitmez, uzman kanalına gider. Test yaz.
- [ ] **Etki ve varsayımlar sayfası** (`/etki`, demo 7. adım): üç modun örnek sonuçlarının toplam ton, TL, CO₂; altında kullanılan fiyat, katsayı ve varsayımların tablosu ve kaynakları.
- [ ] PR'ları incele, birleştir, Vercel'de kontrol et.
- [ ] Demo provası: 7 adımı Vercel'de iki kez baştan sona çalıştır.
- [ ] Sunum (8-10 slayt), 60 saniyelik video, 5 ekran görüntüsü, proje adı (≤80) ve açıklama (≤600), teslim.

## Mert — YZ çekirdeği ve mod ekranı (ağır)

Dosyalar: `src/lib/ai/analiz.ts`, `src/lib/ai/istemler.ts`, `src/lib/ai/uzmanlar/moloz.ts`, `src/app/api/analyze/*`, `src/components/ModulEkrani.tsx`, `src/app/moloz|ithal|kampus/*`, `scripts/olcum.ts`

- [ ] **Görsel model:** Paylaşılan `.env.local` ile fotoğraftan analizi gerçek bir moloz fotoğrafıyla uçtan uca çalıştır.
- [ ] **Demoyu taşı:** "Enkazdan Kaynağa" demosundaki istem, 9 malzeme sınıfı ve normalize kurallarını `istemler.ts`, `uzmanlar/moloz.ts`, `analiz.ts` içine al.
- [ ] **Asbest kuralı:** Bina yaşı 1980 öncesi ise risk en az "orta". Sistem asla "asbest yok" demez.
- [ ] **Ölçüyle tonaj:** Yığın ölçüsü girilirse ton aralığı ölçüye dayansın.
- [ ] **Mod ekranı** (`ModulEkrani.tsx`): malzeme dağılımı, ton aralığı, kırmızı asbest kutusu, düzenlenebilir fiyatlarla değer ve CO₂, alıcı kartı ve "İlan metnini kopyala". Tesis id yerine adı.
- [ ] **Ölçüm** (`scripts/olcum.ts`): Bilgehan'ın test setinde malzeme ve asbest yakalama oranı. Sunuma tek cümle.

## Barış — veri ve içerik (hafif)

Dosyalar: `src/lib/ai/uzmanlar/ithal.ts`, `src/lib/ai/uzmanlar/kampus.ts`, `src/data/*`, `src/app/page.tsx`

- [ ] **Kaynaklar:** Mert'in belgesindeki [K1]-[K28] kaynaklarını `src/data/kaynaklar.ts` içine aktar (başlık, link, belge içindeki D/A/H durumu). Yeni araştırma gerekmez.
- [ ] **Katsayılar ve alıcılar:** `katsayilar.ts` belgenin 6. bölümündeki tabloyla aynı olsun. `tesisler.ts` içinde belgedeki gibi yaklaşık 12 kurgusal alıcı ("Demo …" adlı) olsun.
- [ ] **İthal ve kampüs istemleri:** `uzmanlar/ithal.ts` beyan-görüntü uyuşmazlığını, `uzmanlar/kampus.ts` tepsideki israf oranını iyi yakalasın. Her birini 3 örnekle dene; `ornekler.ts` örneklerini güncelle.
- [ ] **Ana sayfa:** Belgenin 30 saniyelik sunum metninden sorun cümlesi, moloz büyük kart, ithal ve kampüs küçük kart. Tema kurallarına uy.

## Bilgehan — tema ve test verisi (hafif)

Dosyalar: `src/app/globals.css`, `src/app/layout.tsx`, `scripts/test-seti.json`, `scripts/test-seti/*`, `public/demo/*`

Bilgehan ekran yazmaz.

- [ ] **1. Tema:** `globals.css` renk değerlerini netleştir (ana renk, üç mod rengi), `layout.tsx` üst menüyü tema sınıfları ve `lucide-react` ikonlarıyla düzenle. *Bitti:* telefonda menü tek satır, PR'da ekran görüntüsü.
- [ ] **2. Renk temizliği (tek seferlik izin):** `ModulEkrani.tsx`, `page.tsx` ve mod sayfalarındaki tema dışı renkleri (`zinc`, `red`, `emerald` vb.) tema adlarına çevir. Yalnızca renk sınıfı değiştir.
- [ ] **3. Test seti:** 15 fotoğraf (10 moloz, 3 balya, 2 yemekhane tepsisi). Kendi çekimin veya açık lisanslı; insan yüzü, plaka, kişisel eşya yok. Dosyalar `scripts/test-seti/`, etiketler `scripts/test-seti.json`:
  ```json
  [{ "dosya": "moloz-01.jpg", "modul": "moloz", "il": "Hatay", "bina_yasi": "1980_oncesi",
     "malzemeler": ["beton", "tugla", "insaat_demiri"], "asbest_riski": "orta", "kaynak": "kendi çekimi" }]
  ```
  Malzeme adları yalnızca `src/lib/types.ts` içindeki `MALZEMELER` listesinden. *Bitti:* 15 satır, her fotoğrafın kaynağı yazılı, Mert'e haber verildi.
- [ ] **4. Demo fotoğrafları:** `public/demo/` içine `moloz.jpg` (1980 öncesi bina), `balya.jpg`, `tepsi.jpg`. Her birini canlı uygulamada dene; beklenen sonucu vermeyeni değiştir, Kaptan'a yaz.

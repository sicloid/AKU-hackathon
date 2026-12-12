---
name: aku-sahne
description: AKU scroll filminde bir sahneyi üretmek, kare setine çevirmek, katmanını (Overlay) yazmak veya kontrol etmek için kullan. "sahne NN", "klip", "kareler", "Overlay", "PROMPTS.md", "film:kareler", "film:kontrol" geçtiğinde tetiklenir.
---

# AKU sahne üretim hattı

Önce `AKU_SYSTEM_PROMPT.md` dosyasını oku ve kullanıcının kim olduğunu öğren. Görev dağılımı oradadır: **klip ve kare üretimi (bölüm 1, 2 ve 5'in prompt kaydı) sadece Şükrü'nün işidir; katman (bölüm 3 ve 4) Bilgehan (01–06) ve Barış'ındır (07–12).** Kullanıcının satırındaki klasörlerin dışına çıkma; başka bir yerde değişiklik gerekiyorsa ne gerektiğini yaz, sahibine iletilsin.

## 1. Klip (Şükrü)

- Stil: `public/film/_stil/STIL.md` içindeki ortak stil cümlesi her promptun başına **aynen** gelir. `referans.png` yoksa anahtar kare üretme, Şükrü'ye sor.
- Taslak prompt sahnenin `PROMPTS.md` dosyasında hazır. Önce onu kullanıcıyla netleştir.
- **Blender sahnesi (01, 02, 03, 04, 08, 09, 11):** `blender/_ortak/ortak.blend` içindeki modelleri link/append et, yeniden modelleme. Eevee, 1600×900, 24 fps, ~120 kare → `blender/NN/render/`. Render'dan önce viewport ekran görüntüsüyle kontrol et.
- **Gemini sahnesi (05, 06, 07, 10, 12):** kota sınırlı. Promptu netleştirmeden klip ürettirme; deneme-yanılma yok.
- **Zincir sahnesi** (`gecis: 'zincir'`): ilk kare, önceki sahnenin `public/film/<önceki>/son-kare.png` dosyasıyla birebir aynı olmalı. Bir klibi yeniden üretirsen sonraki zincir klibini de yenile ve katman sahibine haber ver.

## 2. Kareler (Şükrü)

```bash
npm run film:kareler -- NN klip.mp4          # veya: -- NN blender/NN/render
```

Yazar: `public/film/NN/masaustu/`, `mobil/`, `manifest.json`, `son-kare.png`. Kare başına hedef ≤ 60 KB; betik aşılırsa uyarır (`FILM_KALITE=60` ile tekrar dene). Ham `.mp4` commit edilmez. Dev sunucusunda sayfayı yenile.

## 3. Katman (`Overlay.tsx`) (Bilgehan, Barış)

```tsx
'use client';
import { useRef } from 'react';
import { SceneCaption, SceneOverlay, metinAkisi, sayac, useSceneTimeline } from '@/components/film';
import scene from './scene';

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);
  useSceneTimeline(root, (tl) => {
    metinAkisi(tl); // etiket, başlık, açıklama girer; sahne sonunda çıkar
    tl.from('[data-el="kart"]', { opacity: 0, y: 30 }, 0.2);
    sayac(tl, root.current?.querySelector('[data-el="sayi"]'), { son: 1850, konum: 0.2, sure: 0.6 });
  });
  return (
    <SceneOverlay ref={root}>
      <SceneCaption no={scene.id} bolum="Toprak" baslik={scene.baslik} aciklama={scene.aciklama} />
    </SceneOverlay>
  );
}
```

- **Zaman ekseni sahnedir:** konum `0` = sahnenin başı, `1` = sonu. Varsayılan tween süresi `0.2` (sahnenin %20'si). Girişleri 0.05–0.3, çıkışları 0.88 civarına koy.
- Seçiciler sahne köküne göre çalışır: sadece `data-el`. Global seçici ve `id` yok.
- Sadece `transform` ve `opacity` animasyonu. Çubuklar için `origin-left` + `scaleX`.
- Kendi `ScrollTrigger`, pin veya scroll dinleyicisi yazma.
- Katman kökü tıklamayı geçirir; tıklanabilir öğeye `pointer-events-auto` ver.
- Yerleşim: başlık sol altta (`SceneCaption`), kart / HUD üstte (`top-20 right-14 left-6`, masaüstünde `md:top-28 md:right-48 md:left-auto md:w-96`). Sağ kenar ilerleme noktalarına aittir.
- Tasarım: sadece tema renkleri (`aku-*`), `lucide-react` ikonları, `rounded-xl` / `rounded-2xl`, `shadow-md`. `backdrop-blur`, cam efekti, hex renk ve satır içi stil yok. Metin Türkçe; başlık en fazla 6 kelime.
- Başlık ve tek cümle açıklama `scene.ts` içindedir.

## 4. Kontrol (görmeden "bitti" deme)

```bash
npm run dev                      # ayrı terminal
npm run film:kontrol -- NN       # kontrol/masaustu/NN-000.png, -050, -100 ve kontrol/mobil/…
```

Altı görüntüyü de aç: metin okunuyor mu, taşma var mı, kart başlıkla çakışıyor mu. Betiğin taşma uyarısı sıfır olmalı.

## 5. Kayıt ve PR

- Şükrü: gerçekte kullandığın son promptu, aracı ve tarihi `PROMPTS.md` altındaki "Üretim kaydı" bölümüne yaz.
- `npm run lint` ve `npm run build` hatasız geçmeli.
- Commit: `feat(sahne-NN): …`. PR `main`'e açılır, ekran görüntüsü eklenir; sadece Şükrü merge eder.

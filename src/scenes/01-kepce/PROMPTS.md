# Sahne 01 · Atıktan Kaynağa

Sahip: Bilgehan · Geçiş: `kesme` · Stil kaynağı: [`STIL.md`](../../../public/film/_stil/STIL.md)

**Kaynak: Blender** (`blender/01/sahne.blend`, ortak modeller `blender/_ortak/ortak.blend` dosyasından link/append). Render: Eevee, 1600×900, 24 fps, ~120 kare → `blender/01/render/`.

## (a) Anahtar kare

Blender sahnesinin ilk karesi:

```
Stylized 3D render in a clean Blender look, simple low-detail forms, matte materials, soft natural daylight, gentle shadows, a consistent earthy palette that moves from concrete grey through soil brown to fresh green with a single tomato-red accent, 16:9 horizontal frame, no text, no logos, no subtitles, slow smooth camera moving in one direction only, not photorealistic. A wide farmland plain covered with grey earthquake rubble: broken concrete slabs, bricks, bent rebar and plastic pipes in low piles. The yellow tracked excavator stands at the left third beside the largest pile, bucket lowered. Flat horizon, pale sky.
```

## (b) Hareket (Blender MCP sahne tarifi)

```
Stylized 3D render in a clean Blender look, simple low-detail forms, matte materials, soft natural daylight, gentle shadows, a consistent earthy palette that moves from concrete grey through soil brown to fresh green with a single tomato-red accent, 16:9 horizontal frame, no text, no logos, no subtitles, slow smooth camera moving in one direction only, not photorealistic. The excavator arm lowers, digs into the rubble pile and lifts a full bucket. Camera: slow dolly to the right, eye level, constant speed.
```

## Üretim kaydı

Taslak yukarıdadır. Klibi ürettikten sonra gerçekte kullandığın son promptu, aracı ve tarihi buraya yaz.

- [ ] Klip / render üretildi
- [ ] `npm run film:kareler -- 01 <klip.mp4 | render klasörü>` çalıştırıldı
- [ ] Katman %0, %50, %100 noktalarında masaüstü ve mobilde kontrol edildi

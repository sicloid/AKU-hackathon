# Sahne 02 · Önce enkaz kalkar

Sahip: Bilgehan · Geçiş: `zincir` · Stil kaynağı: [`STIL.md`](../../../public/film/_stil/STIL.md)

**Kaynak: Blender** (`blender/02/sahne.blend`, ortak modeller `blender/_ortak/ortak.blend` dosyasından link/append). Render: Eevee, 1600×900, 24 fps, ~120 kare → `blender/02/render/`.

## (a) Anahtar kare

Bu sahne zincirin devamı: anahtar kare üretilmez. Önceki sahnenin `public/film/01/son-kare.png` dosyasını Blender sahnesinin ilk karesiyle birebir eşleştir (kamera, araç konumu, ışık).

## (b) Hareket (Blender MCP sahne tarifi)

```
Stylized 3D render in a clean Blender look, simple low-detail forms, matte materials, soft natural daylight, gentle shadows, a consistent earthy palette that moves from concrete grey through soil brown to fresh green with a single tomato-red accent, 16:9 horizontal frame, no text, no logos, no subtitles, slow smooth camera moving in one direction only, not photorealistic. The excavator swings its full bucket over the white dump truck with the orange tipper body and empties the rubble into it; dust settles. Camera: continues the slow dolly to the right, eye level.
```

## Üretim kaydı

Taslak yukarıdadır. Klibi ürettikten sonra gerçekte kullandığın son promptu, aracı ve tarihi buraya yaz.

- [ ] Klip / render üretildi
- [ ] `npm run film:kareler -- 02 <klip.mp4 | render klasörü>` çalıştırıldı
- [ ] Katman %0, %50, %100 noktalarında masaüstü ve mobilde kontrol edildi

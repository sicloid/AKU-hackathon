import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { FilmManifest, Manifestler } from '@/components/film';

/**
 * Sahnelerin `public/film/NN/manifest.json` dosyalarını build sırasında okur.
 * Dosyası olmayan sahne `null` döner; film motoru o sahnede yer tutucu çizer.
 */
export function manifestleriOku(sahneler: { id: string; kareKlasoru: string }[]): Manifestler {
  const sonuc: Manifestler = {};
  for (const s of sahneler) {
    const dosya = path.join(process.cwd(), 'public', s.kareKlasoru, 'manifest.json');
    sonuc[s.id] = null;
    if (!existsSync(dosya)) continue;
    try {
      const veri = JSON.parse(readFileSync(dosya, 'utf8')) as FilmManifest;
      if (veri.kareSayisi > 0) sonuc[s.id] = veri;
    } catch {
      // Bozuk manifest: yer tutucu göster.
    }
  }
  return sonuc;
}

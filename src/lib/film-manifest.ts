import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { DonusumManifest } from '@/components/Donusum';

/**
 * `npm run kareler` betiğinin yazdığı `public/film/manifest.json` dosyasını build sırasında okur.
 * Dosya yoksa `null` döner; ana sayfadaki sahne o zaman düz zeminle çalışır.
 */
export function manifestOku(): DonusumManifest | null {
  const dosya = path.join(process.cwd(), 'public', 'film', 'manifest.json');
  if (!existsSync(dosya)) return null;
  try {
    const veri = JSON.parse(readFileSync(dosya, 'utf8')) as DonusumManifest;
    return veri.kareSayisi > 0 ? veri : null;
  } catch {
    return null;
  }
}

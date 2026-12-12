#!/usr/bin/env node
// Siteyi baştan sona yumuşak scroll ederek 1080p video kaydeder (teslim videosu için ham malzeme).
//   npm run film:kayit                (önce: npm run dev; daha iyisi npm run build && npm start)
//   FILM_SURE=45 npm run film:kayit   (scroll süresi, saniye; varsayılan 55)
// Çıktı: kontrol/film-kayit.webm (+ ffmpeg varsa kontrol/film-kayit.mp4)
import { spawnSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import path from 'node:path';
import { filmiAc, konumHesapla, tarayiciAc } from './tarayici.mjs';

const SURE = Number(process.env.FILM_SURE ?? 55);
const BOYUT = { width: 1920, height: 1080 };

mkdirSync('kontrol', { recursive: true });
const tarayici = await tarayiciAc();
const baglam = await tarayici.newContext({
  viewport: BOYUT,
  recordVideo: { dir: 'kontrol', size: BOYUT },
});
const sayfa = await baglam.newPage();
await filmiAc(sayfa);
await sayfa.waitForTimeout(1500);

const son = await konumHesapla(sayfa, 1);
console.log(`Kayıt başladı: ${SURE} sn scroll…`);
await sayfa.evaluate(
  ({ son, sure }) =>
    new Promise((bitti) => {
      const basla = performance.now();
      const adim = (simdi) => {
        const t = Math.min(1, (simdi - basla) / (sure * 1000));
        window.scrollTo(0, son * t);
        if (t < 1) requestAnimationFrame(adim);
        else bitti();
      };
      requestAnimationFrame(adim);
    }),
  { son, sure: SURE },
);
await sayfa.waitForTimeout(2500);

const video = sayfa.video();
await baglam.close();
await tarayici.close();

const webm = path.join('kontrol', 'film-kayit.webm');
renameSync(await video.path(), webm);
console.log(`Tamam: ${webm}`);

const mp4 = path.join('kontrol', 'film-kayit.mp4');
const donusum = spawnSync(
  process.env.FFMPEG_PATH ?? 'ffmpeg',
  ['-y', '-v', 'error', '-i', webm, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', mp4],
  { stdio: 'inherit' },
);
console.log(donusum.status === 0 ? `Tamam: ${mp4}` : 'ffmpeg bulunamadı; mp4 dönüşümü atlandı.');

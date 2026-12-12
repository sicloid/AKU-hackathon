#!/usr/bin/env node
// Bir klibi (mp4/mov) veya PNG dizisi klasörünü ana sayfadaki scroll sahnesinin kare setine çevirir.
//   npm run kareler -- klip.mp4
// Yazar: public/film/{masaustu,mobil}/0001.webp…, manifest.json
// Ayarlar: FILM_KARE (kare sayısı, 150), FILM_KALITE (WebP kalitesi, 36), FFMPEG_PATH, FFPROBE_PATH.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HEDEF_KARE = Number(process.env.FILM_KARE ?? 150);
// Klip ince dokulu (moloz, ağaç); 36 kalite masaüstünde kare başına ~55 KB verir.
const KALITE = process.env.FILM_KALITE ?? '36';
const BUTCE_KB = 60;
const SETLER = [
  { ad: 'masaustu', genislik: 1280 },
  { ad: 'mobil', genislik: 800 },
];

// ffmpeg PATH'te değilse Windows'ta winget kurulumunun klasörüne bak.
function araciBul(ad, ortam) {
  if (process.env[ortam]) return process.env[ortam];
  if (spawnSync(ad, ['-version']).status === 0) return ad;
  const paketler = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Packages');
  if (paketler && existsSync(paketler)) {
    for (const paket of readdirSync(paketler).filter((d) => /ffmpeg/i.test(d))) {
      const kok = path.join(paketler, paket);
      for (const surum of readdirSync(kok)) {
        const aday = path.join(kok, surum, 'bin', `${ad}.exe`);
        if (existsSync(aday)) return aday;
      }
    }
  }
  return ad;
}
const FFMPEG = araciBul('ffmpeg', 'FFMPEG_PATH');
const FFPROBE = araciBul('ffprobe', 'FFPROBE_PATH');

function hata(mesaj) {
  console.error(`\nHATA: ${mesaj}\n`);
  process.exit(1);
}

function calistir(komut, argumanlar) {
  const s = spawnSync(komut, argumanlar, { encoding: 'utf8' });
  if (s.error?.code === 'ENOENT') {
    hata(
      `"${komut}" bulunamadı. ffmpeg kurulu değil veya PATH'te yok.\n` +
        '  Windows: winget install Gyan.FFmpeg   (sonra terminali yeniden aç)\n' +
        '  macOS:   brew install ffmpeg webp\n' +
        '  Arch:    sudo pacman -S ffmpeg libwebp\n' +
        '  Yol özelse FFMPEG_PATH ve FFPROBE_PATH ortam değişkenlerini ver.',
    );
  }
  if (s.status !== 0) hata(`${komut} başarısız oldu:\n${(s.stderr ?? '').split('\n').slice(-12).join('\n')}`);
  return s.stdout;
}

const [girdi] = process.argv.slice(2);
if (!girdi) hata('Kullanım: npm run kareler -- <klip.mp4 | PNG klasörü>');
if (!existsSync(girdi)) hata(`Girdi bulunamadı: ${girdi}`);

// Girdi klasörse içindeki PNG dizisini sıralı bir listeye çevir (dosya adları ne olursa olsun).
let girdiArg;
let liste = null;
if (statSync(girdi).isDirectory()) {
  const pngler = readdirSync(girdi)
    .filter((d) => /\.png$/i.test(d))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (pngler.length < 2) hata(`Klasörde PNG dizisi yok: ${girdi}`);
  liste = path.join(os.tmpdir(), `aku-kareler-${process.pid}.txt`);
  writeFileSync(
    liste,
    pngler.map((d) => `file '${path.resolve(girdi, d).replace(/\\/g, '/').replace(/'/g, "'\\''")}'\nduration 0.0416667`).join('\n'),
  );
  girdiArg = ['-f', 'concat', '-safe', '0', '-i', liste];
  console.log(`Girdi: ${pngler.length} PNG (${girdi})`);
} else {
  girdiArg = ['-i', girdi];
  console.log(`Girdi: ${girdi}`);
}

// Kaynak boyutu ve kare sayısı
const bilgi = JSON.parse(
  calistir(FFPROBE, [
    '-v', 'error', '-select_streams', 'v:0', '-count_frames',
    '-show_entries', 'stream=width,height,nb_read_frames', '-of', 'json',
    ...girdiArg,
  ]),
).streams?.[0];
if (!bilgi) hata('Girdide video akışı bulunamadı.');
const kaynakKare = Number(bilgi.nb_read_frames);
const kareSayisi = Math.min(HEDEF_KARE, kaynakKare);
if (kareSayisi < 2) hata('Girdide yeterli kare yok.');

const hedef = path.join('public', 'film');
mkdirSync(hedef, { recursive: true });

// Kaynaktaki kareleri eşit aralıklarla seç: ilk ve son kare her zaman dahil.
const adim = (kaynakKare - 1) / (kareSayisi - 1);
const secim = `select='eq(n\\,0)+gt(floor((n+0.5)/${adim})\\,floor((n-0.5)/${adim}))'`;

const manifest = { kareSayisi: 0 };
for (const set of SETLER) {
  const klasor = path.join(hedef, set.ad);
  rmSync(klasor, { recursive: true, force: true });
  mkdirSync(klasor, { recursive: true });
  const genislik = Math.min(set.genislik, bilgi.width);
  const yukseklik = Math.round((genislik * bilgi.height) / bilgi.width / 2) * 2;
  calistir(FFMPEG, [
    '-y', '-v', 'error', ...girdiArg,
    '-vf', `${secim},scale=${genislik}:${yukseklik}:flags=lanczos`,
    '-fps_mode', 'passthrough', '-frames:v', String(kareSayisi),
    '-c:v', 'libwebp', '-quality', KALITE, '-compression_level', '6', '-an',
    path.join(klasor, '%04d.webp'),
  ]);
  const dosyalar = readdirSync(klasor).filter((d) => d.endsWith('.webp'));
  const toplamKB = dosyalar.reduce((t, d) => t + statSync(path.join(klasor, d)).size, 0) / 1024;
  const ortalama = toplamKB / dosyalar.length;
  manifest.kareSayisi = manifest.kareSayisi ? Math.min(manifest.kareSayisi, dosyalar.length) : dosyalar.length;
  manifest[set.ad] = { genislik, yukseklik };
  console.log(
    `  ${set.ad.padEnd(8)} ${dosyalar.length} kare · ${genislik}×${yukseklik} · ortalama ${ortalama.toFixed(0)} KB · toplam ${(toplamKB / 1024).toFixed(1)} MB`,
  );
  if (set.ad === 'masaustu' && ortalama > BUTCE_KB) {
    console.warn(`  UYARI: kare başına hedef ${BUTCE_KB} KB. FILM_KALITE=30 ile tekrar dene.`);
  }
}

writeFileSync(path.join(hedef, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
if (liste) rmSync(liste, { force: true });

console.log(`\nTamam: ${hedef} (${manifest.kareSayisi} kare, manifest.json)`);
console.log('Dev sunucusu açıksa sayfayı yenile. Ham klip repoya girmez.');

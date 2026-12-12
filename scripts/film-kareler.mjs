#!/usr/bin/env node
// Bir klibi (mp4/mov) veya PNG dizisi klasörünü sahne kare setine çevirir.
//   npm run film:kareler -- 03 klip.mp4
//   npm run film:kareler -- 03 blender/03/render
// Yazar: public/film/03/{masaustu,mobil}/0001.webp…, manifest.json, son-kare.png
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HEDEF_KARE = Number(process.env.FILM_KARE ?? 120);
const KALITE = process.env.FILM_KALITE ?? '70';
const BUTCE_KB = 60;
const SETLER = [
  { ad: 'masaustu', genislik: 1600 },
  { ad: 'mobil', genislik: 800 },
];
const FFMPEG = process.env.FFMPEG_PATH ?? 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH ?? 'ffprobe';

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

const [sahne, girdi] = process.argv.slice(2);
if (!/^(0[1-9]|1[0-2])$/.test(sahne ?? '') || !girdi) {
  hata('Kullanım: npm run film:kareler -- <01…12> <klip.mp4 | PNG klasörü>');
}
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

const hedef = path.join('public', 'film', sahne);
mkdirSync(hedef, { recursive: true });

// Kaynaktaki kareleri eşit aralıklarla seç: ilk ve son kare her zaman dahil.
const adim = (kaynakKare - 1) / (kareSayisi - 1);
const secim = `select='eq(n\\,0)+gt(floor((n+0.5)/${adim})\\,floor((n-0.5)/${adim}))'`;

const manifest = { kareSayisi: 0 };
for (const set of SETLER) {
  const klasor = path.join(hedef, set.ad);
  rmSync(klasor, { recursive: true, force: true });
  mkdirSync(klasor, { recursive: true });
  const yukseklik = Math.round((set.genislik * bilgi.height) / bilgi.width / 2) * 2;
  calistir(FFMPEG, [
    '-y', '-v', 'error', ...girdiArg,
    '-vf', `${secim},scale=${set.genislik}:${yukseklik}:flags=lanczos`,
    '-fps_mode', 'passthrough', '-frames:v', String(kareSayisi),
    '-c:v', 'libwebp', '-quality', KALITE, '-compression_level', '6', '-an',
    path.join(klasor, '%04d.webp'),
  ]);
  const dosyalar = readdirSync(klasor).filter((d) => d.endsWith('.webp'));
  const toplamKB = dosyalar.reduce((t, d) => t + statSync(path.join(klasor, d)).size, 0) / 1024;
  const ortalama = toplamKB / dosyalar.length;
  manifest.kareSayisi = manifest.kareSayisi ? Math.min(manifest.kareSayisi, dosyalar.length) : dosyalar.length;
  manifest[set.ad] = { genislik: set.genislik, yukseklik };
  console.log(
    `  ${set.ad.padEnd(8)} ${dosyalar.length} kare · ${set.genislik}×${yukseklik} · ortalama ${ortalama.toFixed(0)} KB · toplam ${(toplamKB / 1024).toFixed(1)} MB`,
  );
  if (set.ad === 'masaustu' && ortalama > BUTCE_KB) {
    console.warn(`  UYARI: kare başına hedef ${BUTCE_KB} KB. FILM_KALITE=60 ile tekrar dene.`);
  }
}

// Zincir kuralı: sonraki sahnenin başlangıç görseli klibin son karesidir.
const sonKare = path.join(hedef, 'son-kare.png');
calistir(FFMPEG, [
  '-y', '-v', 'error', ...girdiArg,
  '-vf', `select='eq(n\\,${kaynakKare - 1})'`, '-fps_mode', 'passthrough', '-frames:v', '1', '-update', '1',
  sonKare,
]);

writeFileSync(path.join(hedef, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
if (liste) rmSync(liste, { force: true });

console.log(`\nTamam: ${hedef} (${manifest.kareSayisi} kare, manifest.json, son-kare.png)`);
console.log('Dev sunucusu açıksa sayfayı yenile. Ham klip repoya girmez.');

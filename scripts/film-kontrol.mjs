#!/usr/bin/env node
// Her sahnenin %0, %50, %100 noktalarında masaüstü ve mobil ekran görüntüsü alır.
//   npm run film:kontrol            (önce: npm run dev)
//   npm run film:kontrol -- 09 10   (sadece bu sahneler)
// Çıktı: kontrol/masaustu/03-050.png, kontrol/mobil/03-050.png
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { filmiAc, konumHesapla, tarayiciAc } from './tarayici.mjs';

const EKRANLAR = [
  { ad: 'masaustu', viewport: { width: 1440, height: 900 } },
  { ad: 'mobil', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
// Sahne sınırı komşu sahneye ait olduğu için uçlarda yarım puan içeriden bakılır.
const NOKTALAR = [
  { ad: '000', yerel: 0.005 },
  { ad: '050', yerel: 0.5 },
  { ad: '100', yerel: 0.995 },
];
const secili = process.argv.slice(2);

const tarayici = await tarayiciAc();
let sorun = 0;

for (const { ad, ...ayar } of EKRANLAR) {
  const klasor = path.join('kontrol', ad);
  mkdirSync(klasor, { recursive: true });
  const baglam = await tarayici.newContext(ayar);
  const sayfa = await baglam.newPage();
  const sahneler = await filmiAc(sayfa);

  for (const s of sahneler) {
    if (secili.length && !secili.includes(s.id)) continue;
    for (const n of NOKTALAR) {
      const y = await konumHesapla(sayfa, s.bas + n.yerel * (s.son - s.bas));
      await sayfa.evaluate((top) => window.scrollTo(0, top), y);
      await sayfa.waitForTimeout(350);
      await sayfa.screenshot({ path: path.join(klasor, `${s.id}-${n.ad}.png`) });

      // Taşma: yatay scroll veya ekran dışına çıkan görünür katman öğesi.
      const tasanlar = await sayfa.evaluate((id) => {
        const sonuc = [];
        if (document.documentElement.scrollWidth > window.innerWidth) sonuc.push('sayfada yatay scroll');
        const kok = document.querySelector(`[data-sahne="${id}"]`);
        for (const el of kok?.querySelectorAll('[data-el]') ?? []) {
          if (Number(getComputedStyle(el).opacity) < 0.5) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          if (r.left < -1 || r.right > window.innerWidth + 1 || r.top < -1 || r.bottom > window.innerHeight + 1) {
            sonuc.push(`[data-el="${el.dataset.el}"] ekran dışına taşıyor`);
          }
        }
        return sonuc;
      }, s.id);
      for (const t of tasanlar) {
        sorun++;
        console.warn(`UYARI ${ad} sahne ${s.id} %${Number(n.ad)}: ${t}`);
      }
    }
    console.log(`${ad} · sahne ${s.id} tamam`);
  }
  await baglam.close();
}

await tarayici.close();
console.log(`\nEkran görüntüleri: kontrol/  ·  taşma uyarısı: ${sorun}`);
console.log('Görüntüleri aç ve metnin okunduğunu gözünle doğrula.');

// Çalıştır: node src/app/simulasyon/model.check.mjs
import assert from 'node:assert/strict';
import { adim, BASLANGIC } from './model.ts';

let s = 1;
const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647); // sabit tohumlu
const kos = (k, n = 120, d0 = BASLANGIC) => {
  let d = d0;
  for (let i = 0; i < n; i++) {
    d = adim(d, k, 1, rand);
    for (const [ad, v] of Object.entries(d)) assert.ok(Number.isFinite(v), ad);
    assert.ok(d.saglik >= 0 && d.saglik <= 100 && d.nem >= 2 && d.nem <= 70 && d.organik >= 0, 'sınır');
  }
  return d;
};
const norm = { kompost: 60, sulama: 40, ruzgar: 10 };
assert.ok(kos({ ...norm, kompost: 0 }).saglik < kos(norm).saglik - 15, 'kompost düşünce sağlık düşmeli');
assert.ok(kos({ ...norm, kompost: 0 }).organik < kos(norm).organik, 'organik madde düşmeli');
assert.ok(kos({ ...norm, ruzgar: 55 }).nem < kos({ ...norm, ruzgar: 0 }).nem - 10, 'rüzgâr nemi düşürmeli');
assert.ok(kos({ ...norm, sulama: 90 }).nem > kos({ ...norm, sulama: 10 }).nem, 'sulama nemi artırmalı');
assert.deepEqual(adim(BASLANGIC, norm, 1, () => 0.5), adim(BASLANGIC, norm, 1, () => 0.5), 'deterministik');
console.log('model.check: tamam');

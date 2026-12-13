// Çalıştır: node src/app/simulasyon/model.check.mjs
import assert from 'node:assert/strict';
import { adim, BASLANGIC, recete, katmanKalinligiCm, DOZ_ARALIGI, dozuSinirla, ALAN_DONUM, KOMPOST_YOGUNLUGU } from './model.ts';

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
// Tarama reçetesi
for (const saglik of [0, 30, 50, 85, 100]) {
  const r = recete({ ...BASLANGIC, saglik });
  assert.ok(r.dozTonDonum >= DOZ_ARALIGI[0] && r.dozTonDonum <= DOZ_ARALIGI[1], 'doz aralıkta');
  assert.ok(Math.abs(r.kalinlikCm - (r.dozTonDonum / KOMPOST_YOGUNLUGU) * 100) < 1e-9, 'kalınlık dozdan çıkar');
  assert.ok(r.kalinlikCm >= 50 - 1e-9 && r.kalinlikCm <= 100 + 1e-9, 'katman 50–100 cm');
  assert.ok(Math.abs(r.toplamTon - r.dozTonDonum * ALAN_DONUM) < 1e-9, 'toplam = doz × alan');
}
assert.equal(recete({ ...BASLANGIC, saglik: 0 }).dozTonDonum, 550, 'en kötü sağlıkta üst doz');
assert.equal(recete({ ...BASLANGIC, saglik: 100 }).dozTonDonum, 275, 'sağlıklı toprakta bakım dozu');
assert.ok(recete({ ...BASLANGIC, nem: 12 }).nemFark < 0 && recete({ ...BASLANGIC, nem: 60 }).nemFark > 0 && recete(BASLANGIC).nemFark === 0, 'nem farkı yönü');
for (const d of [{ ...BASLANGIC, saglik: -50, nem: 0, sicaklik: -5 }, { ...BASLANGIC, saglik: 500, nem: 99, sicaklik: 99 }]) {
  for (const v of Object.values(recete(d))) assert.ok(typeof v !== 'number' || Number.isFinite(v), 'NaN yok');
}
assert.ok(Math.abs(katmanKalinligiCm(275) - 50) < 1e-9 && Math.abs(katmanKalinligiCm(550) - 100) < 1e-9, '275–550 ton/dönüm = 50–100 cm');
assert.equal(dozuSinirla(3), 275); assert.equal(dozuSinirla(9999), 550); assert.equal(dozuSinirla(400), 400);
console.log('model.check: tamam');

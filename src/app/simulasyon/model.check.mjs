// Çalıştır: node src/app/simulasyon/model.check.mjs
import assert from 'node:assert/strict';
import { hedefler, saglikSeviyesi, MOLOZ_SONRASI, KOMPOST_SONRASI, katmanKalinligiCm, dozuSinirla } from './model.ts';

const yuv = (x, n = 1) => Number(x.toFixed(n));
// Uçlar panelle aynı
const a = hedefler(MOLOZ_SONRASI);
assert.deepEqual([yuv(a.saglik, 0), yuv(a.ph), yuv(a.nem, 0), yuv(a.sicaklik, 0), yuv(a.organik)], [20, 8.4, 12, 31, 0.9], 'moloz sonrası');
const b = hedefler(KOMPOST_SONRASI);
assert.deepEqual([yuv(b.saglik, 0), yuv(b.ph), yuv(b.nem, 0), yuv(b.sicaklik, 0), yuv(b.organik)], [94, 6.7, 30, 23, 3.8], 'kompost sonrası');
// Yönler ve sınırlar
const norm = { kompost: 60, sulama: 40, ruzgar: 10 };
assert.ok(hedefler({ ...norm, kompost: 0 }).saglik < hedefler(norm).saglik - 15, 'kompost düşünce sağlık düşmeli');
assert.ok(hedefler({ ...norm, kompost: 0 }).organik < hedefler(norm).organik, 'organik madde düşmeli');
assert.ok(hedefler({ ...norm, ruzgar: 55 }).nem < hedefler({ ...norm, ruzgar: 0 }).nem, 'rüzgâr nemi düşürmeli');
assert.ok(hedefler({ ...norm, sulama: 90 }).nem > hedefler({ ...norm, sulama: 10 }).nem, 'sulama nemi artırmalı');
for (const kompost of [0, 40, 80, 100]) for (const sulama of [0, 40, 100]) for (const ruzgar of [0, 20, 60]) {
  const d = hedefler({ kompost, sulama, ruzgar });
  for (const [ad, v] of Object.entries(d)) assert.ok(Number.isFinite(v), ad);
  assert.ok(d.saglik >= 0 && d.saglik <= 100 && d.nem >= 2 && d.nem <= 70 && d.organik >= 0, 'sınır');
}
assert.equal(saglikSeviyesi(94), 'İyi'); assert.equal(saglikSeviyesi(20), 'Kritik');
// Doz (panel kullanır)
assert.ok(Math.abs(katmanKalinligiCm(275) - 50) < 1e-9 && Math.abs(katmanKalinligiCm(550) - 100) < 1e-9, '275–550 ton/dönüm = 50–100 cm');
assert.equal(dozuSinirla(3), 275); assert.equal(dozuSinirla(9999), 550); assert.equal(dozuSinirla(400), 400);
console.log('model.check: tamam');

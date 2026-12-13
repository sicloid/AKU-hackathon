// Gösterim modeli: kaydırıcı değerlerinden toprak durumu doğrudan hesaplanır (gürültü ve gecikme yok).
// Uçlar panelin örnek tarlasıyla aynıdır: moloz sonrası ve kompost sonrası.

export type Kontrol = { kompost: number; sulama: number; ruzgar: number }; // 0-100, 0-100, 0-60 km/sa
export type Durum = {
  nem: number; // %
  sicaklik: number; // °C
  organik: number; // %
  ph: number;
  saglik: number; // 0-100
};

export const MOLOZ_SONRASI: Kontrol = { kompost: 0, sulama: 40, ruzgar: 20 };
export const KOMPOST_SONRASI: Kontrol = { kompost: 80, sulama: 40, ruzgar: 20 };

const sinir = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Kontrollerden toprak durumu. Kompost 0 → moloz sonrası, 80 → kompost sonrası uç değerleri. */
export function hedefler(k: Kontrol): Durum {
  const u = sinir(k.kompost / 80, 0, 1); // 0 moloz sonrası, 1 kompost sonrası
  const fazla = Math.max(0, k.kompost - 80);
  const nemTaban = 12 + 18 * u;
  const nem = sinir(nemTaban + (k.sulama - 40) * 0.3 - (k.ruzgar - 20) * 0.15, 2, 70);
  const sicaklik = sinir(31 - 8 * u - (k.ruzgar - 20) * 0.05 - (k.sulama - 40) * 0.04, -5, 45);
  const organik = 0.9 + 2.9 * u + fazla * 0.03;
  const ph = 8.4 - 1.7 * u - fazla * 0.01;
  const saglik = sinir(20 + 74 * u + fazla * 0.2 - Math.abs(nem - nemTaban) * 0.6, 0, 100);
  return { nem, sicaklik, organik, ph, saglik };
}

export function saglikSeviyesi(s: number): 'Kritik' | 'Zayıf' | 'Orta' | 'İyi' {
  return s >= 75 ? 'İyi' : s >= 50 ? 'Orta' : s >= 30 ? 'Zayıf' : 'Kritik';
}

// ───────── Kompost dozu (panel de kullanır) ─────────
export const DOZ_ARALIGI = [275, 550] as const; // ton/dönüm = 50–100 cm katman (550 kg/m³): src/lib/schemas.ts KOMPOST_VARSAYIMLARI.dozKgDonum
export const KOMPOST_YOGUNLUGU = 550; // kg/m³
export const DONUM_M2 = 1000; // 1 dönüm = 1000 m²

/** ton/dönüm → serilecek katman kalınlığı (cm): kg/m² (1 ton = 1000 kg, 1 dönüm = 1000 m²) yoğunluğa bölünür. */
export const katmanKalinligiCm = (dozTonDonum: number) => ((dozTonDonum * 1000) / DONUM_M2 / KOMPOST_YOGUNLUGU) * 100;

/** Modelin söylediği dozu 50–100 cm'lik katmana karşılık gelen aralığa çeker. */
export const dozuSinirla = (doz: number) => Math.min(DOZ_ARALIGI[1], Math.max(DOZ_ARALIGI[0], doz));

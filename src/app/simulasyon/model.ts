// Gösterim amaçlı, sadeleştirilmiş (illustrative) model: ilişkiler niteldir, ölçüm verisi değildir.

export type Kontrol = { kompost: number; sulama: number; ruzgar: number }; // 0-100, 0-100, 0-60 km/sa
export type Durum = {
  nem: number; // %
  sicaklik: number; // °C
  organik: number; // %
  ph: number;
  saglik: number; // 0-100
  ruzgar: number; // km/sa (anemometre gecikmeli)
};

export const KONTROL_SINIRI = { kompost: [0, 100], sulama: [0, 100], ruzgar: [0, 60] } as const;
export const BASLANGIC: Durum = { nem: 32, sicaklik: 21, organik: 4.5, ph: 6.4, saglik: 85, ruzgar: 8 };

const sinir = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
// Birinci derece gecikme: değer hedefe tau saniyede yaklaşır.
const yaklas = (x: number, hedef: number, tau: number, dt: number) => x + (hedef - x) * (1 - Math.exp(-dt / tau));

export function hedefler(d: Durum, k: Kontrol) {
  const organik = 0.8 + k.kompost * 0.06;
  const nem = 6 + k.sulama * 0.5 + d.organik * 2.6 - k.ruzgar * 0.5;
  const sicaklik = 24 - k.ruzgar * 0.07 - (d.nem - 25) * 0.08;
  const ph = 5.6 + Math.min(d.organik, 6) * 0.15;
  const organikPuan = Math.min(d.organik / 5, 1) * 55;
  const nemPuan = Math.max(0, 1 - Math.abs(d.nem - 35) / 30) * 35;
  const phPuan = Math.max(0, 1 - Math.abs(d.ph - 6.5) / 1.5) * 10;
  const asiriSulama = Math.max(0, d.nem - 45) * 0.8;
  return { organik, nem, sicaklik, ph, saglik: organikPuan + nemPuan + phPuan - asiriSulama };
}

/** dt saniye; rand 0..1 arası değer verir (test için enjekte edilir). */
export function adim(d: Durum, k: Kontrol, dt: number, rand: () => number): Durum {
  const h = hedefler(d, k);
  const g = () => rand() - 0.5;
  return {
    organik: sinir(yaklas(d.organik, h.organik, 10, dt), 0, 10),
    nem: sinir(yaklas(d.nem, h.nem, 6, dt) + g() * 0.3, 2, 70),
    sicaklik: sinir(yaklas(d.sicaklik, h.sicaklik, 12, dt) + g() * 0.1, -5, 45),
    ph: sinir(yaklas(d.ph, h.ph, 15, dt) + g() * 0.01, 4, 8),
    saglik: sinir(yaklas(d.saglik, h.saglik, 5, dt) + g() * 0.3, 0, 100),
    ruzgar: sinir(yaklas(d.ruzgar, k.ruzgar, 2, dt) + (k.ruzgar > 0 ? g() * 1.5 : 0), 0, 60),
  };
}

export function saglikSeviyesi(s: number): 'Kritik' | 'Zayıf' | 'Orta' | 'İyi' {
  return s >= 75 ? 'İyi' : s >= 50 ? 'Orta' : s >= 30 ? 'Zayıf' : 'Kritik';
}

// ───────── Tarama reçetesi (örnek değerler; ölçüm ya da model çıktısı değildir) ─────────
export const ALAN_DONUM = 5; // örnek tarla alanı: src/app/panel/tarla.tsx BASLANGIC.alanDonum
export const DOZ_ARALIGI = [275, 550] as const; // ton/dönüm = 50–100 cm katman (550 kg/m³): src/lib/schemas.ts KOMPOST_VARSAYIMLARI.dozKgDonum
export const NEM_HEDEFI = [20, 40] as const; // % toprak nemi: src/lib/prompts.ts toprakPrompt ideal aralığı
export const SICAKLIK_HEDEFI = [15, 28] as const; // °C toprak sıcaklığı: src/lib/prompts.ts toprakPrompt ideal aralığı
export const KOMPOST_YOGUNLUGU = 550; // kg/m³: olgun kompostun kaba yığın yoğunluğu, örnek değer (500–600)
export const DONUM_M2 = 1000; // 1 dönüm = 1000 m²

/** ton/dönüm → serilecek katman kalınlığı (cm): kg/m² (1 ton = 1000 kg, 1 dönüm = 1000 m²) yoğunluğa bölünür. */
export const katmanKalinligiCm = (dozTonDonum: number) => ((dozTonDonum * 1000) / DONUM_M2 / KOMPOST_YOGUNLUGU) * 100;

/** Modelin söylediği dozu 50–100 cm'lik katmana karşılık gelen aralığa çeker. */
export const dozuSinirla = (doz: number) => Math.min(DOZ_ARALIGI[1], Math.max(DOZ_ARALIGI[0], doz));

const tr = (x: number) => x.toLocaleString('tr-TR'); // ondalık virgül
const r1 = (x: number) => Math.round(x * 10) / 10;
/** Değer aralığın altındaysa eksi, üstündeyse artı, içindeyse 0 fark verir. */
const fark = (x: number, [a, b]: readonly [number, number]) => (x < a ? r1(x - a) : x > b ? r1(x - b) : 0);

export type Recete = {
  saglik: number; seviye: ReturnType<typeof saglikSeviyesi>;
  nem: number; nemFark: number; sicaklik: number; sicaklikFark: number;
  dozTonDonum: number; kalinlikCm: number; alanDonum: number; toplamTon: number;
  adim: string;
};

/** Toprak sağlığı düştükçe doz aralığın üstüne çıkar; sağlıklı toprakta bakım dozu (alt sınır) verilir. */
export function recete(d: Durum, alanDonum = ALAN_DONUM): Recete {
  const saglik = sinir(Math.round(d.saglik), 0, 100);
  const nem = r1(d.nem);
  const sicaklik = r1(d.sicaklik);
  const [dMin, dMax] = DOZ_ARALIGI;
  const dozTonDonum = sinir(r1(dMin + (dMax - dMin) * (1 - saglik / 100)), dMin, dMax);
  const kalinlikCm = katmanKalinligiCm(dozTonDonum);
  const nemFark = fark(nem, NEM_HEDEFI);
  const sicaklikFark = fark(sicaklik, SICAKLIK_HEDEFI);
  const adim =
    nemFark < 0 ? `Sulamayı artır: nem hedef aralığın ${tr(-nemFark)} puan altında.`
    : nemFark > 0 ? `Sulamayı azalt: nem hedef aralığın ${tr(nemFark)} puan üstünde.`
    : sicaklikFark !== 0 ? `Toprak sıcaklığı hedef aralığın ${tr(Math.abs(sicaklikFark))} °C ${sicaklikFark < 0 ? 'altında' : 'üstünde'}; rüzgâr ve nemi gözle.`
    : saglik < 75 ? 'Kompostu ser: aşağıdaki doz ve katman kalınlığını uygula.'
    : 'Toprak hedef aralıkta; bakım dozunu ser ve izlemeye devam et.';
  return { saglik, seviye: saglikSeviyesi(saglik), nem, nemFark, sicaklik, sicaklikFark, dozTonDonum, kalinlikCm, alanDonum, toplamTon: dozTonDonum * alanDonum, adim };
}

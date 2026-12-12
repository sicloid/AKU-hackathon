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

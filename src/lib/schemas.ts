import { z } from 'zod';

// ───────── Moloz Analizi ─────────

export const MALZEMELER = ['beton', 'tugla', 'demir', 'plastik', 'ahsap', 'diger'] as const;
export const HATLAR = ['demir', 'tugla-agrega', 'plastik', 'bertaraf'] as const;
export const SEVIYELER = ['dusuk', 'orta', 'yuksek'] as const;

export const GORSEL_TURLERI = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const GORSEL_SINIRI = 4 * 1024 * 1024; // Vercel gövde sınırı 4,5 MB

export const molozSonucSchema = z.object({
  ozet: z.string().describe('Tek cümlelik Türkçe özet'),
  malzemeler: z
    .array(
      z.object({
        ad: z.enum(MALZEMELER),
        oran: z.number().min(0).max(100).describe('Yüzde; tüm malzemelerin toplamı 100'),
        hat: z.enum(HATLAR).describe('Malzemenin yönlendirileceği üretim hattı'),
        urun: z.string().describe('Bu malzemeden çıkacak ürün, en fazla 6 kelime'),
      }),
    )
    .min(1)
    .max(6),
  asbestRiski: z.object({
    seviye: z.enum(SEVIYELER),
    gerekce: z.string().describe('Tek kısa cümle'),
  }),
  geriKazanimOrani: z.number().min(0).max(100).describe('Geri kazanılabilir kısım, yüzde'),
  tahminiTon: z
    .number()
    .min(0)
    .max(100000)
    .describe(
      'Fotoğraftaki moloz veya nesnenin tahmini toplam ağırlığı, ton (geniş enkaz alanı 150–600, küçük yığın 2–40, tek makine/metal parça 0.01–0.2, tek kâğıt/çizim/diyagram 0)',
    ),
});
export type MolozSonuc = z.infer<typeof molozSonucSchema>;

// ───────── Toprak Sağlığı ─────────

export const toprakGirdiSchema = z.object({
  ph: z.number().min(0).max(14),
  nem: z.number().min(0).max(100),
  sicaklik: z.number().min(-20).max(60),
  organikMadde: z.number().min(0).max(100),
  asbest: z.number().min(0).max(100),
});
export type ToprakGirdi = z.infer<typeof toprakGirdiSchema>;

export const toprakSonucSchema = z.object({
  saglikSkoru: z.number().min(0).max(100),
  durum: z
    .string()
    .min(1)
    .describe('En fazla 4 kelimelik hüküm; "güvenli" veya "asbest yok" yazma, örn. "Tarıma elverişli değil"'),
  riskler: z
    .array(
      z.object({
        baslik: z.string().min(1).describe('En fazla 6 kelime; sadece risk seviyesi bildir'),
        seviye: z.enum(SEVIYELER),
      }),
    )
    .max(4),
  adimlar: z.array(z.string().min(1).describe('Tek kısa cümle')).min(1).max(4),
  kompostDozu: z.object({
    tonDonum: z.number().min(0).describe('Dönüm başına ton kompost; 275–550 (50–100 cm katman), toprak ne kadar bozuksa o kadar yüksek'),
    not: z.string().min(1).describe('Tek kısa cümle'),
  }),
  ekimeHazir: z.object({
    hafta: z
      .number()
      .min(0)
      .max(208)
      .describe('Tarıma elverişli olana kadar tahmini hafta; sağlıksız toprakta 52–156'),
    not: z.string().min(1).describe('Tek kısa cümle'),
  }),
});
export type ToprakSonuc = z.infer<typeof toprakSonucSchema>;

// ───────── Kompost Planlayıcı ─────────

export const ATIK_TURLERI = [
  'sebze-meyve',
  'pismis-yemek',
  'ekmek-hamur',
  'et-sut',
  'cay-kahve',
] as const;

export const KOMPOST_PLAN_TURLERI = ['sebze-meyve', 'cay-kahve'] as const;

export const KOMPOST_VARSAYIMLARI = {
  toplamaGunu: 22,
  ornekYemekhane: 10, // örnek: aynı anda toplanan yemekhane sayısı
  yemekhaneBasinaKg: 1850, // bir yemekhanenin günlük ayrılmış artığı
  donusumOrani: [30, 40],
  dozKgDonum: [275000, 550000], // 50–100 cm katman, 550 kg/m³ örnek yoğunluk
} as const;

export const kompostGirdiSchema = z.object({
  gunlukKg: z.number().min(1).max(100000),
  atikTurleri: z.array(z.enum(ATIK_TURLERI)).min(1).max(ATIK_TURLERI.length),
  toplamaGunu: z.number().int().min(1).max(31).optional(),
  /** Toprak ölçümünün önerdiği doz (ton/dönüm, 275–550); yoksa bu aralık varsayılır. */
  dozTonDonum: z
    .number()
    .min(KOMPOST_VARSAYIMLARI.dozKgDonum[0] / 1000)
    .max(KOMPOST_VARSAYIMLARI.dozKgDonum[1] / 1000)
    .optional(),
});
export type KompostGirdi = z.infer<typeof kompostGirdiSchema>;

export const KOMPOST_ORNEGI = {
  gunlukKg: KOMPOST_VARSAYIMLARI.ornekYemekhane * KOMPOST_VARSAYIMLARI.yemekhaneBasinaKg,
  atikTurleri: [...KOMPOST_PLAN_TURLERI],
  toplamaGunu: KOMPOST_VARSAYIMLARI.toplamaGunu,
} satisfies KompostGirdi;

export const kompostIstekSchema = z.union([
  z.strictObject({ ornek: z.literal(true), dozTonDonum: kompostGirdiSchema.shape.dozTonDonum }),
  kompostGirdiSchema,
]);

export const kompostSonucSchema = z.object({
  sureGun: z.number().int().positive().describe('Yönteme bağlı tahmini olgunlaşma süresi, gün'),
  karisim: z
    .array(
      z.object({
        bilesen: z.string().describe('En fazla 4 kelime'),
        oran: z.number().int().min(1).max(100).describe('Ağırlıkça yüzde, toplam 100'),
      }),
    )
    .min(2)
    .max(5),
  verimlilikSkoru: z.number().int().min(0).max(100).describe('Modelin karışım değerlendirmesi, ölçüm değil'),
  oneriler: z.array(z.string().describe('Tek kısa cümle')).min(1).max(3),
}).refine((sonuc) => sonuc.karisim.reduce((toplam, kalem) => toplam + kalem.oran, 0) === 100, {
  message: 'Karışım oranları toplamı 100 olmalı.',
  path: ['karisim'],
});
export type KompostOnerisi = z.infer<typeof kompostSonucSchema>;

export type KompostSonuc = KompostOnerisi & {
  /** 'kayitli': model yanıt vermediği için örnekte sabit öneri döndü. */
  kaynak: 'yz' | 'kayitli';
  girdi: KompostGirdi & { toplamaGunu: number };
  aylikKompostKg: number;
  /** Bir ayın kompostunun uygulanabileceği alan, dönüm. */
  alanDonumAylik: number;
  aylikKompostAraligiKg: [number, number];
  alanAraligiDonumAylik: [number, number];
};

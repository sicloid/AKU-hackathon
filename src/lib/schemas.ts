import { z } from 'zod';

// ───────── Moloz Analizi ─────────

export const MALZEMELER = ['beton', 'tugla', 'demir', 'plastik', 'ahsap', 'diger'] as const;
export const HATLAR = ['demir', 'tugla-agrega', 'plastik', 'bertaraf'] as const;
export const SEVIYELER = ['dusuk', 'orta', 'yuksek'] as const;

export const GORSEL_TURLERI = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const GORSEL_SINIRI = 5 * 1024 * 1024;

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
  durum: z.string().describe('En fazla 4 kelimelik hüküm, örn. "Ekime uygun değil"'),
  riskler: z
    .array(z.object({ baslik: z.string().describe('En fazla 6 kelime'), seviye: z.enum(SEVIYELER) }))
    .max(4),
  adimlar: z.array(z.string().describe('Tek kısa cümle')).min(1).max(4),
  kompostDozu: z.object({
    tonDonum: z.number().min(0).describe('Dönüm başına ton kompost'),
    not: z.string().describe('Tek kısa cümle'),
  }),
  ekimeHazir: z.object({
    hafta: z.number().min(0).describe('Ekime hazır olana kadar tahmini hafta'),
    not: z.string().describe('Tek kısa cümle'),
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

export const kompostGirdiSchema = z.object({
  gunlukKg: z.number().min(1).max(100000),
  atikTurleri: z.array(z.enum(ATIK_TURLERI)).min(1).max(ATIK_TURLERI.length),
});
export type KompostGirdi = z.infer<typeof kompostGirdiSchema>;

export const kompostSonucSchema = z.object({
  aylikKompostKg: z.number().min(0),
  sureGun: z.number().min(0).describe('Olgun kompost için gereken gün'),
  karisim: z
    .array(
      z.object({
        bilesen: z.string().describe('En fazla 4 kelime'),
        oran: z.number().min(0).max(100).describe('Yüzde; toplam 100'),
      }),
    )
    .min(2)
    .max(5),
  alanM2: z.number().min(0).describe('Aylık kompostun iyileştirebileceği alan, m²'),
  verimlilikSkoru: z.number().min(0).max(100),
  oneriler: z.array(z.string().describe('Tek kısa cümle')).min(1).max(3),
});
export type KompostSonuc = z.infer<typeof kompostSonucSchema>;

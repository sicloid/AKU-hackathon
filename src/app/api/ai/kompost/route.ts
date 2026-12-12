import { generateStructured } from '@/lib/ai';
import { aiHatasi, gecersizGirdi, hata, sinirKontrol } from '@/lib/api';
import { kompostPrompt } from '@/lib/prompts';
import {
  KOMPOST_ORNEGI,
  KOMPOST_PLAN_TURLERI,
  KOMPOST_VARSAYIMLARI,
  kompostIstekSchema,
  kompostSonucSchema,
  type KompostOnerisi,
  type KompostSonuc,
} from '@/lib/schemas';

export const maxDuration = 60;

const ORNEK_ONERI: KompostOnerisi = {
  sureGun: 60,
  karisim: [
    { bilesen: 'Sebze ve meyve artığı', oran: 55 },
    { bilesen: 'Çay ve kahve posası', oran: 15 },
    { bilesen: 'Kuru yaprak', oran: 30 },
  ],
  verimlilikSkoru: 75,
  oneriler: [
    'Yemek hazırlık artıklarını kaynağında ayrı topla.',
    'Kuru yaprağı ayrı tart ve başlangıç karışımını ölçüme göre ayarla.',
    'Olgunlaşma süresi neme, havalandırmaya ve kullanılan yönteme bağlıdır.',
  ],
};

export async function POST(istek: Request) {
  const sinir = sinirKontrol(istek);
  if (sinir) return sinir;

  const govde = kompostIstekSchema.safeParse(await istek.json().catch(() => null));
  if (!govde.success) return gecersizGirdi();

  const girdi = govde.data;
  const ornek = 'ornek' in girdi;
  const veri = ornek ? KOMPOST_ORNEGI : girdi;
  if (veri.atikTurleri.some((tur) => !KOMPOST_PLAN_TURLERI.some((uygun) => uygun === tur))) {
    return hata(422, 'Bu planlayıcı yalnızca ayrı toplanmış sebze-meyve artığı ve çay-kahve posası için plan çıkarır.');
  }

  const { donusumOrani, dozKgDonum } = KOMPOST_VARSAYIMLARI;
  const toplamaGunu = veri.toplamaGunu ?? KOMPOST_VARSAYIMLARI.toplamaGunu;
  const aylikAtikKg = veri.gunlukKg * toplamaGunu;
  const enAzKg = aylikAtikKg * donusumOrani[0] / 100;
  const enCokKg = aylikAtikKg * donusumOrani[1] / 100;
  const ortaKg = (enAzKg + enCokKg) / 2;

  try {
    const oneri = ornek ? ORNEK_ONERI : await generateStructured({
      ...kompostPrompt(veri),
      schema: kompostSonucSchema,
    });
    const sonuc: KompostSonuc = {
      ...oneri,
      kaynak: ornek ? 'ornek' : 'yz',
      girdi: { ...veri, toplamaGunu },
      aylikKompostKg: ortaKg,
      alanM2: ortaKg * 1000 / ((dozKgDonum[0] + dozKgDonum[1]) / 2),
      aylikKompostAraligiKg: [enAzKg, enCokKg],
      alanAraligiM2: [enAzKg * 1000 / dozKgDonum[1], enCokKg * 1000 / dozKgDonum[0]],
    };
    return Response.json(sonuc);
  } catch (e) {
    return aiHatasi(e);
  }
}

import { generateStructured } from '@/lib/ai';
import { aiHatasi, gecersizGirdi, sinirKontrol } from '@/lib/api';
import { toprakPrompt } from '@/lib/prompts';
import { toprakGirdiSchema, toprakSonucSchema } from '@/lib/schemas';

export const maxDuration = 60;

export async function POST(istek: Request) {
  const sinir = sinirKontrol(istek);
  if (sinir) return sinir;

  const girdi = toprakGirdiSchema.safeParse(await istek.json().catch(() => null));
  if (!girdi.success) return gecersizGirdi();

  try {
    const sonuc = await generateStructured({
      ...toprakPrompt(girdi.data),
      schema: toprakSonucSchema,
    });
    // Asbest eşiği (%0,1) aşıldığında skor hiçbir koşulda 50'yi geçemez.
    const saglikSkoru =
      girdi.data.asbest >= 0.1
        ? Math.min(Math.round(sonuc.saglikSkoru), 50)
        : Math.round(sonuc.saglikSkoru);
    return Response.json({
      ...sonuc,
      saglikSkoru,
    });
  } catch (e) {
    return aiHatasi(e);
  }
}

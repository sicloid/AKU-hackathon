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
    return Response.json(sonuc);
  } catch (e) {
    return aiHatasi(e);
  }
}

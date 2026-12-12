import { generateStructured } from '@/lib/ai';
import { aiHatasi, gecersizGirdi, sinirKontrol } from '@/lib/api';
import { kompostPrompt } from '@/lib/prompts';
import { kompostGirdiSchema, kompostSonucSchema } from '@/lib/schemas';

export const maxDuration = 60;

export async function POST(istek: Request) {
  const sinir = sinirKontrol(istek);
  if (sinir) return sinir;

  const girdi = kompostGirdiSchema.safeParse(await istek.json().catch(() => null));
  if (!girdi.success) return gecersizGirdi();

  try {
    const sonuc = await generateStructured({
      ...kompostPrompt(girdi.data),
      schema: kompostSonucSchema,
    });
    return Response.json(sonuc);
  } catch (e) {
    return aiHatasi(e);
  }
}

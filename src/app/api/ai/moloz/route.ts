import { generateStructured } from '@/lib/ai';
import { aiHatasi, gecersizGirdi, hata, sinirKontrol } from '@/lib/api';
import { molozPrompt } from '@/lib/prompts';
import { GORSEL_SINIRI, GORSEL_TURLERI, molozSonucSchema } from '@/lib/schemas';
import { z } from 'zod';

export const maxDuration = 60;

const gorselSchema = z
  .instanceof(File)
  .refine((d) => d.size > 0 && d.size <= GORSEL_SINIRI)
  .refine((d) => (GORSEL_TURLERI as readonly string[]).includes(d.type));

export async function POST(istek: Request) {
  const sinir = sinirKontrol(istek);
  if (sinir) return sinir;

  // Gövde okunmadan önce kaba boyut kontrolü (multipart ek yükü için pay bırakılır).
  if (Number(istek.headers.get('content-length') ?? 0) > GORSEL_SINIRI + 64 * 1024) {
    return hata(413, 'Görsel en fazla 5 MB olabilir.');
  }

  let form: FormData;
  try {
    form = await istek.formData();
  } catch {
    return gecersizGirdi();
  }
  const gorsel = gorselSchema.safeParse(form.get('gorsel'));
  if (!gorsel.success) return hata(400, 'JPEG, PNG veya WebP biçiminde, en fazla 5 MB görsel yükle.');

  try {
    // Görsel diske yazılmaz; bellekte base64'e çevrilip sağlayıcıya gönderilir.
    const data = Buffer.from(await gorsel.data.arrayBuffer()).toString('base64');
    const sonuc = await generateStructured({
      ...molozPrompt,
      image: { data, mimeType: gorsel.data.type },
      schema: molozSonucSchema,
    });
    return Response.json(sonuc);
  } catch (e) {
    return aiHatasi(e);
  }
}

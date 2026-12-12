import { generateStructured } from '@/lib/ai';
import { aiHatasi, gecersizGirdi, hata, sinirKontrol } from '@/lib/api';
import { molozPrompt } from '@/lib/prompts';
import { GORSEL_SINIRI, GORSEL_TURLERI, molozSonucSchema } from '@/lib/schemas';
import { z } from 'zod';

export const maxDuration = 60;

const MB = GORSEL_SINIRI / (1024 * 1024);

// Dosyanın ilk baytlarından gerçek biçim; istemcinin bildirdiği türe güvenilmez.
function gorselTuru(b: Buffer): (typeof GORSEL_TURLERI)[number] | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 4 && b.readUInt32BE(0) === 0x89504e47) return 'image/png';
  if (
    b.length >= 12 &&
    b.toString('latin1', 0, 4) === 'RIFF' &&
    b.toString('latin1', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

const gorselSchema = z
  .instanceof(File)
  .refine((d) => d.size > 0 && d.size <= GORSEL_SINIRI)
  .refine((d) => (GORSEL_TURLERI as readonly string[]).includes(d.type));

export async function POST(istek: Request) {
  const sinir = sinirKontrol(istek);
  if (sinir) return sinir;

  // Gövde okunmadan önce kaba boyut kontrolü (multipart ek yükü için pay bırakılır).
  if (Number(istek.headers.get('content-length') ?? 0) > GORSEL_SINIRI + 64 * 1024) {
    return hata(413, `Görsel en fazla ${MB} MB olabilir.`);
  }

  let form: FormData;
  try {
    form = await istek.formData();
  } catch {
    return gecersizGirdi();
  }
  const gorsel = gorselSchema.safeParse(form.get('gorsel'));
  if (!gorsel.success)
    return hata(400, `JPEG, PNG ya da WebP biçiminde, en fazla ${MB} MB görsel yükle.`);

  const bayt = Buffer.from(await gorsel.data.arrayBuffer());
  const mimeType = gorselTuru(bayt);
  if (!mimeType) return hata(400, 'Dosya gerçek bir JPEG, PNG ya da WebP görseli değil.');

  try {
    // Görsel diske yazılmaz; bellekte base64'e çevrilip sağlayıcıya gönderilir.
    const sonuc = await generateStructured({
      ...molozPrompt,
      image: { data: bayt.toString('base64'), mimeType },
      schema: molozSonucSchema,
    });
    return Response.json(sonuc);
  } catch (e) {
    return aiHatasi(e);
  }
}

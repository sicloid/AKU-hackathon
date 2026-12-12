// Projenin tek AI giriş noktası. Sadece sunucuda (route handler) çalışır.
import { ApiError, GoogleGenAI } from '@google/genai';
import { z } from 'zod';

export type AIHataKodu = 'yapilandirma' | 'saglayici' | 'gecersiz-yanit' | 'kota';

/** AI çağrısı başarısız olduğunda fırlatılır. Mesaj kullanıcıya gösterilmez. */
export class AIError extends Error {
  constructor(
    public readonly kod: AIHataKodu,
    mesaj: string,
  ) {
    super(mesaj);
    this.name = 'AIError';
  }
}

export interface AIGorsel {
  /** base64 */
  data: string;
  mimeType: string;
}

interface Istek<T> {
  system: string;
  prompt: string;
  image?: AIGorsel;
  schema: z.ZodType<T>;
}

type Saglayici = (i: SaglayiciIstek) => Promise<string | undefined>;

/** AI_PROVIDER değeri → çağrı. 'openai': OpenAI uyumlu her uç nokta (AI_BASE_URL ile). */
const SAGLAYICILAR: Record<string, Saglayici | undefined> = {
  gemini: (i) => geminiCagir(i),
  openai: (i) => openaiUyumluCagir(i),
};

/** Sağlayıcıdan şemaya uygun JSON ister ve yanıtı zod ile doğrular. */
export async function generateStructured<T>({ system, prompt, image, schema }: Istek<T>): Promise<T> {
  const saglayici = process.env.AI_PROVIDER ?? 'gemini';
  const anahtar = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!anahtar || !model) throw new AIError('yapilandirma', 'AI_API_KEY veya AI_MODEL tanımlı değil');
  const cagir = SAGLAYICILAR[saglayici];
  if (!cagir) throw new AIError('yapilandirma', 'Desteklenmeyen AI_PROVIDER');

  const { $schema: _atla, ...jsonSema } = z.toJSONSchema(schema) as Record<string, unknown>;
  void _atla;

  const temel = { anahtar, model, system, prompt, image, jsonSema };
  let metin: string | undefined;
  try {
    metin = await cagir({ ...temel, semaZorla: true, zamanAsimiMs: ILK_DENEME_MS });
  } catch (e) {
    const durum = hataDurumu(e);
    if (e instanceof AIError) throw e;
    if (durum === 429) throw new AIError('kota', 'Sağlayıcı kotası doldu');
    // Sadece istek/şema reddedildiyse (400, 422) şemayı talimata yazıp bir kez daha dene.
    // 429, 5xx ve zaman aşımında tekrar deneme yok: kota ve 60 sn'lik süre korunur.
    if (durum !== 400 && durum !== 422) throw new AIError('saglayici', 'Sağlayıcı çağrısı başarısız');
    try {
      metin = await cagir({ ...temel, semaZorla: false, zamanAsimiMs: IKINCI_DENEME_MS });
    } catch (e2) {
      if (e2 instanceof AIError) throw e2;
      if (hataDurumu(e2) === 429) throw new AIError('kota', 'Sağlayıcı kotası doldu');
      throw new AIError('saglayici', 'Sağlayıcı çağrısı başarısız');
    }
  }

  let ham: unknown;
  try {
    // Model JSON'un çevresine metin veya kod bloğu eklediyse sadece nesneyi al.
    const yanit = metin ?? '';
    ham = JSON.parse(yanit.slice(yanit.indexOf('{'), yanit.lastIndexOf('}') + 1));
  } catch {
    throw new AIError('gecersiz-yanit', 'Yanıt JSON değil');
  }
  const sonuc = schema.safeParse(ham);
  if (!sonuc.success) throw new AIError('gecersiz-yanit', 'Yanıt şemaya uymuyor');
  if (metinlerdeIddiaVar(sonuc.data)) throw new AIError('gecersiz-yanit', 'Yanıt güvenlik iddiası içeriyor');
  return sonuc.data;
}

// Route maxDuration 60 sn; iki denemenin toplamı 46 sn ile bunun altında kalır.
const ILK_DENEME_MS = 28000;
const IKINCI_DENEME_MS = 18000;

/** OpenAI uyumlu çağrının HTTP durumunu taşıyan iç hata. Gövde saklanmaz. */
class SaglayiciHttpHatasi extends Error {
  constructor(public readonly durum: number) {
    super(`HTTP ${durum}`);
    this.name = 'SaglayiciHttpHatasi';
  }
}

/** Hatanın HTTP durumu; zaman aşımı ve ağ hatalarında undefined. */
function hataDurumu(e: unknown): number | undefined {
  if (e instanceof SaglayiciHttpHatasi) return e.durum;
  if (e instanceof ApiError) return e.status;
  return undefined;
}

// Ürün güvenlik iddiası yazmaz, sadece risk seviyesi verir. Metin önce Türkçe küçük harfe çevrilir.
const ASBEST_YOK = /asbest\s*(yok|yoktur|içermez|içermiyor|bulunmuyor|bulunmaz|bulunmamaktadır)(?!\p{L})/u;
const ASBESTSIZ = /asbestsiz/u;
// Tek başına "güvenli"/"güvenlidir"; "güvenlik", "güvenli değil/olmayan/şekilde/biçimde" sayılmaz.
const GUVENLI =
  /(?<!\p{L})güvenli(dir)?(?!\p{L})(?!\s+(bir\s+)?(değil|olma|şekilde|biçimde))/u;

/** Metin asbest yokluğu veya güvenlik hükmü iddia ediyorsa true. */
export function guvenlikIddiasiVar(metin: string): boolean {
  const kucuk = metin.toLocaleLowerCase('tr');
  return ASBEST_YOK.test(kucuk) || ASBESTSIZ.test(kucuk) || GUVENLI.test(kucuk);
}

function metinlerdeIddiaVar(deger: unknown): boolean {
  if (typeof deger === 'string') return guvenlikIddiasiVar(deger);
  if (Array.isArray(deger)) return deger.some(metinlerdeIddiaVar);
  if (deger !== null && typeof deger === 'object') return Object.values(deger).some(metinlerdeIddiaVar);
  return false;
}

interface SaglayiciIstek {
  anahtar: string;
  model: string;
  system: string;
  prompt: string;
  image?: AIGorsel;
  jsonSema: Record<string, unknown>;
  semaZorla: boolean;
  zamanAsimiMs: number;
}

async function geminiCagir(i: SaglayiciIstek): Promise<string | undefined> {
  const ai = new GoogleGenAI({ apiKey: i.anahtar });
  const yanit = await ai.models.generateContent({
    model: i.model,
    contents: [
      {
        role: 'user',
        parts: [
          { text: i.prompt },
          ...(i.image ? [{ inlineData: { mimeType: i.image.mimeType, data: i.image.data } }] : []),
        ],
      },
    ],
    config: {
      systemInstruction: sistemMetni(i),
      responseMimeType: 'application/json',
      ...(i.semaZorla ? { responseJsonSchema: i.jsonSema } : {}),
      temperature: 0.3,
      abortSignal: AbortSignal.timeout(i.zamanAsimiMs),
    },
  });
  return yanit.text;
}

const sistemMetni = (i: SaglayiciIstek) =>
  i.semaZorla ? i.system : `${i.system}\nYanıt şu JSON şemasına uymalı:\n${JSON.stringify(i.jsonSema)}`;

/** OpenAI uyumlu Chat Completions uç noktası (DeepSeek ve benzeri ağ geçitleri). */
async function openaiUyumluCagir(i: SaglayiciIstek): Promise<string | undefined> {
  const taban = process.env.AI_BASE_URL?.replace(/\/+$/, '');
  if (!taban) throw new AIError('yapilandirma', 'AI_BASE_URL tanımlı değil');

  const yanit = await fetch(`${taban}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${i.anahtar}` },
    signal: AbortSignal.timeout(i.zamanAsimiMs),
    body: JSON.stringify({
      model: i.model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: sistemMetni(i) },
        {
          role: 'user',
          content: i.image
            ? [
                { type: 'text', text: i.prompt },
                {
                  type: 'image_url',
                  image_url: { url: `data:${i.image.mimeType};base64,${i.image.data}` },
                },
              ]
            : i.prompt,
        },
      ],
      response_format: i.semaZorla
        ? { type: 'json_schema', json_schema: { name: 'yanit', schema: i.jsonSema } }
        : { type: 'json_object' },
    }),
  });
  if (!yanit.ok) throw new SaglayiciHttpHatasi(yanit.status);

  const govde: unknown = await yanit.json();
  const icerik = z
    .object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) })
    .safeParse(govde);
  return icerik.success ? icerik.data.choices[0].message.content : undefined;
}

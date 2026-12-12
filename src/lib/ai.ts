// Projenin tek AI giriş noktası. Sadece sunucuda (route handler) çalışır.
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

export type AIHataKodu = 'yapilandirma' | 'saglayici' | 'gecersiz-yanit';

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

  let metin: string | undefined;
  try {
    metin = await cagir({ anahtar, model, system, prompt, image, jsonSema, semaZorla: true });
  } catch {
    // Model şema alanını kabul etmezse şemayı talimata yazıp bir kez daha dene.
    try {
      metin = await cagir({ anahtar, model, system, prompt, image, jsonSema, semaZorla: false });
    } catch {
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
  return sonuc.data;
}

interface SaglayiciIstek {
  anahtar: string;
  model: string;
  system: string;
  prompt: string;
  image?: AIGorsel;
  jsonSema: Record<string, unknown>;
  semaZorla: boolean;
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
      abortSignal: AbortSignal.timeout(25000),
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
    signal: AbortSignal.timeout(40000),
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
  if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);

  const govde: unknown = await yanit.json();
  const icerik = z
    .object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) })
    .safeParse(govde);
  return icerik.success ? icerik.data.choices[0].message.content : undefined;
}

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

/** Sağlayıcıdan şemaya uygun JSON ister ve yanıtı zod ile doğrular. */
export async function generateStructured<T>({ system, prompt, image, schema }: Istek<T>): Promise<T> {
  const saglayici = process.env.AI_PROVIDER ?? 'gemini';
  const anahtar = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!anahtar || !model) throw new AIError('yapilandirma', 'AI_API_KEY veya AI_MODEL tanımlı değil');
  if (saglayici !== 'gemini') throw new AIError('yapilandirma', 'Desteklenmeyen AI_PROVIDER');

  const { $schema: _atla, ...jsonSema } = z.toJSONSchema(schema) as Record<string, unknown>;
  void _atla;

  let metin: string | undefined;
  try {
    metin = await geminiCagir({ anahtar, model, system, prompt, image, jsonSema, semaZorla: true });
  } catch {
    // Model şema alanını kabul etmezse şemayı talimata yazıp bir kez daha dene.
    try {
      metin = await geminiCagir({ anahtar, model, system, prompt, image, jsonSema, semaZorla: false });
    } catch {
      throw new AIError('saglayici', 'Sağlayıcı çağrısı başarısız');
    }
  }

  let ham: unknown;
  try {
    ham = JSON.parse((metin ?? '').replace(/^```(?:json)?\s*|\s*```$/g, ''));
  } catch {
    throw new AIError('gecersiz-yanit', 'Yanıt JSON değil');
  }
  const sonuc = schema.safeParse(ham);
  if (!sonuc.success) throw new AIError('gecersiz-yanit', 'Yanıt şemaya uymuyor');
  return sonuc.data;
}

interface GeminiIstek {
  anahtar: string;
  model: string;
  system: string;
  prompt: string;
  image?: AIGorsel;
  jsonSema: Record<string, unknown>;
  semaZorla: boolean;
}

async function geminiCagir(i: GeminiIstek): Promise<string | undefined> {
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
      systemInstruction: i.semaZorla
        ? i.system
        : `${i.system}\nYanıt şu JSON şemasına uymalı:\n${JSON.stringify(i.jsonSema)}`,
      responseMimeType: 'application/json',
      ...(i.semaZorla ? { responseJsonSchema: i.jsonSema } : {}),
      temperature: 0.3,
      abortSignal: AbortSignal.timeout(25000),
    },
  });
  return yanit.text;
}

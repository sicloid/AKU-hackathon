// POST /api/analyze — sahibi: YZ rolü. API anahtarı yalnızca sunucuda kalır.
import { analizEt } from "@/lib/ai/analiz";
import type { AnalizIstegi } from "@/lib/types";

export async function POST(req: Request) {
  const istek = (await req.json()) as AnalizIstegi;
  if (!istek?.modul || !istek.il) return Response.json({ hata: "modul ve il gerekli" }, { status: 400 });
  if (!istek.metin && !istek.gorseller?.length) return Response.json({ hata: "metin veya fotoğraf gerekli" }, { status: 400 });
  try {
    return Response.json(await analizEt(istek));
  } catch (e) {
    return Response.json({ hata: e instanceof Error ? e.message : "Analiz başarısız" }, { status: 502 });
  }
}

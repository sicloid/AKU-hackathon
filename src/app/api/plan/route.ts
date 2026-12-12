// POST /api/plan — sahibi: Motor rolü.
import { planla } from "@/lib/engine/index.ts";
import { DEMO_TESISLER } from "@/data/tesisler.ts";
import type { PlanIstegi, PlanYaniti } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as PlanIstegi;
  if (!Array.isArray(body?.pasaportlar)) return Response.json({ hata: "pasaportlar dizisi gerekli" }, { status: 400 });
  const sonuc: PlanYaniti = planla(body.pasaportlar, body.tesisler ?? DEMO_TESISLER);
  return Response.json(sonuc);
}

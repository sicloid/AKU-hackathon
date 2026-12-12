// ÖRNEK VE KABA VARSAYIMLAR — doğrulanmadı. Sunumdan önce kaynaklı değerlerle değiştirin.
// Moloz demosundaki TL/ton ve kg CO2/ton değerleri kg başına çevrildi. Sahibi: Motor rolü.
import type { Malzeme } from "../lib/types";

export const KATSAYILAR: Record<Malzeme, { tl_kg: number; co2_kg_kg: number }> = {
  beton: { tl_kg: 0.06, co2_kg_kg: 0.01 },
  tugla: { tl_kg: 0.04, co2_kg_kg: 0.01 },
  insaat_demiri: { tl_kg: 9, co2_kg_kg: 1.5 },
  ahsap: { tl_kg: 0.8, co2_kg_kg: 0.3 },
  cam: { tl_kg: 0.3, co2_kg_kg: 0.3 },
  kablo_bakir: { tl_kg: 150, co2_kg_kg: 3 },
  alci: { tl_kg: 0, co2_kg_kg: 0 },
  pet: { tl_kg: 2, co2_kg_kg: 1.5 },
  karisik_plastik: { tl_kg: 0, co2_kg_kg: 0 },
  karton_kagit: { tl_kg: 1, co2_kg_kg: 0.9 },
  metal_hurda: { tl_kg: 9, co2_kg_kg: 1.5 },
  tuketilebilir_gida: { tl_kg: 0, co2_kg_kg: 2.5 },
  organik_atik: { tl_kg: 0, co2_kg_kg: 0.5 },
  karisik_diger: { tl_kg: 0, co2_kg_kg: 0 },
};

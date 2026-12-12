// MOTOR — sahibi: Kaptan. Saf fonksiyonlar; YZ çağrısı yok, sayıları burası üretir.
// Bu ilk sürüm çalışır ama basittir. Geliştirme listesi en altta.
import type { AtikPasaportu, Etki, Konum, Malzeme, Plan, PlanDisi, Tesis, Transfer } from "../types";
import { KATSAYILAR } from "../../data/katsayilar.ts";

export const orta = (min: number, max: number) => Math.round((min + max) / 2);

/** Kuş uçuşu km (haversine). Gerçek yol mesafesi değildir; arayüzde böyle yazılmalı. */
export function mesafeKm(a: Konum, b: Konum): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 10) / 10;
}

interface Talep { pasaport: AtikPasaportu; malzeme: Malzeme; kg: number }

/**
 * UYGUNLUK KAPISI. Plana yalnızca "onayli" pasaport girer.
 * Asbest orta/yüksek ise karışık/diğer kısmı uzman bertarafa gider, geri kalan plana girmez.
 */
export function kapi(pasaportlar: AtikPasaportu[]): { talepler: Talep[]; plan_disi: PlanDisi[] } {
  const talepler: Talep[] = [];
  const plan_disi: PlanDisi[] = [];
  for (const p of pasaportlar) {
    const asbest = p.tehlikeler.some((t) => t.tur === "asbest" && t.seviye !== "dusuk");
    for (const k of p.kalemler) {
      const kg = orta(k.kg_min, k.kg_max);
      if (p.uygunluk !== "onayli") {
        plan_disi.push({ pasaport_id: p.id, malzeme: k.malzeme, kg, neden: p.uygunluk === "reddedildi" ? "reddedildi" : "inceleme_bekliyor" });
      } else if (asbest && k.malzeme !== "karisik_diger") {
        plan_disi.push({ pasaport_id: p.id, malzeme: k.malzeme, kg, neden: "tehlike_uzman_gerekli" });
      } else {
        talepler.push({ pasaport: p, malzeme: k.malzeme, kg });
      }
    }
  }
  return { talepler, plan_disi };
}

/** Eşleştirme: her malzeme, kapasitesi olan en yakın uygun tesise gider; dolarsa bir sonrakine. */
export function dagit(talepler: Talep[], tesisler: Tesis[]): Plan {
  const kalan = new Map<string, number>(); // tesis_id|malzeme -> kalan kapasite
  for (const t of tesisler) for (const k of t.kabul) kalan.set(`${t.id}|${k.malzeme}`, k.kapasite_kg);
  const transferler: Transfer[] = [];
  const plan_disi: PlanDisi[] = [];
  for (const talep of talepler) {
    const adaylar = tesisler
      .filter((t) => t.kabul.some((k) => k.malzeme === talep.malzeme))
      .sort((x, y) => mesafeKm(talep.pasaport.konum, x.konum) - mesafeKm(talep.pasaport.konum, y.konum));
    if (!adaylar.length) {
      plan_disi.push({ pasaport_id: talep.pasaport.id, malzeme: talep.malzeme, kg: talep.kg, neden: "uygun_tesis_yok" });
      continue;
    }
    let ihtiyac = talep.kg;
    for (const t of adaylar) {
      const key = `${t.id}|${talep.malzeme}`;
      const al = Math.min(ihtiyac, kalan.get(key) ?? 0);
      if (al <= 0) continue;
      kalan.set(key, (kalan.get(key) ?? 0) - al);
      transferler.push({ pasaport_id: talep.pasaport.id, tesis_id: t.id, malzeme: talep.malzeme, kg: al, mesafe_km: mesafeKm(talep.pasaport.konum, t.konum) });
      ihtiyac -= al;
      if (ihtiyac === 0) break;
    }
    if (ihtiyac > 0) plan_disi.push({ pasaport_id: talep.pasaport.id, malzeme: talep.malzeme, kg: ihtiyac, neden: "kapasite_yetersiz" });
  }
  return { transferler, plan_disi };
}

export function etki(plan: Plan, kapiDisi: PlanDisi[]): Etki {
  const planlanan_kg = plan.transferler.reduce((s, t) => s + t.kg, 0);
  return {
    planlanan_kg,
    plan_disi_kg: [...kapiDisi, ...plan.plan_disi].reduce((s, x) => s + x.kg, 0),
    deger_tl: Math.round(plan.transferler.reduce((s, t) => s + t.kg * KATSAYILAR[t.malzeme].tl_kg, 0)),
    co2_kg: Math.round(plan.transferler.reduce((s, t) => s + t.kg * KATSAYILAR[t.malzeme].co2_kg_kg, 0)),
  };
}

/** Tek çağrıda tüm hat: kapı -> eşleştirme -> etki. /api/plan bunu kullanır. */
export function planla(pasaportlar: AtikPasaportu[], tesisler: Tesis[]) {
  const { talepler, plan_disi } = kapi(pasaportlar);
  const plan = dagit(talepler, tesisler);
  plan.plan_disi.unshift(...plan_disi);
  return { plan, etki: etki(plan, []) };
}

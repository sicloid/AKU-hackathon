// YZ ÇEKİRDEĞİ — sahibi: YZ rolü (feat/yz). YZ okur ve tahmin eder; hesabı motor yapar.
import { MALZEMELER, type AnalizIstegi, type AtikKalemi, type AtikPasaportu, type Malzeme, type Seviye, type Tehlike } from "../types";
import { ORNEKLER } from "../../data/ornekler";
import { kullaniciIstemi, sistemIstemi } from "./istemler";

const IL_KONUM: Record<string, { lat: number; lng: number }> = {
  Hatay: { lat: 36.2, lng: 36.16 }, Adana: { lat: 36.99, lng: 35.32 }, Karabük: { lat: 41.2, lng: 32.62 },
  "Kahramanmaraş": { lat: 37.58, lng: 36.93 }, Osmaniye: { lat: 37.07, lng: 36.25 }, Mersin: { lat: 36.81, lng: 34.64 },
};

const seviye = (x: unknown, varsayilan: Seviye): Seviye => (x === "dusuk" || x === "orta" || x === "yuksek" ? x : varsayilan);
const sayi = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? x : 0);

/** YZ'den gelen ham JSON'u sözleşmeye uyar hâle getirir. Bozuk alanı uydurmaz, güvenli varsayılana çeker. */
export function normalize(ham: unknown, istek: AnalizIstegi): AtikPasaportu {
  const o = (ham && typeof ham === "object" ? ham : {}) as Record<string, unknown>;
  const kalemler: AtikKalemi[] = (Array.isArray(o.kalemler) ? o.kalemler : []).map((k: Record<string, unknown>) => {
    const malzeme = (MALZEMELER as readonly string[]).includes(k.malzeme as string) ? (k.malzeme as Malzeme) : "karisik_diger";
    let kg_min = sayi(k.kg_min), kg_max = sayi(k.kg_max);
    if (kg_min > kg_max) [kg_min, kg_max] = [kg_max, kg_min];
    return { malzeme, oran: Math.min(100, sayi(k.oran)), kg_min, kg_max, oneri: typeof k.oneri === "string" ? k.oneri : undefined };
  });
  const tehlikeler: Tehlike[] = (Array.isArray(o.tehlikeler) ? o.tehlikeler : []).map((t: Record<string, unknown>) => ({
    tur: (["asbest", "agir_metal", "kirli_balya", "gida_guvenligi"].includes(t.tur as string) ? t.tur : "diger") as Tehlike["tur"],
    seviye: seviye(t.seviye, "orta"),
    gerekce: typeof t.gerekce === "string" ? t.gerekce : "",
  }));
  const konum = IL_KONUM[istek.il] ?? IL_KONUM.Karabük;
  return {
    id: `p-${Date.now().toString(36)}`,
    modul: istek.modul,
    baslik: typeof o.baslik === "string" ? o.baslik : `${istek.il} ${istek.modul}`,
    ham_aciklama: istek.metin ?? "fotoğraf",
    konum: { il: istek.il, ...konum },
    mense_ulke: istek.mense_ulke ?? null,
    kalemler,
    tehlikeler,
    uygunluk: "inceleme", // her zaman insan onayı bekler
    guven: seviye(o.guven, "dusuk"),
    veri_kaynagi: "yz_tahmini",
    yz_notlari: Array.isArray(o.notlar) ? o.notlar.filter((n): n is string => typeof n === "string") : [],
  };
}

/** Ortam değişkenleri yoksa örnek döner; böylece herkes anahtarsız geliştirebilir. */
export async function analizEt(istek: AnalizIstegi): Promise<{ pasaport: AtikPasaportu; kaynak: "yz" | "ornek" }> {
  const gorselli = !!istek.gorseller?.length;
  const base = gorselli ? process.env.AI_GORSEL_BASE_URL || process.env.AI_BASE_URL : process.env.AI_BASE_URL;
  const key = gorselli ? process.env.AI_GORSEL_API_KEY || process.env.AI_API_KEY : process.env.AI_API_KEY;
  const model = gorselli ? process.env.AI_GORSEL_MODEL : process.env.AI_METIN_MODEL;
  if (!base || !key || !model) return { pasaport: { ...ORNEKLER[istek.modul], konum: ORNEKLER[istek.modul].konum }, kaynak: "ornek" };

  const content = gorselli
    ? [{ type: "text", text: kullaniciIstemi(istek) }, ...istek.gorseller!.slice(0, 3).map((url) => ({ type: "image_url", image_url: { url } }))]
    : kullaniciIstemi(istek);

  const res = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: sistemIstemi(istek.modul) }, { role: "user", content }],
    }),
  });
  if (!res.ok) throw new Error(`YZ servisi ${res.status} döndü`);
  const data = await res.json();
  const metin: string = data?.choices?.[0]?.message?.content ?? "{}";
  const json = JSON.parse(metin.replace(/^```(json)?|```$/g, "").trim());
  return { pasaport: normalize(json, istek), kaynak: "yz" };
}

// GELİŞTİRME LİSTESİ (YZ rolü):
// 1. Görsel okuyan modeli seç ve .env.local'e yaz (DeepSeek metin içindir; görseli büyük olasılıkla okumaz).
// 2. 20-30 etiketli örnekle doğruluk ölç: scripts/olcum.ts -> malzeme doğruluğu, tehlike yakalama oranı.
// 3. Ölçü (en-boy-yükseklik) girilirse tonajı ölçüden hesaplat.
// 4. Moloz demosundaki istem ve normalize kurallarını buraya taşı.

"use client";
// ORTAK MODÜL EKRANI — sahibi: Arayüz rolü (feat/arayuz).
// Akış: girdi -> /api/analyze -> pasaport (insan onayı) -> /api/plan -> iki plan + etki.
import { useState } from "react";
import type { AtikPasaportu, Modul, PlanYaniti } from "@/lib/types";

const ILLER = ["Hatay", "Kahramanmaraş", "Osmaniye", "Adana", "Mersin", "Karabük"];
const VARSAYILAN_IL: Record<Modul, string> = { moloz: "Hatay", ithal: "Adana", gida: "Karabük" };

async function kucult(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * s);
  c.height = Math.round(img.height * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.8);
}

export default function ModulEkrani({ modul, ornekMetin }: { modul: Modul; ornekMetin: string }) {
  const [metin, setMetin] = useState("");
  const [il, setIl] = useState(VARSAYILAN_IL[modul]);
  const [gorseller, setGorseller] = useState<string[]>([]);
  const [pasaport, setPasaport] = useState<AtikPasaportu | null>(null);
  const [kaynak, setKaynak] = useState<string>("");
  const [plan, setPlan] = useState<PlanYaniti | null>(null);
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState("");

  async function analiz(m = metin) {
    setBekliyor(true); setHata(""); setPlan(null);
    try {
      const r = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ modul, il, metin: m || undefined, gorseller }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.hata);
      setPasaport(j.pasaport); setKaynak(j.kaynak);
    } catch (e) { setHata(e instanceof Error ? e.message : "Hata"); } finally { setBekliyor(false); }
  }

  async function planOlustur() {
    if (!pasaport) return;
    const r = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pasaportlar: [pasaport] }) });
    setPlan(await r.json());
  }

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 rounded-lg border p-4">
        <textarea className="min-h-24 rounded border p-2 text-base" placeholder={ornekMetin} value={metin} onChange={(e) => setMetin(e.target.value)} />
        <div className="flex flex-wrap items-center gap-3">
          <select className="rounded border p-2" value={il} onChange={(e) => setIl(e.target.value)}>{ILLER.map((x) => <option key={x}>{x}</option>)}</select>
          <input type="file" accept="image/*" multiple onChange={async (e) => setGorseller(await Promise.all([...(e.target.files ?? [])].slice(0, 3).map(kucult)))} />
          <button className="rounded bg-black px-4 py-2 text-white disabled:opacity-50" disabled={bekliyor || (!metin && !gorseller.length)} onClick={() => analiz()}>{bekliyor ? "Analiz ediliyor…" : "Analiz et"}</button>
          <button className="rounded border px-4 py-2" onClick={() => { setMetin(ornekMetin); analiz(ornekMetin); }}>Örnekle dene</button>
        </div>
        {hata && <p className="text-red-600">{hata}</p>}
      </section>

      {pasaport && (
        <section className="grid gap-3 rounded-lg border p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-bold">{pasaport.baslik}</h2>
            <span className="text-sm opacity-70">Kaynak: {kaynak === "ornek" ? "örnek veri (YZ anahtarı yok)" : "YZ tahmini"} · güven {pasaport.guven}</span>
          </div>
          {pasaport.tehlikeler.filter((t) => t.seviye !== "dusuk").map((t, i) => (
            <p key={i} className="rounded bg-red-600 p-3 text-white">Dokunmadan önce uzman çağırın: {t.tur} riski ({t.seviye}). {t.gerekce}</p>
          ))}
          <table className="w-full text-left text-sm">
            <thead><tr><th>Malzeme</th><th>Oran</th><th>kg (min–maks)</th><th>Öneri</th></tr></thead>
            <tbody>{pasaport.kalemler.map((k, i) => <tr key={i} className="border-t"><td>{k.malzeme}</td><td>{k.oran ?? "–"}%</td><td>{k.kg_min.toLocaleString("tr")}–{k.kg_max.toLocaleString("tr")}</td><td>{k.oneri ?? ""}</td></tr>)}</tbody>
          </table>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={pasaport.uygunluk === "onayli"} onChange={(e) => { setPasaport({ ...pasaport, uygunluk: e.target.checked ? "onayli" : "inceleme" }); setPlan(null); }} />
            Yetkili kişi olarak uygunluğu onaylıyorum (YZ onay vermez)
          </label>
          <button className="w-fit rounded bg-black px-4 py-2 text-white" onClick={planOlustur}>Plan oluştur</button>
        </section>
      )}

      {plan && (
        <section className="grid gap-3 rounded-lg border p-4">
          <h2 className="text-xl font-bold">Transfer planı</h2>
          <p>Sıra yöntemi: <b>{plan.sira.ton_km}</b> ton-km · Önerilen: <b>{plan.optimize.ton_km}</b> ton-km (kuş uçuşu, temsili)</p>
          <p>Planlanan: <b>{(plan.etki.planlanan_kg / 1000).toFixed(1)} t</b> · Değer: <b>{plan.etki.deger_tl.toLocaleString("tr")} TL</b> · Önlenen CO₂: <b>{(plan.etki.co2_kg / 1000).toFixed(1)} t</b> (örnek katsayılar)</p>
          <table className="w-full text-left text-sm">
            <thead><tr><th>Malzeme</th><th>Tesis</th><th>kg</th><th>km</th></tr></thead>
            <tbody>{plan.optimize.transferler.map((t, i) => <tr key={i} className="border-t"><td>{t.malzeme}</td><td>{t.tesis_id}</td><td>{t.kg.toLocaleString("tr")}</td><td>{t.mesafe_km}</td></tr>)}</tbody>
          </table>
          {plan.optimize.plan_disi.length > 0 && (
            <ul className="text-sm">{plan.optimize.plan_disi.map((x, i) => <li key={i}>Plan dışı: {x.malzeme} {x.kg.toLocaleString("tr")} kg — {x.neden}</li>)}</ul>
          )}
        </section>
      )}
    </div>
  );
}

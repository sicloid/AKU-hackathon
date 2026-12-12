// SENTETİK DEMO VERİSİ — gerçek tesis değildir. Sahibi: Motor rolü.
import type { Tesis } from "../lib/types";

const k = (il: string, lat: number, lng: number) => ({ il, lat, lng });

export const DEMO_TESISLER: Tesis[] = [
  // Hatay çevresi — moloz
  { id: "t-agrega-a", ad: "Demo Kırıcı Tesis A", tur: "agrega_kirici", konum: k("Hatay", 36.22, 36.16), kabul: [{ malzeme: "beton", kapasite_kg: 40000 }, { malzeme: "tugla", kapasite_kg: 15000 }], veri_kaynagi: "sentetik" },
  { id: "t-agrega-b", ad: "Demo Kırıcı Tesis B", tur: "agrega_kirici", konum: k("Osmaniye", 37.07, 36.25), kabul: [{ malzeme: "beton", kapasite_kg: 30000 }, { malzeme: "tugla", kapasite_kg: 20000 }], veri_kaynagi: "sentetik" },
  { id: "t-metal-a", ad: "Demo Hurda Alıcı A", tur: "metal_hurda", konum: k("İskenderun", 36.59, 36.17), kabul: [{ malzeme: "insaat_demiri", kapasite_kg: 20000 }, { malzeme: "kablo_bakir", kapasite_kg: 2000 }, { malzeme: "metal_hurda", kapasite_kg: 20000 }], veri_kaynagi: "sentetik" },
  { id: "t-ahsap-a", ad: "Demo Ahşap Değerlendirme A", tur: "ahsap_degerlendirme", konum: k("Hatay", 36.40, 36.35), kabul: [{ malzeme: "ahsap", kapasite_kg: 8000 }], veri_kaynagi: "sentetik" },
  { id: "t-uzman", ad: "Demo Lisanslı Bertaraf (uzman)", tur: "uzman_bertaraf", konum: k("Adana", 37.00, 35.32), kabul: [{ malzeme: "karisik_diger", kapasite_kg: 100000 }], veri_kaynagi: "sentetik" },
  // Adana çevresi — ithal / endüstriyel
  { id: "t-plastik-a", ad: "Demo Plastik Geri Dönüşüm A", tur: "plastik_geri_donusum", konum: k("Adana", 36.99, 35.33), kabul: [{ malzeme: "pet", kapasite_kg: 25000 }], veri_kaynagi: "sentetik" },
  { id: "t-plastik-b", ad: "Demo Plastik Geri Dönüşüm B", tur: "plastik_geri_donusum", konum: k("Mersin", 36.81, 34.64), kabul: [{ malzeme: "pet", kapasite_kg: 15000 }], veri_kaynagi: "sentetik" },
  { id: "t-kagit-a", ad: "Demo Kâğıt Geri Dönüşüm A", tur: "kagit_geri_donusum", konum: k("Adana", 37.02, 35.28), kabul: [{ malzeme: "karton_kagit", kapasite_kg: 30000 }], veri_kaynagi: "sentetik" },
  // Karabük çevresi — gıda / organik (kampüs)
  { id: "t-yardim-a", ad: "Demo Yardım Kuruluşu A", tur: "yardim_kurulusu", konum: k("Karabük", 41.20, 32.63), kabul: [{ malzeme: "tuketilebilir_gida", kapasite_kg: 60 }], veri_kaynagi: "sentetik" },
  { id: "t-yardim-b", ad: "Demo Yardım Kuruluşu B", tur: "yardim_kurulusu", konum: k("Safranbolu", 41.25, 32.69), kabul: [{ malzeme: "tuketilebilir_gida", kapasite_kg: 40 }], veri_kaynagi: "sentetik" },
  { id: "t-kompost-a", ad: "Demo Kompost/Biyogaz A", tur: "kompost_biyogaz", konum: k("Karabük", 41.18, 32.60), kabul: [{ malzeme: "organik_atik", kapasite_kg: 500 }], veri_kaynagi: "sentetik" },
];

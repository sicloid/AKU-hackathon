// ORTAK SÖZLEŞME — yalnızca kaptan değiştirir.
// Değişiklik gerekiyorsa PR açma, kaptana yaz; herkesin kodu buna bağlı.

/** Ürünün üç modülü. Moloz ana hikâye, diğer ikisi aynı motorun farklı kullanımı. */
export type Modul = "moloz" | "ithal" | "gida";

/** Sabit malzeme sınıfları. YZ yalnızca bunlardan birini döndürebilir. */
export const MALZEMELER = [
  // moloz
  "beton", "tugla", "insaat_demiri", "ahsap", "cam", "kablo_bakir", "alci",
  // ithal / endüstriyel
  "pet", "karisik_plastik", "karton_kagit", "metal_hurda",
  // gıda / organik
  "tuketilebilir_gida", "organik_atik",
  // her modülde
  "karisik_diger",
] as const;
export type Malzeme = (typeof MALZEMELER)[number];

export type Seviye = "dusuk" | "orta" | "yuksek";

/** Uygunluk kapısı: yalnızca "onayli" olan plana girer. Onayı insan verir, YZ vermez. */
export type Uygunluk = "inceleme" | "onayli" | "reddedildi";

/** Her sayının nereden geldiği ekranda görünmeli. */
export type VeriKaynagi = "gercek" | "sentetik" | "yz_tahmini";

export interface Konum {
  il: string;
  lat: number;
  lng: number;
}

/** Bir atık partisindeki tek bir malzeme. Miktar her zaman aralık (kg). */
export interface AtikKalemi {
  malzeme: Malzeme;
  oran?: number; // yüzde, 0-100
  kg_min: number;
  kg_max: number;
  oneri?: string; // "kırılıp yol alt temeli agregası" gibi
}

export interface Tehlike {
  tur: "asbest" | "agir_metal" | "kirli_balya" | "gida_guvenligi" | "diger";
  seviye: Seviye;
  gerekce: string;
}

/** Dijital atık pasaportu: YZ çıkarımının sonucu, motorun girdisi. */
export interface AtikPasaportu {
  id: string;
  modul: Modul;
  baslik: string;
  ham_aciklama: string; // kullanıcının yazdığı metin veya "fotoğraf"
  konum: Konum;
  mense_ulke?: string | null; // ithal modülü için
  kalemler: AtikKalemi[];
  tehlikeler: Tehlike[];
  uygunluk: Uygunluk;
  guven: Seviye;
  veri_kaynagi: VeriKaynagi;
  yz_notlari: string[];
}

/** POST /api/analyze girdisi */
export interface AnalizIstegi {
  modul: Modul;
  metin?: string;
  gorseller?: string[]; // data URL (image/jpeg), en fazla 3
  il: string;
  bina_yasi?: "1980_oncesi" | "1980_2000" | "2000_sonrasi" | "bilinmiyor";
  mense_ulke?: string;
}

export type TesisTuru =
  | "agrega_kirici"
  | "metal_hurda"
  | "ahsap_degerlendirme"
  | "plastik_geri_donusum"
  | "kagit_geri_donusum"
  | "yardim_kurulusu"
  | "kompost_biyogaz"
  | "uzman_bertaraf";

export interface KabulKurali {
  malzeme: Malzeme;
  kapasite_kg: number;
}

/** Tesis veya alıcı. Gerçek görünmesin: "Demo Tesis A" gibi adlar kullanılır. */
export interface Tesis {
  id: string;
  ad: string;
  tur: TesisTuru;
  konum: Konum;
  kabul: KabulKurali[];
  veri_kaynagi: VeriKaynagi;
}

export interface Transfer {
  pasaport_id: string;
  tesis_id: string;
  malzeme: Malzeme;
  kg: number;
  mesafe_km: number;
}

export interface PlanDisi {
  pasaport_id: string;
  malzeme: Malzeme;
  kg: number;
  neden: "inceleme_bekliyor" | "reddedildi" | "tehlike_uzman_gerekli" | "uygun_tesis_yok" | "kapasite_yetersiz";
}

export interface Plan {
  yontem: "sira" | "optimize";
  transferler: Transfer[];
  plan_disi: PlanDisi[];
  ton_km: number;
}

export interface Etki {
  planlanan_kg: number;
  plan_disi_kg: number;
  deger_tl: number;
  co2_kg: number;
}

/** POST /api/plan girdisi ve çıktısı */
export interface PlanIstegi {
  pasaportlar: AtikPasaportu[];
  tesisler?: Tesis[]; // verilmezse demo tesisler
}
export interface PlanYaniti {
  sira: Plan;
  optimize: Plan;
  etki: Etki;
}

// İSTEMLER — sahibi: Mert. Ortak çıktı şeması burada; modül uzmanları uzmanlar/ klasöründe.
import { MALZEMELER, type AnalizIstegi } from "../types";
import { MOLOZ_UZMANI } from "./uzmanlar/moloz";
import { ITHAL_UZMANI } from "./uzmanlar/ithal";
import { GIDA_UZMANI } from "./uzmanlar/gida";

const ORTAK = `
Yalnızca JSON döndür. Şema:
{"baslik": string, "kalemler":[{"malzeme": string, "oran": number, "kg_min": number, "kg_max": number, "oneri": string}],
 "tehlikeler":[{"tur":"asbest|agir_metal|kirli_balya|gida_guvenligi|diger","seviye":"dusuk|orta|yuksek","gerekce": string}],
 "guven":"dusuk|orta|yuksek", "notlar":[string]}
Kurallar:
- "malzeme" yalnızca şunlardan biri olabilir: ${MALZEMELER.join(", ")}. Emin değilsen "karisik_diger".
- Miktarları kilogram cinsinden ARALIK olarak ver. Bilmiyorsan aralığı geniş tut ve notlara yaz.
- Belgede/görüntüde olmayan bir şeyi uydurma; emin olmadığını notlara yaz.
- Güvenlik kararı verme: "güvenli", "asbest yok", "yenilebilir" deme; yalnızca risk seviyesi ver.`;

const UZMAN: Record<AnalizIstegi["modul"], string> = {
  moloz: MOLOZ_UZMANI,
  ithal: ITHAL_UZMANI,
  gida: GIDA_UZMANI,
};

export function sistemIstemi(modul: AnalizIstegi["modul"]) {
  return `${UZMAN[modul]}\n${ORTAK}`;
}

export function kullaniciIstemi(i: AnalizIstegi) {
  return [
    `İl: ${i.il}`,
    i.bina_yasi ? `Bina yaşı: ${i.bina_yasi}` : "",
    i.mense_ulke ? `Menşe / beyan edilen ülke: ${i.mense_ulke}` : "",
    i.metin ? `Açıklama: ${i.metin}` : "",
    i.gorseller?.length ? `${i.gorseller.length} fotoğraf ekte.` : "",
  ].filter(Boolean).join("\n");
}

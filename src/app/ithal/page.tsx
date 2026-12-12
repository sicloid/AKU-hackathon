// Sahibi: Arayüz rolü. Modüle özel ekran gerekirse buraya eklenir; ortak akış ModulEkrani'nda.
import ModulEkrani from "@/components/ModulEkrani";

export default function Sayfa() {
  return (
    <div className="grid gap-4 py-6">
      <h1 className="text-3xl font-bold">İthal atık</h1>
      <ModulEkrani modul="ithal" ornekMetin="Beyanı ve balyayı tarif edin. Örn: Almanya menşeli 30 ton temiz PET şişe balyası beyan edildi, fotoğrafta film ve karışık plastik görünüyor" />
    </div>
  );
}

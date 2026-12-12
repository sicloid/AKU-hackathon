// Sahibi: Arayüz rolü. Modüle özel ekran gerekirse buraya eklenir; ortak akış ModulEkrani'nda.
import ModulEkrani from "@/components/ModulEkrani";

export default function Sayfa() {
  return (
    <div className="grid gap-4 py-6">
      <h1 className="text-3xl font-bold">Moloz</h1>
      <ModulEkrani modul="moloz" ornekMetin="Yıkıntı fotoğrafı yükleyin veya tarif edin. Örn: 1975 yapımı 4 katlı betonarme bina, yığın yaklaşık 10x8x3 m, demir ve kablolar görünüyor" />
    </div>
  );
}

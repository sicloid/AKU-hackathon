'use client';

import { useEffect, useRef } from 'react';
import { KOMPOST_YOGUNLUGU } from '@/app/simulasyon/model';
import { Kart, OranSatiri, sayi } from '@/components/ui';
import { KOMPOST_ORNEGI, KOMPOST_VARSAYIMLARI, type KompostSonuc } from '@/lib/schemas';
import { gerekliToplamaGunu, gunMetni, ilkKompostDozu, kompostIhtiyaciTon, kompostKatmanCm, katmanSayisi, useTarla, yilSayisi } from './tarla';
import { SonucAlani, useAI } from './useAI';

const aralik = ([alt, ust]: [number, number]) =>
  [alt, ust].map((deger) => sayi(deger, ust < 1 ? 2 : ust < 10 ? 1 : 0)).join(' – ');

export default function KompostSekmesi() {
  const { tarla, kompostKaydet } = useTarla();
  const { durum, calistir, tekrar } = useAI<KompostSonuc>('/api/ai/kompost', 'kompost');
  const mesgul = durum.tur === 'yukleniyor';
  const otomatikCalisti = useRef(false);
  // Doz ve ihtiyaç toprak ölçümünden gelir (Toprak adımı tarlaya yazınca burada görünür).
  const ihtiyac = kompostIhtiyaciTon(tarla);
  const ilkDoz = ilkKompostDozu(tarla) ?? undefined;
  const dozTonDonum = ilkDoz !== undefined && ilkDoz > 0 ? ilkDoz : undefined;
  const katman = kompostKatmanCm(tarla);

  const gonder = async () => {
    const sonuc = await calistir({ ornek: true, dozTonDonum });
    if (sonuc) kompostKaydet(sonuc);
  };

  // Yeniden deneme de ilk gönderim gibi sonucu tarlaya yazar.
  const tekrarDene = async () => {
    const sonuc = await tekrar();
    if (sonuc) kompostKaydet(sonuc);
  };

  // "Örnek tarlayla başla": ilk ölçüm var ve plan yoksa örnek bir kez kendiliğinden çalışır (plan gelince bayrak sıfırlanır).
  useEffect(() => {
    if (tarla.kompost) {
      otomatikCalisti.current = false;
      return;
    }
    if (!tarla.otomatik || tarla.olcumler.length === 0 || otomatikCalisti.current) return;
    otomatikCalisti.current = true;
    void gonder();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnızca otomatik/ölçüm/plan değişince tetiklenir
  }, [tarla.otomatik, tarla.olcumler.length, tarla.kompost]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Kart className="self-start">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-semibold">Yemekhane artığı</h3>
            <p className="text-sm text-aku-ink/70">
              Toprak ölçümü bitince bu adım kendiliğinden çalışır: örnek yemekhane artığı değerleriyle
              ({KOMPOST_VARSAYIMLARI.ornekYemekhane} yemekhane, günde toplam{' '}
              {sayi(KOMPOST_ORNEGI.gunlukKg)} kg) karışım ve süre modele hesaplatılır, doz toprak ölçümünden gelir.
            </p>
            <p className="text-sm text-aku-ink/70">
              {ihtiyac !== null ? (
                <>
                  Bu tarlanın ihtiyacı:{' '}
                  <span className="font-mono tabular-nums">{sayi(ihtiyac)}</span> ton (Toprak
                  Sağlığı&apos;ndan).
                </>
              ) : (
                'Kompost dozu toprak ölçümünden gelir; Toprak adımında ölçüm yapınca bu tarlanın ihtiyacı burada görünür.'
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={mesgul}
            onClick={() => void gonder()}
            className="cursor-pointer self-start rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Örnek veriyle çalıştır
          </button>
        </div>
      </Kart>

      <SonucAlani
        adimlar={['Atık bilgisi gönderildi', 'Karışım, miktar ve süre hesaplanıyor']}
        durum={durum}
        tekrar={tekrarDene}
        ipucu="Henüz plan yok. Örnek veriyle çalıştır."
        kaynak={durum.tur === 'sonuc' && durum.veri.kaynak === 'kayitli' ? 'kayitli' : 'yz'}
      >
        {(v) => {
          const gun = gerekliToplamaGunu({ ...tarla, kompost: v });
          const doz = v.girdi.dozTonDonum;
          return (
            <div className="flex flex-col gap-6">
              <p className="text-sm text-aku-ink/75">
                Girdi: günde toplam{' '}
                <span className="font-mono tabular-nums">
                  {sayi(v.girdi.gunlukKg, Number.isInteger(v.girdi.gunlukKg) ? 0 : 2)}
                </span>{' '}
                kg
                {v.girdi.gunlukKg === KOMPOST_ORNEGI.gunlukKg &&
                  ` (${KOMPOST_VARSAYIMLARI.ornekYemekhane} yemekhane × ${sayi(KOMPOST_VARSAYIMLARI.yemekhaneBasinaKg)} kg)`}
                , ayda <span className="font-mono tabular-nums">{v.girdi.toplamaGunu}</span> toplama günü.
              </p>
              {v.kaynak === 'kayitli' && (
                <p className="text-sm text-aku-soil">
                  Model yanıt vermedi; karışım ve süre kayıtlı örnekten alındı, miktar ve alan senin girdinden hesaplandı.
                </p>
              )}
              {ihtiyac !== null && katman !== null && ilkDoz !== undefined && (
                <div className="flex flex-col gap-1 rounded-xl bg-aku-green/10 p-4">
                  <h3 className="font-semibold">Bu tarlaya serilecek kompost</h3>
                  <p>
                    <span className="font-mono text-2xl font-semibold tabular-nums">{sayi(ihtiyac)}</span>{' '}
                    ton, yaklaşık{' '}
                    <span className="font-mono text-2xl font-semibold tabular-nums">{katmanSayisi(katman)}</span>{' '}
                    cm kalınlığında
                  </p>
                  <p className="text-xs text-aku-ink/70">
                    {sayi(ilkDoz, 1)} ton/dönüm × {sayi(tarla.alanDonum)} dönüm = {sayi(ihtiyac)} ton; kalınlık, kompostun
                    yaklaşık {sayi(KOMPOST_YOGUNLUGU)} kg/m³ yoğunluğuyla (örnek değer) hesaplanır.
                  </p>
                </div>
              )}
              <dl className="flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Aylık kompost</dt>
                  <dd>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {v.aylikKompostAraligiKg.map((kg) => sayi(kg / 1000, 1)).join(' – ')}
                    </span>{' '}
                    ton
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Uygulanabilecek alan</dt>
                  <dd>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {aralik(v.alanAraligiDonumAylik)}
                    </span>{' '}
                    dönüm
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Olgunlaşma</dt>
                  <dd>
                    <span className="font-mono tabular-nums">{sayi(v.sureGun)}</span> gün (yaklaşık{' '}
                    <span className="font-mono tabular-nums">{sayi(v.sureGun / 7, 1)}</span> hafta)
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Karışım verimi</dt>
                  <dd>
                    <span className="font-mono tabular-nums">{sayi(v.verimlilikSkoru)}</span> / 100
                  </dd>
                </div>
                {gun !== null && ihtiyac !== null && (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <dt>Tarlanın ihtiyacı için gereken toplama</dt>
                      <dd>
                        <span className="font-mono tabular-nums">{gunMetni(gun)}</span>
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <dt>Kompost hazır</dt>
                      <dd>
                        <span className="font-mono tabular-nums">{sayi(gun + v.sureGun)}</span>. gün
                        {gun + v.sureGun >= 365 && ` (yaklaşık ${yilSayisi((gun + v.sureGun) / 7)} yıl)`}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
              {gun === null && (
                <p className="text-sm text-aku-ink/70">
                  Tarlanın ihtiyacı ve hazır olma günü, Toprak adımında ölçüm yapılınca hesaplanır.
                </p>
              )}
              <p className="text-xs leading-relaxed text-aku-ink/70">
                Hesap: atığın %{KOMPOST_VARSAYIMLARI.donusumOrani.join('–')}&apos;ı komposta döner; dönüme{' '}
                {doz ? `${sayi(doz, 1)} ton (toprak ölçümünün önerisi)` : KOMPOST_VARSAYIMLARI.dozKgDonum.map((kg) => kg / 1000).join('–') + ' ton'}{' '}
                uygulanır. Araziye uygulamadan önce toprak ve kompost analizi yapılır.
              </p>
              <div className="flex flex-col gap-4">
                <h3 className="font-semibold">Başlangıç karışımı</h3>
                {v.karisim.map((k, i) => (
                  <OranSatiri
                    key={`${i}-${k.bilesen}`}
                    ad={k.bilesen}
                    deger={`%${sayi(k.oran)}`}
                    oran={k.oran}
                    ton="toprak"
                  />
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Öneriler</h3>
                <ul className="list-disc pl-5 text-sm marker:text-aku-ink/40">
                  {v.oneriler.map((o, i) => (
                    <li key={`${i}-${o}`}>{o}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        }}
      </SonucAlani>
    </div>
  );
}

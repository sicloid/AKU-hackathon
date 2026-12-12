'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

interface DonusumProps {
  /** Filmin üstünde sabit duran içerik: başlık ve eylem. */
  children: ReactNode;
  /** Film dönerken sırayla değişen kısa cümleler. */
  asamalar: string[];
  /** Aşamaların başladığı film oranları (0–1), ilk aşama hariç. Klipteki anlara göre ayarlanır. */
  esikler: number[];
}

/**
 * Açılış sahnesi: dönüşüm filmi sessizce, kendi kendine ve sürekli döner.
 * Alttaki cümle ve çizgiler filmin o anki aşamasını gösterir. Sayfadaki tek hareketli an budur.
 * Az hareket tercih edenlerde film oynamaz; kapak görseli kalır.
 */
export function Donusum({ children, asamalar, esikler }: DonusumProps) {
  const film = useRef<HTMLVideoElement>(null);
  const [asama, setAsama] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    const guncelle = () => {
      if (!v.duration) return;
      const oran = v.currentTime / v.duration;
      setAsama(esikler.filter((e) => oran >= e).length);
    };
    const basladi = () => setOynuyor(true);
    const durdu = () => setOynuyor(false);
    v.addEventListener('timeupdate', guncelle);
    v.addEventListener('play', basladi);
    v.addEventListener('pause', durdu);
    // Az hareket tercih edenlerde film kendiliğinden başlamaz; düğmeyle oynatılabilir.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.pause();
    else void v.play().catch(() => {});
    return () => {
      v.removeEventListener('timeupdate', guncelle);
      v.removeEventListener('play', basladi);
      v.removeEventListener('pause', durdu);
    };
  }, [esikler]);

  return (
    <section className="relative flex h-svh min-h-[40rem] flex-col justify-end overflow-hidden bg-aku-ink text-white">
      <video
        ref={film}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/film/poster.jpg"
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/film/donusum.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-linear-to-t from-aku-ink/90 via-aku-ink/30 to-aku-ink/40" />

      <div className="relative flex flex-col gap-8 px-6 pb-8 md:px-12 md:pb-10">
        {children}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <p aria-live="off" className="text-lg font-medium text-white/85 md:text-xl">
              {asamalar[asama]}
            </p>
            <button
              type="button"
              onClick={() => {
                const v = film.current;
                if (!v) return;
                if (v.paused) void v.play().catch(() => {});
                else v.pause();
              }}
              className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium text-white/85 underline-offset-4 hover:underline"
            >
              {oynuyor ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {oynuyor ? 'Filmi durdur' : 'Filmi oynat'}
            </button>
          </div>
          <ol aria-hidden className="flex gap-2">
            {asamalar.map((a, i) => (
              <li
                key={a}
                className={`h-0.5 flex-1 transition-colors duration-500 ${i <= asama ? 'bg-white' : 'bg-white/25'}`}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

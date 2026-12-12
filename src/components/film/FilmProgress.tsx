'use client';

import { useContext, useSyncExternalStore } from 'react';
import { FilmContext } from './context';
import { BOLUM_ETIKETI, type Bolum, type Scene } from './types';

const BOLUMLER: Bolum[] = ['moloz', 'yemek', 'toprak'];

/** Kenarda sabit, sahne başına bir noktalı ilerleme göstergesi. */
export function FilmProgress({ sahneler }: { sahneler: Scene[] }) {
  const film = useContext(FilmContext);
  const aktifId = useSyncExternalStore(
    film ? film.abone : () => () => {},
    () => (film ? film.aktifId() : ''),
    () => (film ? film.ilkId() : ''),
  );
  const aktifSira = sahneler.findIndex((s) => s.id === aktifId);

  return (
    <nav
      aria-label="Film ilerlemesi"
      className="absolute top-1/2 right-2 flex -translate-y-1/2 flex-col gap-4 md:right-6 md:gap-6"
    >
      {BOLUMLER.map((bolum) => (
        <div key={bolum} className="flex flex-col items-end gap-1">
          <p className="hidden font-mono text-xs tracking-widest text-white/70 uppercase md:block">
            {BOLUM_ETIKETI[bolum]}
          </p>
          <ul className="flex flex-col items-end">
            {sahneler.map((s, sira) =>
              s.bolum !== bolum ? null : (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => film?.sahneyeGit(s.id)}
                    aria-label={`Sahne ${s.id}: ${s.baslik}`}
                    aria-current={sira === aktifSira ? 'step' : undefined}
                    className="group flex cursor-pointer items-center gap-3 p-1.5"
                  >
                    <span className="hidden text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 md:block">
                      {s.baslik}
                    </span>
                    <span
                      className={`block h-2 w-2 rounded-full transition-transform ${
                        sira === aktifSira
                          ? 'scale-150 bg-aku-tomato'
                          : sira < aktifSira
                            ? 'bg-white'
                            : 'bg-white/40'
                      }`}
                    />
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>
      ))}
    </nav>
  );
}

import type { Scene } from './types';
import { lenisAl } from './SmoothScroll';

export interface Aralik {
  id: string;
  /** Sahnenin film içindeki başlangıcı ve bitişi, 0–1 arası */
  bas: number;
  son: number;
}

export function araliklariHesapla(sahneler: Scene[]): Aralik[] {
  const toplam = sahneler.reduce((t, s) => t + s.scrollUzunlugu, 0);
  let konum = 0;
  return sahneler.map((s) => {
    const bas = konum / toplam;
    konum += s.scrollUzunlugu;
    return { id: s.id, bas, son: konum / toplam };
  });
}

interface Zaman {
  progress(deger: number): unknown;
}

/**
 * Filmin scroll durumu: hangi sahnedeyiz, sahnenin neresindeyiz.
 * Sahne katmanlarının timeline'larını scroll'a bağlar ve aktif sahneyi yayınlar.
 */
export class FilmMotoru {
  readonly araliklar: Aralik[];
  private ilerleme = 0;
  private aktif = 0;
  private iz: HTMLElement | null = null;
  private zamanlar = new Map<string, Zaman>();
  private dinleyiciler = new Set<() => void>();

  constructor(sahneler: Scene[]) {
    this.araliklar = araliklariHesapla(sahneler);
  }

  izBagla(iz: HTMLElement | null) {
    this.iz = iz;
  }

  /** Filmin genel ilerlemesi (0–1). Aktif sahneyi ve tüm timeline'ları günceller. */
  ilerlemeAyarla(p: number) {
    this.ilerleme = Math.min(1, Math.max(0, p));
    const i = this.konum().i;
    for (const [id, tl] of this.zamanlar) tl.progress(this.yerel(id));
    if (i !== this.aktif) {
      this.aktif = i;
      this.dinleyiciler.forEach((fn) => fn());
    }
  }

  konum(): { i: number; yerel: number } {
    const son = this.araliklar.length - 1;
    let i = this.araliklar.findIndex((a) => this.ilerleme < a.son);
    if (i < 0) i = son;
    return { i, yerel: this.yerel(this.araliklar[i].id) };
  }

  private yerel(id: string): number {
    const a = this.araliklar.find((x) => x.id === id);
    if (!a) return 0;
    return Math.min(1, Math.max(0, (this.ilerleme - a.bas) / (a.son - a.bas)));
  }

  timelineKaydet = (id: string, tl: Zaman) => {
    this.zamanlar.set(id, tl);
    tl.progress(this.yerel(id));
    return () => {
      if (this.zamanlar.get(id) === tl) this.zamanlar.delete(id);
    };
  };

  abone = (fn: () => void) => {
    this.dinleyiciler.add(fn);
    return () => {
      this.dinleyiciler.delete(fn);
    };
  };

  aktifId = () => this.araliklar[this.aktif].id;

  ilkId = () => this.araliklar[0].id;

  /** Sayfayı verilen sahnenin başına kaydırır. */
  sahneyeGit = (id: string) => {
    const a = this.araliklar.find((x) => x.id === id);
    if (!a || !this.iz) return;
    const ust = this.iz.getBoundingClientRect().top + window.scrollY;
    const mesafe = this.iz.offsetHeight - window.innerHeight;
    const hedef = Math.round(ust + a.bas * mesafe) + 2;
    const lenis = lenisAl();
    if (lenis) lenis.scrollTo(hedef);
    else window.scrollTo({ top: hedef });
  };
}

'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let ornek: Lenis | null = null;

/** Etkin Lenis örneği (yoksa null). Programla kaydırma için. */
export function lenisAl(): Lenis | null {
  return ornek;
}

/** Lenis yumuşak scroll'u ile GSAP ScrollTrigger'ı aynı saatte çalıştırır. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis();
    ornek = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tik = (zaman: number) => lenis.raf(zaman * 1000);
    gsap.ticker.add(tik);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tik);
      lenis.destroy();
      ornek = null;
    };
  }, []);

  return <>{children}</>;
}

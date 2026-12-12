'use client';

import { useEffect, useRef, type ReactNode } from 'react';

const ADIMLAR = ['moloz', 'toprak', 'kompost', 'dongu'];

/** Adım adresiyle (#moloz vb.) gelen ziyaretçiyi simülasyonun altındaki araçlara indirir; hash'e karşılık gelen bir id olmadığı için tarayıcı kendi kaydırmaz. */
export default function PanelKonumu({ children }: { children: ReactNode }) {
  const kok = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ADIMLAR.includes(window.location.hash.slice(1))) kok.current?.scrollIntoView();
  }, []);
  return (
    <section ref={kok} className="flex flex-col gap-8">
      {children}
    </section>
  );
}

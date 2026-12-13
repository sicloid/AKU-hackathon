/**
 * AKU işareti: döngünün iki yarısı ve ortasında ürün.
 * Gri yay moloz hattı, yeşil yay toprak hattı, ortadaki domates iki hattın buluştuğu tarladır.
 * Renkler sabittir; işaret koyu ve açık zeminde aynı kullanılır.
 */
export function Isaret({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path
        d="M9.2 28.5A15.5 15.5 0 0 1 34.6 12.7"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-aku-rubble"
      />
      <path
        d="M38.8 19.5A15.5 15.5 0 0 1 13.4 35.3"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-aku-green"
      />
      <circle cx="24" cy="24" r="6" className="fill-aku-tomato" />
    </svg>
  );
}

/**
 * İşaret + "AKU" yazısı. Sayfa ve panel başlığında kullanılır.
 * `tamAd` verilirse yanına projenin adı da yazılır: "AKU, Atıktan Kaynağa Ulaşım".
 */
export function Logo({ className = '', tamAd = false }: { className?: string; tamAd?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Isaret />
      <span className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase">
        AKU{tamAd && ','}
      </span>
      {tamAd && <span className="text-base leading-tight font-medium">Atıktan Kaynağa Ulaşım</span>}
    </span>
  );
}

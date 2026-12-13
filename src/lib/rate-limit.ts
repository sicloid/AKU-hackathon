// Bellek içi, IP başına istek sınırı. Anahtar ortak ve kota sınırlı olduğu için zorunlu.
// Not: sunucusuz ortamda her örnek kendi sayacını tutar; hackathon ölçeği için yeterli.

const PENCERE_MS = 60_000;
// Bir akış 4 çağrı; istemcinin sessiz yeniden denemeleri (adım başına en çok 3) sınıra takılmasın.
const SINIR = 20;
const EN_COK_IP = 5000;

const istekler = new Map<string, number[]>();

export function istemciIp(istek: Request): string {
  const zincir = istek.headers.get('x-forwarded-for');
  return zincir?.split(',')[0]?.trim() || istek.headers.get('x-real-ip') || 'bilinmiyor';
}

/** Sınır aşıldıysa `false` döner. */
export function rateLimit(ip: string, simdi = Date.now()): boolean {
  const gecerli = (istekler.get(ip) ?? []).filter((t) => simdi - t < PENCERE_MS);
  if (gecerli.length >= SINIR) {
    istekler.set(ip, gecerli);
    return false;
  }
  gecerli.push(simdi);
  istekler.set(ip, gecerli);
  if (istekler.size > EN_COK_IP) {
    for (const [anahtar, zamanlar] of istekler) {
      if (zamanlar.every((t) => simdi - t >= PENCERE_MS)) istekler.delete(anahtar);
    }
  }
  return true;
}

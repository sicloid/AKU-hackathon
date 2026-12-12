// AI route'larının ortak yanıtları. Yanıtta sağlayıcı hatası, anahtar veya stack trace olmaz.
import { AIError } from './ai';
import { istemciIp, rateLimit } from './rate-limit';

export function hata(durum: number, mesaj: string) {
  return Response.json({ hata: mesaj }, { status: durum });
}

/** Sınır aşıldıysa 429 yanıtı, aşılmadıysa null döner. */
export function sinirKontrol(istek: Request): Response | null {
  return rateLimit(istemciIp(istek))
    ? null
    : hata(429, 'Çok fazla istek. Bir dakika sonra tekrar dene.');
}

export function gecersizGirdi() {
  return hata(400, 'Gönderilen veri geçersiz.');
}

export function aiHatasi(e: unknown) {
  // Sadece hata türü loglanır; anahtar ve sağlayıcı yanıtı loga yazılmaz.
  console.error('[ai]', e instanceof AIError ? e.kod : 'beklenmeyen');
  if (e instanceof AIError && e.kod === 'kota') {
    return hata(429, 'Yapay zeka kotası doldu. Bir dakika sonra tekrar dene.');
  }
  return hata(502, 'Yapay zeka şu an yanıt veremedi. Tekrar dene.');
}

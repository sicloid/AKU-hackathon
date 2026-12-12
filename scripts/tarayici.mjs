// film:kontrol ve film:kayit betiklerinin ortak parçaları.
import { chromium } from 'playwright';

export const ADRES = process.env.FILM_URL ?? 'http://localhost:3000';

/** Playwright'ın kendi Chromium'u yoksa kurulu Chrome'u, o da yoksa Edge'i dener. */
export async function tarayiciAc() {
  for (const secenek of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    try {
      return await chromium.launch(secenek);
    } catch {
      // sıradakini dene
    }
  }
  console.error('\nHATA: Tarayıcı açılamadı. Şunu çalıştır: npx playwright install chromium\n');
  process.exit(1);
}

export async function filmiAc(sayfa) {
  try {
    await sayfa.goto(ADRES, { waitUntil: 'load' });
  } catch {
    console.error(`\nHATA: ${ADRES} açılamadı. Önce başka bir terminalde "npm run dev" çalıştır.\n`);
    process.exit(1);
  }
  await sayfa.waitForSelector('[data-film-iz]');
  await sayfa.waitForSelector('[role="status"]', { state: 'detached', timeout: 15000 }).catch(() => {});
  return JSON.parse(await sayfa.getAttribute('[data-film-iz]', 'data-sahneler'));
}

/** Filmin genel ilerlemesi (0–1) için sayfa scroll konumu. */
export function konumHesapla(sayfa, p) {
  return sayfa.evaluate((oran) => {
    const iz = document.querySelector('[data-film-iz]');
    const ust = iz.getBoundingClientRect().top + window.scrollY;
    return ust + oran * (iz.offsetHeight - window.innerHeight);
  }, p);
}

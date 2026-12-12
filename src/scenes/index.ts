import type { Scene } from '@/components/film';
import scene01 from './01-kepce/scene';
import Overlay01 from './01-kepce/Overlay';
import scene02 from './02-yukleme/scene';
import Overlay02 from './02-yukleme/Overlay';
import scene03 from './03-yol/scene';
import Overlay03 from './03-yol/Overlay';
import scene04 from './04-uretim-bandi/scene';
import Overlay04 from './04-uretim-bandi/Overlay';
import scene05 from './05-laboratuvar/scene';
import Overlay05 from './05-laboratuvar/Overlay';
import scene06 from './06-yemekhane/scene';
import Overlay06 from './06-yemekhane/Overlay';
import scene07 from './07-israf/scene';
import Overlay07 from './07-israf/Overlay';
import scene08 from './08-tasima/scene';
import Overlay08 from './08-tasima/Overlay';
import scene09 from './09-kompost-dokum/scene';
import Overlay09 from './09-kompost-dokum/Overlay';
import scene10 from './10-dikim/scene';
import Overlay10 from './10-dikim/Overlay';
import scene11 from './11-dron/scene';
import Overlay11 from './11-dron/Overlay';
import scene12 from './12-domates-tarlasi/scene';
import Overlay12 from './12-domates-tarlasi/Overlay';

/** Filmin sıralı sahne listesi. Sırayı ve bölümleri sadece ekip lideri değiştirir. */
export const sahneler: Scene[] = [
  { ...scene01, bolum: 'moloz', Overlay: Overlay01 },
  { ...scene02, bolum: 'moloz', Overlay: Overlay02 },
  { ...scene03, bolum: 'moloz', Overlay: Overlay03 },
  { ...scene04, bolum: 'moloz', Overlay: Overlay04 },
  { ...scene05, bolum: 'yemek', Overlay: Overlay05 },
  { ...scene06, bolum: 'yemek', Overlay: Overlay06 },
  { ...scene07, bolum: 'yemek', Overlay: Overlay07 },
  { ...scene08, bolum: 'yemek', Overlay: Overlay08 },
  { ...scene09, bolum: 'toprak', Overlay: Overlay09 },
  { ...scene10, bolum: 'toprak', Overlay: Overlay10 },
  { ...scene11, bolum: 'toprak', Overlay: Overlay11 },
  { ...scene12, bolum: 'toprak', Overlay: Overlay12 },
];

'use client';

import { createContext } from 'react';
import type { FilmMotoru } from './motor';

/** Film motoru. `FilmStage` sağlar. */
export const FilmContext = createContext<FilmMotoru | null>(null);

/** İçinde bulunulan sahnenin numarası. `FilmStage` her katmanı bununla sarar. */
export const SceneContext = createContext<string | null>(null);

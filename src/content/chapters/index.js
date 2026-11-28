// Chapters in fixed order (sight first). Order matters: runner seeds use the index.
import { sight } from './sight.js';
import { hearing } from './hearing.js';
import { mobility } from './mobility.js';
import { develop } from './develop.js';

export const CHAPTERS = [sight, hearing, mobility, develop];
export const chapterById = (id) => CHAPTERS.find((c) => c.id === id) ?? null;

// Chapters in fixed order (sight first). Order matters: runner seeds use the index.
import { sight } from './sight.js';

export const CHAPTERS = [sight];
export const chapterById = (id) => CHAPTERS.find((c) => c.id === id) ?? null;

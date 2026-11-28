// Chapters in fixed order (sight first). Order matters: runner seeds use the index.
export const CHAPTERS = [];
export const chapterById = (id) => CHAPTERS.find((c) => c.id === id) ?? null;

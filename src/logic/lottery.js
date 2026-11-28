// Stats-weighted draws: who you meet and which day comes next.
import { weightedPick } from '../engine/rng.js';

export function drawPersona(chapter, rng) {
  const variant = weightedPick(chapter.persona.variants, rng);
  const onset = weightedPick(chapter.persona.onsets, rng);
  return { variantId: variant.id, variant, onsetKey: onset.key, onset };
}

export function drawNextChapter(remainingIds, weights, rng) {
  if (!remainingIds.length) return null;
  const items = remainingIds.map((id) => ({ id, weight: weights[id] > 0 ? weights[id] : 1 }));
  return weightedPick(items, rng).id;
}

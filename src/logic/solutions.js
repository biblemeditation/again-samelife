// The designer step: picking fixes within a budget and judging what they make possible.

export function toggleCard(selected, cardId, budget) {
  if (selected.includes(cardId)) return selected.filter((id) => id !== cardId);
  if (selected.length >= budget) return selected;
  return [...selected, cardId];
}

/**
 * independent: every feature this person needs is in place.
 * assisted: something helpful was chosen, but they still need help or extra time.
 * blocked: nothing chosen removes the barrier.
 */
export function evaluate(chapter, variantId, selectedIds, extraFeatures = []) {
  const selectedCards = chapter.cards.filter((card) => selectedIds.includes(card.id));
  const features = [...new Set([...selectedCards.flatMap((card) => card.features ?? []), ...extraFeatures])];
  const required = chapter.replay?.requires?.[variantId] ?? [];
  const missing = required.filter((f) => !features.includes(f));
  let outcome = 'blocked';
  if (missing.length === 0) outcome = 'independent';
  else if (selectedCards.some((card) => card.quality === 'good' || card.quality === 'partial')) outcome = 'assisted';
  return { outcome, features, missing };
}

/** People helped by the chosen cards, plus by non-card features (e.g. chapter 4's rewritten notice). */
export function helpedPeople(chapter, selectedIds, features = []) {
  const helped = new Set(chapter.cards.filter((card) => selectedIds.includes(card.id)).flatMap((card) => card.helps ?? []));
  for (const f of features) for (const id of chapter.featureHelps?.[f] ?? []) helped.add(id);
  return (chapter.beneficiaries ?? []).filter((b) => helped.has(b.id));
}

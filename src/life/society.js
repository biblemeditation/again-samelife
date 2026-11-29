// The five areas of society and how open they are (1 = closed, 5 = open).
export const DOMAINS = ['education', 'work', 'mobility', 'info', 'care'];
export const DOMAIN_LABELS = { education: '교육', work: '일', mobility: '이동', info: '정보', care: '돌봄' };
export const DEFAULT_SOCIETY = Object.freeze({ education: 3, work: 2, mobility: 2, info: 2, care: 3 });

export const clampLevel = (n) => Math.max(1, Math.min(5, Math.floor(n)));

/** Which result variant an event shows: 'high' once the area is open enough. */
export const band = (level, highAt = 4) => (level >= highAt ? 'high' : 'low');

/** Card effects are summed per area first, then rounded down (two half-steps make one), then clamped. */
export function applyPolicies(society, cardIds, policies) {
  const sums = Object.fromEntries(DOMAINS.map((d) => [d, 0]));
  for (const id of cardIds) {
    const card = policies.find((p) => p.id === id);
    for (const [d, v] of Object.entries(card?.effects ?? {})) sums[d] += v;
  }
  return Object.fromEntries(DOMAINS.map((d) => [d, clampLevel(society[d] + Math.floor(sums[d] + 1e-9))]));
}

export const policyCost = (cardIds, policies) => cardIds.reduce((n, id) => n + (policies.find((p) => p.id === id)?.cost ?? 0), 0);

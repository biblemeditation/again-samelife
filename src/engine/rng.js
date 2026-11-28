// Deterministic random numbers so a seed reproduces the same "draw".

/** mulberry32: small, fast, good enough for game draws. Returns values in [0, 1). */
export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return Math.floor(Math.random() * 0x100000000) >>> 0;
}

/** Picks one item in proportion to its `weight`. Returns the item itself. */
export function weightedPick(items, rng) {
  const total = items.reduce((sum, item) => sum + (item.weight > 0 ? item.weight : 0), 0);
  if (!(total > 0)) throw new Error('weightedPick: no positive weights');
  let target = rng() * total;
  for (const item of items) {
    if (!(item.weight > 0)) continue;
    if (target < item.weight) return item;
    target -= item.weight;
  }
  const positive = items.filter((i) => i.weight > 0);
  return positive[positive.length - 1];
}

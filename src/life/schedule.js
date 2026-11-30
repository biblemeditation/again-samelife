// Who you are and which events your life holds. Depends only on the seed — never on society.
import { createRng, weightedPick } from '../engine/rng.js';
import { REGISTRY, chapterWeights } from '../content/registry.js';
import { orderByHint } from './timeline.js';

export const STAGES = [
  { id: 'child', age: 0, label: '어린 시절' },
  { id: 'school', age: 8, label: '학교' },
  { id: 'teen', age: 14, label: '청소년' },
  { id: 'young', age: 20, label: '청년' },
  { id: 'middle', age: 35, label: '중년' },
  { id: 'old', age: 65, label: '노년' },
];
export const STAGE_TARGET = { child: 2, school: 3, teen: 3, young: 5, middle: 4, old: 2 };
/** Before a disability that comes in adulthood, fewer everyday moments: the life after it is where society shows. */
export const PRE_ONSET_TARGET = { child: 1, school: 2, teen: 2, young: 3 };
const ADULT_ONSET = ['young', 'middle'];
const ORDER = STAGES.map((s) => s.id);
/** Years left in the onset's stage below which the big day waits for the next stage. */
const BIG_ROOM = 5;
const stageEnd = (stage) => STAGES[ORDER.indexOf(stage) + 1]?.age ?? 85;

/**
 * Everyday events per stage for this person. Before an adult onset the stages are shorter (PRE_ONSET_TARGET).
 * In the onset's stage: one event before the onset, then at most one every two years until the stage ends;
 * the rest move to the next stage, so the years right after the onset are not crowded.
 */
export function stageTargets(profile) {
  const t = { ...STAGE_TARGET };
  if (!ADULT_ONSET.includes(profile.onsetStage)) return t;
  const i = ORDER.indexOf(profile.onsetStage);
  for (const s of ORDER.slice(0, i)) t[s] = PRE_ONSET_TARGET[s] ?? t[s];
  const room = 1 + Math.max(1, Math.floor((stageEnd(profile.onsetStage) - profile.onsetAge) / 2));
  const carry = Math.max(0, t[profile.onsetStage] - room);
  t[profile.onsetStage] -= carry;
  if (ORDER[i + 1]) t[ORDER[i + 1]] += carry;
  return t;
}
const ENCOUNTER_STAGES = ['school', 'young'];

export function drawProfile(seed, protagonists, { who, onset, exclude } = {}) {
  const rng = createRng(seed >>> 0);
  let protagonist = protagonists.find((p) => p.id === who);
  if (!protagonist) {
    // `exclude` leaves out the person just met ("다른 사람의 삶"); the rest keep their registered proportions.
    const pool = protagonists.filter((p) => p.id !== exclude);
    const weights = chapterWeights(REGISTRY, pool.map((p) => p.id));
    const pick = weightedPick(pool.map((p) => ({ id: p.id, weight: weights[p.id] || 1 })), rng);
    protagonist = pool.find((p) => p.id === pick.id);
  }
  const variant = weightedPick(protagonist.variants, rng);
  const onsetEntry = protagonist.onsets.find((o) => o.key === onset) ?? weightedPick(protagonist.onsets, rng);
  const onsetStage = onsetEntry.stage ?? null;
  // The big day comes in the onset's stage, unless the onset leaves it too few years (then in the next one).
  const late = onsetStage === 'young' && stageEnd('young') - onsetEntry.age < BIG_ROOM;
  const start = {};
  for (const k of ['health', 'relation', 'independence', 'dream']) start[k] = 4 + Math.floor(rng() * 3);
  return {
    seed: seed >>> 0,
    typeId: protagonist.id,
    variantId: variant.id,
    onsetKey: onsetEntry.key,
    onsetStage,
    onsetAge: onsetEntry.age,
    adaptStage: onsetStage ?? 'child',
    bigStage: onsetStage === 'middle' || onsetStage === 'old' ? onsetStage : late ? 'middle' : 'young',
    start,
  };
}

const hasType = (event, typeId) => event.types.includes('all') || event.types.includes(typeId);

export function buildSchedule(profile, events, seed) {
  const rng = createRng(((seed >>> 0) ^ 0x5eed) >>> 0);
  const onsetIndex = profile.onsetStage ? ORDER.indexOf(profile.onsetStage) : -1;
  const used = new Set();
  const take = (pool) => {
    const options = pool.filter((e) => !used.has(e.id));
    if (!options.length) return null;
    const e = options[Math.floor(rng() * options.length)];
    used.add(e.id);
    return e.id;
  };
  const schedule = [];
  const adultOnset = ADULT_ONSET.includes(profile.onsetStage);
  const targets = stageTargets(profile);
  ORDER.forEach((stage, i) => {
    const out = [];
    const afterOnset = i >= onsetIndex; // onsetIndex -1 (from birth) → always after
    const target = targets[stage];
    const whenOk = (e) => !e.when || (e.when === 'before' ? !afterOnset : afterOnset);
    // In the onset's stage, a scene tied to an age (`near`) only lands on its side of the onset.
    let side = null;
    const ageOk = (e) => e.near == null || profile.onsetStage !== stage || (side === 'before' ? e.near <= profile.onsetAge + 1 : e.near >= profile.onsetAge - 2);
    const society = events.filter((e) => e.kind === 'society' && e.stage === stage && hasType(e, profile.typeId) && whenOk(e));
    const lifePool = events.filter((e) => e.kind === 'life' && !(e.arc && e.arc.step > 1) && e.stage === stage && hasType(e, profile.typeId) && whenOk(e));
    const starters = lifePool.filter((e) => e.arc);
    const life = lifePool.filter((e) => !e.arc);
    const fitting = (pool) => pool.filter(ageOk);
    let starterFirst = rng() < 0.6; // most stages open with a story starter; some with a standalone moment
    // The stage's first '삶의 순간' usually offers a story starter; the next ones prefer standalone moments.
    const lifeSlot = () => {
      const picked = starterFirst ? (take(fitting(starters)) ?? take(fitting(life))) : (take(fitting(life)) ?? take(fitting(starters)));
      if (picked) starterFirst = false;
      return picked;
    };
    let before = 0; // an everyday moment before an adult onset counts toward the stage's quota
    if (profile.onsetStage === stage) {
      side = 'before';
      if (adultOnset) { const id = lifeSlot(); if (id) { out.push(id); before = 1; } }
      side = 'after';
      const onsetEvent = events.find((e) => e.kind === 'onset' && hasType(e, profile.typeId) && e.onset === profile.onsetKey);
      if (onsetEvent) { out.push(onsetEvent.id); used.add(onsetEvent.id); }
      // The way back to everyday life: home, then work (spec Phase 3.2).
      if (adultOnset) {
        for (const n of [1, 2]) {
          const next = events.find((e) => e.followsOnset === n && e.types.includes(profile.typeId));
          if (next) { out.push(next.id); used.add(next.id); }
        }
      }
    }
    for (const kind of ['adapt', 'big']) {
      if ((kind === 'adapt' ? profile.adaptStage : profile.bigStage) !== stage) continue;
      const special = events.find((e) => e.kind === kind && e.types.includes(profile.typeId));
      if (special) { out.push(special.id); used.add(special.id); }
    }
    // Turning points (onset and what follows it, adapt, big) come on top of the stage's usual events, so a later onset still meets society.
    const specials = out.length - before;
    if (ENCOUNTER_STAGES.includes(stage)) {
      const id = take(events.filter((e) => e.kind === 'encounter' && e.stage === stage && !e.types.includes(profile.typeId)));
      if (id) out.push(id);
    }
    let preferSociety = afterOnset;
    while (out.length - specials < target) {
      const id = (preferSociety && afterOnset ? take(fitting(society)) : null) ?? lifeSlot() ?? (afterOnset ? take(fitting(society)) : null);
      if (!id) break;
      out.push(id);
      preferSociety = !preferSociety;
    }
    schedule.push(...out);
  });
  const byId = new Map(events.map((e) => [e.id, e]));
  return orderByHint(profile, schedule, (id) => byId.get(id));
}

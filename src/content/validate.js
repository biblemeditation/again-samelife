// Content checks used by tests: structure, cross-references, and respectful language.
import { FACTS } from './facts.js';

export const CHAPTER_IDS = ['sight', 'hearing', 'mobility', 'develop'];
export const FORBIDDEN_TERMS = ['보통 사람', '장애우', '장애자', '정상인', '극복', '앓다', '앓는', '앓고', '장님', '벙어리', '귀머거리', '절름발이', '불구'];

const isPositive = (n) => typeof n === 'number' && n > 0;

export function validateChapter(chapter, facts = FACTS) {
  const errors = [];
  const c = chapter ?? {};
  if (!CHAPTER_IDS.includes(c.id)) errors.push(`id must be one of ${CHAPTER_IDS.join(', ')}`);
  for (const key of ['label', 'title']) if (typeof c[key] !== 'string' || !c[key]) errors.push(`${key} missing`);

  const p = c.persona ?? {};
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const variantIds = variants.map((v) => v.id);
  if (!variants.length) errors.push('persona.variants empty');
  if (variants.some((v) => !isPositive(v.weight))) errors.push('persona.variants need positive weights');
  if (new Set(variantIds).size !== variantIds.length) errors.push('persona.variants ids not unique');
  const onsets = Array.isArray(p.onsets) ? p.onsets : [];
  if (!onsets.length || onsets.some((o) => !isPositive(o.weight))) errors.push('persona.onsets need positive weights');

  if (typeof c.ox?.answer !== 'boolean') errors.push('ox.answer must be boolean');
  if (!facts[c.ox?.factId]) errors.push(`ox.factId unknown: ${c.ox?.factId}`);

  const cards = Array.isArray(c.cards) ? c.cards : [];
  const count = (q) => cards.filter((card) => card.quality === q).length;
  if (c.designMode === 'rewrite') {
    if (cards.length !== 3) errors.push('rewrite mode needs exactly 3 cards');
    if (c.budget !== 1) errors.push('rewrite mode budget must be 1');
    if (count('good') < 1) errors.push('rewrite mode needs at least 1 good card');
    const items = c.rewrite?.items ?? [];
    if (items.length < 3) errors.push('rewrite.items needs at least 3 items');
    items.forEach((item, i) => {
      if ((item.options ?? []).filter((o) => o.easiest).length !== 1) errors.push(`rewrite.items[${i}] needs exactly one easiest option`);
    });
  } else {
    if (cards.length !== 6) errors.push('needs exactly 6 cards');
    if (c.budget !== 3) errors.push('budget must be 3');
    if (count('good') < 2) errors.push('needs at least 2 good cards');
    if (count('partial') < 1) errors.push('needs at least 1 partial card');
    if (count('bad') < 1) errors.push('needs at least 1 bad card');
  }
  const cardIds = cards.map((card) => card.id);
  if (new Set(cardIds).size !== cardIds.length) errors.push('card ids not unique');

  const beneficiaryIds = new Set((c.beneficiaries ?? []).map((b) => b.id));
  for (const card of cards) {
    for (const helped of card.helps ?? []) if (!beneficiaryIds.has(helped)) errors.push(`card ${card.id} helps unknown beneficiary: ${helped}`);
    if (card.factId && !facts[card.factId]) errors.push(`card ${card.id} factId unknown: ${card.factId}`);
  }
  for (const id of c.reveal?.factIds ?? []) if (!facts[id]) errors.push(`reveal factId unknown: ${id}`);
  for (const [f, ids] of Object.entries(c.featureHelps ?? {})) {
    for (const id of ids) if (!beneficiaryIds.has(id)) errors.push(`featureHelps ${f} helps unknown beneficiary: ${id}`);
  }

  const goodFeatures = new Set(cards.filter((card) => card.quality === 'good').flatMap((card) => card.features ?? []));
  if (c.designMode === 'rewrite') goodFeatures.add('easy-notice');
  for (const [variantId, required] of Object.entries(c.replay?.requires ?? {})) {
    if (!variantIds.includes(variantId)) errors.push(`replay.requires unknown variant: ${variantId}`);
    for (const feature of required) if (!goodFeatures.has(feature)) errors.push(`replay feature ${feature} not supplied by any good card`);
  }
  for (const key of ['independent', 'assisted', 'blocked']) {
    if (typeof c.outcomes?.[key] !== 'string') errors.push(`outcomes.${key} missing`);
  }
  return errors;
}

/** Flags disrespectful terms. Quoted occurrences ('…' or ‘…’) are allowed when teaching the right word. */
export function findForbiddenTerms(value, path = '') {
  const found = [];
  if (typeof value === 'string') {
    const unquoted = value.replace(/'[^']*'|‘[^’]*’/g, ' ');
    for (const term of FORBIDDEN_TERMS) {
      const at = unquoted.indexOf(term);
      if (at !== -1) found.push({ term, path, excerpt: unquoted.slice(Math.max(0, at - 10), at + term.length + 10) });
    }
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => found.push(...findForbiddenTerms(v, path ? `${path}.${i}` : String(i))));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) found.push(...findForbiddenTerms(v, path ? `${path}.${k}` : k));
  }
  return found;
}

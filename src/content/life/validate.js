// Checks for life content: shapes, references, and that no event can trap the player.
import { FACTS } from '../facts.js';
import { DOMAINS } from '../../life/society.js';
import { STAGES } from '../../life/schedule.js';

const KINDS = ['life', 'society', 'encounter', 'onset', 'adapt', 'big', 'gauge'];
const LEVELS = ['low', 'high'];
const BANDS = ['youth', 'adult', 'old'];
const TYPES = ['all', 'sight', 'hearing', 'mobility', 'develop', 'kidney'];
const GAUGES = ['health', 'relation', 'independence', 'dream'];
const SPECIALS = ['kiosk', 'waiting', 'notice', 'busstop', 'adapt'];
const STAGE_IDS = STAGES.map((s) => s.id);

function checkEffects(effects, where, errors) {
  for (const k of Object.keys(effects ?? {})) if (!GAUGES.includes(k)) errors.push(`${where}: unknown gauge ${k}`);
}

export function validateEvent(e, facts = FACTS) {
  const errors = [];
  const at = e?.id ?? '(no id)';
  if (!KINDS.includes(e.kind)) errors.push(`${at}: bad kind ${e.kind}`);
  const floating = e.kind === 'adapt' || e.kind === 'big' || e.kind === 'gauge';
  if (floating ? e.stage !== 'any' : !STAGE_IDS.includes(e.stage)) errors.push(`${at}: bad stage ${e.stage}`);
  if (!Array.isArray(e.types) || !e.types.length || e.types.some((t) => !TYPES.includes(t))) errors.push(`${at}: bad types`);
  for (const key of ['art', 'title', 'text']) if (typeof e[key] !== 'string' || !e[key]) errors.push(`${at}: missing ${key}`);
  if (e.domain && !DOMAINS.includes(e.domain)) errors.push(`${at}: bad domain ${e.domain}`);
  if (e.factId && !facts[e.factId]) errors.push(`${at}: unknown fact ${e.factId}`);
  if (e.kind === 'society' && (!e.domain || !e.factId)) errors.push(`${at}: society events need domain and factId`);
  if (e.special) {
    if (!SPECIALS.includes(e.special)) errors.push(`${at}: bad special ${e.special}`);
    for (const o of ['success', 'fail', 'skip']) {
      if (!e.outcomes?.[o]) errors.push(`${at}: missing outcome ${o}`);
      else checkEffects(e.outcomes[o].effects, `${at}.${o}`, errors);
    }
    return errors;
  }
  const choices = e.choices ?? [];
  if (choices.length < 2) errors.push(`${at}: needs at least 2 choices`);
  if (new Set(choices.map((c) => c.id)).size !== choices.length) errors.push(`${at}: duplicate choice ids`);
  if (!choices.some((c) => !c.requires)) errors.push(`${at}: needs an always-open choice`);
  for (const c of choices) {
    const where = `${at}.${c.id}`;
    if (!c.label) errors.push(`${where}: missing label`);
    if (c.requires) {
      if (!DOMAINS.includes(c.requires.domain) || !(c.requires.min >= 1 && c.requires.min <= 5)) errors.push(`${where}: bad requires`);
      if (!c.locked) errors.push(`${where}: locked choice needs a reason`);
    }
    if (c.byLevel) {
      for (const b of ['low', 'high']) {
        if (!c.byLevel[b]?.result) errors.push(`${where}: byLevel.${b} needs a result`);
        checkEffects(c.byLevel[b]?.effects, `${where}.${b}`, errors);
      }
      if (!e.domain) errors.push(`${where}: byLevel needs an event domain`);
    } else {
      if (typeof c.result !== 'string' || !c.result) errors.push(`${where}: missing result`);
      checkEffects(c.effects, where, errors);
    }
  }
  if (e.kind === 'onset' && !e.onset) errors.push(`${at}: onset event needs an onset key`);
  if (e.kind === 'gauge') {
    if (!GAUGES.includes(e.gauge) || !LEVELS.includes(e.level) || !BANDS.includes(e.band)) errors.push(`${at}: gauge events need gauge, level and band`);
    if (e.id !== `gauge-${e.gauge}-${e.level}-${e.band}`) errors.push(`${at}: gauge event id must be gauge-<gauge>-<level>-<band>`);
    if (e.types?.length !== 1 || e.types[0] !== 'all') errors.push(`${at}: gauge events are for everyone (types ['all'])`);
    if (e.level === 'low' && (!e.domain || !e.factId || !choices.some((c) => c.requires))) errors.push(`${at}: a low moment needs a domain, a fact and a society-gated choice`);
    const trades = (fx) => Object.values(fx ?? {}).some((d) => d > 0) && Object.values(fx ?? {}).some((d) => d < 0);
    if (e.level === 'high' && !choices.some((c) => trades(c.effects) || trades(c.byLevel?.low?.effects) || trades(c.byLevel?.high?.effects))) errors.push(`${at}: a high moment needs a choice that trades (+ and −)`);
  }
  return errors;
}

export function validateLifeContent({ protagonists, events, endings, policies }, facts = FACTS) {
  const errors = [];
  if (new Set(events.map((e) => e.id)).size !== events.length) errors.push('duplicate event ids');
  for (const e of events) errors.push(...validateEvent(e, facts));
  for (const p of protagonists) {
    if (!p.onsets?.length || p.onsets.some((o) => !(o.weight > 0) || !(o.stage === null || STAGE_IDS.includes(o.stage)))) errors.push(`${p.id}: bad onsets`);
    if (!p.variants?.length) errors.push(`${p.id}: no variants`);
  }
  if (new Set(endings.map((e) => e.id)).size !== endings.length) errors.push('duplicate ending ids');
  if (endings[endings.length - 1]?.when) errors.push('last ending must be the default (no when)');
  for (const e of endings) if (!e.name || !e.summary || !e.art) errors.push(`ending ${e.id}: missing name/summary/art`);
  for (const pol of policies) {
    if (!DOMAINS.includes(pol.domain)) errors.push(`policy ${pol.id}: bad domain`);
    if (Object.keys(pol.effects).some((d) => !DOMAINS.includes(d))) errors.push(`policy ${pol.id}: bad effect domain`);
    if (![1, 2].includes(pol.cost)) errors.push(`policy ${pol.id}: cost must be 1 or 2`);
    if (!['good', 'partial'].includes(pol.quality)) errors.push(`policy ${pol.id}: bad quality`);
  }
  return errors;
}

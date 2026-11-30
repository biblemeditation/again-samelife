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
  // Floating events take their stage from the life: adapt/big/gauge, and the scenes that follow an adult onset.
  const floating = e.kind === 'adapt' || e.kind === 'big' || e.kind === 'gauge' || Boolean(e.followsOnset);
  if (floating ? e.stage !== 'any' : !STAGE_IDS.includes(e.stage)) errors.push(`${at}: bad stage ${e.stage}`);
  if (!Array.isArray(e.types) || !e.types.length || e.types.some((t) => !TYPES.includes(t))) errors.push(`${at}: bad types`);
  for (const key of ['art', 'title', 'text']) if (typeof e[key] !== 'string' || !e[key]) errors.push(`${at}: missing ${key}`);
  if (e.domain && !DOMAINS.includes(e.domain)) errors.push(`${at}: bad domain ${e.domain}`);
  if (e.factId && !facts[e.factId]) errors.push(`${at}: unknown fact ${e.factId}`);
  if (e.kind === 'society' && (!e.domain || !e.factId)) errors.push(`${at}: society events need domain and factId`);
  // Phase 4: an age hint, life marks, and a person's own wording (src/life/marks.js, src/life/state.js forType).
  if (e.near != null && !(Number.isInteger(e.near) && e.near >= 0 && e.near < 85)) errors.push(`${at}: bad near ${e.near}`);
  for (const key of ['marks', 'unless']) if (e[key] && !(Array.isArray(e[key]) && e[key].every((m) => typeof m === 'string' && m))) errors.push(`${at}: bad ${key}`);
  if (e.unless && e.arc && e.arc.step > 1) errors.push(`${at}: only a story's first scene can give way (unless)`);
  for (const [type, own] of Object.entries(e.byType ?? {})) {
    if (!TYPES.includes(type) || type === 'all') errors.push(`${at}: byType has bad type ${type}`);
    if (own.text != null && (typeof own.text !== 'string' || !own.text)) errors.push(`${at}.${type}: bad text`);
    for (const id of Object.keys(own.labels ?? {})) if (!(e.choices ?? []).some((c) => c.id === id)) errors.push(`${at}.${type}: label for unknown choice ${id}`);
  }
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

/** Story arcs: shape, order, and that every path reaches a next scene or an ending. */
export function validateArcs(arcs) {
  const errors = [];
  const ids = new Set();
  for (const arc of arcs) {
    const at = `arc ${arc.id}`;
    if (!arc.title) errors.push(`${at}: missing title`);
    const steps = arc.steps ?? [];
    const n = steps.length;
    if (steps[0]?.stage === 'middle' ? n !== 2 : n < 3 || n > 5) errors.push(`${at}: needs 3–5 steps (2 when it starts in middle age), has ${n}`);
    let prev = -1;
    steps.forEach((st, i) => {
      const idx = STAGE_IDS.indexOf(st.stage);
      if (idx <= prev) errors.push(`${at}: step ${i + 1} stage ${st.stage} must come after the previous step's stage`);
      prev = idx;
      const keys = Object.keys(st.variants ?? {});
      if (i === 0 && (keys.length !== 1 || keys[0] !== 'start')) errors.push(`${at}: step 1 needs the single variant start`);
      const final = i === n - 1;
      for (const [path, ev] of Object.entries(st.variants ?? {})) {
        const where = `${at}.${i + 1}.${path}`;
        if (ids.has(ev.id)) errors.push(`${where}: duplicate id ${ev.id}`);
        ids.add(ev.id);
        if (ev.id !== `arc-${arc.id}-${i + 1}-${path}`) errors.push(`${where}: id must be arc-${arc.id}-${i + 1}-${path}`);
        if (ev.kind !== 'life' || ev.stage !== st.stage || ev.arc?.id !== arc.id || ev.arc?.step !== i + 1 || ev.arc?.of !== n || ev.arc?.path !== path) errors.push(`${where}: arc fields must match the step`);
        if (i === 0 && !ev.choices.some((c) => c.path)) errors.push(`${where}: a starter needs a choice that opens the arc (path)`);
        for (const c of ev.choices) {
          if (final) {
            if (!c.end) errors.push(`${where}.${c.id}: every final choice needs an end`);
            continue;
          }
          if (i > 0 && !c.path && !c.end) errors.push(`${where}.${c.id}: needs path or end`);
          if (c.path && !steps[i + 1].variants?.[c.path]) errors.push(`${where}.${c.id}: path ${c.path} has no next scene`);
        }
      }
      if (i > 0) {
        for (const path of keys) {
          if (!Object.values(steps[i - 1].variants ?? {}).some((ev) => ev.choices.some((c) => c.path === path))) errors.push(`${at}.${i + 1}.${path}: no choice leads here`);
        }
      }
    });
  }
  return errors;
}

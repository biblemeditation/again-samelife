// Shared life simulation for the balance tests and `npm run playstats`.
// Plays seeded lives over the real content with the same boundary steps as the play screen.
import { LIFE, eventById } from '../../src/content/life/index.js';
import { drawProfile, buildSchedule } from '../../src/life/schedule.js';
import { newLife, isOver, currentEvent, resolveEvent, applyChoice, applySpecialResult } from '../../src/life/state.js';
import { DEFAULT_SOCIETY, applyPolicies } from '../../src/life/society.js';
import { endingFor } from '../../src/life/endings.js';
import { createRng } from '../../src/engine/rng.js';
import { createBusStop, busStopStep, LOWFLOOR_BY_LEVEL } from '../../src/logic/busstop.js';
import { settle } from '../../src/life/moments.js';
import { DRIFT_RULES } from '../../src/content/life/drift.js';
import { ARCS_BY_ID } from '../../src/content/life/arcs.js';

export const SETTLE = { events: LIFE.events, eventById, rules: DRIFT_RULES, arcsById: ARCS_BY_ID };
export const GAUGE_KEYS = ['health', 'relation', 'independence', 'dream'];

/** The policies a player who read the society screen would pick for each person. */
export const PICKS = {
  sight: ['info-sign', 'info-voice', 'work-assistant'],
  hearing: ['info-sign', 'info-voice', 'work-assistant'],
  mobility: ['mob-bus', 'mob-elevator', 'work-assistant'],
  develop: ['info-sign', 'edu-placement', 'work-quota'],
};

/** A player who keeps waiting at the bus stop. */
export function busStop(society, rng) {
  let stop = createBusStop();
  while (!stop.result) stop = busStopStep(stop, 'wait', { rng, lowFloorRate: LOWFLOOR_BY_LEVEL[society.mobility], elevatorWorks: society.mobility >= 3 });
  return stop.result === 'on-time' ? 'success' : 'fail';
}

const effectsOf = (ev, item, society) => {
  const band = resolveEvent(ev, society).band;
  return (item.choice.byLevel?.[band] ?? item.choice).effects ?? {};
};
const total = (e) => GAUGE_KEYS.reduce((n, k) => n + (e[k] ?? 0), 0);

/**
 * A picking strategy: (event, openItems, society, life) → item.
 * random · starter (opens every story) · decliner (never opens one) · advocate · noadvocate ·
 * health | relation | independence | dream (biggest gain there) · sum (biggest total) · balanced (lifts the lowest gauges).
 */
export function chooser(style, rng) {
  const any = (pool) => pool[Math.floor(rng() * pool.length)];
  return (ev, open, society, life) => {
    if (style === 'starter' || style === 'decliner') {
      if (ev.arc?.step === 1) {
        const wanted = open.filter((c) => (style === 'starter') === Boolean(c.choice.path));
        if (wanted.length) return any(wanted);
      }
      return any(open);
    }
    if (style === 'advocate') return open.find((c) => (c.choice.flags ?? []).includes('advocate')) ?? any(open);
    if (style === 'noadvocate') {
      const rest = open.filter((c) => !(c.choice.flags ?? []).includes('advocate'));
      return any(rest.length ? rest : open);
    }
    const score = GAUGE_KEYS.includes(style) ? (c) => effectsOf(ev, c, society)[style] ?? 0
      : style === 'sum' ? (c) => total(effectsOf(ev, c, society))
        : style === 'balanced' ? (c) => { const e = effectsOf(ev, c, society); return GAUGE_KEYS.reduce((n, k) => n + (e[k] ?? 0) * (10 - life.gauges[k]), 0); }
          : null;
    if (!score) return any(open);
    return open.reduce((best, c) => (score(c) > score(best) ? c : best), open[0]);
  };
}

/**
 * Lives a life. `replay` (life 1) makes life 2 repeat the same choice for the same event whenever it is open.
 * With `newDoors`, a door that life 1 found closed and that is open now is taken instead (a player who sees it open).
 */
export function live(profile, schedule, society, rng, replay = null, style = 'random', { newDoors = false } = {}) {
  const pickFor = typeof style === 'function' ? style : chooser(style, rng);
  let life = newLife(profile, schedule, society);
  for (;;) {
    for (let s = settle(life, society, SETTLE); ; s = settle(life, society, SETTLE)) { life = s.life; if (!s.kind) break; }
    if (isOver(life)) break;
    const ev = currentEvent(life, eventById);
    if (ev.kind === 'adapt') { life = applySpecialResult(life, 'success', eventById); continue; }
    if (ev.kind === 'big') {
      const outcome = ev.special === 'busstop' ? busStop(society, rng) : (society.info >= 4 ? 'success' : 'fail');
      life = applySpecialResult(life, outcome, eventById);
      continue;
    }
    const open = resolveEvent(ev, society).choices.filter((c) => c.open);
    const past = replay?.history.find((h) => h.eventId === ev.id);
    const door = newDoors && past ? open.find((c) => (past.locked ?? []).includes(c.choice.id)) : null;
    const pick = door ?? open.find((c) => c.choice.id === past?.choiceId) ?? pickFor(ev, open, society, life);
    life = applyChoice(life, pick.choice.id, eventById);
  }
  return life;
}

/** A seeded, affordable random set of policy ids (a player who picks without reading). */
export function randomPolicies(seed, policies = LIFE.policies, budget = 5) {
  const rng = createRng(seed * 13 + 5);
  const pool = [...policies];
  const chosen = [];
  let left = budget;
  while (pool.length) {
    const p = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    if (p.cost <= left) { chosen.push(p.id); left -= p.cost; }
  }
  return chosen;
}

/** People 1..n: life 1 in today's society, life 2 with `policies(profile, seed)` replaying life 1's choices. */
export function simulatePeople(n, { style = 'random', policies = (profile) => PICKS[profile.typeId], newDoors = false } = {}) {
  const rows = [];
  for (let seed = 1; seed <= n; seed++) {
    const profile = drawProfile(seed, LIFE.protagonists);
    const schedule = buildSchedule(profile, LIFE.events, seed);
    const first = live(profile, schedule, DEFAULT_SOCIETY, createRng(seed * 7 + 1), null, style);
    const second = live(profile, schedule, applyPolicies(DEFAULT_SOCIETY, policies(profile, seed), LIFE.policies), createRng(seed * 7 + 2), first, style, { newDoors });
    rows.push({ seed, type: profile.typeId, profile, lives: [first, second], endings: [endingFor(first, LIFE.endings).id, endingFor(second, LIFE.endings).id] });
  }
  return rows;
}

/** For people 1..n in today's society: { style: [endingId per person] }. */
export function strategyEndings(n, styles) {
  const out = Object.fromEntries(styles.map((s) => [s, []]));
  for (let seed = 1; seed <= n; seed++) {
    const profile = drawProfile(seed, LIFE.protagonists);
    const schedule = buildSchedule(profile, LIFE.events, seed);
    for (const s of styles) out[s].push(endingFor(live(profile, schedule, DEFAULT_SOCIETY, createRng(seed), null, s), LIFE.endings).id);
  }
  return out;
}

/** Life-2 events that differ from life 1: new events, or a different band, lock count or pick. */
export function changedInLife2(first, second) {
  return second.history.filter((h) => {
    const p = first.history.find((x) => x.eventId === h.eventId);
    if (!p) return true;
    if (h.kind === 'gauge') return false;
    return p.band !== h.band || (p.locked?.length ?? 0) !== (h.locked?.length ?? 0) || p.choiceId !== h.choiceId;
  }).length;
}

/** Per kind ('arc' for story scenes): how many events offer no choice that costs anything. */
export function costlessShare(events = LIFE.events) {
  const out = {};
  for (const ev of events) {
    if (!ev.choices) continue;
    const k = ev.arc ? 'arc' : ev.kind;
    const effects = ev.choices.flatMap((c) => (c.byLevel ? [c.byLevel.low?.effects ?? {}, c.byLevel.high?.effects ?? {}] : [c.effects ?? {}]));
    const free = effects.every((e) => Object.values(e).every((v) => v >= 0));
    out[k] ??= { n: 0, costless: 0 };
    out[k].n += 1;
    if (free) out[k].costless += 1;
  }
  return out;
}

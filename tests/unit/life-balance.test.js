// Balance guard: the same person, making the same choices where they can, should usually end differently
// once society changes. Plays seeded lives over the real content; the bus stop uses its real rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, eventById } from '../../src/content/life/index.js';
import { drawProfile, buildSchedule } from '../../src/life/schedule.js';
import { newLife, isOver, currentEvent, resolveEvent, applyChoice, applySpecialResult } from '../../src/life/state.js';
import { DEFAULT_SOCIETY, applyPolicies } from '../../src/life/society.js';
import { endingFor, openDoorCount } from '../../src/life/endings.js';
import { createRng } from '../../src/engine/rng.js';
import { createBusStop, busStopStep, LOWFLOOR_BY_LEVEL } from '../../src/logic/busstop.js';
import { settle } from '../../src/life/moments.js';
import { DRIFT_RULES } from '../../src/content/life/drift.js';

const SETTLE = { events: LIFE.events, eventById, rules: DRIFT_RULES };

const PICKS = {
  sight: ['info-sign', 'info-voice', 'work-assistant'],
  hearing: ['info-sign', 'info-voice', 'work-assistant'],
  mobility: ['mob-bus', 'mob-elevator', 'work-assistant'],
  develop: ['info-sign', 'edu-placement', 'work-quota'],
};

/** A player who keeps waiting at the bus stop. */
function busStop(society, rng) {
  let stop = createBusStop();
  while (!stop.result) stop = busStopStep(stop, 'wait', { rng, lowFloorRate: LOWFLOOR_BY_LEVEL[society.mobility], elevatorWorks: society.mobility >= 3 });
  return stop.result === 'on-time' ? 'success' : 'fail';
}

/** Lives a life; `replay` (life 1's history) makes life 2 repeat the same choice for the same event whenever it is open. */
function live(profile, schedule, society, rng, replay = null) {
  let life = newLife(profile, schedule, society);
  for (;;) {
    // Same boundary steps as the play screen: the finished stage's moment, then the new stage's drift.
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
    const before = replay?.history.find((h) => h.eventId === ev.id)?.choiceId;
    const pick = open.find((c) => c.choice.id === before) ?? open[Math.floor(rng() * open.length)];
    life = applyChoice(life, pick.choice.id, eventById);
  }
  return life;
}

function simulate(n) {
  const rows = [];
  for (let seed = 1; seed <= n; seed++) {
    const profile = drawProfile(seed, LIFE.protagonists);
    const schedule = buildSchedule(profile, LIFE.events, seed);
    const first = live(profile, schedule, DEFAULT_SOCIETY, createRng(seed * 7 + 1));
    const second = live(profile, schedule, applyPolicies(DEFAULT_SOCIETY, PICKS[profile.typeId], LIFE.policies), createRng(seed * 7 + 2), first);
    rows.push({ type: profile.typeId, lives: [first, second], endings: [endingFor(first, LIFE.endings).id, endingFor(second, LIFE.endings).id] });
  }
  return rows;
}

const ROWS = simulate(400);
const share = (rows, life, ...ids) => rows.filter((r) => ids.includes(r.endings[life])).length / rows.length;

test('in the first life no protagonist mostly gets the happiest ending', () => {
  for (const type of Object.keys(PICKS)) {
    const rows = ROWS.filter((r) => r.type === type);
    assert.ok(share(rows, 0, 'dream') < 0.25, `${type}: life 1 dream ${share(rows, 0, 'dream').toFixed(2)} of ${rows.length}`);
  }
});

test('changing society, not luck, moves the ending: same choices where open, different ending most of the time', () => {
  const differ = ROWS.filter((r) => r.endings[0] !== r.endings[1]).length / ROWS.length;
  assert.ok(differ > 0.5, `ending changes in ${differ.toFixed(2)}`);
  assert.ok(share(ROWS, 1, 'dream', 'self') > share(ROWS, 0, 'dream', 'self') + 0.2, `dream+self ${share(ROWS, 0, 'dream', 'self').toFixed(2)} → ${share(ROWS, 1, 'dream', 'self').toFixed(2)}`);
  assert.ok(share(ROWS, 0, 'closed') > share(ROWS, 1, 'closed') + 0.1, `closed ${share(ROWS, 0, 'closed').toFixed(2)} → ${share(ROWS, 1, 'closed').toFixed(2)}`);
  for (const type of Object.keys(PICKS)) {
    const rows = ROWS.filter((r) => r.type === type);
    const d = rows.filter((r) => r.endings[0] !== r.endings[1]).length / rows.length;
    assert.ok(d > 0.35, `${type}: ending changes in ${d.toFixed(2)}`);
  }
});

test('an ending that credits open doors only comes when doors were open', () => {
  for (const r of ROWS) r.endings.forEach((id, i) => {
    if (id === 'dream') assert.ok(openDoorCount(r.lives[i], LIFE.events) >= 1, `${r.type} life ${i + 1}: dream with no open door`);
  });
});

test('every ending is reachable', () => {
  const seen = new Set(ROWS.flatMap((r) => r.endings));
  assert.deepEqual(LIFE.endings.map((e) => e.id).filter((id) => !seen.has(id)), []);
});

test('moments come 2–4.5 times per life on average', () => {
  // The approved thresholds (≤3 / ≥8) decide the count; it lands near 4 of the 5 possible. 4.5 guards against runaway.
  const lives = ROWS.flatMap((r) => r.lives);
  const mean = lives.reduce((n, l) => n + l.history.filter((h) => h.kind === 'gauge').length, 0) / lives.length;
  assert.ok(mean >= 2 && mean <= 4.5, `mean moments ${mean.toFixed(2)}`);
});

test('the second life meets different moments', () => {
  const ids = (l) => l.history.filter((h) => h.kind === 'gauge').map((h) => h.eventId).join(',');
  const differ = ROWS.filter((r) => ids(r.lives[0]) !== ids(r.lives[1])).length / ROWS.length;
  assert.ok(differ > 0.3, `moments differ in ${differ.toFixed(2)}`);
});

test('gauges stick at 0 or 10 no more than before', () => {
  const values = ROWS.flatMap((r) => r.lives.flatMap((l) => Object.values(l.gauges)));
  const stuck = values.filter((v) => v === 0 || v === 10).length / values.length;
  assert.ok(stuck <= 0.313, `saturated ${stuck.toFixed(3)}`);
});

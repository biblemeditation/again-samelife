// Balance guard: the same person should usually end differently once society changes.
// Plays 300 seeded lives with random open choices, before and after a typical 5-point policy set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, eventById } from '../../src/content/life/index.js';
import { drawProfile, buildSchedule } from '../../src/life/schedule.js';
import { newLife, isOver, currentEvent, resolveEvent, applyChoice, applySpecialResult } from '../../src/life/state.js';
import { DEFAULT_SOCIETY, applyPolicies } from '../../src/life/society.js';
import { endingFor } from '../../src/life/endings.js';
import { createRng } from '../../src/engine/rng.js';
import { LOWFLOOR_BY_LEVEL } from '../../src/logic/busstop.js';

const PICKS = {
  sight: ['info-sign', 'info-voice', 'work-assistant'],
  hearing: ['info-sign', 'info-voice', 'work-assistant'],
  mobility: ['mob-bus', 'mob-elevator', 'work-assistant'],
  develop: ['info-sign', 'edu-placement', 'work-quota'],
};

function live(profile, schedule, society, rng) {
  let life = newLife(profile, schedule, society);
  while (!isOver(life)) {
    const ev = currentEvent(life, eventById);
    if (ev.kind === 'adapt') { life = applySpecialResult(life, 'success', eventById); continue; }
    if (ev.kind === 'big') {
      const ok = ev.special === 'busstop' ? rng() < LOWFLOOR_BY_LEVEL[society.mobility] : society.info >= 4;
      life = applySpecialResult(life, ok ? 'success' : 'fail', eventById);
      continue;
    }
    const open = resolveEvent(ev, society).choices.filter((c) => c.open);
    life = applyChoice(life, open[Math.floor(rng() * open.length)].choice.id, eventById);
  }
  return life;
}

test('endings spread in the first life and shift toward open doors in the second', () => {
  const N = 300;
  const tally = { 1: {}, 2: {} };
  let differ = 0;
  for (let seed = 1; seed <= N; seed++) {
    const profile = drawProfile(seed, LIFE.protagonists);
    const schedule = buildSchedule(profile, LIFE.events, seed);
    const second = applyPolicies(DEFAULT_SOCIETY, PICKS[profile.typeId], LIFE.policies);
    const ids = [[1, DEFAULT_SOCIETY], [2, second]].map(([no, society]) => {
      const id = endingFor(live(profile, schedule, society, createRng(seed * 7 + no)), LIFE.endings).id;
      tally[no][id] = (tally[no][id] ?? 0) + 1;
      return id;
    });
    if (ids[0] !== ids[1]) differ += 1;
  }
  const share = (no, ...ids) => ids.reduce((n, id) => n + (tally[no][id] ?? 0), 0) / N;
  assert.ok(share(1, 'dream') < 0.3, `life 1 dream ${share(1, 'dream')}`);
  assert.ok(share(1, 'closed') > share(2, 'closed') + 0.1, `closed ${share(1, 'closed')} → ${share(2, 'closed')}`);
  assert.ok(share(2, 'dream', 'self') > share(1, 'dream', 'self') + 0.25, `dream+self ${share(1, 'dream', 'self')} → ${share(2, 'dream', 'self')}`);
  assert.ok(differ / N > 0.6, `ending changes in ${differ / N}`);
  const seen = new Set([...Object.keys(tally[1]), ...Object.keys(tally[2])]);
  assert.deepEqual(LIFE.endings.map((e) => e.id).filter((id) => !seen.has(id)), [], 'every ending is reachable');
});

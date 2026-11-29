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
import { ARCS_BY_ID } from '../../src/content/life/arcs.js';

const SETTLE = { events: LIFE.events, eventById, rules: DRIFT_RULES, arcsById: ARCS_BY_ID };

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

/** Lives a life; `replay` (life 1's history) makes life 2 repeat the same choice for the same event whenever it is open.
 *  `style`: 'random' picks any open choice; 'starter' always opens a story when offered; 'decliner' never does. */
function live(profile, schedule, society, rng, replay = null, style = 'random') {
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
    let pool = open;
    if (ev.arc?.step === 1 && style !== 'random') {
      const wanted = open.filter((c) => (style === 'starter') === Boolean(c.choice.path));
      if (wanted.length) pool = wanted;
    }
    const pick = open.find((c) => c.choice.id === before) ?? pool[Math.floor(rng() * pool.length)];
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

test('moments come 2–4 times per life on average', () => {
  const lives = ROWS.flatMap((r) => r.lives);
  const mean = lives.reduce((n, l) => n + l.history.filter((h) => h.kind === 'gauge').length, 0) / lives.length;
  assert.ok(mean >= 2 && mean <= 4, `mean moments ${mean.toFixed(2)}`);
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

test('a life meets about two story arcs, and arcs of every start stage get met', () => {
  // Long arcs share ~11 '삶의 순간' slots, so a random picker opens about 1.5 of them and a player who opens every story about 2.3.
  const lives = ROWS.flatMap((r) => r.lives);
  const mean = lives.reduce((n, l) => n + Object.keys(l.arcs).length, 0) / lives.length;
  assert.ok(mean >= 1.2 && mean <= 5, `arcs per life ${mean.toFixed(2)}`);
  const met = new Set(lives.flatMap((l) => Object.keys(l.arcs)));
  assert.deepEqual(LIFE.arcs.map((a) => a.id).filter((id) => !met.has(id)), [], 'every arc is met in some life');
});

test('most started arcs reach an ending', () => {
  const arcs = ROWS.flatMap((r) => r.lives.flatMap((l) => Object.values(l.arcs)));
  const ended = arcs.filter((a) => a.ended).length / Math.max(1, arcs.length);
  assert.ok(ended >= 0.75, `ended ${ended.toFixed(2)}`);
});

test('two different games share fewer life moments than before', () => {
  const lifeIds = (l) => new Set(l.history.filter((h) => h.kind === 'life').map((h) => h.eventId));
  let sum = 0;
  for (let i = 0; i < 100; i++) {
    const a = lifeIds(ROWS[i].lives[0]);
    const b = lifeIds(ROWS[i + 1].lives[0]);
    sum += [...a].filter((x) => b.has(x)).length / Math.max(1, Math.min(a.size, b.size));
  }
  assert.ok(sum / 100 < 0.48, `overlap ${(sum / 100).toFixed(2)}`);
});

test('a life is only a little longer than before', () => {
  // Before story arcs: 19.8 seed events + 3.4 moments. 청년 and 중년 each gained one slot so arcs from every stage get met.
  const lives = ROWS.flatMap((r) => r.lives);
  const mean = lives.reduce((n, l) => n + l.history.length, 0) / lives.length;
  assert.ok(mean <= 19.8 + 3.4 + 2.3, `events per life ${mean.toFixed(1)}`);
});

function firstLives(style, n = 300) {
  const out = [];
  for (let seed = 1; seed <= n; seed++) {
    const profile = drawProfile(seed, LIFE.protagonists);
    out.push(live(profile, buildSchedule(profile, LIFE.events, seed), DEFAULT_SOCIETY, createRng(seed * 11 + 3), null, style));
  }
  return out;
}

test('a player who always starts stories meets two or more arcs, and every arc now and then', () => {
  const lives = firstLives('starter');
  const mean = lives.reduce((n, l) => n + Object.keys(l.arcs).length, 0) / lives.length;
  assert.ok(mean >= 2, `arcs per life ${mean.toFixed(2)}`);
  for (const a of LIFE.arcs) {
    const share = lives.filter((l) => l.arcs[a.id]).length / lives.length;
    assert.ok(share >= 0.03, `${a.id}: ${share.toFixed(3)}`);
  }
});

test('standalone moments all appear, and none takes over', () => {
  const lives = [...firstLives('random'), ...firstLives('starter'), ...firstLives('decliner')];
  const standalone = LIFE.events.filter((e) => e.kind === 'life' && !e.arc);
  for (const e of standalone) {
    const share = lives.filter((l) => l.history.some((h) => h.eventId === e.id)).length / lives.length;
    assert.ok(share > 0, `${e.id} never appears`);
    assert.ok(share <= 0.6, `${e.id} appears in ${share.toFixed(2)} of games`);
  }
});

test('for a player who never starts stories, society still changes the ending', () => {
  let differ = 0;
  let closed1 = 0;
  let closed2 = 0;
  const N = 300;
  for (let seed = 1; seed <= N; seed++) {
    const profile = drawProfile(seed, LIFE.protagonists);
    const schedule = buildSchedule(profile, LIFE.events, seed);
    const first = live(profile, schedule, DEFAULT_SOCIETY, createRng(seed * 13 + 1), null, 'decliner');
    const second = live(profile, schedule, applyPolicies(DEFAULT_SOCIETY, PICKS[profile.typeId], LIFE.policies), createRng(seed * 13 + 2), first, 'decliner');
    const [a, b] = [endingFor(first, LIFE.endings).id, endingFor(second, LIFE.endings).id];
    if (a !== b) differ += 1;
    if (a === 'closed') closed1 += 1;
    if (b === 'closed') closed2 += 1;
  }
  assert.ok(closed1 / N <= 0.55, `life 1 closed ${(closed1 / N).toFixed(2)}`);
  assert.ok(differ / N > 0.5, `ending changes in ${(differ / N).toFixed(2)}`);
});

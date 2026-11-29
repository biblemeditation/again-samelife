// Phase 2: choices cost something, no single way of playing decides the ending, gauges do not pile up at the top.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE } from '../../src/content/life/index.js';
import { applyEffects, cappedGains } from '../../src/life/state.js';
import { endingFor } from '../../src/life/endings.js';
import { simulatePeople, strategyEndings, costlessShare } from '../support/simulate.js';

const g = (health, relation = 5, independence = 5, dream = 5) => ({ health, relation, independence, dream });

test('near the top a gain is one smaller: from 9, +1 keeps 9 and +2 reaches 10', () => {
  assert.equal(applyEffects(g(9), { health: 1 }).health, 9);
  assert.equal(applyEffects(g(9), { health: 2 }).health, 10);
  assert.equal(applyEffects(g(8), { health: 2 }).health, 10);
  assert.equal(applyEffects(g(8), { health: 1 }).health, 9);
  assert.equal(applyEffects(g(10), { health: -1 }).health, 9);
  assert.equal(applyEffects(g(0), { health: -1 }).health, 0);
});

test('cappedGains names the gauges that moved less than the choice said, and why', () => {
  const before = g(9, 10, 0, 5);
  const effects = { health: 1, relation: 1, independence: -1, dream: 1 };
  const after = applyEffects(before, effects);
  assert.deepEqual(cappedGains(effects, before, after), [
    { gauge: 'health', value: 9, why: 'high' },
    { gauge: 'relation', value: 10, why: 'full' },
    { gauge: 'independence', value: 0, why: 'empty' },
  ]);
});

test('세상을 바꾼 삶 needs three times speaking up, not two', () => {
  const life = (n) => ({ gauges: g(5, 7, 5, 5), flags: Array.from({ length: n }, () => 'advocate'), history: [] });
  const changer = LIFE.endings.find((e) => e.id === 'changer');
  assert.equal(Boolean(changer.when(life(2).gauges, life(2).flags, life(2))), false);
  assert.equal(Boolean(changer.when(life(3).gauges, life(3).flags, life(3))), true);
  assert.equal(endingFor(life(3), LIFE.endings).id, 'changer');
});

test('most moments ask for something in return', () => {
  const share = costlessShare(LIFE.events);
  assert.ok(share.life.costless / share.life.n <= 0.4, `삶의 순간 ${share.life.costless}/${share.life.n} cost nothing`);
  assert.ok(share.arc.costless / share.arc.n <= 0.35, `이야기 장면 ${share.arc.costless}/${share.arc.n} cost nothing`);
});

test('every story ending moves a gauge', () => {
  for (const e of LIFE.events.filter((x) => x.arc)) for (const c of e.choices) {
    if (c.end) assert.ok(Object.values(c.effects ?? {}).some((v) => v !== 0), `${e.id}.${c.id}`);
  }
});

test('in everyday moments and stories, 자립 never drops: a cost is tiredness, distance or a plan put off', () => {
  for (const e of LIFE.events.filter((x) => x.kind === 'life')) for (const c of e.choices) {
    assert.ok((c.effects?.independence ?? 0) >= 0, `${e.id}.${c.id} costs 자립`);
  }
});

test('no way of playing wins one ending most of the time in today\'s society', () => {
  const styles = ['random', 'advocate', 'noadvocate', 'health', 'relation', 'independence', 'dream', 'sum', 'balanced'];
  const ends = strategyEndings(400, styles);
  // 문이 닫혔던 삶 is where society's barriers leave a life; a style that mostly ends there is a losing one, not a winning one.
  const top = (ids) => { const m = {}; ids.filter((x) => x !== 'closed').forEach((x) => { m[x] = (m[x] ?? 0) + 1; }); return Math.max(0, ...Object.values(m)) / ids.length; };
  for (const s of styles) {
    // Pursuing one thing only — speaking up, or people — earns its namesake ending (세상을 바꾼 삶, 함께 지은 삶) a little more often (docs/decisions.md).
    const limit = ['advocate', 'relation'].includes(s) ? 0.7 : 0.6;
    assert.ok(top(ends[s]) <= limit, `${s}: ${top(ends[s]).toFixed(2)}`);
  }
});

test('gauges rarely stick at 0 or 10', () => {
  const rows = simulatePeople(400);
  const values = rows.flatMap((r) => r.lives.flatMap((l) => Object.values(l.gauges)));
  const stuck = values.filter((v) => v === 0 || v === 10).length / values.length;
  assert.ok(stuck <= 0.2, `stuck ${stuck.toFixed(3)}`);
});

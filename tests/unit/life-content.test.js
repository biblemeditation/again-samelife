import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, EVENTS, eventById } from '../../src/content/life/index.js';
import { PROTAGONISTS } from '../../src/content/life/protagonists.js';
import { ENDINGS } from '../../src/content/life/endings.js';
import { POLICIES } from '../../src/content/life/policies.js';
import { validateLifeContent } from '../../src/content/life/validate.js';
import { FACTS } from '../../src/content/facts.js';
import { findForbiddenTerms } from '../../src/content/validate.js';
import { DOMAINS } from '../../src/life/society.js';
import { STAGES, STAGE_TARGET, drawProfile, buildSchedule } from '../../src/life/schedule.js';
import { resolveEvent } from '../../src/life/state.js';

const uniform = (level) => Object.fromEntries(DOMAINS.map((d) => [d, level]));

test('life content validates', () => {
  assert.deepEqual(validateLifeContent(LIFE), []);
});

test('every event has an open choice at every society level', () => {
  for (const e of EVENTS.filter((x) => !x.special)) {
    for (let level = 1; level <= 5; level++) {
      assert.ok(resolveEvent(e, uniform(level)).choices.some((c) => c.open), `${e.id} @${level}`);
    }
  }
});

test('coverage minimums per stage and type', () => {
  for (const s of STAGES) assert.ok(EVENTS.filter((e) => e.kind === 'life' && e.stage === s.id).length >= 3, s.id);
  for (const p of PROTAGONISTS) {
    const order = STAGES.map((s) => s.id);
    const earliest = Math.min(...p.onsets.map((o) => (o.stage ? order.indexOf(o.stage) : 0)));
    for (const s of order.slice(earliest)) {
      const n = EVENTS.filter((e) => e.kind === 'society' && e.stage === s && (e.types.includes('all') || e.types.includes(p.id))).length;
      assert.ok(n >= 2, `${p.id} ${s}: ${n}`);
    }
    for (const s of ['school', 'young']) {
      assert.ok(EVENTS.some((e) => e.kind === 'encounter' && e.stage === s && !e.types.includes(p.id)), `${p.id} encounter ${s}`);
    }
    for (const o of p.onsets.filter((x) => x.stage)) assert.ok(EVENTS.some((e) => e.kind === 'onset' && e.types.includes(p.id) && e.onset === o.key), `${p.id} onset ${o.key}`);
    for (const k of ['adapt', 'big']) assert.equal(EVENTS.filter((e) => e.kind === k && e.types.includes(p.id)).length, 1, `${p.id} ${k}`);
  }
  assert.ok(EVENTS.filter((e) => e.kind === 'encounter').length >= 6);
  assert.ok(EVENTS.some((e) => e.kind === 'encounter' && e.types.includes('kidney')), 'invisible disability encounter');
});

test('every percentage in life content is in a cited fact', () => {
  for (const e of EVENTS) {
    const strings = JSON.stringify(e);
    const pcts = strings.match(/\d+(?:\.\d+)?%/g) ?? [];
    if (!pcts.length) continue;
    const fact = FACTS[e.factId];
    assert.ok(fact, `${e.id} cites no fact`);
    for (const pct of pcts) assert.ok(`${fact.short} ${fact.text}`.includes(pct), `${e.id}: ${pct}`);
  }
});

test('no forbidden terms in life content', () => {
  assert.deepEqual(findForbiddenTerms({ EVENTS, ENDINGS, POLICIES, PROTAGONISTS: PROTAGONISTS.map((p) => ({ name: p.name, onsets: p.onsets })) }), []);
});

test('closed ending does not blame the person', () => {
  const closed = ENDINGS.find((e) => e.id === 'closed');
  assert.match(closed.summary, /문/);
  assert.doesNotMatch(closed.summary, /못해서|부족해서|실패/);
  assert.deepEqual(ENDINGS.map((e) => e.id), ['dream', 'changer', 'self', 'together', 'closed', 'steady', 'quiet']);
  assert.equal(ENDINGS.at(-1).when, undefined);
});

test('policies cover every domain twice and fit the budget', () => {
  assert.ok(POLICIES.length >= 10);
  for (const d of DOMAINS) assert.ok(POLICIES.filter((p) => p.domain === d).length >= 2, d);
});

test('new facts exist with sources', () => {
  for (const id of ['kr-employment', 'kr-quota', 'kr-special-ed', 'kr-placement', 'kr-living', 'kr-income', 'kr-transit-discrimination', 'who-early-death']) {
    assert.ok(FACTS[id]?.source && FACTS[id]?.url, id);
  }
});

test('every protagonist schedule over 200 seeds meets targets', () => {
  for (const p of PROTAGONISTS) {
    for (let seed = 1; seed <= 200; seed++) {
      const prof = drawProfile(seed, PROTAGONISTS, { who: p.id });
      const sched = buildSchedule(prof, EVENTS, seed);
      const count = {};
      for (const id of sched) {
        const e = eventById(id);
        const st = e.stage === 'any' ? (e.kind === 'adapt' ? prof.adaptStage : prof.bigStage) : e.stage;
        count[st] = (count[st] ?? 0) + 1;
      }
      for (const [st, n] of Object.entries(STAGE_TARGET)) assert.ok((count[st] ?? 0) >= n, `${p.id} seed ${seed} ${st}: ${count[st]}`);
      const iOnset = sched.findIndex((id) => eventById(id).kind === 'onset');
      const iAdapt = sched.findIndex((id) => eventById(id).kind === 'adapt');
      if (iOnset >= 0) assert.equal(iAdapt, iOnset + 1, `${p.id} seed ${seed}`);
    }
  }
});


test('the bus event does not claim step buses in a society that replaced them', () => {
  const bus = EVENTS.find((e) => e.id === 'soc-young-bus');
  assert.ok(bus.textHigh && !/계단 버스/.test(bus.textHigh));
});

test('the school-trip lock reason fits teens who see, hear or learn differently', () => {
  const trip = EVENTS.find((e) => e.id === 'soc-teen-trip');
  assert.ok(!trip.types.includes('mobility'));
  assert.doesNotMatch(trip.choices.find((c) => c.id === 'aide').locked, /갈 수 있는 곳이 아니/);
});

test('there are 24 gauge moments, one per gauge × level × band', async () => {
  const { GAUGE_EVENTS } = await import('../../src/content/life/events-gauge.js');
  const ids = ['health', 'relation', 'independence', 'dream'].flatMap((g) => ['low', 'high'].flatMap((l) => ['youth', 'adult', 'old'].map((b) => `gauge-${g}-${l}-${b}`)));
  assert.equal(GAUGE_EVENTS.length, 24);
  assert.deepEqual(new Set(GAUGE_EVENTS.map((e) => e.id)), new Set(ids));
  for (const e of GAUGE_EVENTS) assert.ok(EVENTS.includes(e), `${e.id} is in EVENTS`);
});

test('low moments lean on society, high moments trade something', async () => {
  const { GAUGE_EVENTS } = await import('../../src/content/life/events-gauge.js');
  const trades = (fx) => Object.values(fx ?? {}).some((d) => d > 0) && Object.values(fx ?? {}).some((d) => d < 0);
  for (const e of GAUGE_EVENTS) {
    if (e.level === 'low') {
      assert.ok(e.domain && e.factId, `${e.id} domain/fact`);
      const gated = e.choices.filter((c) => c.requires);
      assert.ok(gated.length >= 1, `${e.id} gated choice`);
      for (const c of gated) assert.doesNotMatch(c.locked, /못해서|부족해서|탓/, `${e.id}.${c.id} lock reason`);
      assert.doesNotMatch(e.text, /못해서|부족해서|탓|게을/, `${e.id} text`);
    } else {
      assert.ok(e.choices.some((c) => trades(c.effects) || trades(c.byLevel?.low?.effects) || trades(c.byLevel?.high?.effects)), `${e.id} trade`);
    }
  }
});

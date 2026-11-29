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
import { STAGES, STAGE_TARGET, drawProfile, buildSchedule, PRE_ONSET_TARGET } from '../../src/life/schedule.js';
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
  assert.deepEqual(ENDINGS.map((e) => e.id), ['dream', 'changer', 'self', 'steady', 'together', 'closed', 'quiet']);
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
      // Before an adult onset the stages are shorter (spec Phase 3.1).
      const order = STAGES.map((x) => x.id);
      const pre = (st) => ['young', 'middle'].includes(prof.onsetStage) && order.indexOf(st) < order.indexOf(prof.onsetStage);
      for (const [st, n] of Object.entries(STAGE_TARGET)) {
        const want = pre(st) ? (PRE_ONSET_TARGET[st] ?? n) : n;
        assert.ok((count[st] ?? 0) >= want, `${p.id} seed ${seed} ${st}: ${count[st]}`);
      }
      // The onset, then (for an adult onset) home and work, then 나만의 방법.
      const iOnset = sched.findIndex((id) => eventById(id).kind === 'onset');
      const iAdapt = sched.findIndex((id) => eventById(id).kind === 'adapt');
      const follow = sched.filter((id) => eventById(id).followsOnset).length;
      if (iOnset >= 0) assert.equal(iAdapt, iOnset + 1 + follow, `${p.id} seed ${seed}`);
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


test('자립 drops only when someone else decides, never for asking, sharing or advising', async () => {
  const { GAUGE_EVENTS } = await import('../../src/content/life/events-gauge.js');
  // 자립 is self-determination with chosen help (스스로 선 삶: 필요한 도움은 골라 쓰며).
  const othersDecide = new Set(['gauge-independence-low-youth.follow', 'gauge-independence-low-adult.stay', 'gauge-independence-low-old.leave']);
  for (const e of GAUGE_EVENTS) for (const c of e.choices) {
    const fx = [c.effects, c.byLevel?.low?.effects, c.byLevel?.high?.effects].filter(Boolean);
    if (fx.some((f) => (f.independence ?? 0) < 0)) assert.ok(othersDecide.has(`${e.id}.${c.id}`), `${e.id}.${c.id} costs 자립`);
  }
});

test('every 관계-high moment has a choice whose cost is not friction with people', async () => {
  const { GAUGE_EVENTS } = await import('../../src/content/life/events-gauge.js');
  for (const e of GAUGE_EVENTS.filter((x) => x.gauge === 'relation' && x.level === 'high')) {
    assert.ok(e.choices.some((c) => (c.effects.relation ?? 0) >= 0), `${e.id}`);
    assert.ok(e.choices.every((c) => !/다투|서운/.test(c.result)) || e.choices.some((c) => !/다투|서운/.test(c.result) && (c.effects.relation ?? 0) >= 0), `${e.id}`);
  }
});

test('adult and old 건강-high moments fit someone who uses a wheelchair', async () => {
  const { GAUGE_EVENTS } = await import('../../src/content/life/events-gauge.js');
  for (const e of GAUGE_EVENTS.filter((x) => x.gauge === 'health' && x.level === 'high' && x.band !== 'youth')) {
    const words = [e.title, e.text, ...e.choices.flatMap((c) => [c.label, c.result])].join(' ');
    assert.doesNotMatch(words, /다리|무릎|걸어|걷기|걷는|달리|뛰/, e.id);
  }
});

test('moment lock reasons speak to everyone, and low moments do not blame habits', async () => {
  const { GAUGE_EVENTS } = await import('../../src/content/life/events-gauge.js');
  for (const e of GAUGE_EVENTS) {
    for (const c of e.choices.filter((x) => x.requires)) assert.doesNotMatch(c.locked, /화면 읽기|자막|수어|점자|휠체어/, `${e.id}.${c.id}`);
    if (e.level === 'low') assert.doesNotMatch(e.text, /바쁘게 지내다|게을|탓/, e.id);
  }
});

const BODY_ASSUMPTION = /걸어|걷기|걸었|걸음|달리|뛰어|뒹굴|나르며|눈으로 보|귀로 듣|소리를 듣|목소리만|음악 듣기|노래를 들었|음악을 들었|소리를 들었/;
const ALLOWED_IDIOMS = /강의(를)? 들었어요|강의 듣기|강의를 듣/g;

test('story arcs pass validateArcs', async () => {
  const { ARCS } = await import('../../src/content/life/arcs.js');
  const { validateArcs } = await import('../../src/content/life/validate.js');
  assert.deepEqual(validateArcs(ARCS), []);
});

test('arc scenes make no body or sense assumptions', async () => {
  const { ARC_EVENTS } = await import('../../src/content/life/arcs.js');
  for (const e of ARC_EVENTS) {
    const words = [e.title, e.text, ...e.choices.flatMap((c) => [c.label, c.result, c.end ?? '', c.locked ?? ''])].join(' ');
    assert.doesNotMatch(words.replace(ALLOWED_IDIOMS, ''), BODY_ASSUMPTION, e.id);
    assert.ok(EVENTS.includes(e), `${e.id} is in EVENTS`);
  }
});

test('arcs pass through society doors', async () => {
  const { ARCS } = await import('../../src/content/life/arcs.js');
  const gated = ARCS.filter((a) => a.steps.some((s) => Object.values(s.variants).some((ev) => ev.choices.some((c) => c.requires))));
  assert.ok(gated.length >= 6, `${gated.length} arcs with a society door`);
});

test('arc counts by start stage', async () => {
  const { ARCS } = await import('../../src/content/life/arcs.js');
  const starts = {};
  for (const a of ARCS) starts[a.steps[0].stage] = (starts[a.steps[0].stage] ?? 0) + 1;
  assert.equal(ARCS.length, 20);
  assert.deepEqual(starts, { child: 3, school: 4, teen: 4, young: 5, middle: 4 });
});


test('society doors open their own branch in at least six arcs', async () => {
  const { ARCS } = await import('../../src/content/life/arcs.js');
  const withOwnBranch = ARCS.filter((a) => a.steps.some((s, i) => i < a.steps.length - 1 && Object.values(s.variants).some((ev) => {
    const openPaths = new Set(ev.choices.filter((c) => !c.requires).map((c) => c.path));
    return ev.choices.some((c) => c.requires && c.path && !openPaths.has(c.path));
  })));
  assert.ok(withOwnBranch.length >= 6, `${withOwnBranch.length} arcs where an open door leads somewhere else`);
});

test('declining a story still gives the moment a small result', async () => {
  const { ARCS } = await import('../../src/content/life/arcs.js');
  for (const a of ARCS) for (const c of a.steps[0].variants.start.choices.filter((x) => !x.path)) {
    assert.ok(Object.values(c.effects).some((v) => v !== 0), `${a.id}.${c.id}`);
  }
});

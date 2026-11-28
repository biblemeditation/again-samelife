import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FACTS } from '../../src/content/facts.js';
import { REGISTRY, chapterWeights } from '../../src/content/registry.js';
import { COPY } from '../../src/content/copy.js';
import { CONFIG } from '../../src/content/config.js';
import { validateChapter, findForbiddenTerms } from '../../src/content/validate.js';
import { CHAPTERS } from '../../src/content/chapters/index.js';

const REQUIRED_FACTS = ['who-1in6', 'kr-registered', 'kr-types', 'kr-new-hearing', 'kr-acquired', 'braille-literacy',
  'blind-share', 'lowfloor-bus', 'mobility-impaired', 'kiosk-law', 'ksl-law', 'relay-107', 'simulation-research',
  'easy-read', 'registered-vs-who'];

test('facts include every required id', () => {
  assert.deepEqual(Object.keys(FACTS).sort(), [...REQUIRED_FACTS].sort());
});

test('every fact has source, year and https url', () => {
  for (const f of Object.values(FACTS)) {
    assert.ok(f.source && f.short && f.text, f.id);
    assert.ok(Number.isInteger(f.year) && f.year >= 2006 && f.year <= 2026, f.id);
    assert.match(f.url, /^https:\/\//, f.id);
  }
});

test('press-only figures are marked 보도 기준', () => {
  assert.equal(FACTS['braille-literacy'].basis, '보도 기준');
  assert.equal(FACTS['blind-share'].basis, '보도 기준');
});

test('key numbers match the spec', () => {
  assert.match(FACTS['kr-acquired'].short, /88\.1%/);
  assert.match(FACTS['lowfloor-bus'].short, /44\.4%/);
  assert.match(FACTS['who-1in6'].short, /6명 중 1명/);
  assert.match(FACTS['kr-registered'].short, /5\.1%/);
});

test('registry has 15 types summing to ~100', () => {
  assert.equal(REGISTRY.types.length, 15);
  const sum = REGISTRY.types.reduce((s, t) => s + t.percent, 0);
  assert.ok(sum > 99 && sum < 101, String(sum));
  assert.equal(new Set(REGISTRY.types.map((t) => t.key)).size, 15);
});

test('chapterWeights sums mapped types', () => {
  const w = chapterWeights(REGISTRY, ['mobility', 'develop']);
  assert.deepEqual(Object.keys(w).sort(), ['develop', 'mobility']);
  assert.ok(w.mobility > w.develop);
  const intellectual = REGISTRY.types.find((t) => t.key === 'intellectual').percent;
  const autism = REGISTRY.types.find((t) => t.key === 'autism').percent;
  assert.ok(Math.abs(w.develop - (intellectual + autism)) < 1e-9);
});

test('config defaults: blank campaign, intentional barrier labels on', () => {
  assert.deepEqual(CONFIG.campaign, { name: '', url: '', hashtag: '' });
  assert.equal(CONFIG.intentionalBarrierLabels, true);
  assert.ok(['standalone', 'artifact'].includes(CONFIG.target));
});

test('copy has closing line and five pledges', () => {
  assert.equal(COPY.epilogue.closing, '그 사람은 그대로였습니다. 바뀐 건 세상이었습니다.');
  assert.equal(COPY.pledges.length, 5);
  assert.equal(new Set(COPY.pledges.map((p) => p.id)).size, 5);
  assert.ok(COPY.reading.length >= 5);
});

test('findForbiddenTerms flags bare terms, allows quoted teaching', () => {
  assert.equal(findForbiddenTerms({ a: '장애를 극복한 사람' }).length, 1);
  assert.equal(findForbiddenTerms({ a: ['병을 앓는 중'] }).length, 1);
  assert.equal(findForbiddenTerms(["'장애우' 대신 '장애인'"]).length, 0);
  assert.equal(findForbiddenTerms(['‘정상인’ 대신 ‘비장애인’']).length, 0);
  assert.deepEqual(findForbiddenTerms({ a: { b: '장님' } })[0].path, 'a.b');
});

test('COPY and FACTS contain no forbidden terms', () => {
  assert.deepEqual(findForbiddenTerms(COPY), []);
  assert.deepEqual(findForbiddenTerms(FACTS), []);
});

test('validateChapter reports structural errors', () => {
  assert.ok(validateChapter({ id: 'nope' }).length > 0);
  assert.ok(validateChapter({}).length > 0);
});

test('every chapter in CHAPTERS validates and is clean', () => {
  for (const c of CHAPTERS) {
    assert.deepEqual(validateChapter(c), [], c.id);
    assert.deepEqual(findForbiddenTerms(c), [], c.id);
  }
});

import { fixtureChapter } from '../fixtures/chapter.js';

test('validateChapter accepts a valid chapter', () => {
  assert.deepEqual(validateChapter(fixtureChapter), []);
});

test('validateChapter catches broken references', () => {
  const broken = structuredClone(fixtureChapter);
  broken.cards[0].helps = ['nobody'];
  broken.replay.requires.blind = ['teleport'];
  broken.reveal.factIds = ['no-such-fact'];
  const errors = validateChapter(broken);
  assert.ok(errors.some((e) => /nobody/.test(e)));
  assert.ok(errors.some((e) => /teleport/.test(e)));
  assert.ok(errors.some((e) => /no-such-fact/.test(e)));
});

test('validateChapter enforces card mix and budget', () => {
  const noBad = structuredClone(fixtureChapter);
  noBad.cards[5].quality = 'partial';
  assert.ok(validateChapter(noBad).some((e) => /bad/.test(e)));
  const budget = structuredClone(fixtureChapter);
  budget.budget = 2;
  assert.ok(validateChapter(budget).some((e) => /budget/.test(e)));
});

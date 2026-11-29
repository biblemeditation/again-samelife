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
  'easy-read', 'registered-vs-who', 'kr-employment', 'kr-quota', 'kr-special-ed', 'kr-placement', 'kr-living',
  'kr-income', 'kr-transit-discrimination', 'who-early-death'];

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
  assert.equal(findForbiddenTerms('보통 사람에게는요').length, 1);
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

test('validateChapter checks featureHelps references', () => {
  const ch = { ...structuredClone(fixtureChapter), featureHelps: { voice: ['ghost'] } };
  assert.ok(validateChapter(ch).some((e) => /ghost/.test(e)));
});

test('validateChapter enforces card mix and budget', () => {
  const noBad = structuredClone(fixtureChapter);
  noBad.cards[5].quality = 'partial';
  assert.ok(validateChapter(noBad).some((e) => /bad/.test(e)));
  const budget = structuredClone(fixtureChapter);
  budget.budget = 2;
  assert.ok(validateChapter(budget).some((e) => /budget/.test(e)));
});


import { readFile, readdir } from 'node:fs/promises';
import pathMod from 'node:path';

async function allSrc(dir = 'src') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = pathMod.join(dir, e.name);
    if (e.isDirectory()) out.push(...await allSrc(p));
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}
/** Pulls the contents of '…', "…" and `…` literals out of JS source. */
function stringLiterals(code) {
  const out = [];
  const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
  let m;
  while ((m = re.exec(code))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

test('string literal extractor sees quoted teaching as quoted', () => {
  const lits = stringLiterals(`const a = "'장애우' 대신 '장애인'"; const b = '장애를 극복';`);
  assert.equal(findForbiddenTerms(lits[0]).length, 0);
  assert.equal(findForbiddenTerms(lits[1]).length, 1);
});

test('no forbidden terms in any string in src (scenes and logic included)', async () => {
  const found = [];
  for (const f of await allSrc()) {
    if (f.endsWith('validate.js')) continue;
    for (const lit of stringLiterals(await readFile(f, 'utf8'))) {
      for (const hit of findForbiddenTerms(lit)) found.push(`${f}: ${hit.term} — ${hit.excerpt}`);
    }
  }
  assert.deepEqual(found, []);
});

test('every percentage in chapter copy is backed by a fact the chapter cites', () => {
  for (const c of CHAPTERS) {
    const cited = new Set([c.ox.factId, ...c.reveal.factIds, ...c.cards.map((card) => card.factId).filter(Boolean)]);
    const factText = [...cited].map((id) => `${FACTS[id].short} ${FACTS[id].text}`).join(' ');
    const strings = JSON.stringify({ ...c, scenes: { ...c.scenes, map: [] } });
    for (const pct of strings.match(/\d+(?:\.\d+)?%/g) ?? []) assert.ok(factText.includes(pct), `${c.id}: ${pct} not in cited facts`);
  }
});

test('lottery note names every legal type the game does not play', () => {
  const note = COPY.lottery.otherTypesNote;
  for (const t of REGISTRY.types.filter((x) => !x.chapter)) {
    const stem = t.label.replace(/장애$/, '');
    assert.ok(note.includes(stem), `missing ${t.label}`);
  }
  assert.doesNotMatch(note, /뇌병변[^.]*잘 보이지 않는/);
});

test('hearing copy fits both variants', async () => {
  const { hearing } = await import('../../src/content/chapters/hearing.js');
  for (const o of hearing.persona.onsets) assert.doesNotMatch(o.label, /때부터 듣지 못했어요|청력을 잃었어요/);
  const step3 = hearing.scenes.skill.steps[2].choices[0];
  assert.doesNotMatch(`${step3.sign} ${step3.relay}`, /농인이라/);
  assert.doesNotMatch(hearing.scenes.barrier.late, /두 번/);
});

test('the game never names the reference site or "80억"', async () => {
  const hits = [];
  for (const f of await allSrc()) {
    for (const lit of stringLiterals(await readFile(f, 'utf8'))) if (/80억|1in8b|8 billion/i.test(lit)) hits.push(`${f}: ${lit.slice(0, 40)}`);
  }
  assert.deepEqual(hits, []);
});

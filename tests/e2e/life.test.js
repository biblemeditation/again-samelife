import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

const STAGE_LABELS = ['어린 시절', '학교', '청소년', '청년', '중년', '노년'];

async function press(page, locator) {
  await locator.focus();
  await page.keyboard.press('Enter');
}
const phase = (page) => page.getAttribute('.life-main', 'data-phase');

/** Draw the person, answer the O/X, start the first life. */
async function beginLife(page) {
  await page.waitForSelector('.scene--draw');
  await press(page, page.getByRole('button', { name: '뽑기', exact: true }));
  await page.waitForSelector('.birth');
  await press(page, page.getByRole('button', { name: /^O/ }));
  await press(page, page.getByRole('button', { name: '삶 시작하기' }));
  await press(page, page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }));
  await page.waitForSelector('.life-main');
}

/** One keyboard step: continue, skip a special, or take the first open choice. */
async function step(page) {
  const p = await phase(page);
  // A fact to guess first (Phase 5.6): see it straight away.
  if (p === 'outcome' && (await page.locator('.guess').count())) await press(page, page.getByRole('button', { name: '바로 볼게요' }));
  if (p === 'transition' || p === 'outcome' || p === 'recap') await press(page, page.locator('.life-main').getByRole('button', { name: '계속' }));
  else if (p === 'special') await press(page, page.getByRole('button', { name: '이 장면 건너뛰기' }));
  else await press(page, page.locator('.life-choice:not([aria-disabled="true"])').first());
  return p;
}

test('first life by keyboard reaches an ending', async () => {
  const game = await openGame(server, '?who=sight&onset=disease&seed=3&timers=off');
  const { page } = game;
  try {
    await page.waitForSelector('.scene--draw');
    assert.deepEqual(await runAxe(page), []);
    await press(page, page.getByRole('button', { name: '뽑기', exact: true }));
    await page.waitForSelector('.birth');
    const birth = await page.textContent('.birth');
    assert.match(birth, /서지우/);
    assert.match(birth, /스물여덟 살/);
    assert.deepEqual(await runAxe(page), []);
    await press(page, page.getByRole('button', { name: /^O/ }));
    assert.equal(await page.getAttribute('.ox button[aria-pressed="true"]', 'data-answer'), 'o');
    await press(page, page.getByRole('button', { name: '삶 시작하기' }));
    await press(page, page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }));
    await page.waitForSelector('.life-main');

    const seen = new Set();
    let axedEvent = false;
    let axedOutcome = false;
    for (let i = 0; i < 120 && !(await page.locator('.scene--ending').count()); i++) {
      seen.add((await page.textContent('.life-head__stage')).trim());
      const p = await phase(page);
      if (p === 'event' && !axedEvent) { axedEvent = true; assert.deepEqual(await runAxe(page), [], 'event'); }
      if (p === 'outcome' && !axedOutcome) { axedOutcome = true; assert.deepEqual(await runAxe(page), [], 'outcome'); }
      await step(page);
    }
    await page.waitForSelector('.scene--ending');
    assert.deepEqual([...seen], STAGE_LABELS);
    assert.ok(axedEvent && axedOutcome);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('locked choice explains itself', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&seed=3&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    let locked = null;
    for (let i = 0; i < 120 && !locked; i++) {
      if ((await phase(page)) === 'event' && (await page.locator('.life-choice[aria-disabled="true"]').count())) {
        locked = page.locator('.life-choice[aria-disabled="true"]').first();
        break;
      }
      await step(page);
    }
    assert.ok(locked, 'a locked choice appears in the first life');
    assert.match(await locked.textContent(), /🔒/);
    const reason = (await locked.locator('.life-choice__reason').textContent()).trim();
    assert.ok(reason.length > 3);
    const title = await page.textContent('.life-event h2');
    await press(page, locked);
    await page.waitForFunction((r) => document.getElementById('live-polite').textContent.includes(r), reason);
    assert.equal(await phase(page), 'event');
    assert.equal(await page.textContent('.life-event h2'), title);
  } finally {
    await game.close();
  }
});

test('gauge change is shown as text', async () => {
  const game = await openGame(server, '?scene=prologue&seed=5&timers=off');
  const { page } = game;
  try {
    await page.waitForSelector('.scene--prologue');
    await press(page, page.locator('.scene--prologue .actions').last().getByRole('button'));
    await beginLife(page);
    let chips = 0;
    for (let i = 0; i < 40 && !chips; i++) {
      await step(page);
      if ((await phase(page)) === 'outcome') chips = await page.locator('.delta').count();
    }
    assert.ok(chips > 0, 'an outcome shows gauge chips');
    const chip = (await page.locator('.delta').first().textContent()).trim();
    assert.match(chip, /^(건강|관계|자립|꿈) [+−]\d$/);
    const name = chip.split(' ')[0];
    await page.waitForFunction((n) => /지금 \d+/.test(document.getElementById('live-polite').textContent) && document.getElementById('live-polite').textContent.includes(n), name);
    const meter = page.getByRole('meter', { name, exact: true });
    assert.match(await meter.getAttribute('aria-valuetext'), /^10 중 \d+$/);
    if (await page.locator('.guess').count()) await press(page, page.getByRole('button', { name: '바로 볼게요' }));
    await press(page, page.locator('.life-main').getByRole('button', { name: '계속' }));
    assert.deepEqual(await page.$$eval('.gauge__pop', (els) => els.map((e) => e.textContent).filter(Boolean)), [], 'old +1 pops are cleared');
  } finally {
    await game.close();
  }
});

/** Plays until an ending or the final screen. Returns the titles of the events lived, in order;
 *  `.repeated` holds the life-2 moments that went by on their own (listed on the next stage card). */
async function playToEnd(page, { onEvent } = {}) {
  const titles = [];
  const repeated = [];
  let drifts = 0;
  for (let i = 0; i < 160; i++) {
    if (await page.locator('.scene--ending, .scene--final').count()) break;
    const p = await phase(page);
    if (p === 'transition') drifts += await page.locator('.drift__line').count();
    if (p === 'transition' || p === 'recap') repeated.push(...(await page.$$eval('.replay__item .replay__text .muted', (els) => els.map((e) => e.textContent.replace(/ · $/, '').trim()))));
    if (p === 'event' || p === 'special') {
      // 나만의 방법 carries its heading in the scene below the card (Phase 5.7), so take the first heading in the play area.
      // "한결 씨의 방법: …" names the same scene as its title "나만의 방법: …", which the life-2 recap lists.
      if (!(await page.locator('.life-event--gauge').count())) titles.push((await page.locator('.life-main h2').first().textContent()).trim().replace(/^\S+ 씨의 방법: /, '나만의 방법: '));
      if (onEvent) await onEvent(p);
    }
    await step(page);
  }
  // Not array items, so deepEqual on two title lists compares only the events.
  Object.defineProperty(titles, 'drifts', { value: drifts, enumerable: false });
  Object.defineProperty(titles, 'repeated', { value: repeated, enumerable: false });
  return titles;
}

async function changeSociety(page, names) {
  await press(page, page.getByRole('button', { name: '사회 바꾸기' }));
  await page.waitForSelector('.scene--society');
  for (const name of names) await press(page, page.getByRole('button', { name }));
  await press(page, page.getByRole('button', { name: '같은 삶 다시 살기' }));
  await page.waitForSelector('.life-main');
}

test('full run: life 1 → society → life 2 → final', async () => {
  const game = await openGame(server, '?who=sight&onset=disease&seed=3&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    await playToEnd(page);
    await page.waitForSelector('.scene--ending');
    const ending = await page.textContent('.scene--ending');
    assert.match(ending, /모은 엔딩 1\/7/);
    assert.match(ending, /지나온 삶/);
    assert.equal(await page.locator('.ox-reveal .stamp').count(), 1);
    assert.match(await page.textContent('.ox-reveal'), /내 답: O/);
    assert.deepEqual(await runAxe(page), []);

    await press(page, page.getByRole('button', { name: '사회 바꾸기' }));
    await page.waitForSelector('.scene--society');
    assert.match(await page.textContent('.budget'), /남은 예산 5/);
    await press(page, page.getByRole('button', { name: '직원 호출 벨' }));
    await page.waitForFunction(() => document.getElementById('live-polite').textContent.includes('정보 단계는 그대로예요'));
    await press(page, page.getByRole('button', { name: '직원 호출 벨' }));
    await press(page, page.getByRole('button', { name: '수어통역·쉬운 정보' }));
    await page.waitForFunction(() => document.getElementById('live-polite').textContent.includes('정보 2 → 4'));
    await press(page, page.getByRole('button', { name: '근로지원인 확대' }));
    assert.match(await page.textContent('.budget'), /남은 예산 1/);
    assert.equal(await page.getByRole('button', { name: '저상버스 100%' }).getAttribute('aria-disabled'), 'true');
    assert.match(await page.textContent('.scene--society'), /한국어를 배우는 이주민/);
    assert.match(await page.textContent('.policy-group[data-domain="info"] .policy-group__change'), /2 → 4/);
    assert.deepEqual(await runAxe(page), []);
    await press(page, page.getByRole('button', { name: '같은 삶 다시 살기' }));
    await page.waitForSelector('.life-main');
    assert.match(await page.textContent('.life-head__name'), /두 번째 삶/);

    let badges = 0;
    await playToEnd(page, { onEvent: async () => { badges += await page.locator('.life-choice__badge').count(); } });
    assert.ok(badges > 0, 'life 2 marks the choices made in life 1');
    await page.waitForSelector('.scene--final');
    assert.equal(await page.locator('.final__ending').count(), 2);
    assert.equal(await page.locator('.final__closing .line').count(), 2);
    assert.equal(await page.locator('input[name="pledge"]').count(), 5);
    assert.match(await page.textContent('.final'), /열린 문/);
    assert.deepEqual(await runAxe(page), []);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('life 2 meets the same events: what society touched is lived again, the rest repeats and is listed', async () => {
  const game = await openGame(server, '?who=hearing&onset=childhood-illness&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    const first = await playToEnd(page);
    await changeSociety(page, ['활동지원 시간 확대', '수어통역·쉬운 정보']);
    assert.match(await page.textContent('.life-main'), /사회가 바꾼 순간만 다시 직접 고르고/);
    const second = await playToEnd(page);
    assert.ok(second.repeated.length > 0, 'some moments repeat on their own');
    assert.ok(second.length < first.length, `fewer scenes to play: ${second.length} < ${first.length}`);
    assert.deepEqual([...second, ...second.repeated].sort(), [...first].sort());
    await page.waitForSelector('.scene--final');
  } finally {
    await game.close();
  }
});

test('same choice can open in life 2', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&seed=3&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    let target = null;
    await playToEnd(page, {
      onEvent: async (p) => {
        if (target || p !== 'event') return;
        const locked = page.locator('.life-choice[aria-disabled="true"]');
        if (!(await locked.count())) return;
        target = {
          title: (await page.textContent('.life-event h2')).trim(),
          label: (await locked.first().locator('.life-choice__text').textContent()).trim(),
          domain: await locked.first().getAttribute('data-domain'),
        };
      },
    });
    assert.ok(target, 'a locked choice in life 1');
    await press(page, page.getByRole('button', { name: '사회 바꾸기' }));
    await page.waitForSelector('.scene--society');
    const cards = page.locator(`.policy-group[data-domain="${target.domain}"] .policy:not(.policy--partial)`);
    for (let i = 0; i < (await cards.count()); i++) await press(page, cards.nth(i));
    await press(page, page.getByRole('button', { name: '같은 삶 다시 살기' }));
    await page.waitForSelector('.life-main');
    let found = false;
    for (let i = 0; i < 160 && !found; i++) {
      if ((await phase(page)) === 'event' && (await page.textContent('.life-event h2')).trim() === target.title) {
        const choice = page.locator('.life-choice', { has: page.locator('.life-choice__text', { hasText: target.label }) });
        assert.equal(await choice.getAttribute('aria-disabled'), null);
        found = true;
        break;
      }
      await step(page);
    }
    assert.ok(found, 'the same event comes back in life 2');
  } finally {
    await game.close();
  }
});

test('endings gallery counts', async () => {
  const game = await openGame(server, '?who=develop&seed=6&timers=off', {
    initScript: () => localStorage.setItem('same-day/v2', JSON.stringify({ progress: { seed: 1, endingsSeen: ['dream', 'together'], pledge: null } })),
  });
  const { page } = game;
  try {
    await beginLife(page);
    await playToEnd(page);
    await page.waitForSelector('.scene--ending');
    const id = await page.getAttribute('.scene--ending', 'data-ending');
    const n = new Set(['dream', 'together', id]).size;
    assert.match(await page.textContent('.gallery'), new RegExp(`모은 엔딩 ${n}/7`));
    assert.equal(await page.locator('.gallery__item.is-seen').count(), n);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('same-day/v2')).progress.endingsSeen);
    assert.ok(saved.includes(id));
  } finally {
    await game.close();
  }
});

test('a child meets their own way as the adult they will become', async () => {
  const game = await openGame(server, '?who=develop&seed=2&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    let note = null;
    for (let i = 0; i < 40 && !note; i++) {
      if ((await phase(page)) === 'special' && (await page.locator('.life-event--adapt').count())) {
        note = await page.textContent('.life-event__note');
        break;
      }
      await step(page);
    }
    assert.match(note ?? '', /어른이 된 정다온 씨/);
    assert.match(await page.textContent('.life-head__stage'), /어린 시절|학교|청소년/);
  } finally {
    await game.close();
  }
});

test('the next visit draws a new life: the stored seed moves on once a person is drawn', async () => {
  const game = await openGame(server, '?seed=3&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '시작하기' }).click();
    await page.getByRole('button', { name: '누구의 삶일지 뽑으러 가기' }).click();
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.waitForSelector('.birth');
    const first = await page.textContent('#birth-name');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('same-day/v2')).progress.seed);
    assert.notEqual(stored, 3);
    await page.goto(`${server.url}/same-day.html?scene=draw`);
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.waitForSelector('.birth');
    const again = await page.evaluate(() => JSON.parse(localStorage.getItem('same-day/v2')).progress.seed);
    assert.notEqual(again, stored, 'each draw moves the seed on');
    assert.ok(first.length > 0);
  } finally {
    await game.close();
  }
});

test('skipping a big event in a closed society still costs what the barrier costs, and shows the fact', async () => {
  const game = await openGame(server, '?who=sight&onset=disease&seed=3&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    let checked = false;
    for (let i = 0; i < 80 && !checked; i++) {
      if ((await phase(page)) === 'special' && (await page.locator('.life-event--big').count())) {
        await press(page, page.getByRole('button', { name: '이 장면 건너뛰기' }));
        assert.match(await page.textContent('.life-outcome'), /한참/);
        assert.ok(await page.locator('.life-outcome .delta--down').count() > 0);
        assert.equal(await page.locator('.life-outcome .fact').count(), 1);
        checked = true;
        break;
      }
      await step(page);
    }
    assert.ok(checked, 'reached the big event');
  } finally {
    await game.close();
  }
});

test('leaving a special event stops its speech', async () => {
  const game = await openGame(server, '?who=sight&onset=congenital&seed=3&timers=off', {
    initScript: () => {
      window.__cancels = 0;
      const synth = window.speechSynthesis;
      if (synth) { const orig = synth.cancel.bind(synth); synth.cancel = () => { window.__cancels += 1; return orig(); }; }
    },
  });
  const { page } = game;
  try {
    await beginLife(page);
    for (let i = 0; i < 20; i++) {
      if ((await phase(page)) === 'special') break;
      await step(page);
    }
    assert.equal(await phase(page), 'special');
    const before = await page.evaluate(() => window.__cancels);
    await press(page, page.getByRole('button', { name: '이 장면 건너뛰기' }));
    assert.ok((await page.evaluate(() => window.__cancels)) > before, 'speech.cancel called when the special ends');
  } finally {
    await game.close();
  }
});

test('a gauge moment names its cause', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    let found = false;
    for (let i = 0; i < 120 && !found; i++) {
      if ((await phase(page)) === 'event' && (await page.locator('.life-event--gauge').count())) { found = true; break; }
      await step(page);
    }
    assert.ok(found, 'a 지금의 나 moment appears');
    assert.match((await page.textContent('.life-event--gauge .eyebrow')).trim(), /^지금의 나 · (건강이|관계가|자립이|꿈이) (많이 낮아요|아주 (좋아요|높아요|커요))$/);
    assert.deepEqual(await runAxe(page), []);
    await press(page, page.locator('.life-choice:not([aria-disabled="true"])').first());
    // Its result has a screen of its own when it brings a fact for the first time, otherwise it tops the next screen (Phase 5a).
    assert.ok((await phase(page)) === 'outcome' || (await page.locator('.life-after').count()) > 0);
  } finally {
    await game.close();
  }
});

async function toDrift(page) {
  for (let i = 0; i < 160; i++) {
    if ((await phase(page)) === 'transition' && (await page.locator('.drift__line').count())) return true;
    if (await page.locator('.scene--ending').count()) return false;
    await step(page);
  }
  return false;
}

test('stage change shows how the gauges moved each other', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    assert.ok(await toDrift(page), 'a transition shows drift');
    assert.match(await page.textContent('.drift'), /지난 시간 동안/);
    for (const line of await page.locator('.drift__line').all()) {
      assert.ok((await line.locator('.drift__text').textContent()).trim().length > 4);
      for (const chip of await line.locator('.delta').allTextContents()) assert.match(chip.trim(), /^(건강|관계|자립|꿈) [+−]\d$/);
    }
    const firstText = (await page.locator('.drift__text').first().textContent()).trim();
    await page.waitForFunction((t) => { const live = document.getElementById('live-polite').textContent; return live.includes('지난 시간 동안') && live.includes(t); }, firstText);
    if (await page.locator('.drift .delta').count()) assert.match(await page.textContent('#live-polite'), /지금 \d+/);
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await game.close();
  }
  const small = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off', {
    viewport: { width: 360, height: 740 },
    initScript: () => localStorage.setItem('same-day/v2', JSON.stringify({ settings: { textSize: 'l' } })),
  });
  try {
    await beginLife(small.page);
    assert.ok(await toDrift(small.page));
    assert.ok(await small.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'no overflow on a drift card at 360px');
  } finally {
    await small.close();
  }
});

test('ending recap shows how the gauges moved', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    const met = await playToEnd(page);
    await page.waitForSelector('.scene--ending');
    assert.ok(met.drifts > 0, 'this life had drift');
    assert.match(await page.textContent('.recap'), /지난 시간 동안/);
  } finally {
    await game.close();
  }
});

const ARC_EYEBROW = /^이야기 · (.+) \((\d)\/(\d)\)$/;
async function arcInfo(page) {
  if ((await phase(page)) !== 'event') return null;
  const eyebrow = page.locator('.life-event .eyebrow');
  if (!(await eyebrow.count())) return null;
  const m = ARC_EYEBROW.exec((await eyebrow.textContent()).trim());
  return m ? { arc: m[1], step: Number(m[2]), of: Number(m[3]), title: (await page.textContent('.life-event h2')).trim() } : null;
}

test('an arc scene shows its story and what comes next', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    let seen = false;
    for (let i = 0; i < 120 && !seen; i++) {
      if (await arcInfo(page)) { seen = true; break; }
      await step(page);
    }
    assert.ok(seen, 'an arc scene appears');
    assert.deepEqual(await runAxe(page), []);
    await press(page, page.locator('.life-choice[data-path]:not([aria-disabled="true"]), .life-choice[data-end]:not([aria-disabled="true"])').first());
    const note = (await page.textContent('.arc-note')).trim();
    assert.match(note, /이야기는 .+ 이어져요\.$|: .+/);
    await page.waitForFunction((t) => document.getElementById('live-polite').textContent.includes(t), note);
  } finally {
    await game.close();
  }
});

test('ending lists my stories and the final compares them', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    await playToEnd(page);
    await page.waitForSelector('.scene--ending');
    const items = await page.locator('.stories li').allTextContents();
    assert.ok(items.length >= 1, 'stories listed');
    for (const t of items) assert.match(t, /: .+|이야기는 계속돼요/);
    await changeSociety(page, []);
    await playToEnd(page);
    await page.waitForSelector('.scene--final');
    assert.equal(await page.locator('.final__life .stories').count(), 2);
  } finally {
    await game.close();
  }
});

test('with society unchanged, life 2 repeats the story scenes on its own and lists them on the stage cards', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    const scenes = [];
    for (let i = 0; i < 200 && !(await page.locator('.scene--ending').count()); i++) {
      const info = await arcInfo(page);
      if (info) scenes.push(info.title);
      await step(page);
    }
    assert.ok(scenes.length, 'life 1 meets story scenes');
    await changeSociety(page, []);
    let liveArcs = 0;
    const second = await playToEnd(page, { onEvent: async () => { if (await arcInfo(page)) liveArcs += 1; } });
    assert.equal(liveArcs, 0, 'no story scene asks again when nothing changed');
    for (const title of scenes) assert.ok(second.repeated.includes(title), `${title} is listed as repeated`);
    await page.waitForSelector('.scene--final');
    assert.match(await page.textContent('.final__closing'), /세상은 아직 이 사람의 문까지/, 'no claim that the world changed when it did not');
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await game.close();
  }
});

test('final screen says which doors opened, and offers two ways to play again', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&seed=3&timers=off');
  const { page } = game;
  try {
    await beginLife(page);
    await playToEnd(page);
    await press(page, page.getByRole('button', { name: '사회 바꾸기' }));
    await page.waitForSelector('.scene--society');
    const card = page.locator('.policy:not([data-opens="0"])').first();
    assert.ok(await card.count(), 'a policy card says it opens one of this person\'s closed doors');
    assert.match(await card.textContent(), /첫 삶의 문 \d+개가 열려요/);
    await press(page, card);
    assert.match(await page.textContent('.scene--society'), /첫 삶에서 열렸을 문/);
    assert.deepEqual(await runAxe(page), []);
    await press(page, page.getByRole('button', { name: '같은 삶 다시 살기' }));
    await page.waitForSelector('.life-main');
    await playToEnd(page);
    await page.waitForSelector('.scene--final');
    assert.match(await page.textContent('.final__doors-change'), /닫혔던 문 \d+개 중 [1-9]\d*개가 이번엔 열렸어요/);
    assert.match(await page.textContent('.final__closing'), /바뀐 건 세상이었습니다/);
    assert.deepEqual(await runAxe(page), []);

    await press(page, page.getByRole('button', { name: '사회만 다시 바꿔 보기' }));
    await page.waitForSelector('.scene--society');
    assert.equal(await page.locator('.policy[aria-pressed="true"]').count(), 1, 'the last picks are kept');
    await press(page, page.getByRole('button', { name: '같은 삶 다시 살기' }));
    await page.waitForSelector('.life-main');
    assert.match(await page.textContent('.life-head__name'), /두 번째 삶/);
    await playToEnd(page);
    await page.waitForSelector('.scene--final');

    await press(page, page.getByRole('button', { name: '다른 사람의 삶 살아 보기' }));
    await page.waitForSelector('.scene--draw');
    assert.match(await page.textContent('.scene--draw'), /방금 만난 지체장애를 빼고/);
    await press(page, page.getByRole('button', { name: '뽑기', exact: true }));
    await page.waitForSelector('.birth');
    assert.doesNotMatch(await page.textContent('.idcard__type'), /지체장애/);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

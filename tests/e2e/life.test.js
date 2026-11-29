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
  await page.waitForSelector('.life-main');
}

/** One keyboard step: continue, skip a special, or take the first open choice. */
async function step(page) {
  const p = await phase(page);
  if (p === 'transition' || p === 'outcome') await press(page, page.locator('.life-main').getByRole('button', { name: '계속' }));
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
  } finally {
    await game.close();
  }
});

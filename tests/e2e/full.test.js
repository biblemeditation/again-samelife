// Whole-game checks: keyboard only through both lives, phone width with large text, storage blocked.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

// The chapter-1 barrier kiosk is inaccessible on purpose (CONFIG.intentionalBarrierLabels: its buttons are
// announced only as "버튼", a real-world barrier). Everything else on every screen must pass.
const BARRIER = ['.kiosk--barrier'];

const phase = (page) => page.getAttribute('.life-main', 'data-phase');

/** Presses Tab (never clicks or focuses by script) until the focused element matches, then Enter. */
async function tabPress(page, matches, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const ok = await page.evaluate(matches);
    if (ok) { await page.keyboard.press('Enter'); return; }
  }
  const at = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120));
  throw new Error(`tabPress: no match after ${max} tabs (focus on ${at})`);
}
const byName = (name) => new Function(`const el = document.activeElement; return !!el && el.tagName === 'BUTTON' && el.textContent.trim().startsWith(${JSON.stringify(name)});`);
const OPEN_CHOICE = () => { const el = document.activeElement; return !!el && el.matches('.life-choice:not([aria-disabled="true"])'); };
const POLICY = (title) => new Function(`const el = document.activeElement; return !!el && el.matches('.policy') && el.querySelector('.policy__title').textContent === ${JSON.stringify(title)};`);

async function liveByKeyboard(page, scanned) {
  for (let i = 0; i < 200; i++) {
    if (await page.locator('.scene--ending, .scene--final').count()) return;
    const p = await phase(page);
    if (!scanned.has(p)) { scanned.add(p); assert.deepEqual(await runAxe(page, { exclude: BARRIER }), [], `play: ${p}`); }
    // A fact to guess first (Phase 5.6): see it straight away.
    if (p === 'outcome' && (await page.locator('.guess').count())) await tabPress(page, byName('바로 볼게요'));
    if (p === 'transition' || p === 'outcome' || p === 'recap') await tabPress(page, byName('계속'));
    else if (p === 'special') await tabPress(page, byName('이 장면 건너뛰기'));
    else await tabPress(page, OPEN_CHOICE);
  }
  throw new Error('life did not end');
}

test('full run by keyboard only, axe-clean, no console errors', async () => {
  const game = await openGame(server, '?seed=3&timers=off');
  const { page } = game;
  try {
    assert.deepEqual(await runAxe(page), [], 'title');
    await tabPress(page, byName('시작하기'));
    await page.waitForSelector('.scene--prologue');
    assert.deepEqual(await runAxe(page), [], 'prologue');
    await tabPress(page, byName('누구의 삶일지'));
    await page.waitForSelector('.scene--draw');
    await tabPress(page, byName('뽑기'));
    await page.waitForSelector('.birth');
    assert.deepEqual(await runAxe(page), [], 'draw');
    await tabPress(page, byName('X 아니에요'));
    await tabPress(page, byName('삶 시작하기'));
    await tabPress(page, byName('이 사람의 삶을 처음부터 살아 볼게요'));
    await page.waitForSelector('.life-main');

    await liveByKeyboard(page, new Set());
    await page.waitForSelector('.scene--ending');
    assert.deepEqual(await runAxe(page), [], 'ending');
    await tabPress(page, byName('사회 바꾸기'));
    await page.waitForSelector('.scene--society');
    for (const title of ['저상버스 100%', '수어통역·쉬운 정보']) await tabPress(page, POLICY(title));
    assert.match(await page.textContent('.budget'), /남은 예산 1/);
    assert.deepEqual(await runAxe(page), [], 'society');
    await tabPress(page, byName('같은 삶 다시 살기'));
    await page.waitForSelector('.life-main');

    await liveByKeyboard(page, new Set());
    await page.waitForSelector('.scene--final');
    assert.deepEqual(await runAxe(page), [], 'final');
    await tabPress(page, () => document.activeElement?.matches('input[name="pledge"]'));
    await page.keyboard.press('Space');
    await page.waitForSelector('.share__image');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('no horizontal overflow at 360px with large text', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&seed=3&timers=off', {
    viewport: { width: 360, height: 740 },
    initScript: () => localStorage.setItem('same-day/v2', JSON.stringify({ settings: { textSize: 'l' } })),
  });
  const { page } = game;
  const fits = async (where) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `overflow at ${where}`);
  try {
    await fits('draw');
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.waitForSelector('.birth');
    await fits('birth card');
    await page.getByRole('button', { name: '삶 시작하기' }).click();
    await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    let sawLocked = false;
    let sawOutcome = false;
    for (let i = 0; i < 200 && !(await page.locator('.scene--ending').count()); i++) {
      const p = await phase(page);
      if (p === 'event' && !sawLocked && (await page.locator('.life-choice[aria-disabled="true"]').count())) { sawLocked = true; await fits('locked choice'); }
      if (p === 'outcome' && !sawOutcome) { sawOutcome = true; await fits('outcome'); }
      // A fact to guess first (Phase 5.6): see it straight away.
      if (p === 'outcome' && (await page.locator('.guess').count())) await page.getByRole('button', { name: '바로 볼게요' }).click();
      if (p === 'transition' || p === 'outcome' || p === 'recap') await page.locator('.life-main').getByRole('button', { name: '계속' }).click();
      else if (p === 'special') { await fits('special'); await page.getByRole('button', { name: '이 장면 건너뛰기' }).click(); }
      else await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
    }
    assert.ok(sawLocked && sawOutcome);
    await fits('ending');
    await page.getByRole('button', { name: '사회 바꾸기' }).click();
    await fits('society');
    await page.getByRole('button', { name: '저상버스 100%' }).click();
    await page.getByRole('button', { name: '같은 삶 다시 살기' }).click();
    for (let i = 0; i < 200 && !(await page.locator('.scene--final').count()); i++) {
      const p = await phase(page);
      // A fact to guess first (Phase 5.6): see it straight away.
      if (p === 'outcome' && (await page.locator('.guess').count())) await page.getByRole('button', { name: '바로 볼게요' }).click();
      if (p === 'transition' || p === 'outcome' || p === 'recap') await page.locator('.life-main').getByRole('button', { name: '계속' }).click();
      else if (p === 'special') await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
      else await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
    }
    await page.getByRole('radio').first().check();
    await page.waitForSelector('.share__image');
    await fits('final');
  } finally {
    await game.close();
  }
});

test('works with storage blocked', async () => {
  const game = await openGame(server, '?who=hearing&seed=2&timers=off', {
    initScript: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); },
  });
  const { page } = game;
  try {
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.getByRole('button', { name: '삶 시작하기' }).click();
    await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    for (let i = 0; i < 200 && !(await page.locator('.scene--ending').count()); i++) {
      const p = await phase(page);
      // A fact to guess first (Phase 5.6): see it straight away.
      if (p === 'outcome' && (await page.locator('.guess').count())) await page.getByRole('button', { name: '바로 볼게요' }).click();
      if (p === 'transition' || p === 'outcome' || p === 'recap') await page.locator('.life-main').getByRole('button', { name: '계속' }).click();
      else if (p === 'special') await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
      else await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
    }
    assert.match(await page.textContent('.gallery'), /모은 엔딩 1\/7/);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { startServer, openGame, runAxe, ROOT } from './helpers.js';

const SHOTS = path.join(ROOT, 'tests/e2e/__screens__');
let server;
before(async () => { server = await startServer(); await mkdir(SHOTS, { recursive: true }); });
after(() => server.close());

test('title hero art is decorative', async () => {
  const game = await openGame(server);
  try {
    assert.equal(await game.page.locator('.title__hero svg[aria-hidden="true"]').count(), 1);
    await game.page.screenshot({ path: path.join(SHOTS, 'title-desktop.png'), fullPage: true });
  } finally {
    await game.close();
  }
});

test.skip('portrait is labelled, helper art is decorative (day flow; life-game Task 9)', async () => {
  const game = await openGame(server, '?seed=1&start=sight&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '아니다' }).click();
    const portrait = page.locator('.persona__art svg');
    assert.equal(await portrait.getAttribute('role'), 'img');
    assert.match(await portrait.getAttribute('aria-label'), /서지우/);
    assert.deepEqual(await runAxe(page), []);
    await page.screenshot({ path: path.join(SHOTS, 'persona-desktop.png'), fullPage: true });
    await page.getByRole('button', { name: '하루 시작하기' }).click();
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    for (const n of ['음성 안내', '물리 키패드', '화면 확대']) await page.getByRole('button', { name: new RegExp(n) }).click();
    await page.getByRole('button', { name: '이대로 바꾸기' }).click();
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.waitForSelector('.step--helped');
    const arts = page.locator('.helped__art svg');
    assert.equal(await arts.count(), 4);
    assert.equal(await arts.first().getAttribute('aria-hidden'), 'true');
  } finally {
    await game.close();
  }
});

test.skip('phone-width screenshots for review (day flow; life-game Task 9)', async () => {
  for (const theme of ['light', 'dark']) {
    const saved = JSON.stringify({ settings: { theme }, progress: { seed: 1, completed: ['sight', 'hearing'], results: {
      sight: { variantId: 'blind', onsetKey: 'disease', selectedCards: ['voice', 'keypad', 'magnify'], outcome: 'independent' },
      hearing: { variantId: 'deaf-signer', onsetKey: 'congenital', selectedCards: ['board', 'pager', 'interpreter'], outcome: 'independent' },
    }, pledge: 'captions' } });
    const game = await openGame(server, '?scene=epilogue', { viewport: { width: 390, height: 844 }, initScript: `localStorage.setItem('same-day/v1', ${JSON.stringify(saved)});` });
    try {
      assert.equal(await game.page.locator('.epilogue__art svg').count(), 2);
      await game.page.screenshot({ path: path.join(SHOTS, `epilogue-phone-${theme}.png`), fullPage: true });
    } finally {
      await game.close();
    }
  }
});

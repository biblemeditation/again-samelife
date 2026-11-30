import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { startServer, openGame, ROOT } from './helpers.js';

const SHOTS = path.join(ROOT, 'tests/e2e/__screens__');
let server;
before(async () => { server = await startServer(); await mkdir(SHOTS, { recursive: true }); });
after(() => server.close());

test('title hero art is decorative', async () => {
  const game = await openGame(server);
  try {
    assert.equal(await game.page.locator('.title__hero svg[aria-hidden="true"]').count(), 1);
    assert.equal(await game.page.locator('[aria-label*="하루"]').count(), 0, 'no day-game wording on the title');
    assert.match(await game.page.textContent('.title__cta'), /약 20분/);
    await game.page.screenshot({ path: path.join(SHOTS, 'title-desktop.png'), fullPage: true });
  } finally {
    await game.close();
  }
});

test('birth card portrait is labelled; scene art is decorative', async () => {
  const game = await openGame(server, '?who=sight&onset=disease&seed=3&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.waitForSelector('.birth');
    const portrait = page.locator('.birth .persona__art svg');
    assert.equal(await portrait.getAttribute('role'), 'img');
    assert.match(await portrait.getAttribute('aria-label'), /서지우/);
    await page.screenshot({ path: path.join(SHOTS, 'birth-desktop.png'), fullPage: true });
    await page.getByRole('button', { name: '삶 시작하기' }).click();
    await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    await page.locator('.life-main').getByRole('button', { name: '계속' }).click();
    assert.equal(await page.locator('.life-event__art svg').getAttribute('aria-hidden'), 'true');
    assert.equal(await page.locator('.life-head__avatar svg').getAttribute('aria-hidden'), 'true');
  } finally {
    await game.close();
  }
});

test('phone-width screenshots for review', async () => {
  for (const theme of ['light', 'dark']) {
    const game = await openGame(server, '?who=mobility&onset=accident&seed=3&timers=off', {
      viewport: { width: 390, height: 844 },
      initScript: `localStorage.setItem('same-day/v2', ${JSON.stringify(JSON.stringify({ settings: { theme } }))});`,
    });
    const { page } = game;
    try {
      await page.getByRole('button', { name: '뽑기', exact: true }).click();
      await page.waitForSelector('.birth');
      await page.screenshot({ path: path.join(SHOTS, `draw-phone-${theme}.png`), fullPage: true });
      await page.getByRole('button', { name: '삶 시작하기' }).click();
      await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
      await page.locator('.life-main').getByRole('button', { name: '계속' }).click();
      await page.screenshot({ path: path.join(SHOTS, `play-phone-${theme}.png`), fullPage: true });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    } finally {
      await game.close();
    }
  }
});

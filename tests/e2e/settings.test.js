import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe, tabTo } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

test('settings dialog changes html attributes', async () => {
  const game = await openGame(server);
  const { page } = game;
  try {
    await tabTo(page, '설정');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#settings-dialog[open]');
    assert.deepEqual(await runAxe(page), []);
    await page.getByLabel('크게').check();
    assert.equal(await page.getAttribute('html', 'data-text-size'), 'l');
    await page.getByLabel('고대비').check();
    assert.equal(await page.getAttribute('html', 'data-contrast'), 'high');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#settings-dialog:not([open])', { state: 'attached' });
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-settings');
    await page.reload();
    await page.waitForSelector('#app h1');
    assert.equal(await page.getAttribute('html', 'data-text-size'), 'l');
    assert.equal(await page.getAttribute('html', 'data-contrast'), 'high');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('screen reader answer persists as setting', async () => {
  const game = await openGame(server);
  const { page } = game;
  try {
    await page.getByRole('button', { name: '네, 쓰고 있어요' }).click();
    assert.equal(await page.getAttribute('button[aria-pressed="true"]', 'aria-pressed'), 'true');
    await page.reload();
    await page.waitForSelector('#app h1');
    assert.equal(await page.getByRole('button', { name: '네, 쓰고 있어요' }).getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await game.close();
  }
});

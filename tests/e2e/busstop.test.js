import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

test('busstop event plays by keyboard and shows the real odds', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&event=big-mobility&seed=1&timers=off');
  const { page } = game;
  try {
    await page.waitForSelector('.busstop');
    assert.match(await page.textContent('.busstop__clock'), /^오후 6:20 /);
    await page.getByRole('button', { name: '버스 기다리기' }).focus();
    await page.keyboard.press('Enter');
    assert.match(await page.textContent('.busstop__buses'), /저상버스|계단 버스/);
    assert.match(await page.textContent('.busstop'), /44\.4%/);
    assert.deepEqual(await runAxe(page), []);
    for (let i = 0; i < 8 && !(await page.isVisible('.busstop__result')); i++) {
      await page.getByRole('button', { name: '버스 기다리기' }).click();
    }
    await page.waitForSelector('.busstop__result');
    await page.getByRole('button', { name: '계속' }).click();
    await page.waitForSelector('.single__outcome');
    assert.match(await page.textContent('.single__outcome'), /도착|약속/);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('subway with a broken elevator costs time, postponing gives up', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&event=big-mobility&seed=1&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '지하철역으로 가기' }).click();
    assert.match(await page.textContent('.busstop__log'), /엘리베이터/);
    assert.match(await page.textContent('.busstop__clock'), /^오후 6:25 /);
    await page.getByRole('button', { name: '약속 미루기' }).click();
    await page.waitForSelector('.busstop__result');
    assert.match(await page.textContent('.busstop__result'), /미뤘어요/);
  } finally {
    await game.close();
  }
});

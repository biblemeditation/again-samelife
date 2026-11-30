// Phase 5b: what makes a person want to play again — the question of each time, guessing a fact first,
// questions to talk about, and a record book that remembers.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

const phase = (page) => page.getAttribute('.life-main', 'data-phase');
const next = (page) => page.locator('.life-main').getByRole('button', { name: '계속' });

async function begin(page) {
  await page.getByRole('button', { name: '뽑기', exact: true }).click();
  await page.waitForSelector('.birth');
  await page.getByRole('button', { name: '삶 시작하기' }).click();
  await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
  await page.waitForSelector('.life-main');
}

/** Plays on, answering a guess with its first option, until `stop()` or the end of the life. Returns guesses seen. */
async function playOn(page, stop = async () => false) {
  let guesses = 0;
  for (let i = 0; i < 220; i++) {
    if (await page.locator('.scene--ending, .scene--final').count()) break;
    if (await stop()) break;
    const p = await phase(page);
    if (p === 'outcome' && (await page.locator('.guess').count())) {
      guesses += 1;
      await page.locator('.guess__options .btn').first().click();
      assert.match(await page.textContent('.guess__reveal'), /내 짐작/);
      assert.equal(await page.locator('.life-outcome .fact').count(), 1, 'the fact shows after the guess');
    }
    if (p === 'transition' || p === 'outcome' || p === 'recap') await next(page).click();
    else if (p === 'special') await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    else await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
  }
  return guesses;
}

test('each stage card asks the question of its time, and the next card answers it with the doors met', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await begin(page);
    assert.equal(await phase(page), 'transition');
    assert.match(await page.textContent('.life-transition__question'), /이 시기의 물음.*\?/s);
    assert.equal(await page.locator('.life-transition__answer').count(), 0, 'nothing to answer before the first stage');
    await next(page).click();
    await playOn(page, async () => (await phase(page)) === 'transition');
    assert.match(await page.textContent('.life-transition__answer'), /지난 어린 시절의 답/);
    assert.deepEqual(await runAxe(page), []);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('a fact can be guessed before it is shown, at most three times in a life; the final screen offers questions and the record book remembers', async () => {
  const game = await openGame(server, '?who=hearing&onset=congenital&seed=8&timers=off');
  const { page } = game;
  try {
    await begin(page);
    const guesses = await playOn(page);
    assert.ok(guesses >= 1 && guesses <= 3, `${guesses} guesses in life 1`);
    await page.waitForSelector('.scene--ending');
    assert.match(await page.textContent('.record'), /만난 사람 1\/4/);
    await page.getByRole('button', { name: '사회 바꾸기' }).click();
    await page.waitForSelector('.scene--society');
    await page.getByRole('button', { name: '같은 삶 다시 살기' }).click();
    await page.waitForSelector('.life-main');
    await playOn(page);
    await page.waitForSelector('.scene--final');
    const discuss = page.locator('details.discuss');
    assert.equal(await discuss.count(), 1);
    await discuss.locator('summary').click();
    assert.equal(await discuss.locator('li').count(), 3);
    assert.match(await page.textContent('.scene--final .record'), /만난 사람 1\/4/);
    assert.deepEqual(await runAxe(page), []);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

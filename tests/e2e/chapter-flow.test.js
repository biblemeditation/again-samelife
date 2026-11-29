import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe, tabTo } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

async function heading(page) {
  return (await page.textContent('#app h2')).trim();
}

test('chapter runs all seven steps by keyboard', async () => {
  const game = await openGame(server, '?seed=1&start=sight&timers=off');
  const { page } = game;
  try {
    // intro: OX first, persona after answering
    assert.match(await page.textContent('#app'), /시각장애인은 모두 앞이 전혀 보이지 않는다/);
    assert.equal(await page.isVisible('.persona'), false);
    await tabTo(page, '아니다');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.persona', { state: 'visible' });
    assert.match(await page.textContent('.persona'), /서지우/);
    assert.match(await page.textContent('.persona'), /가상의 인물/);
    assert.deepEqual(await runAxe(page), []);
    await tabTo(page, '하루 시작하기');
    await page.keyboard.press('Enter');

    // skill: skip
    await page.waitForSelector('.step--skill');
    await tabTo(page, '이 장면 건너뛰기');
    await page.keyboard.press('Enter');

    // barrier: skip
    await page.waitForSelector('.step--barrier');
    await tabTo(page, '이 장면 건너뛰기');
    await page.keyboard.press('Enter');

    // design: pick three cards with Space
    await page.waitForSelector('.step--design');
    assert.equal(await heading(page), '설계자가 되어 바꾸기');
    for (const name of ['음성 안내와 이어폰 단자', '누를 수 있는 물리 키패드', '화면 확대와 고대비 모드']) {
      await page.getByRole('button', { name: new RegExp(name) }).focus();
      await page.keyboard.press('Space');
    }
    assert.match(await page.textContent('.design__counter'), /3\/3장 선택/);
    assert.deepEqual(await runAxe(page), []);
    await tabTo(page, '이대로 바꾸기');
    await page.keyboard.press('Enter');

    // replay: skip
    await page.waitForSelector('.step--replay');
    await tabTo(page, '이 장면 건너뛰기');
    await page.keyboard.press('Enter');

    // helped
    await page.waitForSelector('.step--helped');
    assert.equal(await heading(page), '함께 좋아진 사람들');
    assert.equal(await page.locator('.helped__item').count(), 4);
    await tabTo(page, '알아두기로');
    await page.keyboard.press('Enter');

    // reveal
    await page.waitForSelector('.step--reveal');
    assert.match(await page.textContent('.reveal__ox'), /정답/);
    assert.match(await page.textContent('.reveal__ox'), /맞혔어요/);
    assert.equal(await page.locator('.fact').count(), 3);
    assert.deepEqual(await runAxe(page), []);
    await tabTo(page, '다음 하루로');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.scene--epilogue, .scene--lottery');
    const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('same-day/v1')).progress);
    assert.deepEqual(progress.completed, ['sight']);
    assert.equal(progress.results.sight.outcome === 'independent' || progress.results.sight.outcome === 'assisted', true);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('card budget blocks a fourth pick', async () => {
  const game = await openGame(server, '?seed=1&start=sight&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '아니다' }).click();
    await page.getByRole('button', { name: '하루 시작하기' }).click();
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.waitForSelector('.step--barrier');
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    const cards = page.locator('.card-choice');
    for (let i = 0; i < 3; i++) await cards.nth(i).click();
    assert.equal(await cards.nth(3).getAttribute('aria-disabled'), 'true');
    await cards.nth(3).click({ force: true });
    assert.match(await page.textContent('.design__hint'), /모두 골랐어요/);
    assert.equal(await cards.nth(3).getAttribute('aria-pressed'), 'false');
    assert.match(await page.textContent('.design__counter'), /3\/3장 선택/);
    await cards.nth(0).click();
    assert.match(await page.textContent('.design__counter'), /2\/3장 선택/);
    assert.equal(await cards.nth(3).getAttribute('aria-disabled'), null);
  } finally {
    await game.close();
  }
});

test('a card that cites a fact shows its source on the design screen', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '아니다' }).click();
    await page.getByRole('button', { name: '하루 시작하기' }).click();
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: /저상버스 확대/ }).click();
    const fb = page.locator('.design__item', { has: page.getByRole('button', { name: /저상버스 확대/ }) }).locator('.card-feedback');
    assert.match(await fb.textContent(), /44\.4%/);
    assert.match(await fb.textContent(), /출처: 국토교통부/);
  } finally {
    await game.close();
  }
});

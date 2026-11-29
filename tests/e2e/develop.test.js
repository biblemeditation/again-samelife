import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

const EASIEST = [
  '오늘은 지하철이 시청역에 서지 않아요.',
  '아침 9시부터 저녁 6시까지예요.',
  '시청역에 가는 사람은 을지로역에서 내리세요.',
  '을지로역에서 시청역까지는 걸어서 10분이에요.',
];

async function toSkill(page) {
  await page.getByRole('button', { name: '아니다' }).click();
  await page.getByRole('button', { name: '하루 시작하기' }).click();
  await page.waitForSelector('.step--skill');
}
async function skip(page, nextStep) {
  await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await page.waitForSelector(`.step--${nextStep}`);
}
async function rewrite(page, picks) {
  for (let i = 0; i < picks.length; i++) {
    await page.getByRole('button', { name: picks[i], exact: true }).click();
    await page.locator('.rewrite__next').click();
  }
}

test('cafe orders skill completes', async () => {
  const game = await openGame(server, '?seed=2&start=develop&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    assert.match(await page.textContent('.routine'), /8:20 공원역/);
    await page.getByRole('button', { name: '따뜻한 라떼', exact: true }).click();
    assert.match(await page.textContent('.orders__hint'), /주문표를 다시/);
    await page.getByRole('button', { name: '아이스 라떼 + 샷 추가' }).click();
    await page.getByRole('button', { name: '따뜻한 아메리카노', exact: true }).click();
    await page.getByRole('button', { name: '바닐라라떼, 우유 적게', exact: true }).click();
    await page.waitForSelector('text=정확하고 빠르게');
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--barrier');
  } finally {
    await game.close();
  }
});

test('barrier shows the dense notice with noise and ends with the reflection', async () => {
  const game = await openGame(server, '?seed=2&start=develop&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await page.getByRole('button', { name: '안내문 앞에 서기' }).click();
    assert.match(await page.textContent('.notice-board'), /무정차 통과하오니/);
    assert.equal((await page.textContent('.notice__timer')).trim(), '');
    assert.ok(await page.locator('.overload__item').count() >= 4);
    await page.getByRole('button', { name: '과부하 표현 줄이기' }).click();
    assert.equal(await page.locator('.overload.is-reduced').count(), 1);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '을지로역에서 내려서 걸어가요' }).click();
    await page.waitForSelector('.barrier__end');
    assert.match(await page.textContent('.barrier__end'), /열차를 두 대/);
    assert.match(await page.textContent('.barrier__end'), /알아볼 수 있게만/);
  } finally {
    await game.close();
  }
});

test('reduced motion renders overlays without animation', async () => {
  const saved = JSON.stringify({ settings: { reducedMotion: 'on' }, progress: { seed: 2, completed: [], results: {}, pledge: null } });
  const game = await openGame(server, '?start=develop&timers=off', { initScript: `localStorage.setItem('same-day/v1', ${JSON.stringify(saved)});` });
  const { page } = game;
  try {
    assert.equal(await page.getAttribute('html', 'data-reduced-motion'), 'true');
    await toSkill(page);
    await skip(page, 'barrier');
    await page.getByRole('button', { name: '안내문 앞에 서기' }).click();
    const names = await page.$$eval('.overload__item', (els) => els.map((e) => getComputedStyle(e).animationName));
    assert.ok(names.length > 0 && names.every((n) => n === 'none'), names.join(','));
  } finally {
    await game.close();
  }
});

test('rewrite with all easiest picks leads to an independent replay', async () => {
  const game = await openGame(server, '?seed=2&start=develop&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await skip(page, 'design');
    await page.getByRole('button', { name: '금일 시청역은 선로 개량 공사 관계로 무정차 통과합니다.', exact: true }).click();
    assert.match(await page.textContent('.rewrite__feedback'), /한자어/);
    await page.locator('.rewrite__next').click();
    await rewrite(page, EASIEST.slice(1));
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: /그림 안내판/ }).click();
    await page.getByRole('button', { name: '이대로 바꾸기' }).click();
    await page.waitForSelector('.step--replay');
    const board = await page.textContent('.notice-board');
    assert.match(board, /을지로역에서 내리세요/);
    assert.match(await page.textContent('.pictos'), /걸어서 10분/);
    await page.getByRole('button', { name: '평소처럼 시청역에서 내려요' }).click();
    assert.match(await page.textContent('.replay__hint'), /셋째 줄/);
    await page.getByRole('button', { name: '을지로역에서 내려서 걸어가요' }).click();
    await page.waitForSelector('.replay__success');
    assert.match(await page.textContent('.replay__success'), /을지로역에서 내려/);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--helped');
    assert.equal(await page.locator('.helped__item').count(), 3);
    assert.match(await page.textContent('.helped'), /급한 직장인/);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('two hard picks leave the notice missing', async () => {
  const game = await openGame(server, '?seed=2&start=develop&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await skip(page, 'design');
    await rewrite(page, ['시청역 무정차 통과 시행 안내', '09:00~18:00 적용', EASIEST[2], EASIEST[3]]);
    await page.getByRole('button', { name: /조용한 대기 공간/ }).click();
    await page.getByRole('button', { name: '이대로 바꾸기' }).click();
    await page.waitForSelector('.step--replay');
    assert.match(await page.textContent('.step--replay'), /빠진 것/);
    assert.match(await page.textContent('.step--replay'), /쉬운 말로 고쳐 쓴 안내문/);
  } finally {
    await game.close();
  }
});

test('the notice time limit is announced and counted down', async () => {
  const game = await openGame(server, '?seed=2&start=develop');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    assert.equal(await page.isVisible('.notice-board'), false);
    assert.match(await page.textContent('.step--barrier'), /20초/);
    await page.getByRole('button', { name: '안내문 앞에 서기' }).click();
    assert.match(await page.textContent('.notice__timer'), /남은 시간 \d+초/);
  } finally {
    await game.close();
  }
});

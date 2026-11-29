import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

async function toSkill(page) {
  await page.getByRole('button', { name: '아니다' }).click();
  await page.getByRole('button', { name: '하루 시작하기' }).click();
  await page.waitForSelector('.step--skill');
}
async function skip(page, nextStep) {
  await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await page.waitForSelector(`.step--${nextStep}`);
}
async function press(page, keys) {
  for (const k of keys) await page.keyboard.press(k);
}

test('planning skill reveals both checks', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '역 엘리베이터 상태 확인' }).click();
    await page.getByRole('button', { name: '식당 입구 사진 보기' }).click();
    assert.match(await page.textContent('.step--skill'), /점검 중/);
    assert.match(await page.textContent('.step--skill'), /계단이 두 칸/);
    assert.match(await page.textContent('.step--skill'), /하지 않아도 되는 일/);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--barrier');
  } finally {
    await game.close();
  }
});

test('keyboard can reach the bus stop and wait', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    assert.match(await page.textContent('.trip__status'), /지금 위치: 집/);
    await page.focus('.map');
    await press(page, ['ArrowRight']);
    assert.match(await page.textContent('.trip__log'), /불법 주차/);
    await press(page, ['ArrowDown', 'ArrowRight', 'ArrowRight']);
    assert.match(await page.textContent('.trip__status'), /버스 정류장 \(집 앞\)/);
    await page.getByRole('button', { name: '버스 기다리기' }).click();
    assert.match(await page.textContent('.trip__log'), /버스/);
    assert.deepEqual(await runAxe(page), []);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('broken elevator and stairs door end the barrier', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await page.focus('.map');
    await press(page, ['ArrowDown', 'ArrowDown']);
    await page.getByRole('button', { name: '지하철 타기' }).click();
    assert.match(await page.textContent('.trip__log'), /엘리베이터가 고장/);
    // walk the long way round to the door
    await page.focus('.map');
    await press(page, ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight',
      'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight',
      'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowDown']);
    await page.waitForSelector('.barrier__end');
    assert.match(await page.textContent('.barrier__end'), /계단 두 칸/);
    assert.match(await page.textContent('.barrier__end'), /길이 저를 받아 주지 않을 뿐/);
  } finally {
    await game.close();
  }
});

test('fixed replay arrives on time with ramp and low-floor buses', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await skip(page, 'design');
    for (const n of ['식당 입구 경사로', '저상버스 확대', '엘리베이터 실시간 알림']) await page.getByRole('button', { name: new RegExp(n) }).click();
    await page.getByRole('button', { name: '이대로 바꾸기' }).click();
    await page.waitForSelector('.step--replay');
    await page.focus('.map');
    await press(page, ['ArrowDown', 'ArrowRight', 'ArrowRight']);
    await page.getByRole('button', { name: '버스 기다리기' }).click();
    assert.match(await page.textContent('.trip__log'), /저상버스가 왔어요/);
    assert.match(await page.textContent('.fact-chip'), /44\.4%/);
    await page.focus('.map');
    await press(page, ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown']);
    await page.waitForSelector('.replay__success');
    assert.match(await page.textContent('.replay__success'), /정문으로/);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--helped');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('on-screen direction buttons move without a keyboard', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await page.getByRole('button', { name: '아래로 이동' }).click();
    await page.getByRole('button', { name: '오른쪽으로 이동' }).click();
    assert.match(await page.textContent('.trip__clock'), /6:24/);
  } finally {
    await game.close();
  }
});

test('the move log only adds new lines (no re-announcing old ones)', async () => {
  const game = await openGame(server, '?seed=3&start=mobility&timers=off');
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await page.evaluate(() => {
      window.__added = [];
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => window.__added.push(n.textContent))))
        .observe(document.querySelector('.trip__log'), { childList: true, subtree: true });
    });
    await page.focus('.map');
    await press(page, ['ArrowRight']); // obstacle: logs once
    await press(page, ['ArrowDown', 'ArrowRight']); // plain moves: log nothing new
    const added = await page.evaluate(() => window.__added);
    assert.equal(added.filter((t) => /불법 주차/.test(t)).length, 1, JSON.stringify(added));
  } finally {
    await game.close();
  }
});

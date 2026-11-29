import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

const SEED_HEARING_AID = 1;
const SEED_DEAF = 4;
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
async function chooseCards(page, names) {
  for (const n of names) await page.getByRole('button', { name: new RegExp(n) }).click();
  await page.getByRole('button', { name: '이대로 바꾸기' }).click();
  await page.waitForSelector('.step--replay');
}

test('relay call skill completes and sets up the barrier', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: /오늘 날씨가 좋네요/ }).click();
    assert.match(await page.textContent('.relay'), /예약 이야기를/);
    await page.getByRole('button', { name: /내일 오후에 진료 예약/ }).click();
    await page.getByRole('button', { name: /네, 3시 좋아요/ }).click();
    await page.getByRole('button', { name: /청각장애가 있어서 호출은 문자로/ }).click();
    await page.waitForSelector('text=이름을 불러서 호출해요');
    assert.match(await page.textContent('.relay'), /청각장애인 통화 중계/);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--barrier');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('standing immediately is early', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    assert.match(await page.textContent('.step--barrier'), /소리가 없어요/);
    await page.getByRole('button', { name: '대기실 의자에 앉기' }).click();
    await page.getByRole('button', { name: '일어나기' }).click();
    await page.waitForSelector('.barrier__end');
    assert.match(await page.textContent('.barrier__end'), /아직 한결 씨 차례가 아니었어요/);
    assert.match(await page.textContent('.barrier__end'), /눈으로 알려 주기만/);
  } finally {
    await game.close();
  }
});

test('barrier bubbles have an accessible label and the scene is axe-clean', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await page.getByRole('button', { name: '대기실 의자에 앉기' }).click();
    await page.waitForSelector('[aria-label="알아들을 수 없는 말소리"]', { timeout: 15000 });
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await game.close();
  }
});

test('replay with board, pager and interpreter shows the number and the tablet dialog', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await skip(page, 'design');
    await chooseCards(page, ['대기번호 전광판', '진동 호출기와 문자 알림', '수어통역과 필담 태블릿']);
    await page.getByRole('button', { name: '일어나기' }).click();
    assert.match(await page.textContent('.room__status'), /아직이에요/);
    await page.waitForSelector('.board__row.is-player', { timeout: 20000 });
    assert.match(await page.textContent('.board'), /A-27 한결/);
    assert.match(await page.textContent('.step--replay'), /지잉/);
    await page.getByRole('button', { name: '일어나기' }).click();
    await page.waitForSelector('.tablet');
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: /3일 전부터요/ }).click();
    await page.waitForSelector('.replay__success');
    assert.match(await page.textContent('.replay__success'), /직접/);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--helped');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('hearing-aid variant succeeds with the board alone', async () => {
  const game = await openGame(server, `?seed=${SEED_HEARING_AID}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await skip(page, 'design');
    await chooseCards(page, ['대기번호 전광판', '더 큰 소리로 부르기', '보호자 동반 요청']);
    await page.waitForSelector('.board__row.is-player', { timeout: 20000 });
    await page.getByRole('button', { name: '일어나기' }).click();
    await page.waitForSelector('.replay__success');
    assert.equal(await page.locator('.tablet').count(), 0);
  } finally {
    await game.close();
  }
});

test('missing interpreter is shown for a deaf signer', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await skip(page, 'design');
    await chooseCards(page, ['대기번호 전광판', '진동 호출기와 문자 알림', '더 큰 소리로 부르기']);
    assert.match(await page.textContent('.step--replay'), /빠진 것/);
    assert.match(await page.textContent('.step--replay'), /수어통역과 필담 태블릿/);
  } finally {
    await game.close();
  }
});

test('keyboard focus stays on a choice after each relay step', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: /내일 오후에 진료 예약/ }).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement?.closest('.relay__choices') !== null), true);
    await page.keyboard.press('Enter'); // focused: first choice of step 2 ("네, 3시 좋아요")
    assert.equal(await page.evaluate(() => document.activeElement?.closest('.relay__choices') !== null), true);
  } finally {
    await game.close();
  }
});

test('screen readers hear when the nurse speaks, even when nobody stands', async () => {
  const game = await openGame(server, `?seed=${SEED_DEAF}&start=hearing&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await skip(page, 'barrier');
    await page.getByRole('button', { name: '대기실 의자에 앉기' }).click();
    await page.waitForFunction(() => /간호사가/.test(document.querySelector('.room__status')?.textContent ?? ''), null, { timeout: 15000 });
    await page.waitForFunction(() => /아무도 일어나지 않았어요/.test(document.querySelector('.room__status')?.textContent ?? ''), null, { timeout: 25000 });
  } finally {
    await game.close();
  }
});

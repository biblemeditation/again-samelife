import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

async function vcActivate(page, text, max = 12) {
  for (let i = 0; i <= max; i++) {
    if ((await page.textContent('.vc__caption')).includes(text)) { await page.keyboard.press('Enter'); return; }
    await page.keyboard.press('ArrowRight');
  }
  throw new Error(`vcActivate: "${text}" not reached`);
}
async function outcome(page) {
  await page.getByRole('button', { name: '다음 장면으로' }).click();
  await page.waitForSelector('.single__outcome');
  return page.textContent('.single__outcome');
}

test('a shared society event speaks in the person\'s own situation and words', async () => {
  const game = await openGame(server, '?who=mobility&event=soc-middle-dinner&seed=1&timers=off');
  const { page } = game;
  try {
    await page.waitForSelector('.scene--single');
    assert.match(await page.textContent('.scene--single .lead'), /지하 1층/);
    assert.ok(await page.getByRole('button', { name: /1층 식당을 제안하기/ }).count());
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('adapt sight teaches the screen reader', async () => {
  const game = await openGame(server, '?who=sight&event=adapt-sight&seed=4&timers=off');
  const { page } = game;
  try {
    await page.waitForSelector('.phone');
    assert.match(await page.textContent('.phone'), /화면 커튼/);
    assert.deepEqual(await runAxe(page), []);
    await page.focus('.vc__surface');
    await vcActivate(page, '민지');
    await vcActivate(page, '좋아!');
    assert.match(await outcome(page), /나만의 방법/);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('big sight at info level 2 shows the barrier kiosk and ends in fail', async () => {
  const game = await openGame(server, '?who=sight&event=big-sight&seed=4&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '키오스크 앞에 서기' }).click();
    assert.ok(await page.locator('.kiosk').getByRole('button', { name: '버튼', exact: true }).count() >= 1);
    await page.getByRole('button', { name: '포기하고 직원 부르기' }).click();
    await page.waitForSelector('.barrier__end');
    assert.match(await outcome(page), /한참/);
  } finally {
    await game.close();
  }
});

test('big sight in an open society uses the accessible kiosk', async () => {
  const game = await openGame(server, '?who=sight&event=big-sight&seed=1&timers=off&society=open');
  const { page } = game;
  try {
    await page.waitForSelector('.kiosk--large');
    assert.doesNotMatch(await page.textContent('.scene--single'), /다시, 같은 하루/);
    const k = page.locator('.kiosk');
    for (const name of [/주문하려면/, /아메리카노/, /아이스/, /장바구니에 담기/, /결제하기/, /카드로 결제하기/]) await k.getByRole('button', { name }).click();
    await page.waitForSelector('.replay__success');
    assert.deepEqual(await runAxe(page), []);
    assert.match(await outcome(page), /혼자서/);
  } finally {
    await game.close();
  }
});

test('big hearing barrier and open-society replay', async () => {
  let game = await openGame(server, '?who=hearing&event=big-hearing&seed=4&timers=off');
  try {
    await game.page.getByRole('button', { name: '대기실 의자에 앉기' }).click();
    await game.page.getByRole('button', { name: '일어나기' }).click();
    await game.page.waitForSelector('.barrier__end');
    assert.match(await outcome(game.page), /목소리로만/);
  } finally {
    await game.close();
  }
  game = await openGame(server, '?who=hearing&event=big-hearing&seed=4&timers=off&society=open');
  try {
    const { page } = game;
    await page.waitForSelector('.board__row.is-player', { timeout: 20000 });
    await page.getByRole('button', { name: '일어나기' }).click();
    if (await page.locator('.tablet').count()) await page.getByRole('button', { name: /3일 전부터요/ }).click();
    await page.waitForSelector('.replay__success');
    assert.match(await outcome(page), /전광판/);
  } finally {
    await game.close();
  }
});

test('adapt hearing is shortened to two relay steps', async () => {
  const game = await openGame(server, '?who=hearing&event=adapt-hearing&seed=4&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: /내일 오후에 진료 예약/ }).click();
    await page.getByRole('button', { name: /청각장애가 있어서 호출은 문자로/ }).click();
    assert.match(await outcome(page), /나만의 방법/);
  } finally {
    await game.close();
  }
});

test('adapt mobility planner', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&event=adapt-mobility&seed=3&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '역 엘리베이터 상태 확인' }).click();
    await page.getByRole('button', { name: '식당 입구 사진 보기' }).click();
    assert.deepEqual(await runAxe(page), []);
    assert.match(await outcome(page), /나만의 방법/);
  } finally {
    await game.close();
  }
});

test('adapt develop is shortened to two orders, big develop barrier', async () => {
  let game = await openGame(server, '?who=develop&event=adapt-develop&seed=2&timers=off');
  try {
    const { page } = game;
    assert.doesNotMatch(await page.textContent('.scene--single'), /세 개/);
    await page.getByRole('button', { name: '아이스 라떼 + 샷 추가' }).click();
    await page.getByRole('button', { name: '따뜻한 아메리카노', exact: true }).click();
    await page.waitForSelector('text=정확하고 빠르게');
    assert.match(await outcome(page), /나만의 방법/);
  } finally {
    await game.close();
  }
  game = await openGame(server, '?who=develop&event=big-develop&seed=2&timers=off');
  try {
    const { page } = game;
    await page.getByRole('button', { name: '안내문 앞에 서기' }).click();
    await page.getByRole('button', { name: '을지로역에서 내려서 걸어가요' }).click();
    await page.waitForSelector('.barrier__end');
    assert.match(await outcome(page), /늦었어요/);
  } finally {
    await game.close();
  }
});

test('the harness opens a gauge moment', async () => {
  const game = await openGame(server, '?event=gauge-health-low-adult&who=sight&seed=1&timers=off');
  const { page } = game;
  try {
    assert.ok(await page.locator('.life-choice').count() >= 2);
    await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
    await page.waitForSelector('.single__outcome');
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await game.close();
  }
});

import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

const SEED_LOW_VISION = 1;
const SEED_BLIND = 4;
let server;
before(async () => { server = await startServer(); });
after(() => server.close());

async function toSkill(page) {
  await page.getByRole('button', { name: '아니다' }).click();
  await page.getByRole('button', { name: '하루 시작하기' }).click();
  await page.waitForSelector('.step--skill');
}

async function caption(page, sel = '.vc__caption') {
  return (await page.textContent(sel)).trim();
}

/** Moves the virtual cursor right until the caption contains `text`, then presses Enter. */
async function vcActivate(page, text, max = 12) {
  for (let i = 0; i <= max; i++) {
    if ((await caption(page)).includes(text)) { await page.keyboard.press('Enter'); return; }
    await page.keyboard.press('ArrowRight');
  }
  throw new Error(`vcActivate: "${text}" not reached; caption=${await caption(page)}`);
}

async function chooseCards(page, names) {
  for (const n of names) await page.getByRole('button', { name: new RegExp(n) }).click();
  await page.getByRole('button', { name: '이대로 바꾸기' }).click();
  await page.waitForSelector('.step--replay');
}

test('skill step completes by keyboard', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    assert.match(await page.textContent('.phone'), /화면 커튼/);
    assert.deepEqual(await runAxe(page), []);
    await page.focus('.vc__surface');
    await vcActivate(page, '민지');
    await vcActivate(page, '좋아!');
    await page.waitForSelector('text=익숙해지면');
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--barrier');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('wrong reply gives a gentle hint', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.focus('.vc__surface');
    await vcActivate(page, '민지');
    await vcActivate(page, '오늘은 안 돼');
    assert.match(await caption(page), /좋아!/);
  } finally {
    await game.close();
  }
});

test('barrier kiosk buttons are named 버튼 for screen readers', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.waitForSelector('.step--barrier');
    assert.match(await page.textContent('.step--barrier'), /일부러 접근성을 지키지 않게/);
    await page.getByRole('button', { name: '키오스크 앞에 서기' }).click();
    const unnamed = page.locator('.kiosk').getByRole('button', { name: '버튼', exact: true });
    await unnamed.first().click();
    await unnamed.first().click(); // close the popup ad
    assert.ok((await unnamed.count()) >= 4);
    await page.getByRole('button', { name: '포기하고 직원 부르기' }).click();
    await page.waitForSelector('.barrier__end');
    assert.match(await page.textContent('.barrier__end'), /기계가 저를 모르는 거예요/);
  } finally {
    await game.close();
  }
});

test('barrier can be skipped', async () => {
  const game = await openGame(server, `?seed=${SEED_LOW_VISION}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.waitForSelector('.step--design');
  } finally {
    await game.close();
  }
});

test('replay with voice card succeeds for blind variant', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await chooseCards(page, ['음성 안내와 이어폰 단자', '누를 수 있는 물리 키패드', '화면 확대와 고대비 모드']);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '이어폰 꽂기' }).click();
    await page.focus('.vc__surface');
    await vcActivate(page, '주문하려면');
    await vcActivate(page, '아메리카노');
    await vcActivate(page, '아이스');
    await vcActivate(page, '장바구니에 담기');
    await vcActivate(page, '결제하기');
    await vcActivate(page, '카드로 결제하기');
    await page.waitForSelector('.replay__success');
    assert.match(await page.textContent('.replay__success'), /혼자서/);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '다음 장면으로' }).click();
    await page.waitForSelector('.step--helped');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('replay with magnify succeeds for low-vision variant by plain clicks', async () => {
  const game = await openGame(server, `?seed=${SEED_LOW_VISION}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await chooseCards(page, ['화면 확대와 고대비 모드', '누를 수 있는 물리 키패드', '직원 호출 벨']);
    const k = page.locator('.kiosk');
    for (const name of [/주문하려면/, /아메리카노/, /아이스/, /장바구니에 담기/, /결제하기/, /카드로 결제하기/]) {
      await k.getByRole('button', { name }).click();
    }
    await page.waitForSelector('.replay__success');
  } finally {
    await game.close();
  }
});

test('missing feature shows what was missing and lets you retry', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`);
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await chooseCards(page, ['점자 스티커 붙이기', '직원 호출 벨', '더 큰 광고 화면']);
    assert.match(await page.textContent('.step--replay'), /빠진 것/);
    assert.match(await page.textContent('.step--replay'), /음성 안내와 이어폰 단자/);
    await page.getByRole('button', { name: '카드 다시 고르기' }).click();
    await page.waitForSelector('.step--design');
    assert.equal(await page.locator('.card-choice[aria-pressed="true"]').count(), 3);
  } finally {
    await game.close();
  }
});

test('intentionalBarrierLabels off names kiosk buttons', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`, { initScript: () => { window.__SAME_DAY_FORCE_LABELS__ = true; } });
  const { page } = game;
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: '키오스크 앞에 서기' }).click();
    await page.locator('.kiosk').getByRole('button', { name: /주문하려면/ }).click();
    await page.locator('.kiosk').getByRole('button', { name: '광고 닫기' }).click();
    assert.ok(await page.locator('.kiosk').getByRole('button', { name: /아메리카노/ }).count() >= 1);
  } finally {
    await game.close();
  }
});

test('screen reader mode renders the phone as a real list without curtain', async () => {
  const saved = JSON.stringify({ settings: { screenReaderMode: true }, progress: { seed: SEED_BLIND, completed: [], results: {}, pledge: null } });
  const game = await openGame(server, '?start=sight&timers=off', { initScript: `localStorage.setItem('same-day/v1', ${JSON.stringify(saved)});` });
  const { page } = game;
  try {
    await toSkill(page);
    assert.doesNotMatch(await page.textContent('.phone'), /화면 커튼 켜짐/);
    await page.locator('.phone').getByRole('button', { name: /민지: 점심 같이 먹을래/ }).click();
    await page.locator('.phone').getByRole('button', { name: /좋아!/ }).click();
    await page.waitForSelector('text=익숙해지면');
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await game.close();
  }
});

// With intentionalBarrierLabels off (certification mode) the running kiosk must pass every rule,
// including Label in Name (WCAG 2.5.3, an axe "experimental" rule).
test('certification mode: running barrier kiosk passes axe incl. label-in-name', async () => {
  const game = await openGame(server, `?seed=${SEED_BLIND}&start=sight&timers=off`, { initScript: () => { window.__SAME_DAY_FORCE_LABELS__ = true; } });
  const { page } = game;
  const k = page.locator('.kiosk');
  const all = [];
  const scan = async () => {
    all.push(...await runAxe(page));
    all.push(...await runAxe(page, { rules: ['label-content-name-mismatch'] }));
  };
  try {
    await toSkill(page);
    await page.getByRole('button', { name: '이 장면 건너뛰기' }).click();
    await page.getByRole('button', { name: '키오스크 앞에 서기' }).click();
    await k.getByRole('button', { name: /주문하려면/ }).click();
    await scan(); // popup
    await k.getByRole('button', { name: '광고 닫기' }).click();
    await scan(); // menu
    for (const name of [/아메리카노/, /아이스/, /장바구니에 담기/, /결제하기/]) await k.getByRole('button', { name }).click();
    await scan(); // pay
    assert.deepEqual(all, []);
  } finally {
    await game.close();
  }
});

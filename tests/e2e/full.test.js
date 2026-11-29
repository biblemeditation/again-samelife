import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe, tabTo } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

const GOOD = {
  sight: ['음성 안내와 이어폰 단자', '누를 수 있는 물리 키패드', '화면 확대와 고대비 모드'],
  hearing: ['대기번호 전광판', '진동 호출기와 문자 알림', '수어통역과 필담 태블릿'],
  mobility: ['식당 입구 경사로와 자동문', '저상버스 확대', '엘리베이터 실시간 알림과 빠른 수리'],
};
const EASIEST = ['오늘은 지하철이 시청역에 서지 않아요.', '아침 9시부터 저녁 6시까지예요.', '시청역에 가는 사람은 을지로역에서 내리세요.', '을지로역에서 시청역까지는 걸어서 10분이에요.'];

async function enter(page, name) { await tabTo(page, name); await page.keyboard.press('Enter'); }

async function playChapter(page, id, violations) {
  await page.waitForSelector(`.chapter--${id}.step--intro`);
  await enter(page, '아니다');
  violations.push(...await runAxe(page));
  await enter(page, '하루 시작하기');
  await page.waitForSelector('.step--skill');
  violations.push(...await runAxe(page));
  await enter(page, '이 장면 건너뛰기');
  await page.waitForSelector('.step--barrier');
  // The chapter-1 barrier kiosk is excluded on purpose: with intentionalBarrierLabels on, its buttons are
  // announced only as "버튼" — the real-world barrier the chapter teaches (spec §5.2, §8). Certification mode
  // (labels on) is scanned separately in sight.test.js.
  violations.push(...await runAxe(page, { exclude: ['.kiosk--barrier'] }));
  await enter(page, '이 장면 건너뛰기');
  await page.waitForSelector('.step--design');
  if (id === 'develop') {
    for (const text of EASIEST) {
      await enter(page, text);
      await page.keyboard.press('Enter'); // focus moved to the next button
    }
    await tabTo(page, '그림 안내판');
    await page.keyboard.press('Space');
  } else {
    for (const name of GOOD[id]) { await tabTo(page, name); await page.keyboard.press('Space'); }
  }
  violations.push(...await runAxe(page));
  await enter(page, '이대로 바꾸기');
  await page.waitForSelector('.step--replay');
  violations.push(...await runAxe(page));
  await enter(page, '이 장면 건너뛰기');
  await page.waitForSelector('.step--helped');
  violations.push(...await runAxe(page));
  await enter(page, '알아두기로 넘어가기');
  await page.waitForSelector('.step--reveal');
  violations.push(...await runAxe(page));
}

test('full playthrough by keyboard only, axe-clean, no console errors', async () => {
  const game = await openGame(server, '?seed=11&timers=off');
  const { page } = game;
  const violations = [];
  try {
    violations.push(...await runAxe(page));
    await enter(page, '시작하기');
    await page.waitForSelector('.scene--prologue');
    violations.push(...await runAxe(page));
    await enter(page, '첫 번째 하루 만나기');
    const order = ['sight'];
    await playChapter(page, 'sight', violations);
    for (let i = 0; i < 3; i++) {
      await enter(page, '다음 하루로');
      await page.waitForSelector('.scene--lottery');
      violations.push(...await runAxe(page));
      await enter(page, '뽑기');
      await page.waitForSelector('.lottery__result:not([hidden])');
      await enter(page, '이 하루 시작하기');
      await page.waitForSelector('.step--intro');
      const id = await page.evaluate(() => [...document.querySelector('.chapter').classList].find((c) => c.startsWith('chapter--')).slice(9));
      assert.ok(!order.includes(id), `drew ${id} twice`);
      order.push(id);
      await playChapter(page, id, violations);
    }
    await enter(page, '마지막 이야기로');
    await page.waitForSelector('.scene--epilogue');
    assert.equal(await page.locator('.epilogue__people li').count(), 4);
    assert.match(await page.textContent('.epilogue__closing'), /바뀐 건 세상이었습니다/);
    violations.push(...await runAxe(page));
    assert.deepEqual(order.slice().sort(), ['develop', 'hearing', 'mobility', 'sight']);
    assert.deepEqual(violations, []);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('no horizontal overflow at 360px with large text', async () => {
  const saved = JSON.stringify({ settings: { textSize: 'l' }, progress: { seed: 4, completed: [], results: {}, pledge: null } });
  const init = `localStorage.setItem('same-day/v1', ${JSON.stringify(saved)});`;
  const viewport = { width: 360, height: 740 };
  const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const checks = [];
  const check = async (page, where) => checks.push([where, await overflow(page)]);

  let game = await openGame(server, '', { viewport, initScript: init });
  await check(game.page, 'title');
  await game.close();

  game = await openGame(server, '?start=sight&timers=off', { viewport, initScript: init });
  let p = game.page;
  await p.getByRole('button', { name: '아니다' }).click();
  await check(p, 'persona');
  await p.getByRole('button', { name: '하루 시작하기' }).click();
  await check(p, 'phone');
  await p.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await p.getByRole('button', { name: '키오스크 앞에 서기' }).click();
  await check(p, 'kiosk barrier');
  await p.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await check(p, 'design grid');
  for (const n of GOOD.sight) await p.getByRole('button', { name: new RegExp(n) }).click();
  await p.getByRole('button', { name: '이대로 바꾸기' }).click();
  await check(p, 'kiosk replay');
  await game.close();

  game = await openGame(server, '?start=hearing&timers=off', { viewport, initScript: init });
  p = game.page;
  await p.getByRole('button', { name: '아니다' }).click();
  await p.getByRole('button', { name: '하루 시작하기' }).click();
  await check(p, 'relay call');
  await p.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await p.getByRole('button', { name: '대기실 의자에 앉기' }).click();
  await check(p, 'waiting room');
  await game.close();

  game = await openGame(server, '?start=mobility&timers=off', { viewport, initScript: init });
  p = game.page;
  await p.getByRole('button', { name: '아니다' }).click();
  await p.getByRole('button', { name: '하루 시작하기' }).click();
  await p.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await check(p, 'map');
  await game.close();

  game = await openGame(server, '?start=develop&timers=off', { viewport, initScript: init });
  p = game.page;
  await p.getByRole('button', { name: '아니다' }).click();
  await p.getByRole('button', { name: '하루 시작하기' }).click();
  await check(p, 'orders');
  await p.getByRole('button', { name: '이 장면 건너뛰기' }).click();
  await check(p, 'notice');
  await game.close();

  const ending = JSON.stringify({ settings: { textSize: 'l' }, progress: { seed: 4, completed: ['sight'], results: { sight: { variantId: 'blind', onsetKey: 'disease', selectedCards: ['voice'], outcome: 'independent' } }, pledge: 'ask' } });
  game = await openGame(server, '?scene=lottery', { viewport, initScript: `localStorage.setItem('same-day/v1', ${JSON.stringify(ending)});` });
  await check(game.page, 'lottery');
  await game.close();
  game = await openGame(server, '?scene=epilogue', { viewport, initScript: `localStorage.setItem('same-day/v1', ${JSON.stringify(ending)});` });
  await check(game.page, 'epilogue');
  await game.close();

  assert.deepEqual(checks.filter(([, px]) => px > 0), []);
});

test('works with storage blocked', async () => {
  const game = await openGame(server, '', { initScript: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); } });
  const { page } = game;
  try {
    await page.getByRole('button', { name: '시작하기' }).click();
    await page.waitForSelector('.scene--prologue');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

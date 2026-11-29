import { test as runTest, before, after } from 'node:test';
// Day-flow test: replaced in life-game Task 9.
const test = (...args) => runTest.skip(...args);
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

const SAVED = {
  settings: {},
  progress: {
    seed: 5,
    completed: ['sight'],
    results: { sight: { variantId: 'blind', onsetKey: 'disease', selectedCards: ['voice', 'keypad', 'ad'], outcome: 'independent' } },
    pledge: null,
  },
};
const seedStorage = (saved) => `localStorage.setItem('same-day/v1', ${JSON.stringify(JSON.stringify(saved))});`;

test('prologue → sight intro', async () => {
  const game = await openGame(server);
  const { page } = game;
  try {
    await page.getByRole('button', { name: '아니요' }).click();
    await page.getByRole('button', { name: '시작하기' }).click();
    await page.waitForSelector('.scene--prologue');
    assert.match(await page.getAttribute('.people-grid', 'aria-label'), /100명/);
    await page.getByRole('button', { name: /한국 등록 기준/ }).click();
    assert.match(await page.getAttribute('.people-grid', 'aria-label'), /5명/);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '첫 번째 하루 만나기' }).click();
    await page.waitForSelector('.step--intro');
    assert.equal((await page.textContent('#app h2')).trim(), '점심 한 잔');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('lottery draws a remaining chapter deterministically', async () => {
  const results = [];
  for (let run = 0; run < 2; run++) {
    const game = await openGame(server, '?scene=lottery', { initScript: seedStorage(SAVED) });
    const { page } = game;
    try {
      await page.waitForSelector('.scene--lottery');
      assert.equal(await page.locator('.registry__item').count(), 15);
      if (run === 0) assert.deepEqual(await runAxe(page), []);
      await page.getByRole('button', { name: '뽑기' }).click();
      await page.waitForSelector('.lottery__result:not([hidden])');
      const text = await page.textContent('.lottery__result');
      assert.match(text, /지체장애|청각장애|발달장애/);
      assert.doesNotMatch(text, /시각장애/);
      assert.doesNotMatch(text, /null|undefined/);
      results.push(text);
      if (run === 1) {
        await page.getByRole('button', { name: '이 하루 시작하기' }).click();
        await page.waitForSelector('.step--intro');
      }
      assert.deepEqual(game.errors, []);
    } finally {
      await game.close();
    }
  }
  assert.equal(results[0], results[1]);
});

test('epilogue adapts to one completed chapter', async () => {
  const game = await openGame(server, '?scene=epilogue', { initScript: seedStorage(SAVED) });
  const { page } = game;
  try {
    await page.waitForSelector('.scene--epilogue');
    assert.match(await page.textContent('#app'), /그 사람은 그대로였습니다\. 바뀐 건 세상이었습니다\./);
    assert.equal(await page.locator('.epilogue__people li').count(), 1);
    assert.equal(await page.locator('input[name="pledge"]').count(), 5);
    await page.getByLabel('내가 올리는 영상에 자막을 달게요').check();
    await page.waitForSelector('.share__image');
    assert.match(await page.getAttribute('.share__image', 'alt'), /자막/);
    assert.doesNotMatch(await page.textContent('#app'), /null|undefined/);
    assert.equal(await page.locator('.epilogue__closing .line').count(), 2);
    assert.equal(await page.locator('a[download]').count(), 1);
    assert.deepEqual(await runAxe(page), []);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('same-day/v1')).progress.pledge);
    assert.equal(saved, 'captions');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('artifact build offers no download link', async () => {
  const game = await openGame(server, '?scene=epilogue', { initScript: seedStorage(SAVED), file: 'same-day.artifact.html' });
  const { page } = game;
  try {
    await page.getByLabel('내가 올리는 영상에 자막을 달게요').check();
    await page.waitForSelector('.share__image');
    assert.equal(await page.locator('a[download]').count(), 0);
    assert.match(await page.textContent('.share'), /길게 누르거나/);
  } finally {
    await game.close();
  }
});

test('restart resets progress and keeps settings', async () => {
  const saved = { ...SAVED, settings: { textSize: 'l' } };
  const game = await openGame(server, '?scene=epilogue', { initScript: `if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); ${seedStorage(saved)} }` });
  const { page } = game;
  try {
    await page.getByRole('button', { name: '처음부터 다시' }).click();
    await page.waitForSelector('#app h1');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('same-day/v1')));
    assert.deepEqual(stored.progress.completed, []);
    assert.equal(stored.settings.textSize, 'l');
  } finally {
    await game.close();
  }
});

test('leaving the lottery mid-draw does not leak an announcement into the next scene', async () => {
  const game = await openGame(server, '?scene=lottery', { initScript: seedStorage(SAVED) });
  const { page } = game;
  try {
    await page.getByRole('button', { name: '뽑기' }).click();
    await page.getByRole('button', { name: '여기서 마치고 엔딩 보기' }).click();
    await page.waitForSelector('.scene--epilogue');
    await page.waitForTimeout(1600);
    assert.doesNotMatch(await page.textContent('#live-polite'), /뽑힌 하루/);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

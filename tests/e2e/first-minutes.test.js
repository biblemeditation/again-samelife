// Phase 5a: the first five minutes and fewer clicks.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openGame, runAxe } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

const phase = (page) => page.getAttribute('.life-main', 'data-phase');
const next = (page) => page.locator('.life-main').getByRole('button', { name: '계속' });

test('from the title, four clicks reach the glimpse: a grown-up scene with a closed door', async () => {
  const game = await openGame(server, '?seed=21&timers=off', { viewport: { width: 360, height: 640 } });
  const { page } = game;
  try {
    await page.waitForSelector('.scene.title');
    assert.match(await page.textContent('.title .lead'), /두 번 태어나요/);
    assert.match(await page.textContent('.title__cta'), /약 20분/);
    let clicks = 0;
    const click = async (loc) => { clicks += 1; await loc.click(); };
    await click(page.getByRole('button', { name: '시작하기' }));
    await click(page.getByRole('button', { name: '누구의 삶일지 뽑으러 가기' }));
    await page.waitForSelector('.scene--draw');
    const draw = await page.getByRole('button', { name: '뽑기', exact: true }).boundingBox();
    assert.ok(draw.y + draw.height <= 640, `뽑기 is on the first screen (bottom ${Math.round(draw.y + draw.height)})`);
    assert.equal(await page.locator('details.draw__types').getAttribute('open'), null, 'the 15 types are folded');
    await click(page.getByRole('button', { name: '뽑기', exact: true }));
    await page.waitForSelector('.birth');
    await click(page.getByRole('button', { name: '삶 시작하기' }));
    await page.waitForSelector('.scene--teaser');
    assert.ok(clicks <= 6, `${clicks} clicks`);
    assert.match(await page.textContent('.scene--teaser h2'), /\d+세의 .+ 씨/);
    assert.ok(await page.locator('.teaser__choice.is-locked').count() >= 1, 'a door is closed');
    assert.match(await page.textContent('.scene--teaser'), /공짜가 아니에요/);
    assert.deepEqual(await runAxe(page), []);
    await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    await page.waitForSelector('.life-main');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('an everyday choice shows its result on the next screen; the glimpse comes back as 기억나요?', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&seed=21&timers=off');
  const { page } = game;
  try {
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.waitForSelector('.birth');
    await page.getByRole('button', { name: '삶 시작하기' }).click();
    await page.waitForSelector('.scene--teaser');
    const glimpse = (await page.textContent('.teaser__title')).trim();
    await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    let folded = false;
    let remembered = null;
    for (let i = 0; i < 200 && !(folded && remembered); i++) {
      if (await page.locator('.scene--ending').count()) break;
      const p = await phase(page);
      if (p === 'event' && (await page.locator('.life-event__remember').count())) remembered = (await page.textContent('.life-event h2')).trim();
      // A fact to guess first (Phase 5.6): see it straight away.
      if (p === 'outcome' && (await page.locator('.guess').count())) await page.getByRole('button', { name: '바로 볼게요' }).click();
      if (p === 'transition' || p === 'outcome' || p === 'recap') { await next(page).click(); continue; }
      if (p === 'special') { await page.getByRole('button', { name: '이 장면 건너뛰기' }).click(); continue; }
      const kind = await page.textContent('.life-event .eyebrow');
      await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
      if (!folded && kind.startsWith('삶의 순간')) {
        const after = await phase(page);
        if (after !== 'outcome') {
          assert.ok(await page.locator('.life-after').count(), 'the result is on the next screen');
          assert.ok((await page.textContent('.life-after')).trim().length > 10);
          folded = true;
        }
      }
    }
    assert.ok(folded, 'an everyday result folded into the next screen');
    assert.equal(remembered, glimpse, 'the glimpse is remembered when it comes');
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('나만의 방법 has one heading, and on a phone the society panel folds to one line', async () => {
  const game = await openGame(server, '?who=mobility&onset=accident&seed=41&timers=off', { viewport: { width: 390, height: 844 } });
  const { page } = game;
  try {
    await page.getByRole('button', { name: '뽑기', exact: true }).click();
    await page.waitForSelector('.birth');
    await page.getByRole('button', { name: '삶 시작하기' }).click();
    await page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    await page.waitForSelector('.life-main');
    const strip = page.locator('details.society-strip');
    assert.equal(await strip.getAttribute('open'), null, 'folded on a phone');
    assert.ok((await strip.boundingBox()).height < 80, 'one line');
    for (let i = 0; i < 120; i++) {
      const p = await phase(page);
      if (p === 'special') break;
      // A fact to guess first (Phase 5.6): see it straight away.
      if (p === 'outcome' && (await page.locator('.guess').count())) await page.getByRole('button', { name: '바로 볼게요' }).click();
      if (p === 'transition' || p === 'outcome' || p === 'recap') await next(page).click();
      else await page.locator('.life-choice:not([aria-disabled="true"])').first().click();
    }
    assert.equal(await phase(page), 'special');
    const heads = await page.$$eval('.life-main h2', (els) => els.map((e) => e.textContent).filter((t) => t.includes('방법')));
    assert.equal(heads.length, 1, heads.join(' | '));
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
  const wide = await openGame(server, '?who=mobility&onset=accident&seed=41&timers=off');
  try {
    await wide.page.getByRole('button', { name: '뽑기', exact: true }).click();
    await wide.page.waitForSelector('.birth');
    await wide.page.getByRole('button', { name: '삶 시작하기' }).click();
    await wide.page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }).click();
    await wide.page.waitForSelector('.life-main');
    assert.notEqual(await wide.page.locator('details.society-strip').getAttribute('open'), null, 'open on a wide screen');
  } finally {
    await wide.close();
  }
});

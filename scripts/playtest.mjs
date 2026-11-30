// Browser playtest: plays both lives like a person and records every screen.
// Usage: npm run playtest [-- --games 20] [--shots]
// Writes playtest-out/games/<who>-<seed>-<strategy>.{txt,json} and playtest-out/summary.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, openGame } from '../tests/e2e/helpers.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'playtest-out');
const args = process.argv.slice(2);
const GAMES = Number(args[args.indexOf('--games') + 1] || 20) || 20;
const SHOTS = args.includes('--shots');
const STRATEGIES = ['random', 'first', 'last', 'curious', 'random'];
const WHO = ['sight', 'hearing', 'mobility', 'develop'];
const MATRIX = WHO.flatMap((who, w) => STRATEGIES.map((strategy, s) => ({ who, strategy, seed: 21 + s + 10 * w })));

const text = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()).join('\n'), sel);

async function playOne({ who, seed, strategy }, server, shots) {
  let r = seed * 9301 + 49297;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  const game = await openGame(server, `?seed=${seed}&timers=off&who=${who}`, { viewport: shots ? { width: 390, height: 844 } : undefined });
  const { page } = game;
  const log = [];
  const picks = { 1: 0, 2: 0 };
  const seenShots = new Set();
  let clicks = 0;
  const click = async (loc) => { clicks += 1; await loc.click(); };
  const shot = async (tag) => {
    if (!shots || seenShots.has(tag)) return;
    seenShots.add(tag);
    fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
    await page.screenshot({ path: path.join(OUT, 'shots', `${String(seenShots.size).padStart(2, '0')}-${tag}.png`), fullPage: true });
  };
  async function live(lifeNo) {
    for (let i = 0; i < 300; i++) {
      if (await page.locator('.scene--ending, .scene--final').count()) return;
      const phase = await page.getAttribute('.life-main', 'data-phase');
      const head = await text(page, '.life-head__when');
      if (phase === 'outcome' && (await page.locator('.guess').count())) {
        // 짐작하고 확인하기: guess like the strategy picks (first, last or random); 'curious' guesses too.
        const opts = page.locator('.guess__options .btn--secondary');
        const n = await opts.count();
        const at = strategy === 'first' ? 0 : strategy === 'last' ? n - 1 : Math.floor(rnd() * n);
        log.push({ life: lifeNo, phase: 'guess', head, text: await text(page, '.guess') });
        await click(opts.nth(at));
      }
      if (phase === 'transition' || phase === 'outcome' || phase === 'recap') {
        log.push({ life: lifeNo, phase, head, text: await text(page, '.life-main') });
        await shot(`${phase}-l${lifeNo}`);
        await click(page.locator('.life-main').getByRole('button', { name: '계속' }));
      } else if (phase === 'special') {
        log.push({ life: lifeNo, phase, head, text: await text(page, '.life-main') });
        await shot('special');
        await click(page.getByRole('button', { name: '이 장면 건너뛰기' }));
      } else {
        const card = await text(page, '.life-event__body');
        const choices = await page.$$eval('.life-choice', (bs) => bs.map((b) => ({
          label: b.querySelector('.life-choice__text')?.innerText, locked: b.getAttribute('aria-disabled') === 'true',
          reason: b.querySelector('.life-choice__reason')?.innerText ?? null, badge: !!b.querySelector('.life-choice__badge') })));
        log.push({ life: lifeNo, phase, head, card, choices });
        if (choices.some((c) => c.locked)) await shot('locked');
        await shot(`event-l${lifeNo}`);
        const open = choices.map((c, idx) => ({ ...c, idx })).filter((c) => !c.locked);
        const pick = strategy === 'first' ? open[0] : strategy === 'last' ? open[open.length - 1] : open[Math.floor(rnd() * open.length)];
        // A locked choice is aria-disabled but still pressable (it explains why); Playwright needs force for that.
        if (strategy === 'curious') { const lockedAt = choices.findIndex((c) => c.locked); if (lockedAt >= 0) { clicks += 1; await page.locator('.life-choice').nth(lockedAt).click({ force: true }); } }
        picks[lifeNo] += 1;
        log.push({ life: lifeNo, picked: pick.label });
        await click(page.locator('.life-choice').nth(pick.idx));
      }
    }
    throw new Error(`life ${lifeNo} did not end`);
  }
  try {
    await click(page.getByRole('button', { name: '뽑기', exact: true }));
    await page.waitForSelector('.birth');
    log.push({ screen: 'birth', text: await text(page, '.birth') });
    await click(page.getByRole('button', { name: /X 아니에요/ }));
    await click(page.getByRole('button', { name: '삶 시작하기' }));
    await page.waitForSelector('.scene--teaser');
    log.push({ screen: 'teaser', text: await text(page, '.scene--teaser') });
    await shot('teaser');
    await click(page.getByRole('button', { name: '이 사람의 삶을 처음부터 살아 볼게요' }));
    await live(1);
    log.push({ screen: 'ending', text: await text(page, '.scene--ending') });
    await shot('ending');
    await click(page.getByRole('button', { name: '사회 바꾸기' }));
    await page.waitForSelector('.scene--society');
    const chosen = [];
    for (let k = 0; k < 6; k++) {
      const cards = await page.$$eval('.policy', (bs) => bs.map((b, i) => ({ i, title: b.querySelector('.policy__title').innerText, cost: Number(b.dataset.cost), pressed: b.getAttribute('aria-pressed') === 'true', tag: Boolean(b.closest('.policy-group')?.querySelector('.policy-group__tag')) })));
      const left = Number((await text(page, '.budget')).match(/남은 예산 (\d+)/)?.[1] ?? 0);
      const can = cards.filter((c) => !c.pressed && c.cost <= left);
      if (!can.length) break;
      const p = strategy === 'random' ? can[Math.floor(rnd() * can.length)] : (can.find((c) => c.tag) ?? can[0]);
      chosen.push(p.title);
      await click(page.locator('.policy').nth(p.i));
    }
    log.push({ screen: 'society', picks: chosen });
    await shot('society');
    await click(page.getByRole('button', { name: '같은 삶 다시 살기' }));
    await live(2);
    log.push({ screen: 'final', text: await text(page, '.scene--final') });
    await shot('final');
  } finally {
    await game.close();
  }
  return { who, seed, strategy, clicks, picks, errors: game.errors, log };
}

function transcript(run) {
  const lines = [`# ${run.who} · seed ${run.seed} · ${run.strategy} · clicks ${run.clicks} · picks ${run.picks[1]}/${run.picks[2]}`];
  for (const e of run.log) {
    if (e.screen) lines.push(`\n=== [${e.screen}] ===\n${e.text ?? ''}${e.picks ? `선택한 정책: ${e.picks.join(', ')}` : ''}`);
    else if (e.picked) lines.push(`   → 고름: ${e.picked}`);
    else if (e.phase === 'event') {
      lines.push(`\n--- L${e.life} ${e.head}\n${e.card}`);
      for (const c of e.choices) lines.push(`   [${c.locked ? '🔒' : ' '}] ${c.label}${c.reason ? ` — ${c.reason}` : ''}${c.badge ? ' (지난 삶)' : ''}`);
    } else lines.push(`\n··· L${e.life} ${e.phase} ${e.head ?? ''}\n${e.text}`);
  }
  return lines.join('\n');
}

const server = await startServer();
fs.mkdirSync(path.join(OUT, 'games'), { recursive: true });
const summary = [];
try {
  for (const [n, spec] of MATRIX.slice(0, GAMES).entries()) {
    const run = await playOne(spec, server, SHOTS && n === 0);
    const base = path.join(OUT, 'games', `${run.who}-${run.seed}-${run.strategy}`);
    fs.writeFileSync(`${base}.json`, JSON.stringify(run, null, 1));
    fs.writeFileSync(`${base}.txt`, transcript(run));
    const finalText = run.log.find((e) => e.screen === 'final')?.text ?? '';
    const ends = [...finalText.matchAll(/(첫 번째|두 번째) 삶\n+(.+)/g)].map((m) => m[2]).join(' → ');
    const line = `${run.who}-${run.seed}-${run.strategy}: clicks ${run.clicks} · picks life1 ${run.picks[1]} life2 ${run.picks[2]} · ${ends} · errors ${run.errors.length}`;
    summary.push(line);
    console.log(line);
  }
} finally {
  server.close();
}
const mean = (k) => (summary.length ? (summary.map((l) => Number(l.match(new RegExp(`${k} (\\d+)`))[1])).reduce((a, b) => a + b, 0) / summary.length).toFixed(1) : '0');
summary.push(`\nmean clicks ${mean('clicks')} · mean life-2 picks ${mean('life2')}`);
fs.writeFileSync(path.join(OUT, 'summary.txt'), summary.join('\n'));
console.log(summary[summary.length - 1]);

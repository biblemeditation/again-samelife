// Shared E2E helpers: static server, browser launch, axe scan.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const AXE_PATH = path.join(ROOT, 'node_modules/axe-core/axe.min.js');

export function startServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [path.join(ROOT, 'scripts/serve.js'), '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
    proc.stdout.on('data', (chunk) => {
      const m = /listening (\d+)/.exec(String(chunk));
      if (m) resolve({ url: `http://127.0.0.1:${m[1]}`, close: () => proc.kill() });
    });
    proc.on('error', reject);
  });
}

/** Opens the standalone build. Google Fonts requests are blocked so tests run offline. */
export async function openGame(server, query = '', { viewport = { width: 1280, height: 800 }, initScript, file = 'same-day.html' } = {}) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => { if (msg.type() === 'error' && !/fonts\.g/.test(msg.text()) && !/ERR_FAILED/.test(msg.text())) errors.push(msg.text()); });
  if (initScript) await page.addInitScript(initScript);
  try {
    await page.goto(`${server.url}/${file}${query}`);
    await page.waitForSelector('#app h1, #app h2', { timeout: 10000 });
  } catch (err) {
    await browser.close();
    throw new Error(`openGame failed: ${err.message}\npage errors: ${errors.join(' | ')}`);
  }
  return { browser, page, errors, close: () => browser.close() };
}

export async function runAxe(page, { exclude = [], rules = null } = {}) {
  if (!(await page.evaluate(() => Boolean(window.axe)))) await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async ({ excludeSelectors, ruleIds }) => {
    const context = excludeSelectors.length ? { exclude: excludeSelectors.map((s) => [s]) } : document;
    const result = await window.axe.run(context, {
      runOnly: ruleIds ? { type: 'rule', values: ruleIds } : { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return result.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((n) => n.target.join(' ')) }));
  }, { excludeSelectors: exclude, ruleIds: rules });
}

/** Presses Tab until the focused element matches the accessible name, then returns it. */
export async function tabTo(page, name, max = 90) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const label = await page.evaluate(() => {
      const el = document.activeElement;
      return (el?.getAttribute('aria-label') || el?.textContent || '').trim();
    });
    if (label === name || label.startsWith(name)) return;
  }
  throw new Error(`tabTo: could not reach "${name}"`);
}

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { startServer, openGame, runAxe, ROOT } from './helpers.js';

let server;
before(async () => { server = await startServer(); });
after(() => server.close());

test('title renders and is axe-clean', async () => {
  const game = await openGame(server);
  try {
    assert.equal(await game.page.textContent('h1'), '다시, 같은 하루');
    assert.equal(await game.page.evaluate(() => document.documentElement.lang), 'ko');
    assert.deepEqual(await runAxe(game.page), []);
    assert.deepEqual(game.errors, []);
  } finally {
    await game.close();
  }
});

test('artifact build has no document wrapper', async () => {
  const html = await readFile(path.join(ROOT, 'dist/same-day.artifact.html'), 'utf8');
  assert.doesNotMatch(html, /<!doctype|<html[\s>]|<head[\s>]|<body[\s>]/i);
  assert.match(html, /<title>다시, 같은 하루<\/title>/);
  assert.match(html, /claude:viewport-fit-sides/);
});

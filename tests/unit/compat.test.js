import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

async function srcFiles(dir = 'src') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await srcFiles(p));
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}

// Older iOS Safari (before 16.4) rejects regex lookbehind at parse time, which would blank the whole bundle;
// Array.prototype.at needs iOS 15.4+. esbuild cannot lower either.
test('source avoids syntax older phones cannot parse', async () => {
  const offenders = [];
  for (const f of await srcFiles()) {
    const text = await readFile(f, 'utf8');
    if (/\(\?<[=!]/.test(text)) offenders.push(`${f}: regex lookbehind`);
    if (/\.at\(/.test(text)) offenders.push(`${f}: Array.prototype.at`);
  }
  assert.deepEqual(offenders, []);
});

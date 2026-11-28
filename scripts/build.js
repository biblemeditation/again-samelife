// Bundles src/ into one self-contained HTML file for two targets.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const STYLE_FILES = ['styles/tokens.css', 'styles/base.css', 'styles/scenes.css', 'styles/components.css'];

async function bundle(target) {
  const result = await build({
    entryPoints: [path.join(ROOT, 'src/main.js')],
    bundle: true,
    format: 'iife',
    target: 'es2020',
    loader: { '.svg': 'text' },
    define: { __SAME_DAY_TARGET__: JSON.stringify(target) },
    minify: true,
    legalComments: 'none',
    write: false,
  });
  return result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
}

async function styles() {
  const parts = await Promise.all(STYLE_FILES.map((f) => readFile(path.join(ROOT, f), 'utf8')));
  return parts.join('\n').replace(/<\/style/gi, '<\\/style');
}

function fill(template, css, js) {
  return template.replace('<!--STYLES-->', () => css).replace('<!--SCRIPT-->', () => js);
}

export async function buildAll() {
  const [template, css] = await Promise.all([readFile(path.join(ROOT, 'index.template.html'), 'utf8'), styles()]);
  await mkdir(DIST, { recursive: true });
  for (const target of ['standalone', 'artifact']) {
    const filled = fill(template, css, await bundle(target));
    const [headPart, bodyPart] = filled.split('<!--BODY-->');
    const html = target === 'standalone'
      ? `<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${headPart}</head>\n<body>\n${bodyPart}</body>\n</html>\n`
      : `${headPart}${bodyPart}`;
    const file = target === 'standalone' ? 'same-day.html' : 'same-day.artifact.html';
    await writeFile(path.join(DIST, file), html);
    console.log(`built dist/${file} (${(html.length / 1024).toFixed(1)} KB)`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  buildAll().catch((err) => { console.error(err); process.exit(1); });
}

// Playtest numbers from the engine (no browser). Usage: node scripts/playstats.mjs [people=1500]
// Prints the yardsticks the revision plan is measured by and writes playtest-out/stats.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIFE } from '../src/content/life/index.js';
import { simulatePeople, strategyEndings, changedInLife2, costlessShare, randomPolicies, GAUGE_KEYS } from '../tests/support/simulate.js';

const N = Number(process.argv[2] ?? 1500);
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'playtest-out');
const pct = (x) => `${Math.round(100 * x)}%`;
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const dist = (ids) => { const m = {}; ids.forEach((x) => { m[x] = (m[x] ?? 0) + 1; }); return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / ids.length).toFixed(3)])); };
const show = (d) => Object.entries(d).map(([k, v]) => `${k} ${pct(v)}`).join(', ');
const locked = (l) => l.history.reduce((n, h) => n + (h.locked?.length ?? 0), 0);
const onsetShare = (l) => { const i = l.history.findIndex((h) => h.kind === 'onset'); return Math.max(0, i) / l.history.length; };
const playerPicks = (l) => l.history.filter((h) => !['adapt', 'big'].includes(h.kind)).length;

const best = simulatePeople(N);
const rand = simulatePeople(N, { policies: (_, seed) => randomPolicies(seed) });
const stats = { n: N, types: {}, strategies: {}, costless: costlessShare(LIFE.events) };

console.log(`people ${N}`);
for (const type of ['mobility', 'hearing', 'sight', 'develop']) {
  const rb = best.filter((r) => r.type === type);
  const rr = rand.filter((r) => r.type === type);
  const l1 = rb.map((r) => r.lives[0]);
  const t = {
    share: +(rb.length / N).toFixed(3),
    eventsPerLife: +mean(l1.map((l) => l.history.length)).toFixed(1),
    beforeOnset: +mean(l1.map(onsetShare)).toFixed(3),
    lockedLife1: +mean(l1.map(locked)).toFixed(1),
    societyEvents: +mean(l1.map((l) => l.history.filter((h) => h.kind === 'society').length)).toFixed(1),
    life2Changed: +mean(rb.map((r) => changedInLife2(r.lives[0], r.lives[1]))).toFixed(1),
    life2ChangedRandom: +mean(rr.map((r) => changedInLife2(r.lives[0], r.lives[1]))).toFixed(1),
    life2Picks: +mean(rb.map((r) => playerPicks(r.lives[1]))).toFixed(1),
    endings1: dist(rb.map((r) => r.endings[0])),
    endings2: dist(rb.map((r) => r.endings[1])),
    endings2Random: dist(rr.map((r) => r.endings[1])),
    sameEnding: +(rb.filter((r) => r.endings[0] === r.endings[1]).length / rb.length).toFixed(3),
    sameEndingRandom: +(rr.filter((r) => r.endings[0] === r.endings[1]).length / rr.length).toFixed(3),
    gauges2: Object.fromEntries(GAUGE_KEYS.map((k) => [k, +mean(rb.map((r) => r.lives[1].gauges[k])).toFixed(1)])),
  };
  stats.types[type] = t;
  console.log(`\n[${type}] ${pct(t.share)} of draws · ${t.eventsPerLife} events/life · ${pct(t.beforeOnset)} before onset · locked ${t.lockedLife1} · society events ${t.societyEvents}`);
  console.log(`  life 2: ${t.life2Changed} events differ (random policies ${t.life2ChangedRandom}) · ${t.life2Picks} player picks · gauges ${GAUGE_KEYS.map((k) => `${k[0]}${t.gauges2[k]}`).join(' ')}`);
  console.log(`  life 1: ${show(t.endings1)}`);
  console.log(`  life 2: ${show(t.endings2)}   | random policies: ${show(t.endings2Random)}`);
  console.log(`  same ending: ${pct(t.sameEnding)} (random policies ${pct(t.sameEndingRandom)})`);
}

const values = best.flatMap((r) => r.lives.flatMap((l) => Object.values(l.gauges)));
stats.saturation = +(values.filter((v) => v === 0 || v === 10).length / values.length).toFixed(3);
const STYLES = ['random', 'advocate', 'noadvocate', 'health', 'relation', 'independence', 'dream', 'sum', 'balanced'];
const ends = strategyEndings(Math.min(N, 400), STYLES);
for (const s of STYLES) { const d = dist(ends[s]); stats.strategies[s] = { endings: d, top: Math.max(...Object.values(d)) }; }
console.log(`\ngauges stuck at 0/10 (end of life): ${pct(stats.saturation)}`);
console.log('strategy → endings in life 1 (the biggest share should stay ≤ 60%):');
for (const s of STYLES) console.log(`  ${s.padEnd(12)} top ${pct(stats.strategies[s].top)} · ${show(stats.strategies[s].endings)}`);
console.log('events where no choice costs anything:');
for (const [k, v] of Object.entries(stats.costless)) console.log(`  ${k.padEnd(9)} ${v.costless}/${v.n} (${pct(v.costless / v.n)})`);

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'stats.json'), JSON.stringify(stats, null, 1));
console.log(`\nwrote ${path.relative(process.cwd(), path.join(OUT, 'stats.json'))}`);

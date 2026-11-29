// Small, complete life content for engine tests.
const STAGES = ['child', 'school', 'teen', 'young', 'middle', 'old'];
const choice = (id, extra = {}) => ({ id, label: `선택 ${id}`, effects: { relation: 1 }, result: `결과 ${id}`, ...extra });

export const protagonists = [
  {
    id: 'mobility', name: '박도현',
    variants: [{ id: 'manual', weight: 60, label: '수동' }, { id: 'power', weight: 40, label: '전동' }],
    onsets: [{ key: 'accident', weight: 70, label: '사고', stage: 'young', age: 32 }, { key: 'disease', weight: 30, label: '질환', stage: 'middle', age: 42 }],
  },
  {
    id: 'sight', name: '서지우',
    variants: [{ id: 'low-vision', weight: 88, label: '저시력' }, { id: 'blind', weight: 12, label: '전맹' }],
    onsets: [{ key: 'congenital', weight: 5, label: '선천', stage: null, age: 0 }, { key: 'disease', weight: 80, label: '질환', stage: 'young', age: 28 }, { key: 'accident', weight: 15, label: '사고', stage: 'young', age: 30 }],
  },
];

const events = [];
for (const stage of STAGES) {
  for (let i = 0; i < 4; i++) events.push({ id: `life-${stage}-${i}`, stage, kind: 'life', types: ['all'], art: 'scene-home', title: 't', text: 'x', choices: [choice('a'), choice('b')] });
  for (let i = 0; i < 3; i++) {
    events.push({
      id: `soc-${stage}-${i}`, stage, kind: 'society', types: ['all'], domain: 'work', art: 'scene-office', title: 't', text: 'x',
      choices: [
        choice('open'),
        choice('locked', { requires: { domain: 'work', min: 4 }, locked: '아직 지원 제도가 없어요' }),
        choice('banded', { byLevel: { low: { effects: { dream: -1 }, result: '낮은 결과' }, high: { effects: { dream: 2 }, result: '높은 결과' } } }),
      ],
    });
  }
}
for (const stage of ['school', 'young']) events.push({ id: `enc-${stage}`, stage, kind: 'encounter', types: ['hearing'], art: 'scene-school', title: 't', text: 'x', choices: [choice('hi')] });
for (const p of protagonists) {
  for (const o of p.onsets.filter((x) => x.stage)) events.push({ id: `onset-${p.id}-${o.key}`, stage: o.stage, kind: 'onset', types: [p.id], onset: o.key, art: 'scene-hospital', title: 't', text: 'x', choices: [choice('ok')] });
  events.push({ id: `adapt-${p.id}`, stage: 'any', kind: 'adapt', types: [p.id], special: 'adapt', art: 'scene-home', title: 't', text: 'x', outcomes: { success: { effects: { independence: 1 }, result: 'ok' }, fail: { effects: {}, result: 'f' }, skip: { effects: {}, result: 's' } } });
  events.push({ id: `big-${p.id}`, stage: 'any', kind: 'big', types: [p.id], special: 'busstop', art: 'scene-street', title: 't', text: 'x', outcomes: { success: { effects: { independence: 2, dream: 1 }, result: '성공' }, fail: { effects: { independence: -1 }, result: '실패' }, skip: { effects: {}, result: '넘김' } } });
}
export const lifeEvents = events;
export const eventById = (id) => events.find((e) => e.id === id) ?? null;

export const endings = [
  { id: 'dream', name: '꿈', when: (g) => g.dream >= 8 },
  { id: 'closed', name: '닫힘', when: (g, f, life) => g.health + g.relation + g.independence + g.dream <= 16 || life.history.reduce((n, h) => n + h.locked.length, 0) >= 5 },
  { id: 'quiet', name: '조용' },
];

export const policies = [
  { id: 'bus', domain: 'mobility', effects: { mobility: 2 }, cost: 2 },
  { id: 'bell', domain: 'info', effects: { info: 0.5 }, cost: 1 },
  { id: 'bell2', domain: 'info', effects: { info: 0.5 }, cost: 1 },
];

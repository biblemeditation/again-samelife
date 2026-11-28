// TODO-COPY: builds placeholder chapters until Tasks 8–10 replace them.
export function stubChapter({ id, label, title, name, ox, factId, variants, onsets, beneficiaries, rewrite = false }) {
  const base = {
    id, label, title,
    ox: { statement: ox, answer: false, explanation: 'TODO-COPY', factId },
    persona: { name, age: 30, job: 'TODO-COPY', likes: 'TODO-COPY', tools: ['TODO-COPY'], portrait: id, variants, onsets },
    intro: { lines: ['TODO-COPY'] },
    outcomes: { independent: 'TODO-COPY', assisted: 'TODO-COPY', blocked: 'TODO-COPY' },
    beneficiaries: beneficiaries.map((b) => ({ id: b, name: b, text: 'TODO-COPY', icon: b })),
    reveal: { etiquette: 'TODO-COPY', factIds: [factId] },
    scenes: {},
  };
  const b = beneficiaries;
  if (rewrite) {
    return {
      ...base,
      designMode: 'rewrite',
      budget: 1,
      cards: [
        { id: 'quiet', title: 'TODO 조용한 공간', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['quiet'], helps: [b[0]] },
        { id: 'pictogram', title: 'TODO 그림 안내판', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['pictogram'], helps: [b[1]] },
        { id: 'guardian', title: 'TODO 보호자 설명', description: 'TODO-COPY', quality: 'partial', feedback: 'TODO-COPY', features: [], helps: [] },
      ],
      rewrite: { items: [0, 1, 2].map(() => ({ options: [{ text: 'TODO', principle: 'TODO' }, { text: 'TODO', easiest: true }, { text: 'TODO', principle: 'TODO' }] })) },
      replay: { requires: Object.fromEntries(variants.map((v) => [v.id, ['easy-notice']])) },
    };
  }
  return {
    ...base,
    budget: 3,
    cards: [
      { id: 'good-a', title: 'TODO 좋은 카드 1', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['a'], helps: [b[0]] },
      { id: 'good-b', title: 'TODO 좋은 카드 2', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['b'], helps: [b[1]] },
      { id: 'good-c', title: 'TODO 좋은 카드 3', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['c'], helps: [b[2]] },
      { id: 'partial-a', title: 'TODO 절반 카드 1', description: 'TODO-COPY', quality: 'partial', feedback: 'TODO-COPY', features: [], helps: [] },
      { id: 'partial-b', title: 'TODO 절반 카드 2', description: 'TODO-COPY', quality: 'partial', feedback: 'TODO-COPY', features: [], helps: [] },
      { id: 'bad', title: 'TODO 나쁜 카드', description: 'TODO-COPY', quality: 'bad', feedback: 'TODO-COPY', features: [], helps: [] },
    ],
    replay: { requires: Object.fromEntries(variants.map((v) => [v.id, ['a']])) },
  };
}

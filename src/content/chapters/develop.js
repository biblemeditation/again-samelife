import { stubChapter } from './stub.js';

export const develop = stubChapter({
  id: 'develop', label: '발달장애', title: '오늘은 무정차', name: '정다온', ox: '발달장애인에게는 알아듣기 쉽게 반말로 말하는 게 좋다', factId: 'easy-read',
  variants: [{ id: 'autism', weight: 1.8, label: 'TODO', description: 'TODO' }, { id: 'intellectual', weight: 8.9, label: 'TODO', description: 'TODO' }],
  onsets: [{ key: 'congenital', weight: 70, label: 'TODO' }, { key: 'unknown', weight: 30, label: 'TODO' }],
  beneficiaries: ['migrant', 'child', 'worker'],
  rewrite: true,
});

import { stubChapter } from './stub.js';

export const mobility = stubChapter({
  id: 'mobility', label: '지체장애', title: '7시, 그 식당', name: '박도현', ox: '장애는 대부분 태어날 때부터 생긴다', factId: 'kr-acquired',
  variants: [{ id: 'manual', weight: 60, label: 'TODO', description: 'TODO' }, { id: 'power', weight: 40, label: 'TODO', description: 'TODO' }],
  onsets: [{ key: 'accident', weight: 70, label: 'TODO' }, { key: 'disease', weight: 30, label: 'TODO' }],
  beneficiaries: ['stroller', 'suitcase', 'walker'],
});

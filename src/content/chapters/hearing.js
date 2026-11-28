import { stubChapter } from './stub.js';

export const hearing = stubChapter({
  id: 'hearing', label: '청각장애', title: '이름을 불렀는데', name: '한결', ox: '수어는 전 세계 공통어다', factId: 'ksl-law',
  variants: [{ id: 'deaf-signer', weight: 70, label: 'TODO', description: 'TODO' }, { id: 'hearing-aid', weight: 30, label: 'TODO', description: 'TODO' }],
  onsets: [{ key: 'congenital', weight: 60, label: 'TODO' }, { key: 'childhood-illness', weight: 40, label: 'TODO' }],
  beneficiaries: ['student', 'elder', 'parent'],
});

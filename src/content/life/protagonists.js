// The four people a life can belong to. Persona details come from the original chapter data.
import { sight } from '../chapters/sight.js';
import { hearing } from '../chapters/hearing.js';
import { mobility } from '../chapters/mobility.js';
import { develop } from '../chapters/develop.js';

const make = (chapter, onsets) => ({
  id: chapter.id,
  name: chapter.persona.name,
  label: chapter.label,
  portrait: chapter.persona.portrait,
  persona: chapter.persona,
  variants: chapter.persona.variants,
  onsets,
  ox: chapter.ox,
  etiquette: chapter.reveal.etiquette,
  factIds: chapter.reveal.factIds,
});

export const PROTAGONISTS = [
  make(sight, [
    { key: 'congenital', weight: 5, stage: null, age: 0, label: '태어날 때부터 잘 보이지 않아요' },
    { key: 'disease', weight: 80, stage: 'young', age: 28, label: '스물여덟 살, 망막색소변성증으로 시야가 좁아지기 시작해요' },
    { key: 'accident', weight: 15, stage: 'young', age: 30, label: '서른 살, 사고로 시신경을 다쳐요' },
  ]),
  make(hearing, [
    { key: 'congenital', weight: 60, stage: null, age: 0, label: '태어날 때부터 잘 듣지 못해요' },
    { key: 'childhood-illness', weight: 40, stage: 'child', age: 3, label: '세 살, 높은 열이 난 뒤로 청력이 크게 떨어져요' },
  ]),
  make(mobility, [
    { key: 'accident', weight: 70, stage: 'young', age: 32, label: '서른두 살, 교통사고로 척수를 다쳐요' },
    { key: 'disease', weight: 30, stage: 'middle', age: 42, label: '마흔두 살, 척수 질환으로 다리를 쓰기 어려워져요' },
  ]),
  make(develop, [
    { key: 'congenital', weight: 70, stage: null, age: 0, label: '태어날 때부터 발달장애가 있어요' },
    { key: 'unknown', weight: 30, stage: null, age: 0, label: '언제부터인지는 몰라도, 어릴 때부터 발달이 조금 달랐어요' },
  ]),
];

export const protagonistById = (id) => PROTAGONISTS.find((p) => p.id === id) ?? null;

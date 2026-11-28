import { test } from 'node:test';
import assert from 'node:assert/strict';
import { epilogueModel } from '../../src/logic/epilogue.js';
import { fixtureChapter } from '../fixtures/chapter.js';

const second = { ...structuredClone(fixtureChapter), id: 'hearing', label: '청각장애', persona: { ...fixtureChapter.persona, name: '한결' } };
second.beneficiaries = [{ id: 'student', name: '대학생', text: 't', icon: 'student' }, { id: 'grandpa', name: '할아버지', text: 't', icon: 'grandpa' }];
second.cards = second.cards.map((c) => ({ ...c, helps: c.id === 'voice' ? ['student', 'grandpa'] : [] }));

test('epilogueModel counts unique helped people across chapters', () => {
  const progress = {
    completed: ['hearing', 'sight'],
    results: {
      sight: { variantId: 'blind', onsetKey: 'disease', selectedCards: ['voice', 'keypad', 'ad'], outcome: 'independent' },
      hearing: { variantId: 'blind', onsetKey: 'disease', selectedCards: ['voice', 'braille'], outcome: 'independent' },
    },
  };
  const m = epilogueModel(progress, [fixtureChapter, second]);
  assert.equal(m.completedCount, 2);
  assert.deepEqual(m.people.map((p) => p.chapterId), ['hearing', 'sight']);
  assert.equal(m.people[0].name, '한결');
  assert.equal(m.people[1].outcome, 'independent');
  // sight: tourist (voice), courier (keypad) = 2; hearing: student + grandpa = 2 (grandpa id overlaps by id but is a different chapter's person)
  assert.equal(m.helpedCount, 4);
  // changes: good + partial titles only, no bad
  assert.deepEqual(m.changes, ['음성', '점자', '음성', '키패드']);
});

test('epilogueModel with one chapter completed', () => {
  const m = epilogueModel({ completed: ['sight'], results: { sight: { variantId: 'blind', onsetKey: 'x', selectedCards: ['ad'], outcome: 'blocked' } } }, [fixtureChapter]);
  assert.equal(m.completedCount, 1);
  assert.equal(m.people.length, 1);
  assert.equal(m.helpedCount, 0);
  assert.deepEqual(m.changes, []);
});

test('epilogueModel ignores unknown chapter ids', () => {
  const m = epilogueModel({ completed: ['ghost'], results: {} }, [fixtureChapter]);
  assert.equal(m.completedCount, 0);
});

test('epilogueModel lists non-card features and the people they helped', () => {
  const ch = { ...structuredClone(fixtureChapter), featureLabels: { 'easy-notice': '쉬운 안내문' }, featureHelps: { 'easy-notice': ['courier'] } };
  const m = epilogueModel({ completed: ['sight'], results: { sight: { variantId: 'blind', onsetKey: 'x', selectedCards: ['braille'], outcome: 'independent', features: ['easy-notice'] } } }, [ch]);
  assert.deepEqual(m.changes, ['점자', '쉬운 안내문']);
  assert.equal(m.helpedCount, 1);
});

// What the ending shows, derived from saved progress.
import { helpedPeople } from './solutions.js';

export function epilogueModel(progress, chapters) {
  const byId = new Map(chapters.map((c) => [c.id, c]));
  const people = [];
  const changes = [];
  const helped = new Set();
  for (const id of progress.completed ?? []) {
    const chapter = byId.get(id);
    const result = progress.results?.[id];
    if (!chapter || !result) continue;
    people.push({ chapterId: id, name: chapter.persona.name, label: chapter.label, outcome: result.outcome });
    for (const cardId of result.selectedCards ?? []) {
      const card = chapter.cards.find((c) => c.id === cardId);
      if (card && card.quality !== 'bad') changes.push(card.title);
    }
    const features = result.features ?? [];
    for (const f of features) if (chapter.featureLabels?.[f]) changes.push(chapter.featureLabels[f]);
    for (const person of helpedPeople(chapter, result.selectedCards ?? [], features)) helped.add(`${id}:${person.id}`);
  }
  return { completedCount: people.length, people, changes, helpedCount: helped.size };
}

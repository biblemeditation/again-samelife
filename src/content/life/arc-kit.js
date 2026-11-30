// Helpers for writing story arcs. Each step's variants become ordinary 'life' events with an `arc` field.
export function arc(id, title, steps) {
  const of = steps.length;
  return {
    id, title,
    steps: steps.map((st, i) => ({
      stage: st.stage,
      variants: Object.fromEntries(Object.entries(st.variants).map(([path, v]) => [path, {
        id: `arc-${id}-${i + 1}-${path}`, kind: 'life', stage: st.stage, types: ['all'],
        art: v.art, title: v.title, text: v.text, choices: v.choices,
        ...(v.domain ? { domain: v.domain } : {}), ...(v.factId ? { factId: v.factId } : {}),
        // A story's life marks (src/life/marks.js) and age hint travel with its scenes.
        ...(v.marks ? { marks: v.marks } : {}), ...(v.unless ? { unless: v.unless } : {}), ...(v.near != null ? { near: v.near } : {}),
        arc: { id, step: i + 1, of, path },
      }])),
    })),
  };
}
export const step = (stage, variants) => ({ stage, variants });
export const scene = (art, title, text, choices, extra = {}) => ({ art, title, text, choices, ...extra });
/** Continues the arc along `path`. */
export const go = (id, label, effects, result, path) => ({ id, label, effects, result, path });
/** Ends the arc with a one-line ending. */
export const end = (id, label, effects, result, ending, flags) => ({ id, label, effects, result, end: ending, ...(flags ? { flags } : {}) });
/** Adds life marks to a choice (src/life/marks.js): `marked(go(...), 'job')`. */
export const marked = (choice, ...marks) => ({ ...choice, marks });
/** A starter choice that does not open the arc. */
export const pass = (id, label, effects, result) => ({ id, label, effects, result });
/** A choice society opens or keeps closed; `more` is { path } or { end }. */
export const gate = (id, label, domain, min, locked, effects, result, more) => ({ id, label, requires: { domain, min }, locked, effects, result, ...more });

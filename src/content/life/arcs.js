// All story arcs, and their scenes as life events.
import { flattenArcs } from '../../life/arcs.js';
import { EARLY_ARCS } from './arcs-early.js';
import { LATER_ARCS } from './arcs-later.js';

export const ARCS = [...EARLY_ARCS, ...LATER_ARCS];
export const ARC_EVENTS = flattenArcs(ARCS);
export const ARCS_BY_ID = Object.fromEntries(ARCS.map((a) => [a.id, a]));
export const arcById = (id) => ARCS_BY_ID[id] ?? null;

// All life content in one place.
import { PROTAGONISTS } from './protagonists.js';
import { LIFE_EVENTS } from './events-life.js';
import { SOCIETY_EVENTS } from './events-society.js';
import { ACQUIRED_EVENTS } from './events-acquired.js';
import { ENCOUNTER_EVENTS } from './events-encounter.js';
import { SPECIAL_EVENTS } from './events-special.js';
import { GAUGE_EVENTS } from './events-gauge.js';
import { ARCS, ARC_EVENTS } from './arcs.js';
import { ENDINGS } from './endings.js';
import { POLICIES } from './policies.js';

export const EVENTS = [...LIFE_EVENTS, ...SOCIETY_EVENTS, ...ACQUIRED_EVENTS, ...ENCOUNTER_EVENTS, ...SPECIAL_EVENTS, ...GAUGE_EVENTS, ...ARC_EVENTS];
const BY_ID = new Map(EVENTS.map((e) => [e.id, e]));
export const eventById = (id) => BY_ID.get(id) ?? null;
export const LIFE = { protagonists: PROTAGONISTS, events: EVENTS, endings: ENDINGS, policies: POLICIES, arcs: ARCS };

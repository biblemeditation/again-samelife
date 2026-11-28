// DOM wrapper for the illustration family.
import { svgFrom } from '../engine/dom.js';
import { artMarkup } from './art-markup.js';

/** label → announced as an image; no label → decorative (hidden from screen readers). */
export function art(key, { label } = {}) {
  return svgFrom(artMarkup(key), { label });
}

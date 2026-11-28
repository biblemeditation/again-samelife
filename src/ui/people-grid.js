// "100명이 사는 마을": a 10×10 grid of people with one group highlighted.
import { createRng } from '../engine/rng.js';

const NS = 'http://www.w3.org/2000/svg';

function scatterOrder(total) {
  const rng = createRng(2024);
  const order = Array.from({ length: total }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function peopleGrid({ total = 100, groups }) {
  const cols = 10;
  const rows = Math.ceil(total / cols);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${cols * 24} ${rows * 30}`);
  svg.setAttribute('class', 'people-grid');
  svg.setAttribute('role', 'img');
  const order = scatterOrder(total);
  const people = [];
  for (let i = 0; i < total; i++) {
    const g = document.createElementNS(NS, 'g');
    const x = (i % cols) * 24 + 12;
    const y = Math.floor(i / cols) * 30;
    g.setAttribute('class', 'person');
    const head = document.createElementNS(NS, 'circle');
    head.setAttribute('cx', x); head.setAttribute('cy', y + 8); head.setAttribute('r', 5);
    const body = document.createElementNS(NS, 'path');
    body.setAttribute('d', `M${x - 8} ${y + 26} q0 -11 8 -11 q8 0 8 11 z`);
    g.append(head, body);
    svg.append(g);
    people.push(g);
  }
  function highlight(index) {
    const group = groups[index];
    const chosen = new Set(order.slice(0, group.count));
    people.forEach((p, i) => p.classList.toggle('is-on', chosen.has(i)));
    svg.setAttribute('aria-label', `사람 ${total}명 중 ${group.count}명 강조: ${group.label}`);
  }
  highlight(0);
  return { element: svg, highlight };
}

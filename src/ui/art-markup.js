// Illustration family for the game, drawn as code so every picture shares one visual language.
// Hand-authored fallback: Recraft was unreachable (credential rejected) when these were made — see docs/art.brief.md.
const C = {
  navy: '#14213d', yellow: '#ffc800', teal: '#0b6e6d', white: '#ffffff', paper: '#f6f7f4',
  blue: '#dbe7ff', mint: '#d5f2ef', peach: '#ffe1d6', lilac: '#e7ddff', butter: '#fff1c2',
  skin1: '#f2c9a0', skin2: '#d9a273', skin3: '#a86b45', skin4: '#f6d7b8',
  hairDark: '#3b2a20', hairBrown: '#7a5a43', gray: '#b9bfc9', slate: '#5b6475', red: '#e94b3c', ochre: '#c58c2b', violet: '#8a4fff', apricot: '#ffd9a8',
};

const svg = (body, w = 120, h = 120) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const ground = (color) => `<rect width="120" height="120" fill="${color}"/>`;

const HAIR = {
  short: (c) => `<path d="M41 49C41 32 52 27 61 27C72 27 80 34 79 48C74 40 66 37 58 38C51 39 45 43 41 49Z" fill="${c}"/>`,
  long: (c) => `${HAIR.short(c)}<path d="M41 47C37 62 39 76 47 82L50 58Z" fill="${c}"/><path d="M79 47C83 62 81 76 73 82L70 58Z" fill="${c}"/>`,
  bun: (c) => `${HAIR.short(c)}<circle cx="60" cy="26" r="7" fill="${c}"/>`,
  cap: (c) => `<path d="M40 47C40 33 50 28 60 28C71 28 80 34 80 46Z" fill="${c}"/><path d="M60 44H92C92 47 88 49 84 49H60Z" fill="${c}"/>`,
};

/** A friendly bust. Local coordinates are a 120×120 box; use `at` to move/scale it. */
function person({ skin, hair = C.hairDark, hairStyle = 'short', shirt = C.teal, glasses = false, at = '' }) {
  const face = glasses
    ? `<g fill="none" stroke="${C.navy}" stroke-width="2"><circle cx="53" cy="51" r="5"/><circle cx="67" cy="51" r="5"/><path d="M58 51h4"/></g>`
    : `<circle cx="53" cy="51" r="1.9" fill="${C.navy}"/><circle cx="67" cy="51" r="1.9" fill="${C.navy}"/>`;
  return `<g${at ? ` transform="${at}"` : ''}>`
    + `<path d="M22 120C22 93 38 80 60 80C82 80 98 93 98 120Z" fill="${shirt}"/>`
    + `<rect x="53" y="65" width="14" height="17" rx="6" fill="${skin}"/>`
    + `<circle cx="60" cy="50" r="19" fill="${skin}"/>`
    + HAIR[hairStyle](hair)
    + face
    + `<path d="M54 59Q60 63 66 59" stroke="${C.navy}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + '</g>';
}

const hand = (x, y, skin) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${skin}"/>`;

const PERSONAS = {
  // 서지우: earbuds, white cane with the red band
  sight: () => ground(C.blue)
    + person({ skin: C.skin1, hair: C.hairDark, hairStyle: 'long', shirt: C.teal })
    + `<circle cx="41" cy="55" r="3" fill="${C.white}" stroke="${C.navy}" stroke-width="1.5"/><circle cx="79" cy="55" r="3" fill="${C.white}" stroke="${C.navy}" stroke-width="1.5"/>`
    + `<path d="M86 80L102 118" stroke="${C.navy}" stroke-width="7" stroke-linecap="round"/><path d="M86 80L102 118" stroke="${C.white}" stroke-width="4" stroke-linecap="round"/><path d="M97.5 107L100.5 114" stroke="${C.red}" stroke-width="4"/>`
    + hand(86, 81, C.skin1),
  // 한결: hands mid-sign with motion marks
  hearing: () => ground(C.mint)
    + person({ skin: C.skin2, hair: C.hairDark, hairStyle: 'short', shirt: C.navy })
    + `<path d="M36 100C34 92 38 86 44 86C50 86 52 92 50 100Z" fill="${C.skin2}"/><path d="M40 86V78M44 85V75M48 86V78" stroke="${C.skin2}" stroke-width="3.5" stroke-linecap="round"/>`
    + `<path d="M72 96C70 88 74 82 80 82C86 82 88 88 86 96Z" fill="${C.skin2}"/><path d="M76 82V72M80 81V70M84 82V74" stroke="${C.skin2}" stroke-width="3.5" stroke-linecap="round"/>`
    + `<path d="M30 76Q26 82 30 88M92 70Q97 76 93 82" stroke="${C.yellow}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  // 박도현: glasses, cardigan, wheelchair
  mobility: () => ground(C.peach)
    + person({ skin: C.skin3, hair: C.hairBrown, hairStyle: 'short', shirt: C.yellow, glasses: true, at: 'translate(-8 -6)' })
    + `<path d="M52 114V96" stroke="${C.navy}" stroke-width="2" opacity="0.35"/>`
    + `<circle cx="80" cy="98" r="19" fill="none" stroke="${C.navy}" stroke-width="5"/><circle cx="80" cy="98" r="13" fill="none" stroke="${C.slate}" stroke-width="2"/>`
    + `<path d="M80 79V117M61 98H99M67 85L93 111M93 85L67 111" stroke="${C.slate}" stroke-width="1.2"/>`
    + `<circle cx="80" cy="98" r="3" fill="${C.navy}"/><circle cx="36" cy="113" r="5" fill="none" stroke="${C.navy}" stroke-width="3"/>`
    + `<path d="M96 96V64L106 60" stroke="${C.navy}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  // 정다온: apron, headphones around the neck, latte with a heart
  develop: () => ground(C.butter)
    + person({ skin: C.skin4, hair: C.hairBrown, hairStyle: 'bun', shirt: C.white })
    + `<path d="M44 88H76V120H44Z" fill="${C.navy}"/><path d="M48 88L52 80M72 88L68 80" stroke="${C.navy}" stroke-width="2.5"/>`
    + `<path d="M44 74Q60 88 76 74" stroke="${C.yellow}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="38" y="70" width="9" height="12" rx="4" fill="${C.yellow}"/><rect x="73" y="70" width="9" height="12" rx="4" fill="${C.yellow}"/>`
    + `<path d="M49 98H71L69 116H51Z" fill="${C.white}" stroke="${C.navy}" stroke-width="2"/><path d="M71 102C77 102 77 110 70 110" stroke="${C.navy}" stroke-width="2" fill="none"/>`
    + `<path d="M60 108C55 104 56 100 60 102C64 100 65 104 60 108Z" fill="${C.ochre}"/>`,
};

const ICONS = {
  grandpa: () => ground(C.blue) + person({ skin: C.skin1, hair: C.gray, shirt: C.slate, glasses: true }),
  tourist: () => ground(C.mint) + person({ skin: C.skin4, hair: C.hairBrown, shirt: C.teal })
    + `<path d="M40 86L46 120M80 86L74 120" stroke="${C.navy}" stroke-width="4"/><rect x="74" y="92" width="26" height="18" rx="2" fill="${C.yellow}"/><path d="M83 92V110M91 92V110" stroke="${C.ochre}" stroke-width="1.5"/>`,
  courier: () => ground(C.butter) + person({ skin: C.skin2, hair: C.navy, hairStyle: 'cap', shirt: C.yellow })
    + `<rect x="40" y="92" width="40" height="28" rx="3" fill="${C.ochre}"/><path d="M40 102H80M60 92V102" stroke="${C.navy}" stroke-width="2" opacity="0.6"/>`,
  reader: () => ground(C.lilac) + person({ skin: C.skin3, hair: C.gray, hairStyle: 'bun', shirt: C.violet })
    + `<path d="M86 44Q92 50 86 56M92 38Q102 50 92 62" stroke="${C.navy}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  student: () => ground(C.blue) + person({ skin: C.skin1, hair: C.hairDark, shirt: C.navy })
    + `<circle cx="41" cy="55" r="3" fill="${C.white}"/><circle cx="79" cy="55" r="3" fill="${C.white}"/><path d="M41 58C42 72 50 80 58 92M79 58C78 72 70 80 62 92" stroke="${C.white}" stroke-width="1.6" fill="none"/>`,
  elder: () => ground(C.mint) + person({ skin: C.skin4, hair: C.gray, shirt: C.teal })
    + `<path d="M79 50C84 50 85 58 80 60" stroke="${C.ochre}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  parent: () => ground(C.peach) + person({ skin: C.skin2, hair: C.hairDark, hairStyle: 'long', shirt: C.teal })
    + `<ellipse cx="62" cy="100" rx="22" ry="12" fill="${C.apricot}"/><circle cx="48" cy="96" r="9" fill="${C.skin4}"/><circle cx="46" cy="95" r="1.4" fill="${C.navy}"/>`,
  worker: () => ground(C.lilac) + person({ skin: C.skin3, hair: C.hairDark, shirt: C.slate })
    + `<rect x="62" y="88" width="32" height="24" rx="3" fill="${C.navy}"/><path d="M67 96H89M67 102H83" stroke="${C.white}" stroke-width="2"/>`,
  migrant: () => ground(C.butter) + person({ skin: C.skin2, hair: C.hairDark, hairStyle: 'long', shirt: C.navy })
    + `<path d="M78 14H112V40H92L86 48V40H78Z" fill="${C.white}" stroke="${C.navy}" stroke-width="2"/><text x="95" y="33" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="700" fill="${C.navy}">가A</text>`,
  child: () => ground(C.blue) + `<rect x="30" y="84" width="18" height="30" rx="5" fill="${C.yellow}"/>`
    + person({ skin: C.skin4, hair: C.hairBrown, shirt: C.teal, at: 'translate(12 18) scale(0.8)' }),
  stroller: () => ground(C.peach)
    + `<path d="M32 70H86C86 88 74 96 58 96H40Z" fill="${C.teal}"/><path d="M32 70C32 50 48 40 62 40V70Z" fill="${C.yellow}"/>`
    + `<path d="M86 70L98 50" stroke="${C.navy}" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="106" r="8" fill="${C.navy}"/><circle cx="78" cy="106" r="8" fill="${C.navy}"/>`,
  suitcase: () => ground(C.mint)
    + `<rect x="38" y="40" width="44" height="58" rx="6" fill="${C.teal}"/><path d="M50 40V30H70V40" stroke="${C.navy}" stroke-width="4" fill="none"/>`
    + `<path d="M52 50V88M68 50V88" stroke="${C.white}" stroke-width="3" opacity="0.6"/><circle cx="46" cy="104" r="5" fill="${C.navy}"/><circle cx="74" cy="104" r="5" fill="${C.navy}"/>`,
  walker: () => ground(C.butter) + person({ skin: C.skin1, hair: C.gray, shirt: C.violet })
    + `<path d="M24 120V92H96V120M24 100H96" stroke="${C.navy}" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
  crutches: () => ground(C.lilac) + person({ skin: C.skin4, hair: C.hairDark, shirt: C.navy })
    + `<path d="M20 120L30 84M100 120L90 84" stroke="${C.slate}" stroke-width="5" stroke-linecap="round"/><path d="M24 84H36M84 84H96" stroke="${C.slate}" stroke-width="5" stroke-linecap="round"/>`,
};

function hero() {
  const dots = [];
  for (let x = 12; x < 480; x += 24) for (let y = 130; y < 160; y += 22) dots.push(`<circle cx="${x}" cy="${y}" r="5" fill="${C.navy}" opacity="0.18"/>`);
  const keys = ['sight', 'hearing', 'mobility', 'develop'];
  const avatars = keys.map((k, i) => {
    const cx = 72 + i * 112;
    return `<defs><clipPath id="sdh-clip-${i}"><circle cx="${cx}" cy="64" r="52"/></clipPath></defs>`
      + `<g clip-path="url(#sdh-clip-${i})"><g transform="translate(${cx - 52} 12) scale(${104 / 120})">${PERSONAS[k]()}</g></g>`
      + `<circle cx="${cx}" cy="64" r="52" fill="none" stroke="${C.navy}" stroke-width="3"/>`;
  }).join('');
  return svg(`<rect y="118" width="480" height="42" fill="${C.yellow}"/>${dots.join('')}<path d="M0 118H480" stroke="${C.navy}" stroke-width="3"/>${avatars}`, 480, 160);
}

const neutral = () => svg(ground(C.paper) + person({ skin: C.gray, hair: C.slate, shirt: C.slate }));

export const ART_KEYS = ['hero', ...Object.keys(PERSONAS), ...Object.keys(ICONS)];

export function artMarkup(key) {
  if (key === 'hero') return hero();
  if (PERSONAS[key]) return svg(PERSONAS[key]());
  if (ICONS[key]) return svg(ICONS[key]());
  return neutral();
}

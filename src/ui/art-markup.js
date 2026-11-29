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

// Each person: how they look, and the everyday things they carry. Adults wear their props; children don't yet.
const LOOK = {
  sight: { bg: C.blue, skin: C.skin1, hair: C.hairDark, hairStyle: 'long', shirt: C.teal },
  hearing: { bg: C.mint, skin: C.skin2, hair: C.hairDark, hairStyle: 'short', shirt: C.navy },
  mobility: { bg: C.peach, skin: C.skin3, hair: C.hairBrown, hairStyle: 'short', shirt: C.yellow, glasses: true, at: 'translate(-8 -6)' },
  develop: { bg: C.butter, skin: C.skin4, hair: C.hairBrown, hairStyle: 'bun', shirt: C.white },
};

const PROPS = {
  // 서지우: earbuds, white cane with the red band
  sight: () => `<circle cx="41" cy="55" r="3" fill="${C.white}" stroke="${C.navy}" stroke-width="1.5"/><circle cx="79" cy="55" r="3" fill="${C.white}" stroke="${C.navy}" stroke-width="1.5"/>`
    + `<path d="M86 80L102 118" stroke="${C.navy}" stroke-width="7" stroke-linecap="round"/><path d="M86 80L102 118" stroke="${C.white}" stroke-width="4" stroke-linecap="round"/><path d="M97.5 107L100.5 114" stroke="${C.red}" stroke-width="4"/>`
    + hand(86, 81, C.skin1),
  // 한결: hands mid-sign with motion marks
  hearing: () => `<path d="M36 100C34 92 38 86 44 86C50 86 52 92 50 100Z" fill="${C.skin2}"/><path d="M40 86V78M44 85V75M48 86V78" stroke="${C.skin2}" stroke-width="3.5" stroke-linecap="round"/>`
    + `<path d="M72 96C70 88 74 82 80 82C86 82 88 88 86 96Z" fill="${C.skin2}"/><path d="M76 82V72M80 81V70M84 82V74" stroke="${C.skin2}" stroke-width="3.5" stroke-linecap="round"/>`
    + `<path d="M30 76Q26 82 30 88M92 70Q97 76 93 82" stroke="${C.yellow}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  // 박도현: glasses, cardigan, wheelchair
  mobility: () => `<path d="M52 114V96" stroke="${C.navy}" stroke-width="2" opacity="0.35"/>`
    + `<circle cx="80" cy="98" r="19" fill="none" stroke="${C.navy}" stroke-width="5"/><circle cx="80" cy="98" r="13" fill="none" stroke="${C.slate}" stroke-width="2"/>`
    + `<path d="M80 79V117M61 98H99M67 85L93 111M93 85L67 111" stroke="${C.slate}" stroke-width="1.2"/>`
    + `<circle cx="80" cy="98" r="3" fill="${C.navy}"/><circle cx="36" cy="113" r="5" fill="none" stroke="${C.navy}" stroke-width="3"/>`
    + `<path d="M96 96V64L106 60" stroke="${C.navy}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  // 정다온: apron, headphones around the neck, latte with a heart
  develop: () => `<path d="M44 88H76V120H44Z" fill="${C.navy}"/><path d="M48 88L52 80M72 88L68 80" stroke="${C.navy}" stroke-width="2.5"/>`
    + `<path d="M44 74Q60 88 76 74" stroke="${C.yellow}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="38" y="70" width="9" height="12" rx="4" fill="${C.yellow}"/><rect x="73" y="70" width="9" height="12" rx="4" fill="${C.yellow}"/>`
    + `<path d="M49 98H71L69 116H51Z" fill="${C.white}" stroke="${C.navy}" stroke-width="2"/><path d="M71 102C77 102 77 110 70 110" stroke="${C.navy}" stroke-width="2" fill="none"/>`
    + `<path d="M60 108C55 104 56 100 60 102C64 100 65 104 60 108Z" fill="${C.ochre}"/>`,
};

// A toy each, so the child portraits stay recognizable side by side.
const TOYS = {
  sight: () => `<rect x="84" y="96" width="16" height="16" rx="2" fill="${C.yellow}"/><rect x="92" y="82" width="14" height="14" rx="2" fill="${C.red}"/><circle cx="92" cy="104" r="2.5" fill="${C.navy}"/>`,
  hearing: () => `<circle cx="94" cy="102" r="12" fill="${C.yellow}"/><path d="M82 102H106M94 90C99 96 99 108 94 114" stroke="${C.ochre}" stroke-width="2" fill="none"/>`,
  mobility: () => `<rect x="80" y="98" width="28" height="10" rx="4" fill="${C.red}"/><rect x="86" y="92" width="14" height="8" rx="3" fill="${C.blue}" stroke="${C.navy}" stroke-width="1.5"/><circle cx="86" cy="110" r="4" fill="${C.navy}"/><circle cx="102" cy="110" r="4" fill="${C.navy}"/>`,
  develop: () => `<path d="M82 112L96 84" stroke="${C.violet}" stroke-width="6" stroke-linecap="round"/><path d="M92 114L106 86" stroke="${C.teal}" stroke-width="6" stroke-linecap="round"/>`,
};

const adult = (t, look = LOOK[t]) => ground(look.bg) + person(look) + PROPS[t]();
const PERSONAS = {};
for (const t of Object.keys(LOOK)) {
  const look = LOOK[t];
  PERSONAS[t] = () => adult(t);
  PERSONAS[`${t}-plain`] = () => ground(look.bg) + person(look);
  PERSONAS[`${t}-old`] = () => adult(t, { ...look, hair: C.gray })
    + `<path d="M46 44Q49 42 52 44M68 44Q71 42 74 44" stroke="${C.navy}" stroke-width="1.4" fill="none" opacity="0.5" transform="${look.at ?? ''}"/>`;
  PERSONAS[`${t}-child`] = () => ground(look.bg)
    + person({ ...look, glasses: false, at: 'translate(10 22) scale(0.8)' })
    + TOYS[t]();
}

// ── Places (320×160): where a life's moments happen. No people, so any life fits. ──
const wide = (body) => svg(body, 320, 160);
const box = (x, y, w, hgt, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="${fill}"${extra}/>`;
const windowPane = (x, y, w, hgt, inner = '') => box(x, y, w, hgt, C.blue, ' rx="4"') + inner
  + `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="4" fill="none" stroke="${C.white}" stroke-width="5"/>`
  + `<path d="M${x + w / 2} ${y}V${y + hgt}M${x} ${y + hgt / 2}H${x + w}" stroke="${C.white}" stroke-width="4"/>`;
const tree = (x, y, r) => box(x - 4, y, 8, 160 - y, C.hairBrown) + `<circle cx="${x}" cy="${y - r * 0.4}" r="${r}" fill="${C.teal}"/><circle cx="${x - r * 0.7}" cy="${y}" r="${r * 0.7}" fill="${C.teal}"/><circle cx="${x + r * 0.7}" cy="${y}" r="${r * 0.7}" fill="${C.teal}"/>`;
const plant = (x, y) => `<path d="M${x - 9} ${y}H${x + 9}L${x + 6} ${y + 16}H${x - 6}Z" fill="${C.ochre}"/>`
  + `<ellipse cx="${x - 7}" cy="${y - 9}" rx="5" ry="11" fill="${C.teal}" transform="rotate(-25 ${x - 7} ${y - 9})"/><ellipse cx="${x + 7}" cy="${y - 9}" rx="5" ry="11" fill="${C.teal}" transform="rotate(25 ${x + 7} ${y - 9})"/><ellipse cx="${x}" cy="${y - 13}" rx="5" ry="12" fill="${C.teal}"/>`;
const tactile = (y, x0 = 0, x1 = 320) => {
  let dots = '';
  for (let x = x0 + 6; x < x1; x += 12) dots += `<circle cx="${x}" cy="${y + 4}" r="1.8" fill="${C.ochre}"/>`;
  return box(x0, y, x1 - x0, 8, C.yellow) + dots;
};
const clock = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="${C.white}" stroke="${C.navy}" stroke-width="3"/><path d="M${x} ${y}V${y - 7}M${x} ${y}H${x + 5}" stroke="${C.navy}" stroke-width="2" stroke-linecap="round"/>`;

const SCENES = {
  'scene-home': () => wide(box(0, 0, 320, 160, C.butter) + box(0, 118, 320, 42, C.apricot) + `<path d="M0 118H320" stroke="${C.navy}" stroke-width="2" opacity="0.15"/>`
    + windowPane(204, 22, 84, 64, `<circle cx="226" cy="40" r="8" fill="${C.yellow}"/>`)
    + `<rect x="62" y="20" width="44" height="32" fill="${C.white}" stroke="${C.navy}" stroke-width="3"/><path d="M66 48L78 32L88 42L94 36L102 48Z" fill="${C.teal}"/>`
    + `<ellipse cx="96" cy="140" rx="80" ry="10" fill="${C.peach}"/>`
    + box(36, 66, 108, 30, C.teal, ' rx="10"') + box(28, 86, 124, 30, C.teal, ' rx="10"') + box(44, 82, 42, 16, C.mint, ' rx="6"') + box(94, 82, 42, 16, C.mint, ' rx="6"')
    + `<path d="M38 116V124M142 116V124" stroke="${C.navy}" stroke-width="4"/>`
    + `<path d="M172 118V58" stroke="${C.navy}" stroke-width="3"/><path d="M160 58H184L178 40H166Z" fill="${C.yellow}"/>`
    + plant(296, 102)),
  'scene-school': () => wide(box(0, 0, 320, 160, C.mint) + box(0, 124, 320, 36, C.butter)
    + windowPane(12, 20, 36, 62)
    + `<rect x="64" y="18" width="196" height="70" rx="4" fill="${C.teal}" stroke="${C.ochre}" stroke-width="5"/>`
    + `<path d="M84 40H140M84 54H170M84 68H124" stroke="${C.white}" stroke-width="3" stroke-linecap="round" opacity="0.85"/><path d="M200 34L214 66L228 34" stroke="${C.white}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`
    + box(62, 88, 200, 5, C.ochre) + clock(290, 30)
    + [70, 150, 230].map((x) => box(x, 104, 56, 7, C.ochre, ' rx="2"') + `<path d="M${x + 6} 111V136M${x + 50} 111V136" stroke="${C.navy}" stroke-width="3"/>` + box(x + 16, 118, 24, 6, C.slate, ' rx="2"')).join('')),
  'scene-yard': () => wide(box(0, 0, 320, 160, C.blue) + `<circle cx="282" cy="32" r="16" fill="${C.yellow}"/>`
    + `<ellipse cx="90" cy="30" rx="26" ry="9" fill="${C.white}"/><ellipse cx="190" cy="22" rx="20" ry="7" fill="${C.white}"/>`
    + box(0, 112, 320, 48, C.apricot) + box(0, 108, 320, 8, C.mint)
    + tree(40, 64, 22)
    + `<path d="M104 112V60M124 112V60" stroke="${C.navy}" stroke-width="4"/><path d="M104 72H124M104 86H124M104 100H124" stroke="${C.navy}" stroke-width="3"/>`
    + box(100, 56, 32, 6, C.red, ' rx="2"') + `<path d="M132 60C150 64 160 100 186 110L182 116C152 106 146 76 128 70Z" fill="${C.yellow}"/>`
    + `<path d="M214 112L232 48L250 112M262 112L280 48L298 112M228 52H284" stroke="${C.navy}" stroke-width="4" fill="none" stroke-linejoin="round"/>`
    + `<path d="M246 52V92M266 52V92" stroke="${C.slate}" stroke-width="2"/>` + box(240, 92, 32, 6, C.red, ' rx="2"')),
  'scene-office': () => wide(box(0, 0, 320, 160, C.lilac) + box(0, 130, 320, 30, C.gray)
    + `<rect x="178" y="14" width="128" height="86" rx="4" fill="${C.blue}"/>`
    + box(190, 56, 18, 44, C.slate) + box(212, 40, 22, 60, C.gray) + box(238, 62, 16, 38, C.slate) + box(258, 30, 24, 70, C.gray) + box(286, 52, 14, 48, C.slate)
    + `<rect x="178" y="14" width="128" height="86" rx="4" fill="none" stroke="${C.white}" stroke-width="5"/><path d="M242 14V100" stroke="${C.white}" stroke-width="4"/>`
    + box(20, 98, 156, 8, C.ochre, ' rx="2"') + `<path d="M30 106V134M166 106V134" stroke="${C.navy}" stroke-width="4"/>`
    + box(58, 56, 64, 40, C.navy, ' rx="4"') + box(63, 61, 54, 30, C.blue, ' rx="2"') + `<path d="M70 70H100M70 78H110" stroke="${C.teal}" stroke-width="3" stroke-linecap="round"/>` + box(86, 94, 8, 6, C.navy)
    + box(130, 86, 14, 12, C.white, ' rx="2"') + `<path d="M144 89C149 89 149 95 144 95" stroke="${C.white}" stroke-width="2" fill="none"/>`
    + box(40, 112, 30, 22, C.teal, ' rx="5"') + plant(300, 114)),
  'scene-street': () => wide(box(0, 0, 320, 160, C.blue)
    + box(10, 30, 64, 74, C.peach) + box(80, 12, 54, 92, C.lilac) + box(140, 40, 70, 64, C.butter) + box(216, 22, 50, 82, C.mint) + box(272, 48, 48, 56, C.peach)
    + [[20, 42], [44, 42], [20, 66], [44, 66], [90, 26], [112, 26], [90, 52], [112, 52], [90, 78], [112, 78], [152, 54], [178, 54], [226, 36], [246, 36], [226, 62], [246, 62], [282, 60], [300, 60]].map(([x, y]) => box(x, y, 12, 14, C.white, ' rx="2"')).join('')
    + box(0, 104, 320, 16, C.gray) + tactile(108, 0, 320)
    + box(0, 120, 320, 40, C.slate) + [226, 246, 266, 286, 306].map((x) => box(x, 124, 12, 32, C.white)).join('')
    + `<path d="M150 56V104" stroke="${C.navy}" stroke-width="4"/><circle cx="150" cy="56" r="11" fill="${C.teal}"/>` + box(144, 52, 12, 8, C.white, ' rx="2"')
    + box(28, 116, 112, 30, C.teal, ' rx="8"') + [38, 62, 86, 110].map((x) => box(x, 122, 18, 11, C.white, ' rx="2"')).join('')
    + `<circle cx="50" cy="148" r="7" fill="${C.navy}"/><circle cx="118" cy="148" r="7" fill="${C.navy}"/>`),
  'scene-hospital': () => wide(box(0, 0, 320, 160, C.mint) + box(0, 124, 320, 36, C.paper) + `<path d="M0 124H320" stroke="${C.navy}" stroke-width="2" opacity="0.12"/>`
    + box(22, 40, 46, 84, C.blue, ' rx="3"') + box(34, 50, 22, 10, C.white, ' rx="2"') + `<circle cx="60" cy="86" r="3" fill="${C.navy}"/>`
    + `<circle cx="246" cy="36" r="18" fill="${C.white}"/>` + box(241, 24, 10, 24, C.red) + box(234, 31, 24, 10, C.red)
    + box(176, 78, 130, 46, C.white, ' rx="4"') + box(176, 74, 130, 8, C.teal, ' rx="3"') + box(190, 92, 40, 6, C.mint, ' rx="2"')
    + [88, 116, 144].map((x) => box(x, 96, 24, 8, C.navy, ' rx="3"') + box(x, 80, 24, 18, C.teal, ' rx="4"') + `<path d="M${x + 4} 104V118M${x + 20} 104V118" stroke="${C.navy}" stroke-width="3"/>`).join('')
    + clock(118, 34) + plant(84, 108)),
  'scene-cafe': () => wide(box(0, 0, 320, 160, C.peach) + box(0, 126, 320, 34, C.butter)
    + box(172, 14, 124, 50, C.navy, ' rx="4"') + [26, 38, 50].map((y) => `<path d="M184 ${y}H244" stroke="${C.white}" stroke-width="3" stroke-linecap="round"/><circle cx="276" cy="${y}" r="3" fill="${C.yellow}"/>`).join('')
    + box(150, 84, 166, 42, C.ochre, ' rx="3"') + box(146, 80, 174, 6, C.navy, ' rx="2"')
    + box(250, 52, 34, 28, C.slate, ' rx="3"') + box(258, 58, 18, 8, C.gray, ' rx="2"')
    + box(186, 66, 12, 14, C.white, ' rx="2"') + box(204, 66, 12, 14, C.white, ' rx="2"')
    + box(40, 36, 46, 90, C.navy, ' rx="5"') + box(46, 44, 34, 44, C.blue, ' rx="2"') + [50, 66].map((x) => box(x, 96, 10, 8, C.yellow, ' rx="2"')).join('') + box(46, 110, 34, 6, C.slate, ' rx="2"')
    + `<path d="M116 126V104" stroke="${C.navy}" stroke-width="4"/><ellipse cx="116" cy="102" rx="20" ry="5" fill="${C.teal}"/>` + plant(16, 108)),
  'scene-park': () => wide(box(0, 0, 320, 160, C.apricot) + `<circle cx="248" cy="80" r="24" fill="${C.yellow}"/>`
    + `<ellipse cx="80" cy="110" rx="140" ry="36" fill="${C.mint}"/><ellipse cx="270" cy="114" rx="120" ry="30" fill="${C.mint}"/>`
    + box(0, 116, 320, 44, C.teal) + `<path d="M120 160C150 140 200 132 320 128V140C220 142 170 150 160 160Z" fill="${C.butter}"/>`
    + `<ellipse cx="50" cy="140" rx="34" ry="8" fill="${C.blue}"/>`
    + tree(28, 80, 18) + tree(296, 84, 16)
    + box(118, 104, 74, 6, C.ochre, ' rx="2"') + box(118, 92, 74, 6, C.ochre, ' rx="2"') + `<path d="M124 110V124M186 110V124" stroke="${C.navy}" stroke-width="4"/>`
    + `<path d="M150 40L156 46L162 40M172 30L177 35L182 30" stroke="${C.navy}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`),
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

export const ART_KEYS = ['hero', ...Object.keys(PERSONAS), ...Object.keys(ICONS), ...Object.keys(SCENES)];

export function artMarkup(key) {
  if (key === 'hero') return hero();
  if (PERSONAS[key]) return svg(PERSONAS[key]());
  if (SCENES[key]) return SCENES[key]();
  if (ICONS[key]) return svg(ICONS[key]());
  return neutral();
}

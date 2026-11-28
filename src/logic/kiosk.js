// Chapter 1 cafe kiosk as a pure state machine. The same machine runs the barrier
// version (popup ad, idle reset, unnamed buttons) and the accessible replay.

export const KIOSK_MENU = [
  { id: 'coffee', label: '커피', items: [
    { id: 'americano', label: '아메리카노', price: 3000 },
    { id: 'latte', label: '카페라떼', price: 3500 },
    { id: 'vanilla', label: '바닐라라떼', price: 4000 },
  ] },
  { id: 'tea', label: '차', items: [
    { id: 'citron', label: '유자차', price: 3500 },
    { id: 'green', label: '녹차', price: 3000 },
  ] },
  { id: 'dessert', label: '디저트', items: [
    { id: 'scone', label: '스콘', price: 2800 },
    { id: 'cookie', label: '쿠키', price: 2000 },
  ] },
];

const ITEMS = new Map(KIOSK_MENU.flatMap((c) => c.items.map((i) => [i.id, i])));
const won = (n) => `${n.toLocaleString('ko-KR')}원`;

export function initialKiosk({ accessible }) {
  return { screen: 'start', accessible, popup: false, popupShown: false, category: null, item: null, temp: null, cart: [], idleMs: 0, resets: 0 };
}

function enterMenu(state) {
  const next = { ...state, screen: 'menu', item: null, temp: null, category: state.category ?? 'coffee' };
  if (!state.accessible && !state.popupShown) return { ...next, popup: true, popupShown: true };
  return next;
}

function handlePress(state, target) {
  if (state.popup) return target === 'close-popup' ? { ...state, popup: false } : state;
  const [kind, value] = target.split(':');
  switch (state.screen) {
    case 'start':
      return target === 'start' ? enterMenu(state) : state;
    case 'menu':
      if (kind === 'cat' && KIOSK_MENU.some((c) => c.id === value)) return { ...state, category: value };
      if (kind === 'item' && ITEMS.has(value)) return { ...state, screen: 'options', item: value, temp: null };
      if (target === 'checkout' && state.cart.length) return { ...state, screen: 'pay' };
      return state;
    case 'options':
      if (kind === 'temp' && (value === 'ice' || value === 'hot')) return { ...state, temp: value };
      if (target === 'add' && state.temp) return enterMenu({ ...state, cart: [...state.cart, { item: state.item, temp: state.temp }] });
      if (target === 'back') return enterMenu(state);
      return state;
    case 'pay':
      if (target === 'pay-card') return { ...state, screen: 'done' };
      if (target === 'back') return enterMenu(state);
      return state;
    default:
      return state;
  }
}

export function kioskReducer(state, action, { timeoutMs }) {
  if (state.screen === 'done') return state;
  if (action.type === 'press') return { ...handlePress(state, action.target), idleMs: 0 };
  if (action.type === 'tick') {
    const idleMs = state.idleMs + action.ms;
    if (idleMs >= timeoutMs && state.screen !== 'start') {
      return { ...initialKiosk({ accessible: state.accessible }), popupShown: state.popupShown, resets: state.resets + 1 };
    }
    return { ...state, idleMs };
  }
  return state;
}

export function isGoalMet(state) {
  return state.screen === 'done' && state.cart.length === 1 && state.cart[0].item === 'americano' && state.cart[0].temp === 'ice';
}

export function kioskButtons(state, { labelled }) {
  const make = (target, label, visual = label) => ({ target, label, visual, srLabel: labelled ? label : '버튼' });
  if (state.popup) return [make('close-popup', '광고 닫기', '×')];
  switch (state.screen) {
    case 'start':
      return [make('start', '주문하려면 화면을 누르세요')];
    case 'menu': {
      const category = KIOSK_MENU.find((c) => c.id === state.category) ?? KIOSK_MENU[0];
      return [
        ...KIOSK_MENU.map((c) => make(`cat:${c.id}`, `${c.label} 메뉴`, c.label)),
        ...category.items.map((i) => make(`item:${i.id}`, `${i.label} ${won(i.price)}`)),
        make('checkout', `결제하기, 담은 메뉴 ${state.cart.length}개`, `결제 (${state.cart.length})`),
      ];
    }
    case 'options':
      return [make('temp:ice', '아이스'), make('temp:hot', '따뜻하게'), make('add', '장바구니에 담기', '담기'), make('back', '뒤로')];
    case 'pay':
      return [make('pay-card', '카드로 결제하기', '카드 결제'), make('back', '뒤로')];
    default:
      return [];
  }
}

export function kioskTitle(state) {
  if (state.popup) return '신메뉴 딸기 라떼 출시!';
  return { start: '어서 오세요', menu: '메뉴를 고르세요', options: `${ITEMS.get(state.item)?.label ?? ''} 옵션`, pay: '결제 방법을 고르세요', done: '주문 완료! 번호표 27번' }[state.screen];
}

// compiled from app.ts

// ─── Чистые арифметические функции ───────────────────────────────────────────

const add      = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;
const divide   = (a, b) => a / b;
const power    = (a, b) => Math.pow(a, b);
const sqrt     = (a)    => Math.sqrt(a);
const negate   = (a)    => -a;

const binaryOps = {
  '+': add, '−': subtract, '×': multiply, '÷': divide, '^': power,
};

// ─── Функция высшего порядка: обёртка с логированием ─────────────────────────

const withLogging = (fn, name) => (a, b) => {
  console.log(`[CALC] ${name}(${a}, ${b})`);
  const result = fn(a, b);
  console.log(`[CALC] result: ${result}`);
  return result;
};

const safeOps = Object.fromEntries(
  Object.entries(binaryOps).map(([sym, fn]) => [sym, withLogging(fn, sym)])
);

// ─── Форматирование числа ─────────────────────────────────────────────────────

const formatNumber = (n) => {
  if (isNaN(n))     return 'Ошибка';
  if (!isFinite(n)) return n > 0 ? '∞' : '-∞';
  const s = parseFloat(n.toPrecision(10)).toString();
  return s.length > 13 ? parseFloat(n.toFixed(6)).toString() : s;
};

// ─── Начальное состояние ──────────────────────────────────────────────────────

const initial = {
  display:          '0',
  firstOperand:     null,
  operator:         null,
  waitingForSecond: false,
  expression:       '',
  justCalculated:   false,
};

// ─── Чистые переходы состояния ────────────────────────────────────────────────

const appendDigit = (state, digit) => {
  if (state.justCalculated || state.display === 'Ошибка') {
    return { ...initial, display: digit === '.' ? '0.' : digit };
  }
  if (state.waitingForSecond) {
    return { ...state, display: digit === '.' ? '0.' : digit, waitingForSecond: false };
  }
  if (state.display === '0' && digit !== '.') return { ...state, display: digit };
  if (digit === '.' && state.display.includes('.')) return state;
  if (state.display.replace('-', '').length >= 12) return state;
  return { ...state, display: state.display + digit };
};

const applyBinary = (state, op) => {
  const current = parseFloat(state.display);
  if (state.firstOperand !== null && !state.waitingForSecond) {
    const fn   = safeOps[state.operator];
    const res  = fn ? fn(state.firstOperand, current) : current;
    const disp = formatNumber(res);
    return {
      display: disp, firstOperand: parseFloat(disp),
      operator: op,  waitingForSecond: true,
      expression: `${disp} ${op}`, justCalculated: false,
    };
  }
  return {
    ...state,
    firstOperand: current, operator: op,
    waitingForSecond: true, expression: `${state.display} ${op}`,
    justCalculated: false,
  };
};

const calculate = (state) => {
  if (state.firstOperand === null || !state.operator) return state;
  const second = parseFloat(state.display);
  const fn     = safeOps[state.operator];
  if (!fn) return state;
  const disp = formatNumber(fn(state.firstOperand, second));
  return {
    display: disp, firstOperand: null, operator: null,
    waitingForSecond: false,
    expression: `${state.expression} ${state.display} =`,
    justCalculated: true,
  };
};

const applyUnary = (state, op) => {
  const n    = parseFloat(state.display);
  const disp = formatNumber(op === 'sqrt' ? sqrt(n) : negate(n));
  const expr = op === 'sqrt' ? `√(${state.display})` : `±(${state.display})`;
  return { ...state, display: disp, expression: `${expr} =`, justCalculated: true };
};

const backspace = (state) => {
  if (state.justCalculated || state.display === 'Ошибка') return { ...initial };
  if (state.display.length <= 1 ||
     (state.display.length === 2 && state.display[0] === '-')) {
    return { ...state, display: '0' };
  }
  return { ...state, display: state.display.slice(0, -1) };
};

// ─── Редьюсер ─────────────────────────────────────────────────────────────────

const reduce = (state, action) => {
  if (/^[0-9]$/.test(action) || action === '.') return appendDigit(state, action);
  if (action in safeOps)                         return applyBinary(state, action);
  if (action === '=')                            return calculate(state);
  if (action === 'clear')                        return { ...initial };
  if (action === 'sqrt')                         return applyUnary(state, 'sqrt');
  if (action === 'sign')                         return applyUnary(state, 'sign');
  if (action === 'backspace')                    return backspace(state);
  return state;
};

// ─── Рендер и события ─────────────────────────────────────────────────────────

let state = { ...initial };

const setState = (next) => { state = next; render(); };

const render = () => {
  document.getElementById('display').textContent    = state.display;
  document.getElementById('expression').textContent = state.expression || ' ';
};

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action !== undefined) setState(reduce(state, action));
  });
});

const keyMap = {
  '0':'0','1':'1','2':'2','3':'3','4':'4',
  '5':'5','6':'6','7':'7','8':'8','9':'9',
  '.':'.',  '+':'+',  '-':'−',  '*':'×',  '/':'÷',  '^':'^',
  'Enter':'=', '=':'=', 'Escape':'clear', 'Backspace':'backspace',
};

document.addEventListener('keydown', (e) => {
  const action = keyMap[e.key];
  if (action) { e.preventDefault(); setState(reduce(state, action)); }
});

render();

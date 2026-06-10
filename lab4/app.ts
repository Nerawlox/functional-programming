export {};

// ─── Types ────────────────────────────────────────────────────────────────────

type BinaryFn = (a: number, b: number) => number;
type UnaryFn  = (a: number) => number;

interface CalcState {
  readonly display:          string;
  readonly firstOperand:     number | null;
  readonly operator:         string | null;
  readonly waitingForSecond: boolean;
  readonly expression:       string;
  readonly justCalculated:   boolean;
}

// ─── Чистые арифметические функции ───────────────────────────────────────────

const add:      BinaryFn = (a, b) => a + b;
const subtract: BinaryFn = (a, b) => a - b;
const multiply: BinaryFn = (a, b) => a * b;
const divide:   BinaryFn = (a, b) => a / b;     // 0 → Infinity, обрабатывается в format
const power:    BinaryFn = (a, b) => Math.pow(a, b);
const sqrt:     UnaryFn  = (a)    => Math.sqrt(a);
const negate:   UnaryFn  = (a)    => -a;

const binaryOps: Record<string, BinaryFn> = {
  '+': add,  '−': subtract, '×': multiply, '÷': divide, '^': power,
};

// ─── Функция высшего порядка: обёртка-перехватчик ────────────────────────────
// Принимает бинарную функцию и возвращает новую, которая логирует вызов
// перед выполнением исходной.

const withLogging =
  (fn: BinaryFn, name: string): BinaryFn =>
  (a, b) => {
    console.log(`[CALC] ${name}(${a}, ${b})`);
    const result = fn(a, b);
    console.log(`[CALC] result: ${result}`);
    return result;
  };

const safeOps: Record<string, BinaryFn> = Object.fromEntries(
  Object.entries(binaryOps).map(([sym, fn]) => [sym, withLogging(fn, sym)])
);

// ─── Форматирование числа ─────────────────────────────────────────────────────

const formatNumber = (n: number): string => {
  if (isNaN(n))     return 'Ошибка';
  if (!isFinite(n)) return n > 0 ? '∞' : '-∞';
  // Убираем погрешность float (0.1 + 0.2 → 0.3)
  const s = parseFloat(n.toPrecision(10)).toString();
  return s.length > 13 ? parseFloat(n.toFixed(6)).toString() : s;
};

// ─── Начальное состояние ──────────────────────────────────────────────────────

const initial: CalcState = {
  display:          '0',
  firstOperand:     null,
  operator:         null,
  waitingForSecond: false,
  expression:       '',
  justCalculated:   false,
};

// ─── Чистые функции переходов состояния ──────────────────────────────────────

const appendDigit = (state: CalcState, digit: string): CalcState => {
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

const applyBinary = (state: CalcState, op: string): CalcState => {
  const current = parseFloat(state.display);
  // Цепочка операций: вычисляем накопленное и продолжаем
  if (state.firstOperand !== null && !state.waitingForSecond) {
    const fn   = safeOps[state.operator!];
    const res  = fn ? fn(state.firstOperand, current) : current;
    const disp = formatNumber(res);
    return {
      display:          disp,
      firstOperand:     parseFloat(disp),
      operator:         op,
      waitingForSecond: true,
      expression:       `${disp} ${op}`,
      justCalculated:   false,
    };
  }
  return {
    ...state,
    firstOperand:     current,
    operator:         op,
    waitingForSecond: true,
    expression:       `${state.display} ${op}`,
    justCalculated:   false,
  };
};

const calculate = (state: CalcState): CalcState => {
  if (state.firstOperand === null || !state.operator) return state;
  const second = parseFloat(state.display);
  const fn     = safeOps[state.operator];
  if (!fn) return state;
  const result = fn(state.firstOperand, second);
  const disp   = formatNumber(result);
  return {
    display:          disp,
    firstOperand:     null,
    operator:         null,
    waitingForSecond: false,
    expression:       `${state.expression} ${state.display} =`,
    justCalculated:   true,
  };
};

const applyUnary = (state: CalcState, op: 'sqrt' | 'sign'): CalcState => {
  const n      = parseFloat(state.display);
  const result = op === 'sqrt' ? sqrt(n) : negate(n);
  const disp   = formatNumber(result);
  const expr   = op === 'sqrt' ? `√(${state.display})` : `±(${state.display})`;
  return { ...state, display: disp, expression: `${expr} =`, justCalculated: true };
};

const backspace = (state: CalcState): CalcState => {
  if (state.justCalculated || state.display === 'Ошибка') return { ...initial };
  if (state.display.length <= 1 ||
     (state.display.length === 2 && state.display[0] === '-')) {
    return { ...state, display: '0' };
  }
  return { ...state, display: state.display.slice(0, -1) };
};

// ─── Редьюсер (чистая функция: state × action → state) ───────────────────────

const reduce = (state: CalcState, action: string): CalcState => {
  if (/^[0-9]$/.test(action) || action === '.') return appendDigit(state, action);
  if (action in safeOps)                         return applyBinary(state, action);
  if (action === '=')                            return calculate(state);
  if (action === 'clear')                        return { ...initial };
  if (action === 'sqrt')                         return applyUnary(state, 'sqrt');
  if (action === 'sign')                         return applyUnary(state, 'sign');
  if (action === 'backspace')                    return backspace(state);
  return state;
};

// ─── DOM: состояние и рендер ──────────────────────────────────────────────────

let state: CalcState = { ...initial };

const setState = (next: CalcState): void => {
  state = next;
  render();
};

const render = (): void => {
  (document.getElementById('display')    as HTMLElement).textContent = state.display;
  (document.getElementById('expression') as HTMLElement).textContent =
    state.expression || ' ';
};

// ─── Привязка кнопок и клавиатуры ────────────────────────────────────────────

document.querySelectorAll<HTMLButtonElement>('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset['action'];
    if (action !== undefined) setState(reduce(state, action));
  });
});

const keyMap: Record<string, string> = {
  '0':'0', '1':'1', '2':'2', '3':'3', '4':'4',
  '5':'5', '6':'6', '7':'7', '8':'8', '9':'9',
  '.':'.',  '+':'+',  '-':'−',  '*':'×',  '/':'÷',  '^':'^',
  'Enter':'=', '=':'=', 'Escape':'clear', 'Backspace':'backspace',
};

document.addEventListener('keydown', (e: KeyboardEvent) => {
  const action = keyMap[e.key];
  if (action) { e.preventDefault(); setState(reduce(state, action)); }
});

render();

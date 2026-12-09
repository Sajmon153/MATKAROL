import { defineTemplate } from '../../../engine/types';
import { numText, paren } from '../../../math/format';

const TOPIC = 'ss-kl1-zestaw';

interface PowerParams {
  base: number;
  e1: number;
  e2: number;
  op: 'mul' | 'div';
}

/** 1. Działania na potęgach o tej samej podstawie. */
const ssKl1Potegi = defineTemplate<PowerParams>({
  id: 'ss-kl1-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Klasa 1 SŚ: Działania na potęgach',
  generateParams(rng) {
    const base = rng.pick([2, 3, 5]);
    const op = rng.chance(0.55) ? 'mul' : 'div';
    const e1 = rng.int(2, 6);
    const e2 = op === 'mul' ? rng.int(-4, 3) : rng.int(1, e1 - 1);
    return { base, e1, e2, op };
  },
  isValid(p) {
    const exp = p.op === 'mul' ? p.e1 + p.e2 : p.e1 - p.e2;
    return p.base > 1 && exp >= 0 && exp <= 5 && p.e2 !== 0;
  },
  build(p) {
    const exp = p.op === 'mul' ? p.e1 + p.e2 : p.e1 - p.e2;
    const result = p.base ** exp;
    const isMul = p.op === 'mul';

    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: isMul
        ? `${p.base}^{${p.e1}} \\cdot ${p.base}^{${p.e2}}`
        : `\\frac{${p.base}^{${p.e1}}}{${p.base}^{${p.e2}}}`,
      answer: { kind: 'value', latex: String(result) },
      steps: [
        {
          kind: 'formula',
          title: isMul ? 'Iloczyn potęg o tej samej podstawie' : 'Iloraz potęg o tej samej podstawie',
          latex: isMul ? 'a^m \\cdot a^n = a^{m+n}' : '\\frac{a^m}{a^n} = a^{m-n}',
          comment: isMul
            ? 'Przy mnożeniu potęg o tej samej podstawie wykładniki dodajemy.'
            : 'Przy dzieleniu potęg o tej samej podstawie wykładniki odejmujemy.',
        },
        {
          kind: 'substitution',
          latex: isMul
            ? `${p.base}^{${p.e1} + ${paren(p.e2)}} = ${p.base}^{${exp}}`
            : `${p.base}^{${p.e1} - ${p.e2}} = ${p.base}^{${exp}}`,
        },
        {
          kind: 'calculation',
          latex: `${p.base}^{${exp}} = ${result}`,
          comment: `Obliczamy wartość potęgi $${p.base}^{${exp}}$.`,
        },
        { kind: 'result', latex: String(result) },
      ],
    };
  },
  verify(p) {
    const exp = p.op === 'mul' ? p.e1 + p.e2 : p.e1 - p.e2;
    return exp >= 0 && Number.isInteger(p.base ** exp);
  },
});

interface RootSumParams {
  radicand: number; // np. 2, 3, 5
  k1: number;
  k2: number;
  op: '+' | '-';
}

/** 2. Wyłączanie czynnika przed znak pierwiastka i redukcja: √(k1²·r) ± √(k2²·r). */
const ssKl1Pierwiastki = defineTemplate<RootSumParams>({
  id: 'ss-kl1-02',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Klasa 1 SŚ: Działania na pierwiastkach',
  generateParams(rng) {
    const radicand = rng.pick([2, 3, 5]);
    const op = rng.chance(0.6) ? '+' : '-';
    const k2 = rng.int(2, 4);
    const k1 = op === '-' ? rng.int(k2 + 1, 6) : rng.int(2, 5);
    return { radicand, k1, k2, op };
  },
  isValid(p) {
    if (p.k1 === p.k2 && p.op === '-') return false;
    return p.k1 >= 2 && p.k2 >= 2 && p.k1 * p.k1 * p.radicand <= 200;
  },
  build(p) {
    const n1 = p.k1 * p.k1 * p.radicand;
    const n2 = p.k2 * p.k2 * p.radicand;
    const resK = p.op === '+' ? p.k1 + p.k2 : p.k1 - p.k2;
    const ans = resK === 1 ? `\\sqrt{${p.radicand}}` : `${resK}\\sqrt{${p.radicand}}`;

    return {
      instruction: 'Uprość wyrażenie.',
      promptLatex: `\\sqrt{${n1}} ${p.op} \\sqrt{${n2}}`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Wyłączanie czynnika przed pierwiastek',
          latex: '\\sqrt{k^2 \\cdot a} = k\\sqrt{a} \\quad (k \\ge 0,\\ a \\ge 0)',
          comment: 'Rozkładamy liczby pod pierwiastkami tak, aby jednym z czynników był kwadrat liczby naturalnej.',
        },
        {
          kind: 'substitution',
          latex: `\\sqrt{${p.k1 * p.k1} \\cdot ${p.radicand}} ${p.op} \\sqrt{${p.k2 * p.k2} \\cdot ${p.radicand}} = ${p.k1}\\sqrt{${p.radicand}} ${p.op} ${p.k2}\\sqrt{${p.radicand}}`,
        },
        {
          kind: 'calculation',
          latex: `(${p.k1} ${p.op} ${p.k2})\\sqrt{${p.radicand}} = ${ans}`,
          comment: 'Dodajemy lub odejmujemy współczynniki stojące przed tym samym pierwiastkiem.',
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify(p) {
    const resK = p.op === '+' ? p.k1 + p.k2 : p.k1 - p.k2;
    return resK > 0;
  },
});

interface AbsEqParams {
  a: number;
  b: number;
}

/** 3. Równanie z wartością bezwzględną: |x - a| = b. */
const ssKl1WartoscBezwzgledna = defineTemplate<AbsEqParams>({
  id: 'ss-kl1-03',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Klasa 1 SŚ: Równanie z wartością bezwzględną',
  generateParams(rng) {
    return {
      a: rng.intExcept(-7, 7, [0]),
      b: rng.int(1, 9),
    };
  },
  isValid(p) {
    return p.b > 0 && p.a !== 0;
  },
  build(p) {
    const x1 = p.a - p.b;
    const x2 = p.a + p.b;
    const inside = p.a > 0 ? `x - ${p.a}` : `x + ${-p.a}`;
    const move = p.a > 0 ? `+ ${p.a}` : `- ${-p.a}`;

    return {
      instruction: 'Rozwiąż równanie z wartością bezwzględną.',
      promptLatex: `|${inside}| = ${p.b}`,
      answer: { kind: 'set', values: [String(x1), String(x2)] },
      steps: [
        {
          kind: 'formula',
          title: 'Własność wartości bezwzględnej',
          latex: '|w| = b \\iff w = -b \\quad\\text{lub}\\quad w = b \\quad (b > 0)',
          comment: 'Rozpisujemy równanie na dwa przypadki.',
        },
        {
          kind: 'substitution',
          latex: `${inside} = -${p.b} \\qquad\\text{lub}\\qquad ${inside} = ${p.b}`,
        },
        {
          kind: 'calculation',
          latex: `x = -${p.b} ${move} = ${x1} \\qquad\\text{lub}\\qquad x = ${p.b} ${move} = ${x2}`,
          comment: `Przenosimy $${numText(-p.a)}$ na prawą stronę w obu równaniach.`,
        },
        { kind: 'result', latex: `x_1 = ${x1},\\quad x_2 = ${x2}` },
      ],
    };
  },
  verify(p) {
    const x1 = p.a - p.b;
    const x2 = p.a + p.b;
    return Math.abs(x1 - p.a) === p.b && Math.abs(x2 - p.a) === p.b && x1 !== x2;
  },
});

interface ShortMulParams {
  a: number;
  b: number;
  r: number; // np. (a + b√r)(a - b√r) lub (√a + √b)^2 - ...
  variant: 'diff-sq' | 'sq-sum';
}

/** 4. Wzory skróconego mnożenia na liczbach z pierwiastkami. */
const ssKl1WzorySkroconego = defineTemplate<ShortMulParams>({
  id: 'ss-kl1-04',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Klasa 1 SŚ: Wzory skróconego mnożenia',
  generateParams(rng) {
    const variant = rng.chance(0.55) ? 'diff-sq' : 'sq-sum';
    if (variant === 'diff-sq') {
      return { a: rng.int(2, 7), b: rng.int(1, 3), r: rng.pick([2, 3, 5]), variant };
    }
    return { a: rng.int(2, 5), b: rng.int(1, 3), r: rng.pick([2, 3, 5]), variant };
  },
  isValid(p) {
    return p.a > 0 && p.b > 0;
  },
  build(p) {
    if (p.variant === 'diff-sq') {
      const bTerm = p.b === 1 ? `\\sqrt{${p.r}}` : `${p.b}\\sqrt{${p.r}}`;
      const a2 = p.a * p.a;
      const b2 = p.b * p.b * p.r;
      const res = a2 - b2;
      return {
        instruction: 'Oblicz wartość wyrażenia, korzystając ze wzoru skróconego mnożenia.',
        promptLatex: `(${p.a} - ${bTerm})(${p.a} + ${bTerm})`,
        answer: { kind: 'value', latex: String(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Różnica kwadratów',
            latex: '(a - b)(a + b) = a^2 - b^2',
          },
          {
            kind: 'substitution',
            latex: `${p.a}^2 - (${bTerm})^2`,
          },
          {
            kind: 'calculation',
            latex: `${a2} - ${b2} = ${res}`,
            comment: `Podnosimy oba składniki do kwadratu ($(\\sqrt{${p.r}})^2 = ${p.r}$).`,
          },
          { kind: 'result', latex: String(res) },
        ],
      };
    }

    // (a + b√r)^2 + (a - b√r)^2 = 2(a^2 + b^2 r) → zawsze całkowite!
    const bTerm = p.b === 1 ? `\\sqrt{${p.r}}` : `${p.b}\\sqrt{${p.r}}`;
    const a2 = p.a * p.a;
    const b2 = p.b * p.b * p.r;
    const cross = 2 * p.a * p.b;
    const res = 2 * (a2 + b2);

    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: `(${p.a} + ${bTerm})^2 + (${p.a} - ${bTerm})^2`,
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Kwadrat sumy i kwadrat różnicy',
          latex: '(a \\pm b)^2 = a^2 \\pm 2ab + b^2',
          comment: 'Rozpisujemy oba nawiasy ze wzorów skróconego mnożenia.',
        },
        {
          kind: 'substitution',
          latex: `(${a2} + ${cross}\\sqrt{${p.r}} + ${b2}) + (${a2} - ${cross}\\sqrt{${p.r}} + ${b2})`,
        },
        {
          kind: 'calculation',
          latex: `${a2 + b2} + ${a2 + b2} = ${res}`,
          comment: `Wyrazy $+${cross}\\sqrt{${p.r}}$ i $-${cross}\\sqrt{${p.r}}$ redukują się do zera.`,
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify(p) {
    return p.a > 0 && p.b > 0;
  },
});

interface IntervalParams {
  a: number;
  b: number;
  c: number;
  d: number;
  leftClosed: boolean;
  rightClosed: boolean;
}

/** 5. Część wspólna dwóch przedziałów (polska notacja ⟨a, b⟩). */
const ssKl1Przedzialy = defineTemplate<IntervalParams>({
  id: 'ss-kl1-05',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Klasa 1 SŚ: Część wspólna przedziałów',
  generateParams(rng) {
    const pts = [rng.int(-6, -2), rng.int(-1, 2), rng.int(3, 6), rng.int(7, 10)];
    return {
      a: pts[0],
      b: pts[2],
      c: pts[1],
      d: pts[3],
      leftClosed: rng.chance(0.5),
      rightClosed: rng.chance(0.5),
    };
  },
  isValid(p) {
    return p.a < p.c && p.c < p.b && p.b < p.d;
  },
  build(p) {
    const lBr = (closed: boolean) => (closed ? '\\langle' : '(');
    const rBr = (closed: boolean) => (closed ? '\\rangle' : ')');
    const A = `${lBr(true)}${p.a},\\ ${p.b}${rBr(p.rightClosed)}`;
    const B = `${lBr(p.leftClosed)}${p.c},\\ ${p.d}${rBr(true)}`;
    const res = `${lBr(p.leftClosed)}${p.c},\\ ${p.b}${rBr(p.rightClosed)}`;

    return {
      instruction: 'Wyznacz część wspólną przedziałów $A \\cap B$.',
      promptLatex: `A = ${A}, \\qquad B = ${B}`,
      answer: { kind: 'interval', latex: res },
      steps: [
        {
          kind: 'formula',
          title: 'Część wspólna (iloczyn) przedziałów',
          latex: 'A \\cap B = \\{x : x \\in A \\text{ oraz } x \\in B\\}',
          comment: 'Szukamy liczb, które należą jednocześnie do obu przedziałów.',
        },
        {
          kind: 'substitution',
          latex: `\\text{Lewy koniec: } \\max(${p.a},\\ ${p.c}) = ${p.c}, \\qquad \\text{Prawy koniec: } \\min(${p.b},\\ ${p.d}) = ${p.b}`,
          comment: 'Zachowujemy rodzaj nawiasu przy każdym z końców.',
        },
        {
          kind: 'calculation',
          latex: `A \\cap B = ${res}`,
          comment: `${p.leftClosed ? `Liczba ${p.c} należy do obu przedziałów` : `Liczba ${p.c} nie należy do przedziału B`}, a ${
            p.rightClosed ? `liczba ${p.b} należy do obu.` : `liczba ${p.b} nie należy do przedziału A.`
          }`,
        },
        { kind: 'result', latex: res },
      ],
    };
  },
  verify(p) {
    return p.a < p.c && p.c < p.b && p.b < p.d;
  },
});

export const ssKlasa1Templates = [
  ssKl1Potegi,
  ssKl1Pierwiastki,
  ssKl1WartoscBezwzgledna,
  ssKl1WzorySkroconego,
  ssKl1Przedzialy,
];

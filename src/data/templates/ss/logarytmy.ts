import { defineTemplate } from '../../../engine/types';
import { frac, fracTex } from '../../../math/fraction';

const TOPIC = 'ss-p-logarytmy-definicja';

interface BasicLog {
  base: number;
  k: number;
  val: number;
}

/** 1. Logarytm z definicji (w tym logarytm dziesiętny zapisany jako \log, nigdy \lg). */
const logDefinicja = defineTemplate<BasicLog>({
  id: 'ss-log-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Obliczanie logarytmu z definicji',
  generateParams(rng) {
    const base = rng.pick([2, 3, 4, 5, 10]);
    const maxK = base === 2 ? 6 : base === 3 ? 4 : 3;
    const k = rng.int(1, maxK);
    return { base, k, val: base ** k };
  },
  isValid(p) {
    return p.base > 1 && p.val > 0 && p.val <= 1000;
  },
  build(p) {
    const logExpr = p.base === 10 ? `\\log ${p.val}` : `\\log_{${p.base}} ${p.val}`;
    return {
      instruction: 'Oblicz wartość logarytmu.',
      promptLatex: logExpr,
      answer: { kind: 'value', latex: String(p.k) },
      steps: [
        {
          kind: 'formula',
          title: 'Definicja logarytmu',
          latex: '\\log_a b = c \\iff a^c = b \\quad (a > 0,\\ a \\ne 1,\\ b > 0)',
          comment:
            p.base === 10
              ? 'Brak liczby przy logarytmie oznacza logarytm dziesiętny (podstawa równa 10).'
              : `Pytamy: do jakiej potęgi podnieść ${p.base}, aby otrzymać ${p.val}?`,
        },
        {
          kind: 'substitution',
          latex: `${p.base}^c = ${p.val}`,
        },
        {
          kind: 'calculation',
          latex: `${p.base}^c = ${p.base}^{${p.k}} \\implies c = ${p.k}`,
          comment: `Ponieważ $${p.base}^{${p.k}} = ${p.val}$, szukana potęga to ${p.k}.`,
        },
        { kind: 'result', latex: `${logExpr} = ${p.k}` },
      ],
    };
  },
  verify(p) {
    return p.base > 0 && p.base !== 1 && p.val > 0 && p.base ** p.k === p.val;
  },
});

interface SumDiffLog {
  op: '+' | '-';
  base: number;
  x: number;
  y: number;
  k: number;
}

/** 2. Suma lub różnica logarytmów o tej samej podstawie. */
const logSumaRoznica = defineTemplate<SumDiffLog>({
  id: 'ss-log-02',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Suma i różnica logarytmów o tej samej podstawie',
  generateParams(rng) {
    const base = rng.pick([2, 3, 5, 10]);
    const k = rng.int(1, base === 2 ? 4 : 3);
    const target = base ** k;
    const op = rng.chance(0.55) ? '+' : '-';
    if (op === '+') {
      // dobieramy dzielniki targetu, aby żaden pojedynczy logarytm nie był całkowity
      const divs: number[] = [];
      for (let d = 2; d < target; d++) if (target % d === 0) divs.push(d);
      const x = rng.pick(divs);
      const y = target / x;
      return { op, base, x, y, k };
    }
    const y = rng.int(2, 9);
    const x = target * y;
    return { op, base, x, y, k };
  },
  isValid(p) {
    if (p.base <= 1 || p.x <= 0 || p.y <= 0) return false;
    return p.op === '+' ? p.x * p.y === p.base ** p.k : p.x / p.y === p.base ** p.k;
  },
  build(p) {
    const log = (n: number) => (p.base === 10 ? `\\log ${n}` : `\\log_{${p.base}} ${n}`);
    const combined = p.op === '+' ? `${p.x} \\cdot ${p.y}` : `\\frac{${p.x}}{${p.y}}`;
    const target = p.base ** p.k;
    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: `${log(p.x)} ${p.op} ${log(p.y)}`,
      answer: { kind: 'value', latex: String(p.k) },
      steps: [
        {
          kind: 'formula',
          title: p.op === '+' ? 'Logarytm iloczynu' : 'Logarytm ilorazu',
          latex:
            p.op === '+'
              ? '\\log_a x + \\log_a y = \\log_a (x \\cdot y)'
              : '\\log_a x - \\log_a y = \\log_a \\frac{x}{y}',
          comment:
            p.op === '+'
              ? 'Sumę logarytmów o tej samej podstawie zamieniamy na logarytm iloczynu.'
              : 'Różnicę logarytmów o tej samej podstawie zamieniamy na logarytm ilorazu.',
        },
        {
          kind: 'substitution',
          latex: `${log(p.x)} ${p.op} ${log(p.y)} = ${p.base === 10 ? `\\log\\left(${combined}\\right)` : `\\log_{${p.base}}\\left(${combined}\\right)`}`,
        },
        {
          kind: 'calculation',
          latex: `= ${log(target)} = ${p.k}`,
          comment: `Po obliczeniu otrzymujemy $${log(target)}$, a $${p.base}^{${p.k}} = ${target}$.`,
        },
        { kind: 'result', latex: String(p.k) },
      ],
    };
  },
  verify(p) {
    return p.x > 0 && p.y > 0 && (p.op === '+' ? p.x * p.y === p.base ** p.k : p.x === p.y * p.base ** p.k);
  },
});

interface NegFracLog {
  variant: 'reciprocal' | 'root' | 'power-base';
  base: number;
  exp: number;
}

/** 3. Logarytmy z ułamkiem, pierwiastkiem lub potęgą w podstawie. */
const logPotegi = defineTemplate<NegFracLog>({
  id: 'ss-log-03',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Logarytm z ułamka, pierwiastka lub potęgi',
  generateParams(rng) {
    const variant = rng.pick(['reciprocal', 'root', 'power-base'] as const);
    const base = rng.pick([2, 3, 4, 5]);
    const exp = variant === 'root' ? rng.pick([2, 3, 4]) : rng.int(1, 3);
    return { variant, base, exp };
  },
  isValid(p) {
    return p.base > 1 && p.exp >= 1;
  },
  build(p) {
    if (p.variant === 'reciprocal') {
      const val = p.base ** p.exp;
      return {
        instruction: 'Oblicz wartość logarytmu.',
        promptLatex: `\\log_{${p.base}} \\frac{1}{${val}}`,
        answer: { kind: 'value', latex: String(-p.exp) },
        steps: [
          {
            kind: 'formula',
            title: 'Ujemny wykładnik potęgi',
            latex: '\\frac{1}{a^k} = a^{-k} \\quad\\text{oraz}\\quad \\log_a a^n = n',
            comment: 'Ułamek zapisujemy jako potęgę o ujemnym wykładniku.',
          },
          {
            kind: 'substitution',
            latex: `\\frac{1}{${val}} = \\frac{1}{${p.base}^{${p.exp}}} = ${p.base}^{-${p.exp}}`,
          },
          {
            kind: 'calculation',
            latex: `\\log_{${p.base}} ${p.base}^{-${p.exp}} = -${p.exp}`,
            comment: 'Odczytujemy wykładnik potęgi.',
          },
          { kind: 'result', latex: String(-p.exp) },
        ],
      };
    }

    if (p.variant === 'root') {
      const res = frac(1, p.exp);
      const rootLatex = p.exp === 2 ? `\\sqrt{${p.base}}` : `\\sqrt[${p.exp}]{${p.base}}`;
      return {
        instruction: 'Oblicz wartość logarytmu.',
        promptLatex: `\\log_{${p.base}} ${rootLatex}`,
        answer: { kind: 'value', latex: fracTex(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Pierwiastek jako potęga o wykładniku ułamkowym',
            latex: '\\sqrt[n]{a} = a^{\\frac{1}{n}}',
            comment: 'Zamieniamy pierwiastek na potęgę.',
          },
          {
            kind: 'substitution',
            latex: `${rootLatex} = ${p.base}^{${fracTex(res)}}`,
          },
          {
            kind: 'calculation',
            latex: `\\log_{${p.base}} ${p.base}^{${fracTex(res)}} = ${fracTex(res)}`,
            comment: 'Wykładnik potęgi jest wynikiem logarytmu.',
          },
          { kind: 'result', latex: fracTex(res) },
        ],
      };
    }

    // power-base: log_{base^2}(base^exp) = exp / 2 (exp nieparzyste lub 1, żeby było ciekawe)
    const exp = p.exp === 2 ? 3 : p.exp;
    const res = frac(exp, 2);
    return {
      instruction: 'Oblicz wartość logarytmu.',
      promptLatex: `\\log_{${p.base * p.base}} ${p.base ** exp}`,
      answer: { kind: 'value', latex: fracTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Definicja logarytmu',
          latex: '\\log_a b = c \\iff a^c = b',
          comment: 'Zapisujemy obie liczby jako potęgi tej samej podstawy.',
        },
        {
          kind: 'substitution',
          latex: `(${p.base * p.base})^c = ${p.base ** exp} \\implies (${p.base}^2)^c = ${p.base}^{${exp}}`,
        },
        {
          kind: 'calculation',
          latex: `${p.base}^{2c} = ${p.base}^{${exp}} \\implies 2c = ${exp} \\implies c = ${fracTex(res)}`,
          comment: 'Porównujemy wykładniki przy tej samej podstawie.',
        },
        { kind: 'result', latex: fracTex(res) },
      ],
    };
  },
  verify(p) {
    return p.base > 1 && p.exp >= 1;
  },
});

export const ssLogarytmyTemplates = [logDefinicja, logSumaRoznica, logPotegi];

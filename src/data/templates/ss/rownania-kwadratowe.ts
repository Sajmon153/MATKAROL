import { defineTemplate, type SolutionStep } from '../../../engine/types';
import { numText, paren, quadraticTex } from '../../../math/format';
import { frac, fracTex, type Fraction } from '../../../math/fraction';

const TOPIC = 'ss-p-rownania-kwadratowe';

function buildDeltaSteps(a: number, b: number, c: number): { delta: number; steps: SolutionStep[] } {
  const b2 = b * b;
  const fourAc = 4 * a * c;
  const delta = b2 - fourAc;
  const subFourAc = fourAc < 0 ? `+ ${-fourAc}` : `- ${fourAc}`;
  return {
    delta,
    steps: [
      {
        kind: 'formula',
        title: 'Wyróżnik równania kwadratowego (delta)',
        latex: '\\Delta = b^2 - 4ac',
        comment: `Odczytujemy współczynniki: $a = ${numText(a)}$, $b = ${numText(b)}$, $c = ${numText(c)}$.`,
      },
      {
        kind: 'substitution',
        latex: `\\Delta = ${paren(b)}^2 - 4 \\cdot ${paren(a)} \\cdot ${paren(c)}`,
      },
      {
        kind: 'calculation',
        latex: `\\Delta = ${b2} ${subFourAc} = ${delta}`,
        comment:
          delta > 0
            ? 'Delta jest dodatnia, więc równanie ma dwa różne rozwiązania.'
            : delta === 0
              ? 'Delta jest równa zero, więc równanie ma dokładnie jedno rozwiązanie.'
              : 'Delta jest ujemna, więc równanie nie ma rozwiązań rzeczywistych.',
      },
    ],
  };
}

interface IntQuad {
  a: number;
  x1: number;
  x2: number;
  b: number;
  c: number;
}

/** 1. Równanie kwadratowe: Δ > 0, pierwiastki całkowite (losujemy najpierw x₁, x₂). */
const rkwDwaRozwiazania = defineTemplate<IntQuad>({
  id: 'ss-rkw-01',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Równanie kwadratowe (Δ > 0, pierwiastki całkowite)',
  generateParams(rng) {
    const a = rng.pick([1, 1, 2, -1]);
    let x1 = rng.int(-6, 6);
    let x2 = rng.intExcept(-6, 6, [x1]);
    if (x1 > x2) [x1, x2] = [x2, x1];
    const b = -a * (x1 + x2);
    const c = a * x1 * x2;
    return { a, x1, x2, b, c };
  },
  isValid(p) {
    return p.a !== 0 && p.x1 !== p.x2 && p.c !== 0 && Math.abs(p.b) <= 20;
  },
  build(p) {
    const { delta, steps } = buildDeltaSteps(p.a, p.b, p.c);
    const sqrtD = Math.round(Math.sqrt(delta));
    const den = 2 * p.a;
    const negB = -p.b;

    return {
      instruction: 'Rozwiąż równanie kwadratowe.',
      promptLatex: `${quadraticTex(p.a, p.b, p.c)} = 0`,
      answer: { kind: 'set', values: [String(p.x1), String(p.x2)] },
      steps: [
        ...steps,
        {
          kind: 'formula',
          title: 'Wzory na pierwiastki',
          latex: 'x_1 = \\frac{-b - \\sqrt{\\Delta}}{2a}, \\qquad x_2 = \\frac{-b + \\sqrt{\\Delta}}{2a}',
          comment: `Obliczamy $\\sqrt{\\Delta} = \\sqrt{${delta}} = ${sqrtD}$.`,
        },
        {
          kind: 'calculation',
          latex: `x_1 = \\frac{${negB} - ${sqrtD}}{${den}} = ${p.a > 0 ? p.x1 : p.x2}, \\qquad x_2 = \\frac{${negB} + ${sqrtD}}{${den}} = ${p.a > 0 ? p.x2 : p.x1}`,
          comment: 'Podstawiamy do wzorów i obliczamy oba rozwiązania.',
        },
        { kind: 'result', latex: `x_1 = ${p.x1},\\quad x_2 = ${p.x2}` },
      ],
    };
  },
  verify(p) {
    const f = (x: number) => p.a * x * x + p.b * x + p.c;
    return p.x1 !== p.x2 && f(p.x1) === 0 && f(p.x2) === 0;
  },
});

interface DegenerateQuad {
  kind: 'zero' | 'negative';
  a: number;
  b: number;
  c: number;
  x0?: number;
}

/** 2. Równanie kwadratowe z Δ = 0 lub Δ < 0 (brak rozwiązań). */
const rkwZeroLubUjemna = defineTemplate<DegenerateQuad>({
  id: 'ss-rkw-02',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Równanie kwadratowe (Δ = 0 lub Δ < 0)',
  generateParams(rng) {
    const a = rng.pick([1, 2, -1]);
    if (rng.chance(0.5)) {
      const x0 = rng.intExcept(-6, 6, [0]);
      return { kind: 'zero', a, x0, b: -2 * a * x0, c: a * x0 * x0 };
    }
    const b = rng.int(-5, 5);
    const shift = rng.int(1, 6);
    // zapewniamy b^2 - 4ac < 0
    const minAbsC = Math.floor((b * b) / (4 * Math.abs(a))) + shift;
    const c = a > 0 ? minAbsC : -minAbsC;
    return { kind: 'negative', a, b, c };
  },
  isValid(p) {
    const d = p.b * p.b - 4 * p.a * p.c;
    return p.a !== 0 && (p.kind === 'zero' ? d === 0 : d < 0);
  },
  build(p) {
    const { steps } = buildDeltaSteps(p.a, p.b, p.c);
    if (p.kind === 'negative') {
      return {
        instruction: 'Rozwiąż równanie w zbiorze liczb rzeczywistych.',
        promptLatex: `${quadraticTex(p.a, p.b, p.c)} = 0`,
        answer: { kind: 'set', values: [] },
        steps: [
          ...steps,
          { kind: 'result', latex: 'x \\in \\varnothing', comment: 'Brak rozwiązań rzeczywistych.' },
        ],
      };
    }
    const x0 = p.x0!;
    return {
      instruction: 'Rozwiąż równanie w zbiorze liczb rzeczywistych.',
      promptLatex: `${quadraticTex(p.a, p.b, p.c)} = 0`,
      answer: { kind: 'set', values: [String(x0)] },
      steps: [
        ...steps,
        {
          kind: 'formula',
          title: 'Wzór na jedyny pierwiastek',
          latex: 'x_0 = \\frac{-b}{2a}',
        },
        {
          kind: 'calculation',
          latex: `x_0 = \\frac{${-p.b}}{${2 * p.a}} = ${x0}`,
          comment: 'Dzielimy $-b$ przez $2a$.',
        },
        { kind: 'result', latex: `x = ${x0}` },
      ],
    };
  },
  verify(p) {
    const d = p.b * p.b - 4 * p.a * p.c;
    if (p.kind === 'negative') return d < 0;
    const x0 = p.x0!;
    return d === 0 && p.a * x0 * x0 + p.b * x0 + p.c === 0;
  },
});

interface FracQuad {
  a: number;
  b: number;
  c: number;
  r1: Fraction;
  r2: Fraction;
}

/** 3. Równanie kwadratowe z pierwiastkami wymiernymi (np. 2x² - 5x + 3 = 0). */
const rkwWymierne = defineTemplate<FracQuad>({
  id: 'ss-rkw-03',
  topicId: TOPIC,
  difficulty: 4,
  title: 'Równanie kwadratowe o pierwiastkach wymiernych',
  generateParams(rng) {
    // konstrukcja: a(q1*x - p1)(q2*x - p2) => x1 = p1/q1, x2 = p2/q2
    const q1 = rng.pick([2, 3, 4]);
    const p1 = rng.pick([-5, -3, -1, 1, 3, 5]);
    const q2 = 1;
    const p2 = rng.intExcept(-5, 5, [0]);
    const r1 = frac(p1, q1);
    const r2 = frac(p2, q2);
    const a = q1 * q2;
    const b = -(p1 * q2 + p2 * q1);
    const c = p1 * p2;
    return { a, b, c, r1, r2 };
  },
  isValid(p) {
    const d = p.b * p.b - 4 * p.a * p.c;
    return p.a > 1 && d > 0 && p.r1.d > 1 && Math.abs(p.c) <= 30;
  },
  build(p) {
    const { delta, steps } = buildDeltaSteps(p.a, p.b, p.c);
    const sqrtD = Math.round(Math.sqrt(delta));
    const den = 2 * p.a;
    const xA = frac(-p.b - sqrtD, den);
    const xB = frac(-p.b + sqrtD, den);
    return {
      instruction: 'Rozwiąż równanie kwadratowe.',
      promptLatex: `${quadraticTex(p.a, p.b, p.c)} = 0`,
      answer: { kind: 'set', values: [fracTex(xA), fracTex(xB)] },
      steps: [
        ...steps,
        {
          kind: 'formula',
          title: 'Wzory na pierwiastki',
          latex: 'x_1 = \\frac{-b - \\sqrt{\\Delta}}{2a}, \\qquad x_2 = \\frac{-b + \\sqrt{\\Delta}}{2a}',
          comment: `$\\sqrt{\\Delta} = ${sqrtD}$.`,
        },
        {
          kind: 'calculation',
          latex: `x_1 = \\frac{${-p.b} - ${sqrtD}}{${den}} = ${fracTex(xA)}, \\qquad x_2 = \\frac{${-p.b} + ${sqrtD}}{${den}} = ${fracTex(xB)}`,
          comment: 'Skracamy otrzymane ułamki do najprostszej postaci.',
        },
        { kind: 'result', latex: `x_1 = ${fracTex(xA)},\\quad x_2 = ${fracTex(xB)}` },
      ],
    };
  },
  verify(p) {
    const checkRoot = (r: Fraction) => p.a * r.n * r.n + p.b * r.n * r.d + p.c * r.d * r.d === 0;
    return checkRoot(p.r1) && checkRoot(p.r2);
  },
});

export const ssRownaniaKwadratoweTemplates = [rkwDwaRozwiazania, rkwZeroLubUjemna, rkwWymierne];

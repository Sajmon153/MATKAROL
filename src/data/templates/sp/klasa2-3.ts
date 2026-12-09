import { defineTemplate } from '../../../engine/types';

export const spKlasa23Templates = [
  defineTemplate<{ a: number; b: number; op: '+' | '-' }>({
    id: 'sp-kl2-01',
    topicId: 'sp-kl2-dodawanie-100',
    difficulty: 1,
    title: 'Dodawanie i odejmowanie w zakresie 100',
    generateParams: (rng) => {
      const a = rng.int(25, 85);
      const b = rng.int(12, Math.min(99 - a, a - 5));
      return { a, b, op: rng.chance(0.5) ? '+' : '-' };
    },
    isValid: (p) => p.a + p.b <= 100 && p.a - p.b > 0,
    build(p) {
      const res = p.op === '+' ? p.a + p.b : p.a - p.b;
      const tensB = Math.floor(p.b / 10) * 10;
      const unitsB = p.b % 10;
      const mid = p.op === '+' ? p.a + tensB : p.a - tensB;
      return {
        instruction: 'Oblicz w pamięci.',
        promptLatex: `${p.a} ${p.op} ${p.b} =`,
        answer: { kind: 'value', latex: String(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Rozkładamy drugą liczbę na dziesiątki i jedności',
            latex: `${p.b} = ${tensB} + ${unitsB}`,
          },
          {
            kind: 'calculation',
            latex: `${p.a} ${p.op} ${tensB} = ${mid}, \\qquad ${mid} ${p.op} ${unitsB} = ${res}`,
            comment: 'Najpierw dodajemy lub odejmujemy pełne dziesiątki, a potem jedności.',
          },
          { kind: 'result', latex: String(res) },
        ],
      };
    },
    verify: (p) => (p.op === '+' ? p.a + p.b <= 100 : p.a - p.b > 0),
  }),

  defineTemplate<{ a: number; b: number }>({
    id: 'sp-kl2-02',
    topicId: 'sp-kl2-mnozenie',
    difficulty: 1,
    title: 'Tabliczka mnożenia do 100',
    generateParams: (rng) => ({ a: rng.int(3, 9), b: rng.int(3, 10) }),
    isValid: (p) => p.a * p.b <= 100,
    build(p) {
      const res = p.a * p.b;
      return {
        instruction: 'Oblicz iloczyn.',
        promptLatex: `${p.a} \\cdot ${p.b} =`,
        answer: { kind: 'value', latex: String(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Mnożenie jako wielokrotne dodawanie',
            latex: `${p.a} \\cdot ${p.b}`,
            comment: `Mnożymy $${p.a}$ przez $${p.b}$.`,
          },
          { kind: 'calculation', latex: `${p.a} \\cdot ${p.b} = ${res}` },
          { kind: 'result', latex: String(res) },
        ],
      };
    },
    verify: (p) => p.a * p.b > 0,
  }),

  defineTemplate<{ a: number; b: number; op: '+' | '-' }>({
    id: 'sp-kl3-01',
    topicId: 'sp-kl3-dzialania-1000',
    difficulty: 2,
    title: 'Działania w zakresie 1000',
    generateParams: (rng) => {
      const a = rng.int(250, 750);
      const b = rng.int(110, 240);
      return { a, b, op: rng.chance(0.5) ? '+' : '-' };
    },
    isValid: (p) => p.a + p.b <= 1000 && p.a > p.b,
    build(p) {
      const res = p.op === '+' ? p.a + p.b : p.a - p.b;
      return {
        instruction: 'Oblicz.',
        promptLatex: `${p.a} ${p.op} ${p.b} =`,
        answer: { kind: 'value', latex: String(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Setki, dziesiątki i jedności',
            latex: '\\text{Liczymy kolejno: setki, dziesiątki i jedności (lub słupkiem).}',
          },
          { kind: 'calculation', latex: `${p.a} ${p.op} ${p.b} = ${res}` },
          { kind: 'result', latex: String(res) },
        ],
      };
    },
    verify: (p) => (p.op === '+' ? p.a + p.b <= 1000 : p.a - p.b > 0),
  }),

  defineTemplate<{ divisor: number; quotient: number; rem: number }>({
    id: 'sp-kl3-02',
    topicId: 'sp-kl3-dzielenie',
    difficulty: 2,
    title: 'Dzielenie z resztą',
    generateParams: (rng) => {
      const divisor = rng.int(4, 9);
      return { divisor, quotient: rng.int(3, 9), rem: rng.int(1, divisor - 1) };
    },
    isValid: (p) => p.rem > 0 && p.rem < p.divisor,
    build(p) {
      const dividend = p.divisor * p.quotient + p.rem;
      return {
        instruction: `Wykonaj dzielenie z resztą liczby $${dividend}$ przez $${p.divisor}$: podaj iloraz $q$ oraz resztę $r$.`,
        promptLatex: `${dividend} : ${p.divisor} = q \\text{ reszty } r`,
        answer: {
          kind: 'multi',
          fields: [
            { label: 'q', latex: String(p.quotient) },
            { label: 'r', latex: String(p.rem) },
          ],
        },
        steps: [
          {
            kind: 'formula',
            title: 'Dzielenie z resztą',
            latex: 'a = b \\cdot q + r, \\quad \\text{gdzie } 0 \\le r < b',
            comment: `Szukamy największej wielokrotności liczby $${p.divisor}$ nieprzekraczającej $${dividend}$.`,
          },
          {
            kind: 'calculation',
            latex: `${p.divisor} \\cdot ${p.quotient} = ${p.divisor * p.quotient}, \\qquad r = ${dividend} - ${p.divisor * p.quotient} = ${p.rem}`,
          },
          { kind: 'result', latex: `q = ${p.quotient},\\quad r = ${p.rem}` },
        ],
      };
    },
    verify: (p) => p.rem < p.divisor,
  }),
];

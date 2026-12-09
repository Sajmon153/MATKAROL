import { defineTemplate } from '../../../engine/types';
import { linearTex, numText, paren, signed } from '../../../math/format';

const TOPIC = 'sp-kl7-rownania-liniowe';

interface SimpleEq {
  a: number;
  b: number;
  x: number;
  c: number;
}

/** 1. Równanie liniowe ax + b = c (losujemy najpierw x). */
const rownanieProste = defineTemplate<SimpleEq>({
  id: 'sp-lin-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Równanie liniowe ax + b = c',
  generateParams(rng) {
    const x = rng.intExcept(-9, 9, [0]);
    const a = rng.intExcept(-7, 7, [0, 1, -1]);
    const b = rng.intExcept(-15, 15, [0]);
    return { a, b, x, c: a * x + b };
  },
  isValid(p) {
    return p.a !== 0 && Math.abs(p.a) !== 1 && p.b !== 0 && Math.abs(p.c) <= 60;
  },
  build(p) {
    const rhs = p.c - p.b;
    const moveOp = p.b > 0 ? `- ${p.b}` : `+ ${-p.b}`;
    return {
      instruction: 'Rozwiąż równanie.',
      promptLatex: `${linearTex(p.a, p.b)} = ${p.c}`,
      answer: { kind: 'value', latex: String(p.x), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Zasada przenoszenia',
          latex: 'ax + b = c \\implies ax = c - b',
          comment: 'Liczby przenosimy na prawą stronę równania ze zmienionym znakiem.',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(p.a, 0)} = ${p.c} ${moveOp}`,
          comment: `Przenosimy $${numText(p.b)}$ na prawą stronę ze zmienionym znakiem.`,
        },
        {
          kind: 'calculation',
          latex: `${linearTex(p.a, 0)} = ${rhs} \\quad | : ${paren(p.a)}`,
          comment: `Dzielimy obie strony przez liczbę przy $x$, czyli przez $${numText(p.a)}$.`,
        },
        { kind: 'result', latex: `x = ${p.x}` },
      ],
    };
  },
  verify(p) {
    return p.a * p.x + p.b === p.c;
  },
});

interface BothSidesEq {
  a: number;
  b: number;
  c: number;
  d: number;
  x: number;
}

/** 2. Równanie z niewiadomą po obu stronach: ax + b = cx + d. */
const rownanieObieStrony = defineTemplate<BothSidesEq>({
  id: 'sp-lin-02',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Równanie z niewiadomą po obu stronach',
  generateParams(rng) {
    const x = rng.intExcept(-8, 8, [0]);
    const a = rng.intExcept(-6, 8, [0]);
    const c = rng.intExcept(-6, 6, [0, a, a - 1, a + 1]);
    const b = rng.intExcept(-12, 12, [0]);
    const d = (a - c) * x + b;
    return { a, b, c, d, x };
  },
  isValid(p) {
    return p.a !== p.c && p.a !== 0 && p.c !== 0 && p.b !== 0 && p.d !== 0 && Math.abs(p.d) <= 50;
  },
  build(p) {
    const coef = p.a - p.c;
    const rhs = p.d - p.b;
    return {
      instruction: 'Rozwiąż równanie.',
      promptLatex: `${linearTex(p.a, p.b)} = ${linearTex(p.c, p.d)}`,
      answer: { kind: 'value', latex: String(p.x), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Porządkowanie równania',
          latex: '\\text{niewiadome na lewą stronę} \\quad | \\quad \\text{liczby na prawą stronę}',
          comment: 'Przy przenoszeniu wyrazu na drugą stronę zmieniamy jego znak na przeciwny.',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(p.a, 0)} ${signed(-p.c)}x = ${p.d} ${signed(-p.b)}`,
          comment: `Przenosimy $${linearTex(p.c, 0)}$ na lewo, a $${numText(p.b)}$ na prawo.`,
        },
        {
          kind: 'calculation',
          latex: `${linearTex(coef, 0)} = ${rhs}${Math.abs(coef) === 1 ? '' : ` \\quad | : ${paren(coef)}`}`,
          comment:
            Math.abs(coef) === 1
              ? 'Redukujemy wyrazy podobne po obu stronach.'
              : `Redukujemy wyrazy podobne i dzielimy przez $${numText(coef)}$.`,
        },
        { kind: 'result', latex: `x = ${p.x}` },
      ],
    };
  },
  verify(p) {
    return p.a * p.x + p.b === p.c * p.x + p.d;
  },
});

interface BracketEq {
  k: number;
  a: number;
  b: number;
  c: number;
  x: number;
}

/** 3. Równanie z nawiasem: k(ax + b) = c. */
const rownanieNawias = defineTemplate<BracketEq>({
  id: 'sp-lin-03',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Równanie z nawiasem k(ax + b) = c',
  generateParams(rng) {
    const x = rng.intExcept(-7, 7, [0]);
    const k = rng.intExcept(-5, 5, [0, 1, -1]);
    const a = rng.intExcept(1, 4, []);
    const b = rng.intExcept(-8, 8, [0]);
    const c = k * (a * x + b);
    return { k, a, b, c, x };
  },
  isValid(p) {
    return Math.abs(p.k) > 1 && p.b !== 0 && Math.abs(p.c) <= 80;
  },
  build(p) {
    const ka = p.k * p.a;
    const kb = p.k * p.b;
    const rhs = p.c - kb;
    return {
      instruction: 'Rozwiąż równanie.',
      promptLatex: `${p.k}(${linearTex(p.a, p.b)}) = ${p.c}`,
      answer: { kind: 'value', latex: String(p.x), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Opuszczanie nawiasów',
          latex: 'k(ax + b) = k \\cdot ax + k \\cdot b',
          comment: 'Mnożymy każdy wyraz w nawiasie przez liczbę stojącą przed nawiasem.',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(ka, kb)} = ${p.c}`,
          comment: `Wymnażamy nawias przez $${numText(p.k)}$.`,
        },
        {
          kind: 'calculation',
          latex: `${linearTex(ka, 0)} = ${p.c} ${signed(-kb)} = ${rhs} \\quad | : ${paren(ka)}`,
          comment: `Przenosimy $${numText(kb)}$ na prawą stronę i dzielimy przez $${numText(ka)}$.`,
        },
        { kind: 'result', latex: `x = ${p.x}` },
      ],
    };
  },
  verify(p) {
    return p.k * (p.a * p.x + p.b) === p.c;
  },
});

export const spRownaniaTemplates = [rownanieProste, rownanieObieStrony, rownanieNawias];

import { defineTemplate } from '../../../engine/types';

const TOPIC = 'sp-kl5-pola-wielokatow';

interface RectParams {
  kind: 'rectangle' | 'parallelogram';
  a: number;
  b: number;
  unit: string;
}

/** 1. Pole prostokąta lub równoległoboku. */
const poleProstokataRownolegloboku = defineTemplate<RectParams>({
  id: 'sp-pola-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Pole prostokąta i równoległoboku',
  generateParams(rng) {
    return {
      kind: rng.chance(0.5) ? 'rectangle' : 'parallelogram',
      a: rng.int(3, 16),
      b: rng.int(3, 14),
      unit: rng.pick(['cm', 'm', 'dm']),
    };
  },
  isValid(p) {
    return p.a > 0 && p.b > 0 && p.a !== p.b;
  },
  build(p) {
    const area = p.a * p.b;
    const isRect = p.kind === 'rectangle';
    return {
      instruction: isRect
        ? `Oblicz pole prostokąta o bokach $${p.a}\\ \\text{${p.unit}}$ i $${p.b}\\ \\text{${p.unit}}$.`
        : `Oblicz pole równoległoboku o boku $a = ${p.a}\\ \\text{${p.unit}}$ i wysokości $h = ${p.b}\\ \\text{${p.unit}}$.`,
      promptLatex: '',
      figure: isRect
        ? { type: 'rectangle', a: `${p.a}\\ \\text{${p.unit}}`, b: `${p.b}\\ \\text{${p.unit}}` }
        : { type: 'parallelogram', a: `${p.a}\\ \\text{${p.unit}}`, height: `${p.b}\\ \\text{${p.unit}}` },
      answer: { kind: 'value', latex: String(area), label: 'P =', unit: `\\text{${p.unit}}^2` },
      steps: [
        {
          kind: 'formula',
          title: isRect ? 'Pole prostokąta' : 'Pole równoległoboku',
          latex: isRect ? 'P = a \\cdot b' : 'P = a \\cdot h',
          comment: isRect
            ? 'Pole prostokąta to iloczyn długości dwóch sąsiednich boków.'
            : 'Pole równoległoboku to iloczyn długości boku i wysokości opuszczonej na ten bok.',
        },
        {
          kind: 'substitution',
          latex: `P = ${p.a} \\cdot ${p.b}`,
        },
        {
          kind: 'calculation',
          latex: `P = ${area}`,
          comment: 'Mnożymy podane długości.',
        },
        { kind: 'result', latex: `P = ${area}\\ \\text{${p.unit}}^2` },
      ],
    };
  },
  verify(p) {
    return p.a * p.b > 0;
  },
});

interface TriParams {
  base: number;
  height: number;
  unit: string;
}

/** 2. Pole trójkąta (iloczyn a·h parzysty → całkowity wynik). */
const poleTrojkata = defineTemplate<TriParams>({
  id: 'sp-pola-02',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Pole trójkąta',
  generateParams(rng) {
    const base = rng.int(4, 18);
    const height = base % 2 === 0 ? rng.int(3, 15) : rng.int(2, 8) * 2;
    return { base, height, unit: rng.pick(['cm', 'm']) };
  },
  isValid(p) {
    return (p.base * p.height) % 2 === 0 && p.base > 0 && p.height > 0;
  },
  build(p) {
    const prod = p.base * p.height;
    const area = prod / 2;
    return {
      instruction: `Oblicz pole trójkąta o podstawie $a = ${p.base}\\ \\text{${p.unit}}$ i wysokości $h = ${p.height}\\ \\text{${p.unit}}$.`,
      promptLatex: '',
      figure: { type: 'triangle', base: `${p.base}\\ \\text{${p.unit}}`, height: `${p.height}\\ \\text{${p.unit}}` },
      answer: { kind: 'value', latex: String(area), label: 'P =', unit: `\\text{${p.unit}}^2` },
      steps: [
        {
          kind: 'formula',
          title: 'Pole trójkąta',
          latex: 'P = \\frac{a \\cdot h}{2}',
          comment: 'Mnożymy długość podstawy przez wysokość i dzielimy przez 2.',
        },
        {
          kind: 'substitution',
          latex: `P = \\frac{${p.base} \\cdot ${p.height}}{2}`,
        },
        {
          kind: 'calculation',
          latex: `P = \\frac{${prod}}{2} = ${area}`,
          comment: `Najpierw mnożymy: $${p.base} \\cdot ${p.height} = ${prod}$, a potem dzielimy przez 2.`,
        },
        { kind: 'result', latex: `P = ${area}\\ \\text{${p.unit}}^2` },
      ],
    };
  },
  verify(p) {
    return (p.base * p.height) % 2 === 0 && (p.base * p.height) / 2 > 0;
  },
});

interface TrapParams {
  a: number;
  b: number;
  h: number;
  unit: string;
}

/** 3. Pole trapezu ((a + b)·h parzyste → całkowity wynik). */
const poleTrapezu = defineTemplate<TrapParams>({
  id: 'sp-pola-03',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Pole trapezu',
  generateParams(rng) {
    const b = rng.int(3, 12);
    const a = b + rng.int(2, 10);
    const h = (a + b) % 2 === 0 ? rng.int(3, 12) : rng.int(2, 6) * 2;
    return { a, b, h, unit: rng.pick(['cm', 'm']) };
  },
  isValid(p) {
    return p.a > p.b && p.b > 0 && p.h > 0 && ((p.a + p.b) * p.h) % 2 === 0;
  },
  build(p) {
    const sum = p.a + p.b;
    const area = (sum * p.h) / 2;
    return {
      instruction: `Oblicz pole trapezu o podstawach $${p.a}\\ \\text{${p.unit}}$ i $${p.b}\\ \\text{${p.unit}}$ oraz wysokości $${p.h}\\ \\text{${p.unit}}$.`,
      promptLatex: '',
      figure: {
        type: 'trapezoid',
        a: `${p.a}\\ \\text{${p.unit}}`,
        b: `${p.b}\\ \\text{${p.unit}}`,
        height: `${p.h}\\ \\text{${p.unit}}`,
      },
      answer: { kind: 'value', latex: String(area), label: 'P =', unit: `\\text{${p.unit}}^2` },
      steps: [
        {
          kind: 'formula',
          title: 'Pole trapezu',
          latex: 'P = \\frac{(a + b) \\cdot h}{2}',
          comment: 'Dodajemy długości obu podstaw, mnożymy przez wysokość i dzielimy przez 2.',
        },
        {
          kind: 'substitution',
          latex: `P = \\frac{(${p.a} + ${p.b}) \\cdot ${p.h}}{2}`,
        },
        {
          kind: 'calculation',
          latex: `P = \\frac{${sum} \\cdot ${p.h}}{2} = \\frac{${sum * p.h}}{2} = ${area}`,
          comment: `Najpierw obliczamy sumę w nawiasie ($${p.a} + ${p.b} = ${sum}$), potem mnożymy i dzielimy przez 2.`,
        },
        { kind: 'result', latex: `P = ${area}\\ \\text{${p.unit}}^2` },
      ],
    };
  },
  verify(p) {
    return ((p.a + p.b) * p.h) % 2 === 0 && ((p.a + p.b) * p.h) / 2 > 0;
  },
});

export const spPolaTemplates = [poleProstokataRownolegloboku, poleTrojkata, poleTrapezu];

import { defineTemplate } from '../../../engine/types';
import { add, eq, frac, fracTex, lcm, mul, div, rawFracTex, sub, type Fraction } from '../../../math/fraction';

const TOPIC = 'sp-kl5-ulamki-dzialania';

interface OpParams {
  op: '+' | '-';
  a: Fraction;
  b: Fraction;
}

/** 1. Dodawanie/odejmowanie ułamków (jeden mianownik jest wielokrotnością drugiego). */
const ulamkiLatwe = defineTemplate<OpParams>({
  id: 'sp-ulamki-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Dodawanie i odejmowanie ułamków o pokrewnych mianownikach',
  generateParams(rng) {
    const d1 = rng.pick([2, 3, 4, 5, 6]);
    const k = rng.int(1, 3);
    const d2 = d1 * k;
    const a = frac(rng.int(1, d1 - 1), d1);
    const b = frac(rng.int(1, d2 - 1), d2);
    const op = rng.chance(0.55) ? '+' : '-';
    // przy odejmowaniu dbamy o wynik nieujemny (klasa 5 SP)
    if (op === '-' && a.n * b.d < b.n * a.d) return { op, a: b, b: a };
    return { op, a, b };
  },
  isValid(p) {
    if (p.a.d === 1 || p.b.d === 1) return false;
    if (p.op === '-' && p.a.n * p.b.d <= p.b.n * p.a.d) return false;
    return true;
  },
  build(p) {
    const common = lcm(p.a.d, p.b.d);
    const m1 = common / p.a.d;
    const m2 = common / p.b.d;
    const res = p.op === '+' ? add(p.a, p.b) : sub(p.a, p.b);
    const rawNum = p.op === '+' ? p.a.n * m1 + p.b.n * m2 : p.a.n * m1 - p.b.n * m2;
    const needSimplify = res.d !== common;

    const steps = [
      {
        kind: 'formula' as const,
        title: 'Sprowadzanie do wspólnego mianownika',
        latex: '\\frac{a}{c} \\pm \\frac{b}{c} = \\frac{a \\pm b}{c}',
        comment: 'Dodajemy lub odejmujemy liczniki, a wspólny mianownik przepisujemy.',
      },
      ...(m1 > 1 || m2 > 1
        ? [
            {
              kind: 'substitution' as const,
              title: 'Wspólny mianownik',
              latex: `${fracTex(p.a)} ${p.op} ${fracTex(p.b)} = ${rawFracTex(p.a.n * m1, common)} ${p.op} ${rawFracTex(p.b.n * m2, common)}`,
              comment: `Rozszerzamy ułamki do wspólnego mianownika ${common}.`,
            },
          ]
        : []),
      {
        kind: 'calculation' as const,
        latex: `${rawFracTex(p.a.n * m1, common)} ${p.op} ${rawFracTex(p.b.n * m2, common)} = ${rawFracTex(rawNum, common)}${
          needSimplify ? ` = ${fracTex(res)}` : ''
        }`,
        comment: needSimplify
          ? `Po obliczeniu skracamy ułamek przez ${rawNum / res.n}.`
          : 'Obliczamy licznik, mianownik zostaje bez zmian.',
      },
      { kind: 'result' as const, latex: fracTex(res), comment: 'Wynik w najprostszej postaci.' },
    ];

    return {
      instruction: 'Oblicz i podaj wynik w najprostszej postaci.',
      promptLatex: `${fracTex(p.a)} ${p.op} ${fracTex(p.b)}`,
      answer: { kind: 'value', latex: fracTex(res) },
      steps,
    };
  },
  verify(p) {
    const res = p.op === '+' ? add(p.a, p.b) : sub(p.a, p.b);
    return res.n > 0 && res.d > 0 && eq(p.op === '+' ? sub(res, p.b) : add(res, p.b), p.a);
  },
});

/** 2. Dodawanie i odejmowanie ułamków o różnych mianownikach. */
const ulamkiRozne = defineTemplate<OpParams>({
  id: 'sp-ulamki-02',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Dodawanie i odejmowanie ułamków o różnych mianownikach',
  generateParams(rng) {
    const d1 = rng.pick([3, 4, 5, 6, 7, 8, 9]);
    const d2 = rng.pick([3, 4, 5, 6, 7, 8, 9]);
    const a = frac(rng.int(1, d1 - 1), d1);
    const b = frac(rng.int(1, d2 - 1), d2);
    const op = rng.chance(0.5) ? '+' : '-';
    if (op === '-' && a.n * b.d < b.n * a.d) return { op, a: b, b: a };
    return { op, a, b };
  },
  isValid(p) {
    if (p.a.d === p.b.d || p.a.d === 1 || p.b.d === 1) return false;
    if (p.op === '-' && p.a.n * p.b.d <= p.b.n * p.a.d) return false;
    return lcm(p.a.d, p.b.d) <= 72;
  },
  build(p) {
    const common = lcm(p.a.d, p.b.d);
    const m1 = common / p.a.d;
    const m2 = common / p.b.d;
    const res = p.op === '+' ? add(p.a, p.b) : sub(p.a, p.b);
    const rawNum = p.op === '+' ? p.a.n * m1 + p.b.n * m2 : p.a.n * m1 - p.b.n * m2;
    const needSimplify = res.d !== common;

    return {
      instruction: 'Oblicz.',
      promptLatex: `${fracTex(p.a)} ${p.op} ${fracTex(p.b)}`,
      answer: { kind: 'value', latex: fracTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Wspólny mianownik',
          latex: `\\text{NWW}(${p.a.d},\\ ${p.b.d}) = ${common}`,
          comment: `Szukamy najmniejszej wspólnej wielokrotności mianowników ${p.a.d} i ${p.b.d}.`,
        },
        {
          kind: 'substitution',
          latex: `${fracTex(p.a)} ${p.op} ${fracTex(p.b)} = ${rawFracTex(p.a.n * m1, common)} ${p.op} ${rawFracTex(p.b.n * m2, common)}`,
          comment: `Pierwszy ułamek rozszerzamy przez ${m1}, a drugi przez ${m2}.`,
        },
        {
          kind: 'calculation',
          latex: `= ${rawFracTex(rawNum, common)}${needSimplify ? ` = ${fracTex(res)}` : ''}`,
          comment: needSimplify ? 'Skracamy otrzymany ułamek.' : 'Tego ułamka nie da się już skrócić.',
        },
        { kind: 'result', latex: fracTex(res) },
      ],
    };
  },
  verify(p) {
    const res = p.op === '+' ? add(p.a, p.b) : sub(p.a, p.b);
    return res.n > 0 && eq(p.op === '+' ? sub(res, p.b) : add(res, p.b), p.a);
  },
});

interface MulDivParams {
  op: 'mul' | 'div';
  a: Fraction;
  b: Fraction;
}

/** 3. Mnożenie i dzielenie ułamków zwykłych (od wyniku w tył, z ładnym skracaniem). */
const ulamkiMnozenieDzielenie = defineTemplate<MulDivParams>({
  id: 'sp-ulamki-03',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Mnożenie i dzielenie ułamków zwykłych',
  generateParams(rng) {
    const d1 = rng.int(2, 9);
    const d2 = rng.int(2, 9);
    const a = frac(rng.int(1, d1 - 1), d1);
    const b = frac(rng.int(1, d2 - 1), d2);
    const op = rng.chance(0.5) ? 'mul' : 'div';
    return { op, a, b };
  },
  isValid(p) {
    return p.a.d > 1 && p.b.d > 1 && p.a.n > 0 && p.b.n > 0;
  },
  build(p) {
    if (p.op === 'mul') {
      const res = mul(p.a, p.b);
      const rawN = p.a.n * p.b.n;
      const rawD = p.a.d * p.b.d;
      const simplified = rawN !== res.n || rawD !== res.d;
      return {
        instruction: 'Oblicz iloczyn ułamków.',
        promptLatex: `${fracTex(p.a)} \\cdot ${fracTex(p.b)}`,
        answer: { kind: 'value', latex: fracTex(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Mnożenie ułamków',
            latex: '\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{a \\cdot c}{b \\cdot d}',
            comment: 'Mnożymy licznik przez licznik oraz mianownik przez mianownik.',
          },
          {
            kind: 'substitution',
            latex: `\\frac{${p.a.n} \\cdot ${p.b.n}}{${p.a.d} \\cdot ${p.b.d}}`,
          },
          {
            kind: 'calculation',
            latex: `= ${rawFracTex(rawN, rawD)}${simplified ? ` = ${fracTex(res)}` : ''}`,
            comment: simplified ? 'Skracamy ułamek.' : 'Ułamek jest już nieskracalny.',
          },
          { kind: 'result', latex: fracTex(res) },
        ],
      };
    }

    const invB = frac(p.b.d, p.b.n);
    const res = div(p.a, p.b);
    const rawN = p.a.n * invB.n;
    const rawD = p.a.d * invB.d;
    const simplified = rawN !== res.n || rawD !== res.d;

    return {
      instruction: 'Oblicz iloraz ułamków.',
      promptLatex: `${fracTex(p.a)} : ${fracTex(p.b)}`,
      answer: { kind: 'value', latex: fracTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Dzielenie ułamków',
          latex: '\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}',
          comment: 'Dzielenie przez ułamek zastępujemy mnożeniem przez jego odwrotność.',
        },
        {
          kind: 'substitution',
          latex: `${fracTex(p.a)} \\cdot ${fracTex(invB)} = \\frac{${p.a.n} \\cdot ${invB.n}}{${p.a.d} \\cdot ${invB.d}}`,
          comment: `Odwracamy drugi ułamek: z $${fracTex(p.b)}$ robi się $${fracTex(invB)}$.`,
        },
        {
          kind: 'calculation',
          latex: `= ${rawFracTex(rawN, rawD)}${simplified ? ` = ${fracTex(res)}` : ''}`,
          comment: simplified ? 'Skracamy otrzymany wynik.' : 'Ułamek jest już nieskracalny.',
        },
        { kind: 'result', latex: fracTex(res) },
      ],
    };
  },
  verify(p) {
    const res = p.op === 'mul' ? mul(p.a, p.b) : div(p.a, p.b);
    return p.op === 'mul' ? eq(div(res, p.b), p.a) : eq(mul(res, p.b), p.a);
  },
});

export const spUlamkiTemplates = [ulamkiLatwe, ulamkiRozne, ulamkiMnozenieDzielenie];

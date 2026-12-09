import { defineTemplate } from '../../../engine/types';
import { frac, fracTex, type Fraction } from '../../../math/fraction';

const TOPIC = 'ss-p-trygonometria-trojkat';

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
];

type TrigFn = 'sin' | 'cos' | 'tg';

const FN_NAME: Record<TrigFn, string> = {
  sin: '\\sin\\alpha',
  cos: '\\cos\\alpha',
  tg: '\\operatorname{tg}\\alpha',
};

const FN_FORMULA: Record<TrigFn, { latex: string; comment: string }> = {
  sin: {
    latex: '\\sin\\alpha = \\frac{\\text{przyprostokątna naprzeciw } \\alpha}{\\text{przeciwprostokątna}}',
    comment: 'Sinus kąta ostrego to stosunek przyprostokątnej leżącej naprzeciw kąta do przeciwprostokątnej.',
  },
  cos: {
    latex: '\\cos\\alpha = \\frac{\\text{przyprostokątna przy } \\alpha}{\\text{przeciwprostokątna}}',
    comment: 'Cosinus kąta ostrego to stosunek przyprostokątnej leżącej przy kącie do przeciwprostokątnej.',
  },
  tg: {
    latex: '\\operatorname{tg}\\alpha = \\frac{\\text{przyprostokątna naprzeciw } \\alpha}{\\text{przyprostokątna przy } \\alpha}',
    comment: 'Tangens kąta ostrego to stosunek przyprostokątnej naprzeciw kąta do drugiej przyprostokątnej.',
  },
};

function trigValue(fn: TrigFn, adj: number, opp: number, hyp: number): Fraction {
  if (fn === 'sin') return frac(opp, hyp);
  if (fn === 'cos') return frac(adj, hyp);
  return frac(opp, adj);
}

interface TripleParams {
  adj: number;
  opp: number;
  hyp: number;
  fn: TrigFn;
}

/** 1. Odczytanie sin / cos / tg z trójkąta o danych wszystkich trzech bokach. */
const trygOdczyt = defineTemplate<TripleParams>({
  id: 'ss-tryg-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Odczytywanie sin, cos, tg z trójkąta prostokątnego',
  generateParams(rng) {
    const [a, b, c] = rng.pick(TRIPLES);
    const k = rng.int(1, 3);
    const [adj, opp] = rng.chance(0.5) ? [a * k, b * k] : [b * k, a * k];
    return { adj, opp, hyp: c * k, fn: rng.pick(['sin', 'cos', 'tg']) };
  },
  isValid(p) {
    return p.adj > 0 && p.opp > 0 && p.adj * p.adj + p.opp * p.opp === p.hyp * p.hyp;
  },
  build(p) {
    const val = trigValue(p.fn, p.adj, p.opp, p.hyp);
    const num = p.fn === 'cos' ? p.adj : p.opp;
    const den = p.fn === 'tg' ? p.adj : p.hyp;
    const simplified = val.n !== num || val.d !== den;
    const f = FN_FORMULA[p.fn];

    return {
      instruction: `Na podstawie rysunku oblicz $${FN_NAME[p.fn]}$ i podaj wynik w postaci ułamka nieskracalnego.`,
      promptLatex: '',
      figure: {
        type: 'right-triangle',
        adjacent: String(p.adj),
        opposite: String(p.opp),
        hypotenuse: String(p.hyp),
        angle: '\\alpha',
      },
      answer: { kind: 'value', latex: fracTex(val), label: `${FN_NAME[p.fn]} =` },
      steps: [
        { kind: 'formula', title: 'Definicja funkcji trygonometrycznej', latex: f.latex, comment: f.comment },
        { kind: 'substitution', latex: `${FN_NAME[p.fn]} = \\frac{${num}}{${den}}` },
        ...(simplified
          ? [
              {
                kind: 'calculation' as const,
                latex: `\\frac{${num}}{${den}} = ${fracTex(val)}`,
                comment: 'Skracamy ułamek.',
              },
            ]
          : []),
        { kind: 'result', latex: `${FN_NAME[p.fn]} = ${fracTex(val)}` },
      ],
    };
  },
  verify(p) {
    return p.adj * p.adj + p.opp * p.opp === p.hyp * p.hyp;
  },
});

interface PitagorasTrigParams extends TripleParams {
  missing: 'adj' | 'opp' | 'hyp';
}

/** 2. Brakujący bok z tw. Pitagorasa, a następnie obliczenie funkcji trygonometrycznej. */
const trygPitagoras = defineTemplate<PitagorasTrigParams>({
  id: 'ss-tryg-02',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Twierdzenie Pitagorasa + funkcja trygonometryczna',
  generateParams(rng) {
    const [a, b, c] = rng.pick(TRIPLES);
    const k = rng.int(1, 2);
    const [adj, opp] = rng.chance(0.5) ? [a * k, b * k] : [b * k, a * k];
    return {
      adj,
      opp,
      hyp: c * k,
      fn: rng.pick(['sin', 'cos', 'tg']),
      missing: rng.pick(['adj', 'opp', 'hyp']),
    };
  },
  isValid(p) {
    return p.adj > 0 && p.opp > 0 && p.adj * p.adj + p.opp * p.opp === p.hyp * p.hyp;
  },
  build(p) {
    const val = trigValue(p.fn, p.adj, p.opp, p.hyp);
    const f = FN_FORMULA[p.fn];
    const missingVal = p.missing === 'hyp' ? p.hyp : p.missing === 'adj' ? p.adj : p.opp;
    const pitagorasStep =
      p.missing === 'hyp'
        ? {
            kind: 'calculation' as const,
            latex: `x^2 = ${p.adj}^2 + ${p.opp}^2 = ${p.adj * p.adj} + ${p.opp * p.opp} = ${p.hyp * p.hyp} \\implies x = ${p.hyp}`,
            comment: 'Obliczamy przeciwprostokątną z twierdzenia Pitagorasa.',
          }
        : {
            kind: 'calculation' as const,
            latex: `x^2 = ${p.hyp}^2 - ${p.missing === 'adj' ? p.opp : p.adj}^2 = ${p.hyp * p.hyp} - ${
              (p.missing === 'adj' ? p.opp : p.adj) ** 2
            } = ${missingVal ** 2} \\implies x = ${missingVal}`,
            comment: 'Obliczamy brakującą przyprostokątną z twierdzenia Pitagorasa.',
          };

    const num = p.fn === 'cos' ? p.adj : p.opp;
    const den = p.fn === 'tg' ? p.adj : p.hyp;

    return {
      instruction: `Oblicz $${FN_NAME[p.fn]}$ w trójkącie prostokątnym przedstawionym na rysunku.`,
      promptLatex: '',
      figure: {
        type: 'right-triangle',
        adjacent: p.missing === 'adj' ? 'x' : String(p.adj),
        opposite: p.missing === 'opp' ? 'x' : String(p.opp),
        hypotenuse: p.missing === 'hyp' ? 'x' : String(p.hyp),
        angle: '\\alpha',
      },
      answer: { kind: 'value', latex: fracTex(val), label: `${FN_NAME[p.fn]} =` },
      steps: [
        {
          kind: 'formula',
          title: 'Twierdzenie Pitagorasa',
          latex: 'a^2 + b^2 = c^2',
          comment: 'Najpierw musimy wyznaczyć brakujący bok $x$.',
        },
        pitagorasStep,
        { kind: 'formula', title: 'Funkcja trygonometryczna', latex: f.latex, comment: f.comment },
        {
          kind: 'calculation',
          latex: `${FN_NAME[p.fn]} = \\frac{${num}}{${den}}${val.n !== num || val.d !== den ? ` = ${fracTex(val)}` : ''}`,
          comment: 'Podstawiamy długości boków.',
        },
        { kind: 'result', latex: `${FN_NAME[p.fn]} = ${fracTex(val)}` },
      ],
    };
  },
  verify(p) {
    return p.adj * p.adj + p.opp * p.opp === p.hyp * p.hyp;
  },
});

interface SpecialAngleParams {
  angle: 30 | 45 | 60;
  /** Jedna z przyprostokątnych lub przeciwprostokątna dobrana tak, by wynik był bez pierwiastka w mianowniku. */
  k: number;
  variant: 'find-opp-from-hyp-30' | 'find-adj-from-hyp-60' | 'find-opp-from-adj-45' | 'find-opp-from-adj-60';
}

/** 3. Kąty charakterystyczne 30°, 45°, 60° – wyznaczanie boku x. */
const trygKatySzczegolne = defineTemplate<SpecialAngleParams>({
  id: 'ss-tryg-03',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Kąty 30°, 45°, 60° w trójkącie prostokątnym',
  generateParams(rng) {
    const variant = rng.pick([
      'find-opp-from-hyp-30',
      'find-adj-from-hyp-60',
      'find-opp-from-adj-45',
      'find-opp-from-adj-60',
    ] as const);
    const angle = variant.endsWith('30') ? 30 : variant.endsWith('45') ? 45 : 60;
    const k = rng.int(2, 10);
    return { angle, k, variant };
  },
  isValid(p) {
    return p.k >= 2;
  },
  build(p) {
    if (p.variant === 'find-opp-from-hyp-30') {
      const hyp = 2 * p.k;
      return {
        instruction: 'Oblicz długość przyprostokątnej $x$.',
        promptLatex: '',
        figure: { type: 'right-triangle', adjacent: '', opposite: 'x', hypotenuse: String(hyp), angle: '30^\\circ' },
        answer: { kind: 'value', latex: String(p.k), label: 'x =' },
        steps: [
          {
            kind: 'formula',
            title: 'Sinus kąta 30°',
            latex: '\\sin 30^\\circ = \\frac{x}{c} \\quad\\text{oraz}\\quad \\sin 30^\\circ = \\frac{1}{2}',
            comment: 'Szukamy boku leżącego naprzeciw kąta $30^\\circ$, mając przeciwprostokątną.',
          },
          { kind: 'substitution', latex: `\\frac{1}{2} = \\frac{x}{${hyp}}` },
          { kind: 'calculation', latex: `x = ${hyp} \\cdot \\frac{1}{2} = ${p.k}`, comment: 'Mnożymy obie strony przez przeciwprostokątną.' },
          { kind: 'result', latex: `x = ${p.k}` },
        ],
      };
    }
    if (p.variant === 'find-adj-from-hyp-60') {
      const hyp = 2 * p.k;
      return {
        instruction: 'Oblicz długość przyprostokątnej $x$.',
        promptLatex: '',
        figure: { type: 'right-triangle', adjacent: 'x', opposite: '', hypotenuse: String(hyp), angle: '60^\\circ' },
        answer: { kind: 'value', latex: String(p.k), label: 'x =' },
        steps: [
          {
            kind: 'formula',
            title: 'Cosinus kąta 60°',
            latex: '\\cos 60^\\circ = \\frac{x}{c} \\quad\\text{oraz}\\quad \\cos 60^\\circ = \\frac{1}{2}',
            comment: 'Bok $x$ leży przy kącie $60^\\circ$, dlatego korzystamy z cosinusa.',
          },
          { kind: 'substitution', latex: `\\frac{1}{2} = \\frac{x}{${hyp}}` },
          { kind: 'calculation', latex: `x = ${hyp} \\cdot \\frac{1}{2} = ${p.k}` },
          { kind: 'result', latex: `x = ${p.k}` },
        ],
      };
    }
    if (p.variant === 'find-opp-from-adj-45') {
      return {
        instruction: 'Oblicz długość przyprostokątnej $x$.',
        promptLatex: '',
        figure: { type: 'right-triangle', adjacent: String(p.k), opposite: 'x', hypotenuse: '', angle: '45^\\circ' },
        answer: { kind: 'value', latex: String(p.k), label: 'x =' },
        steps: [
          {
            kind: 'formula',
            title: 'Tangens kąta 45°',
            latex: '\\operatorname{tg} 45^\\circ = \\frac{x}{a} \\quad\\text{oraz}\\quad \\operatorname{tg} 45^\\circ = 1',
            comment: 'Mamy dwie przyprostokątne – używamy tangensa (trójkąt jest równoramienny).',
          },
          { kind: 'substitution', latex: `1 = \\frac{x}{${p.k}}` },
          { kind: 'calculation', latex: `x = ${p.k} \\cdot 1 = ${p.k}` },
          { kind: 'result', latex: `x = ${p.k}` },
        ],
      };
    }
    // find-opp-from-adj-60
    const ans = `${p.k}\\sqrt{3}`;
    return {
      instruction: 'Oblicz długość przyprostokątnej $x$.',
      promptLatex: '',
      figure: { type: 'right-triangle', adjacent: String(p.k), opposite: 'x', hypotenuse: '', angle: '60^\\circ' },
      answer: { kind: 'value', latex: ans, label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Tangens kąta 60°',
          latex: '\\operatorname{tg} 60^\\circ = \\frac{x}{a} \\quad\\text{oraz}\\quad \\operatorname{tg} 60^\\circ = \\sqrt{3}',
          comment: 'Korzystamy ze stosunku przyprostokątnej naprzeciw kąta $60^\\circ$ do drugiej przyprostokątnej.',
        },
        { kind: 'substitution', latex: `\\sqrt{3} = \\frac{x}{${p.k}}` },
        { kind: 'calculation', latex: `x = ${ans}`, comment: `Mnożymy obie strony przez ${p.k}.` },
        { kind: 'result', latex: `x = ${ans}` },
      ],
    };
  },
  verify(p) {
    return p.k > 0;
  },
});

export const ssTrygonometriaTemplates = [trygOdczyt, trygPitagoras, trygKatySzczegolne];

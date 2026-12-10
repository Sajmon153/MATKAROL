import { defineTemplate } from '../../../engine/types';
import { linearTex, paren, signed } from '../../../math/format';
import { frac, fracTex, mul, sub } from '../../../math/fraction';

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
];

// ==================== 6B. JEDYNKA TRYGONOMETRYCZNA I ZWIĄZKI ====================

const T_TRYG2 = 'ss-p-trygonometria-tozsamosci';

const jedynkaTrygonometryczna = defineTemplate<{ opp: number; adj: number; hyp: number; ask: 'cos' | 'tg' }>({
  id: 'ss-t2-01',
  topicId: T_TRYG2,
  difficulty: 2,
  title: 'Jedynka trygonometryczna – obliczanie cos α oraz tg α dla kąta ostrego',
  generateParams(rng) {
    const [a, b, c] = rng.pick(TRIPLES);
    const [opp, adj] = rng.chance(0.5) ? [a, b] : [b, a];
    return { opp, adj, hyp: c, ask: rng.chance(0.5) ? 'cos' : 'tg' };
  },
  isValid: (p) => p.opp * p.opp + p.adj * p.adj === p.hyp * p.hyp,
  build(p) {
    const sinF = frac(p.opp, p.hyp);
    const cosF = frac(p.adj, p.hyp);
    const tgF = frac(p.opp, p.adj);
    const ans = p.ask === 'cos' ? fracTex(cosF) : fracTex(tgF);
    const askName = p.ask === 'cos' ? '\\cos\\alpha' : '\\operatorname{tg}\\alpha';

    return {
      instruction: `Kąt $\\alpha$ jest ostry oraz $\\sin\\alpha = ${fracTex(sinF)}$. Oblicz $${askName}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: ans, label: `${askName} =` },
      steps: [
        {
          kind: 'formula',
          title: 'Jedynka trygonometryczna i wzór na tangens',
          latex: '\\sin^2\\alpha + \\cos^2\\alpha = 1, \\qquad \\operatorname{tg}\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}',
          comment: 'Dla kąta ostrego wszystkie funkcje trygonometryczne są dodatnie.',
        },
        {
          kind: 'substitution',
          latex: `\\cos^2\\alpha = 1 - \\left(${fracTex(sinF)}\\right)^2 = 1 - \\frac{${p.opp * p.opp}}{${p.hyp * p.hyp}} = \\frac{${p.adj * p.adj}}{${p.hyp * p.hyp}}`,
        },
        {
          kind: 'calculation',
          latex:
            p.ask === 'cos'
              ? `\\cos\\alpha = ${fracTex(cosF)}`
              : `\\cos\\alpha = ${fracTex(cosF)} \\implies \\operatorname{tg}\\alpha = \\frac{${fracTex(sinF)}}{${fracTex(cosF)}} = ${fracTex(tgF)}`,
        },
        { kind: 'result', latex: `${askName} = ${ans}` },
      ],
    };
  },
  verify: (p) => p.opp ** 2 + p.adj ** 2 === p.hyp ** 2,
});

const wyrazenieZTangensem = defineTemplate<{ k: number; a: number; b: number; c: number; d: number }>({
  id: 'ss-t2-02',
  topicId: T_TRYG2,
  difficulty: 3,
  title: 'Wyrażenie wymierne z sin α i cos α przy danym tg α (Matura)',
  generateParams(rng) {
    const k = rng.int(2, 5);
    const a = rng.int(2, 5);
    const b = rng.int(1, 5);
    const c = rng.int(2, 4);
    const d = rng.int(1, c * k - 1);
    return { k, a, b, c, d };
  },
  isValid: (p) => p.c * p.k - p.d !== 0,
  build(p) {
    const res = frac(p.a * p.k + p.b, p.c * p.k - p.d);
    return {
      instruction: `Wiedząc, że $\\operatorname{tg}\\alpha = ${p.k}$, oblicz wartość wyrażenia:`,
      promptLatex: `\\frac{${p.a}\\sin\\alpha + ${p.b}\\cos\\alpha}{${p.c}\\sin\\alpha - ${p.d === 1 ? '' : p.d}\\cos\\alpha}`,
      answer: { kind: 'value', latex: fracTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Związek sin α z cos α',
          latex: '\\operatorname{tg}\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha} = k \\implies \\sin\\alpha = k\\cos\\alpha',
          comment: 'Podstawiamy $\\sin\\alpha = ' + p.k + '\\cos\\alpha$ (lub dzielimy licznik i mianownik przez $\\cos\\alpha$).',
        },
        {
          kind: 'substitution',
          latex: `\\frac{${p.a} \\cdot ${p.k}\\cos\\alpha + ${p.b}\\cos\\alpha}{${p.c} \\cdot ${p.k}\\cos\\alpha - ${p.d === 1 ? '' : p.d}\\cos\\alpha} = \\frac{${p.a * p.k + p.b}\\cos\\alpha}{${p.c * p.k - p.d}\\cos\\alpha}`,
        },
        {
          kind: 'calculation',
          latex: `= ${fracTex(res)}`,
          comment: 'Skracamy $\\cos\\alpha \\ne 0$.',
        },
        { kind: 'result', latex: fracTex(res) },
      ],
    };
  },
  verify: (p) => p.c * p.k !== p.d,
});

const iloczynSinCos = defineTemplate<{ num: number; den: number }>({
  id: 'ss-t2-03',
  topicId: T_TRYG2,
  difficulty: 3,
  title: 'Obliczanie sin α · cos α ze znanej sumy sin α + cos α (Matura)',
  generateParams: (rng) => {
    const pair = rng.pick([
      [7, 5], // z trójki 3,4,5: (3+4)/5 = 7/5
      [17, 13], // z 5,12,13: 17/13
      [23, 17], // z 8,15,17: 23/17
    ] as const);
    return { num: pair[0], den: pair[1] };
  },
  isValid: (p) => p.num > p.den,
  build(p) {
    const sumF = frac(p.num, p.den);
    const sqF = mul(sumF, sumF);
    const twoProd = sub(sqF, frac(1, 1));
    const prod = mul(twoProd, frac(1, 2));
    return {
      instruction: `Wiedząc, że $\\sin\\alpha + \\cos\\alpha = ${fracTex(sumF)}$, oblicz wartość iloczynu $\\sin\\alpha \\cdot \\cos\\alpha$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: fracTex(prod) },
      steps: [
        {
          kind: 'formula',
          title: 'Podniesienie obu stron do kwadratu + jedynka trygonometryczna',
          latex: '(\\sin\\alpha + \\cos\\alpha)^2 = \\sin^2\\alpha + 2\\sin\\alpha\\cos\\alpha + \\cos^2\\alpha = 1 + 2\\sin\\alpha\\cos\\alpha',
        },
        {
          kind: 'substitution',
          latex: `1 + 2\\sin\\alpha\\cos\\alpha = \\left(${fracTex(sumF)}\\right)^2 = ${fracTex(sqF)}`,
        },
        {
          kind: 'calculation',
          latex: `2\\sin\\alpha\\cos\\alpha = ${fracTex(twoProd)} \\implies \\sin\\alpha\\cos\\alpha = ${fracTex(prod)}`,
        },
        { kind: 'result', latex: fracTex(prod) },
      ],
    };
  },
  verify: (p) => p.num * p.num > p.den * p.den,
});

// ==================== 7. PLANIMETRIA ====================

const T_PLAN = 'ss-p-planimetria';

const katSrodkowyWpisany = defineTemplate<{ inscribed: number; askCentral: boolean }>({
  id: 'ss-plan-01',
  topicId: T_PLAN,
  difficulty: 1,
  title: 'Kąt środkowy i wpisany w okrąg oparty na tym samym łuku (Matura)',
  generateParams: (rng) => ({
    inscribed: rng.int(18, 78),
    askCentral: rng.chance(0.55),
  }),
  isValid: (p) => p.inscribed > 10 && 2 * p.inscribed < 180,
  build(p) {
    const central = 2 * p.inscribed;
    if (p.askCentral) {
      return {
        instruction: `Kąt wpisany w okrąg ma miarę $${p.inscribed}^\\circ$. Oblicz miarę kąta środkowego opartego na tym samym łuku.`,
        promptLatex: '',
        answer: { kind: 'value', latex: String(central), unit: '^\\circ' },
        steps: [
          {
            kind: 'formula',
            title: 'Twierdzenie o kącie środkowym i wpisanym',
            latex: '\\beta = 2\\alpha',
            comment: 'Kąt środkowy jest dwa razy większy od kąta wpisanego opartego na tym samym łuku.',
          },
          { kind: 'calculation', latex: `\\beta = 2 \\cdot ${p.inscribed}^\\circ = ${central}^\\circ` },
          { kind: 'result', latex: `${central}^\\circ` },
        ],
      };
    }

    const diff = p.inscribed;
    return {
      instruction: `Miara kąta środkowego opartego na pewnym łuku jest o $${diff}^\\circ$ większa od miary kąta wpisanego opartego na tym samym łuku. Oblicz miarę kąta środkowego.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(central), unit: '^\\circ' },
      steps: [
        {
          kind: 'formula',
          title: 'Zależność między kątem środkowym β a wpisanym α',
          latex: '\\beta = 2\\alpha \\quad\\text{oraz}\\quad \\beta - \\alpha = ' + diff + '^\\circ',
        },
        {
          kind: 'substitution',
          latex: `2\\alpha - \\alpha = ${diff}^\\circ \\implies \\alpha = ${p.inscribed}^\\circ`,
        },
        {
          kind: 'calculation',
          latex: `\\beta = 2 \\cdot ${p.inscribed}^\\circ = ${central}^\\circ`,
        },
        { kind: 'result', latex: `${central}^\\circ` },
      ],
    };
  },
  verify: (p) => 2 * p.inscribed - p.inscribed === p.inscribed,
});

const podobienstwoPol = defineTemplate<{ k: number; p1: number }>({
  id: 'ss-plan-02',
  topicId: T_PLAN,
  difficulty: 2,
  title: 'Stosunek pól trójkątów podobnych (Matura)',
  generateParams: (rng) => ({
    k: rng.int(2, 5),
    p1: rng.int(4, 18),
  }),
  isValid: (p) => p.k >= 2 && p.p1 > 0,
  build(p) {
    const p2 = p.p1 * p.k * p.k;
    return {
      instruction: `Trójkąt $T_2$ jest podobny do trójkąta $T_1$ w skali $k = ${p.k}$. Pole trójkąta $T_1$ wynosi $${p.p1}\\ \\text{cm}^2$. Oblicz pole trójkąta $T_2$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p2), unit: '\\text{cm}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Stosunek pól figur podobnych',
          latex: '\\frac{P_2}{P_1} = k^2 \\implies P_2 = k^2 \\cdot P_1',
          comment: 'Stosunek pól figur podobnych jest równy **kwadratowi** skali podobieństwa.',
        },
        {
          kind: 'substitution',
          latex: `P_2 = ${p.k}^2 \\cdot ${p.p1} = ${p.k * p.k} \\cdot ${p.p1}`,
        },
        { kind: 'calculation', latex: `P_2 = ${p2}\\ \\text{cm}^2` },
        { kind: 'result', latex: `${p2}\\ \\text{cm}^2` },
      ],
    };
  },
  verify: (p) => (p.p1 * p.k * p.k) / p.p1 === p.k * p.k,
});

const poleTrojkataSinus = defineTemplate<{ a: number; b: number; angle: 30 | 45 | 60 }>({
  id: 'ss-plan-03',
  topicId: T_PLAN,
  difficulty: 2,
  title: 'Pole trójkąta ze wzoru ½ ab sin γ (Matura)',
  generateParams: (rng) => ({
    a: rng.int(2, 7) * 2, // parzyste
    b: rng.int(2, 6) * 2, // parzyste -> ab podzielne przez 4!
    angle: rng.pick([30, 45, 60] as const),
  }),
  isValid: (p) => (p.a * p.b) % 4 === 0,
  build(p) {
    const quarter = (p.a * p.b) / 4;
    const sinTex = p.angle === 30 ? '\\frac{1}{2}' : p.angle === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}';
    const ans =
      p.angle === 30 ? String(quarter) : p.angle === 45 ? `${quarter}\\sqrt{2}` : `${quarter}\\sqrt{3}`;
    return {
      instruction: `W trójkącie dwa boki mają długości $a = ${p.a}$ oraz $b = ${p.b}$, a kąt zawarty między nimi ma miarę $${p.angle}^\\circ$. Oblicz pole tego trójkąta.`,
      promptLatex: '',
      answer: { kind: 'value', latex: ans, label: 'P =' },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na pole trójkąta z sinusem kąta',
          latex: 'P = \\frac{1}{2} a \\cdot b \\cdot \\sin\\gamma',
        },
        {
          kind: 'substitution',
          latex: `P = \\frac{1}{2} \\cdot ${p.a} \\cdot ${p.b} \\cdot \\sin ${p.angle}^\\circ = ${ (p.a * p.b) / 2 } \\cdot ${sinTex}`,
        },
        { kind: 'calculation', latex: `P = ${ans}` },
        { kind: 'result', latex: `P = ${ans}` },
      ],
    };
  },
  verify: (p) => (p.a * p.b) % 4 === 0,
});

// ==================== 8. GEOMETRIA ANALITYCZNA ====================

const T_ANAL = 'ss-p-geometria-analityczna';

const prostaProstopadla = defineTemplate<{ p: number; q: number; x0: number; y0: number }>({
  id: 'ss-anal-01',
  topicId: T_ANAL,
  difficulty: 2,
  title: 'Współczynnik kierunkowy prostej prostopadłej (Matura)',
  generateParams: (rng) => ({
    p: rng.intExcept(-5, 5, [0]),
    q: rng.pick([1, 2, 3, 4]),
    x0: 0,
    y0: rng.int(-7, 7),
  }),
  isValid: (par) => par.p !== 0 && par.q > 0,
  build(par) {
    const a1 = frac(par.p, par.q);
    const a2 = frac(-par.q, par.p);
    const a1Part = a1.d === 1 ? linearTex(a1.n, par.y0) : `${fracTex(a1)}x ${signed(par.y0)}`;
    return {
      instruction: `Wyznacz współczynnik kierunkowy $a$ prostej **prostopadłej** do prostej o równaniu $y = ${a1Part}$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [-8, 8],
        yRange: [-8, 8],
        functions: [{ kind: 'linear', a: par.p / par.q, b: par.y0 }],
      },
      answer: { kind: 'value', latex: fracTex(a2), label: 'a =' },
      steps: [
        {
          kind: 'formula',
          title: 'Warunek prostopadłości dwóch prostych',
          latex: 'a_1 \\cdot a_2 = -1 \\implies a_2 = -\\frac{1}{a_1}',
          comment: 'Współczynnik kierunkowy prostej prostopadłej jest przeciwny i odwrotny.',
        },
        {
          kind: 'substitution',
          latex: `a_1 = ${fracTex(a1)} \\implies a_2 = -\\frac{1}{${fracTex(a1)}}`,
        },
        { kind: 'calculation', latex: `a_2 = ${fracTex(a2)}` },
        { kind: 'result', latex: `a = ${fracTex(a2)}` },
      ],
    };
  },
  verify: (par) => (par.p / par.q) * (-par.q / par.p) === -1,
});

const rownanieOkregu = defineTemplate<{ a: number; b: number; r: number }>({
  id: 'ss-anal-02',
  topicId: T_ANAL,
  difficulty: 2,
  title: 'Środek i promień okręgu z jego równania (Matura)',
  generateParams: (rng) => ({
    a: rng.intExcept(-7, 7, [0]),
    b: rng.intExcept(-7, 7, [0]),
    r: rng.int(2, 11),
  }),
  isValid: (p) => p.r >= 2,
  build(p) {
    const eq = `(${linearTex(1, -p.a)})^2 + (${linearTex(1, -p.b, 'y')})^2 = ${p.r * p.r}`;
    return {
      instruction: `Odczytaj współrzędne środka $S = (a,\\ b)$ oraz promień $r$ okręgu o równaniu:`,
      promptLatex: eq,
      figure: {
        type: 'coord-plane',
        mode: 'empty',
        xRange: [-12, 12],
        yRange: [-12, 12],
        hint: 'Zaznacz środek okręgu i narysuj okrąg na pustym układzie współrzędnych.',
      },
      answer: {
        kind: 'multi',
        fields: [
          { label: 'a', latex: String(p.a) },
          { label: 'b', latex: String(p.b) },
          { label: 'r', latex: String(p.r) },
        ],
      },
      steps: [
        {
          kind: 'formula',
          title: 'Równanie kanoniczne okręgu',
          latex: '(x - a)^2 + (y - b)^2 = r^2',
          comment: 'Zwracamy uwagę na przeciwne znaki przy odczytywaniu współrzędnych środka $S = (a,\\ b)$!',
        },
        {
          kind: 'calculation',
          latex: `a = ${p.a}, \\qquad b = ${p.b}, \\qquad r = \\sqrt{${p.r * p.r}} = ${p.r}`,
        },
        { kind: 'result', latex: `S = (${p.a},\\ ${p.b}),\\quad r = ${p.r}` },
      ],
    };
  },
  verify: (p) => p.r * p.r > 0,
});

const drugiKoniecOdcinka = defineTemplate<{ xA: number; yA: number; xS: number; yS: number }>({
  id: 'ss-anal-03',
  topicId: T_ANAL,
  difficulty: 2,
  title: 'Wyznaczanie drugiego końca odcinka na podstawie środka (Matura)',
  generateParams: (rng) => ({
    xA: rng.int(-7, 7),
    yA: rng.int(-7, 7),
    xS: rng.int(-5, 5),
    yS: rng.int(-5, 5),
  }),
  isValid: (p) => p.xA !== p.xS || p.yA !== p.yS,
  build(p) {
    const xB = 2 * p.xS - p.xA;
    const yB = 2 * p.yS - p.yA;
    return {
      instruction: `Punkt $S = (${p.xS},\\ ${p.yS})$ jest środkiem odcinka $AB$, gdzie $A = (${p.xA},\\ ${p.yA})$. Oblicz współrzędne punktu $B = (x_B,\\ y_B)$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'empty',
        xRange: [Math.min(-10, p.xA - 2, xB - 2), Math.max(10, p.xA + 2, xB + 2)],
        yRange: [Math.min(-10, p.yA - 2, yB - 2), Math.max(10, p.yA + 2, yB + 2)],
        hint: `Zaznacz A(${p.xA}; ${p.yA}) oraz środek S(${p.xS}; ${p.yS}), aby znaleźć punkt B.`,
      },
      answer: {
        kind: 'multi',
        fields: [
          { label: 'x_B', latex: String(xB) },
          { label: 'y_B', latex: String(yB) },
        ],
      },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na środek odcinka przekształcony względem B',
          latex: 'x_S = \\frac{x_A + x_B}{2} \\implies x_B = 2x_S - x_A, \\qquad y_B = 2y_S - y_A',
        },
        {
          kind: 'substitution',
          latex: `x_B = 2 \\cdot ${paren(p.xS)} - ${paren(p.xA)} = ${xB}, \\qquad y_B = 2 \\cdot ${paren(p.yS)} - ${paren(p.yA)} = ${yB}`,
        },
        { kind: 'result', latex: `B = (${xB},\\ ${yB})` },
      ],
    };
  },
  verify: (p) => (p.xA + (2 * p.xS - p.xA)) / 2 === p.xS,
});

export const ssMaturaTrygPlanimetriaAnalitycznaTemplates = [
  jedynkaTrygonometryczna,
  wyrazenieZTangensem,
  iloczynSinCos,
  katSrodkowyWpisany,
  podobienstwoPol,
  poleTrojkataSinus,
  prostaProstopadla,
  rownanieOkregu,
  drugiKoniecOdcinka,
];

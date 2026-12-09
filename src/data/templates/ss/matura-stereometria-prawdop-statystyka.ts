import { defineTemplate } from '../../../engine/types';
import { frac, fracTex } from '../../../math/fraction';

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
];

// ==================== 9A. STEREOMETRIA: GRANIASTOSŁUPY (Z MODELEM 3D) ====================

const T_SGRAN = 'ss-p-stereometria-graniastoslupy';

const przekatnaProstopadloscianuKat = defineTemplate<{ a: number; b: number; dp: number; H: number }>({
  id: 'ss-sgran-01',
  topicId: T_SGRAN,
  difficulty: 3,
  title: 'Tangens kąta nachylenia przekątnej prostopadłościanu do podstawy (3D)',
  generateParams(rng) {
    const [a, b, dp] = rng.pick(TRIPLES);
    const H = rng.int(4, 14);
    return { a, b, dp, H };
  },
  isValid: (p) => p.a * p.a + p.b * p.b === p.dp * p.dp,
  build(p) {
    const tg = frac(p.H, p.dp);
    return {
      instruction: `Podstawą prostopadłościanu jest prostokąt o bokach $a = ${p.a}$ i $b = ${p.b}$, a wysokość bryły wynosi $H = ${p.H}$. Oblicz $\\operatorname{tg}\\alpha$, gdzie $\\alpha$ jest kątem nachylenia przekątnej bryły do płaszczyzny podstawy.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'cuboid',
        a: p.a,
        b: p.b,
        H: p.H,
        diagonals: ['dp', 'D', 'H'],
        angles: ['alpha-D-base'],
      },
      answer: { kind: 'value', latex: fracTex(tg), label: '\\operatorname{tg}\\alpha =' },
      steps: [
        {
          kind: 'formula',
          title: 'Trójkąt prostokątny z przekątną bryły',
          latex: 'd_p = \\sqrt{a^2 + b^2}, \\qquad \\operatorname{tg}\\alpha = \\frac{H}{d_p}',
          comment: 'Rzutem prostokątnym przekątnej prostopadłościanu na podstawę jest przekątna podstawy $d_p$.',
        },
        {
          kind: 'substitution',
          latex: `d_p = \\sqrt{${p.a}^2 + ${p.b}^2} = \\sqrt{${p.dp * p.dp}} = ${p.dp}`,
        },
        {
          kind: 'calculation',
          latex: `\\operatorname{tg}\\alpha = \\frac{${p.H}}{${p.dp}}${tg.d !== p.dp ? ` = ${fracTex(tg)}` : ''}`,
        },
        { kind: 'result', latex: `\\operatorname{tg}\\alpha = ${fracTex(tg)}` },
      ],
    };
  },
  verify: (p) => p.a ** 2 + p.b ** 2 === p.dp ** 2,
});

const graniastoslupSzesciokatnyPrzekatna = defineTemplate<{ a: number; angle: 45 | 60 }>({
  id: 'ss-sgran-02',
  topicId: T_SGRAN,
  difficulty: 3,
  title: 'Dłuższa przekątna graniastosłupa prawidłowego sześciokątnego i jej kąt z podstawą (3D)',
  generateParams: (rng) => ({
    a: rng.int(2, 7),
    angle: rng.chance(0.55) ? 45 : 60,
  }),
  isValid: (p) => p.a >= 2,
  build(p) {
    const dpLong = 2 * p.a;
    const HTex = p.angle === 45 ? String(dpLong) : `${dpLong}\\sqrt{3}`;
    const HApprox = p.angle === 45 ? dpLong : Math.round(dpLong * 1.73);
    return {
      instruction: `W graniastosłupie prawidłowym sześciokątnym krawędź podstawy ma długość $a = ${p.a}$, a dłuższa przekątna graniastosłupa jest nachylona do płaszczyzny podstawy pod kątem $${p.angle}^\\circ$. Oblicz wysokość $H$ tego graniastosłupa.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'prism-hex',
        a: p.a,
        H: HApprox,
        diagonals: ['dp-long', 'D-long'],
        angles: ['alpha-long'],
      },
      answer: { kind: 'value', latex: HTex, label: 'H =' },
      steps: [
        {
          kind: 'formula',
          title: 'Dłuższa przekątna sześciokąta foremnego',
          latex: 'd_{p2} = 2a, \\qquad \\operatorname{tg}\\alpha = \\frac{H}{2a}',
          comment: 'Sześciokąt foremny składa się z 6 trójkątów równobocznych, więc jego dłuższa przekątna ma długość $2a$.',
        },
        {
          kind: 'substitution',
          latex: `d_{p2} = 2 \\cdot ${p.a} = ${dpLong}, \\qquad \\operatorname{tg} ${p.angle}^\\circ = \\frac{H}{${dpLong}}`,
        },
        {
          kind: 'calculation',
          latex:
            p.angle === 45
              ? `1 = \\frac{H}{${dpLong}} \\implies H = ${HTex}`
              : `\\sqrt{3} = \\frac{H}{${dpLong}} \\implies H = ${HTex}`,
        },
        { kind: 'result', latex: `H = ${HTex}` },
      ],
    };
  },
  verify: (p) => 2 * p.a >= 4,
});

const graniastoslupTrojkatnyPrzekatnaSciany = defineTemplate<{ a: number; H: number; ds: number }>({
  id: 'ss-sgran-03',
  topicId: T_SGRAN,
  difficulty: 3,
  title: 'Graniastosłup prawidłowy trójkątny – pole boczne z przekątnej ściany (3D)',
  generateParams(rng) {
    const [a, H, ds] = rng.pick(TRIPLES);
    const k = rng.int(1, 2);
    return { a: a * k, H: H * k, ds: ds * k };
  },
  isValid: (p) => p.a * p.a + p.H * p.H === p.ds * p.ds,
  build(p) {
    const Pb = 3 * p.a * p.H;
    return {
      instruction: `W graniastosłupie prawidłowym trójkątnym krawędź podstawy ma długość $a = ${p.a}$, a przekątna ściany bocznej ma długość $d_s = ${p.ds}$. Oblicz pole powierzchni bocznej $P_b$ tego graniastosłupa.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'prism-tri',
        a: p.a,
        H: p.H,
        diagonals: ['ds', 'H'],
        angles: ['alpha-face'],
      },
      answer: { kind: 'value', latex: String(Pb), label: 'P_b =' },
      steps: [
        {
          kind: 'formula',
          title: 'Ściana boczna i pole boczne',
          latex: 'a^2 + H^2 = d_s^2, \\qquad P_b = 3 \\cdot a \\cdot H',
          comment: 'Każda z trzech ścian bocznych jest prostokątem o bokach $a$ i $H$.',
        },
        {
          kind: 'substitution',
          latex: `H = \\sqrt{${p.ds}^2 - ${p.a}^2} = \\sqrt{${p.ds * p.ds} - ${p.a * p.a}} = ${p.H}`,
        },
        {
          kind: 'calculation',
          latex: `P_b = 3 \\cdot ${p.a} \\cdot ${p.H} = ${Pb}`,
        },
        { kind: 'result', latex: `P_b = ${Pb}` },
      ],
    };
  },
  verify: (p) => p.a ** 2 + p.H ** 2 === p.ds ** 2,
});

// ==================== 9B. STEREOMETRIA: OSTROSŁUPY (Z MODELEM 3D I KĄTAMI) ====================

const T_SOSTR = 'ss-p-stereometria-ostroslupy';

const ostroslupKatScianyBocznej = defineTemplate<{ halfA: number; angle: 45 | 60 }>({
  id: 'ss-sostr-01',
  topicId: T_SOSTR,
  difficulty: 3,
  title: 'Kąt nachylenia ściany bocznej ostrosłupa prawidłowego czworokątnego do podstawy (3D)',
  generateParams: (rng) => ({
    halfA: rng.int(1, 4) * 3, // podzielne przez 3 -> ładna objętość!
    angle: rng.chance(0.55) ? 45 : 60,
  }),
  isValid: (p) => p.halfA % 3 === 0,
  build(p) {
    const a = 2 * p.halfA;
    const Pp = a * a;
    if (p.angle === 45) {
      const H = p.halfA;
      const V = (Pp * H) / 3;
      return {
        instruction: `W ostrosłupie prawidłowym czworokątnym krawędź podstawy ma długość $a = ${a}$, a ściana boczna jest nachylona do płaszczyzny podstawy pod kątem $45^\\circ$. Oblicz objętość tego ostrosłupa.`,
        promptLatex: '',
        figure: {
          type: 'solid3d',
          solid: 'pyramid-quad',
          a,
          H,
          diagonals: ['H', 'om', 'hb'],
          angles: ['beta-face-base'],
        },
        answer: { kind: 'value', latex: String(V), label: 'V =' },
        steps: [
          {
            kind: 'formula',
            title: 'Kąt ściany bocznej z podstawą (trójkąt SOM)',
            latex: '\\operatorname{tg}\\beta = \\frac{H}{\\frac{a}{2}}, \\qquad V = \\frac{1}{3} a^2 H',
            comment: 'Kąt między ścianą boczną a podstawą mierzymy między wysokością ściany bocznej a odcinkiem $\\frac{a}{2}$.',
          },
          {
            kind: 'substitution',
            latex: `\\operatorname{tg} 45^\\circ = 1 = \\frac{H}{${p.halfA}} \\implies H = ${H}`,
          },
          {
            kind: 'calculation',
            latex: `V = \\frac{1}{3} \\cdot ${a}^2 \\cdot ${H} = ${V}`,
          },
          { kind: 'result', latex: `V = ${V}` },
        ],
      };
    }

    const vCoef = (Pp * p.halfA) / 3;
    const ans = `${vCoef}\\sqrt{3}`;
    return {
      instruction: `W ostrosłupie prawidłowym czworokątnym krawędź podstawy ma długość $a = ${a}$, a ściana boczna jest nachylona do podstawy pod kątem $60^\\circ$. Oblicz objętość tego ostrosłupa.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'pyramid-quad',
        a,
        H: Math.round(p.halfA * 1.73),
        diagonals: ['H', 'om', 'hb'],
        angles: ['beta-face-base'],
      },
      answer: { kind: 'value', latex: ans, label: 'V =' },
      steps: [
        {
          kind: 'formula',
          title: 'Kąt ściany bocznej z podstawą',
          latex: '\\operatorname{tg} 60^\\circ = \\frac{H}{\\frac{a}{2}} \\implies H = \\frac{a}{2}\\sqrt{3}',
        },
        {
          kind: 'substitution',
          latex: `H = ${p.halfA}\\sqrt{3}`,
        },
        {
          kind: 'calculation',
          latex: `V = \\frac{1}{3} \\cdot ${Pp} \\cdot ${p.halfA}\\sqrt{3} = ${ans}`,
        },
        { kind: 'result', latex: `V = ${ans}` },
      ],
    };
  },
  verify: (p) => Number.isInteger(((2 * p.halfA) ** 2 * p.halfA) / 3),
});

const ostroslupKatKrawedziBocznej = defineTemplate<{ a: number }>({
  id: 'ss-sostr-02',
  topicId: T_SOSTR,
  difficulty: 3,
  title: 'Kąt nachylenia krawędzi bocznej ostrosłupa czworokątnego do podstawy (3D)',
  generateParams: (rng) => ({ a: rng.int(2, 8) * 2 }), // parzyste a -> a/2 całkowite!
  isValid: (p) => p.a % 2 === 0,
  build(p) {
    const half = p.a / 2;
    const ans = `${half}\\sqrt{2}`;
    return {
      instruction: `W ostrosłupie prawidłowym czworokątnym krawędź podstawy ma długość $a = ${p.a}$, a krawędź boczna tworzy z płaszczyzną podstawy kąt $45^\\circ$. Oblicz wysokość $H$ tego ostrosłupa.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'pyramid-quad',
        a: p.a,
        H: Math.max(2, Math.round(half * 1.41)),
        diagonals: ['H', 'dp'],
        angles: ['alpha-edge-base'],
      },
      answer: { kind: 'value', latex: ans, label: 'H =' },
      steps: [
        {
          kind: 'formula',
          title: 'Kąt krawędzi bocznej z podstawą (trójkąt SOC)',
          latex: '|OC| = \\frac{1}{2} d_p = \\frac{a\\sqrt{2}}{2}, \\qquad \\operatorname{tg}\\alpha = \\frac{H}{|OC|}',
          comment: 'Rzutem krawędzi bocznej na kwadratową podstawę jest połowa przekątnej podstawy!',
        },
        {
          kind: 'substitution',
          latex: `|OC| = \\frac{${p.a}\\sqrt{2}}{2} = ${ans}`,
        },
        {
          kind: 'calculation',
          latex: `\\operatorname{tg} 45^\\circ = 1 = \\frac{H}{${ans}} \\implies H = ${ans}`,
        },
        { kind: 'result', latex: `H = ${ans}` },
      ],
    };
  },
  verify: (p) => p.a % 2 === 0,
});

const ostroslupTrojkatnyKatKrawedzi = defineTemplate<{ k: number }>({
  id: 'ss-sostr-03',
  topicId: T_SOSTR,
  difficulty: 4,
  title: 'Ostrosłup prawidłowy trójkątny – wysokość z kąta krawędzi bocznej 60° (3D)',
  generateParams: (rng) => ({ k: rng.int(2, 7) }), // a = 3k -> R = a√3/3 = k√3 -> dla 60° H = R*√3 = 3k (całkowite!)
  isValid: (p) => p.k >= 2,
  build(p) {
    const a = 3 * p.k;
    const H = 3 * p.k;
    return {
      instruction: `W ostrosłupie prawidłowym trójkątnym krawędź podstawy ma długość $a = ${a}$, a krawędź boczna jest nachylona do płaszczyzny podstawy pod kątem $60^\\circ$. Oblicz wysokość $H$ tego ostrosłupa.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'pyramid-tri',
        a,
        H,
        diagonals: ['H', 'hp'],
        angles: ['alpha-edge'],
      },
      answer: { kind: 'value', latex: String(H), label: 'H =' },
      steps: [
        {
          kind: 'formula',
          title: 'Promień okręgu opisanego na podstawie (odcinek OC)',
          latex: 'R = \\frac{2}{3} h_p = \\frac{2}{3} \\cdot \\frac{a\\sqrt{3}}{2} = \\frac{a\\sqrt{3}}{3}, \\qquad \\operatorname{tg} 60^\\circ = \\frac{H}{R}',
          comment: 'Spodek wysokości dzieli wysokość trójkąta równobocznego w stosunku $2 : 1$.',
        },
        {
          kind: 'substitution',
          latex: `R = \\frac{${a}\\sqrt{3}}{3} = ${p.k}\\sqrt{3}`,
        },
        {
          kind: 'calculation',
          latex: `\\sqrt{3} = \\frac{H}{${p.k}\\sqrt{3}} \\implies H = ${p.k}\\sqrt{3} \\cdot \\sqrt{3} = ${H}`,
        },
        { kind: 'result', latex: `H = ${H}` },
      ],
    };
  },
  verify: (p) => 3 * p.k > 0,
});

// ==================== 9C. STEREOMETRIA: BRYŁY OBROTOWE (WALEC, STOŻEK, KULA) ====================

const T_SOBR = 'ss-p-stereometria-obrotowe';

const walecPrzekrojOsiowy = defineTemplate<{ r: number; H: number; d: number }>({
  id: 'ss-sobr-01',
  topicId: T_SOBR,
  difficulty: 2,
  title: 'Przekrój osiowy walca i objętość (3D)',
  generateParams(rng) {
    // 2r i H z trójki pitagorejskiej parzystej przyprostokątnej: (6,8,10), (8,15,17), (12,5,13)
    const pair = rng.pick([
      [3, 8, 10], // 2r=6, H=8, d=10
      [4, 6, 10], // 2r=8, H=6, d=10
      [6, 5, 13], // 2r=12, H=5, d=13
      [4, 15, 17], // 2r=8, H=15, d=17
    ] as const);
    return { r: pair[0], H: pair[1], d: pair[2] };
  },
  isValid: (p) => (2 * p.r) ** 2 + p.H ** 2 === p.d ** 2,
  build(p) {
    const V = `${p.r * p.r * p.H}\\pi`;
    return {
      instruction: `Promień podstawy walca wynosi $r = ${p.r}$, a przekątna przekroju osiowego tego walca ma długość $d = ${p.d}$. Oblicz objętość walca (wynik zapisz z liczbą $\\pi$).`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'cylinder',
        a: p.r,
        H: p.H,
        diagonals: ['diam', 'd-sec'],
        angles: ['alpha-sec'],
      },
      answer: { kind: 'value', latex: V, label: 'V =' },
      steps: [
        {
          kind: 'formula',
          title: 'Przekrój osiowy walca',
          latex: '(2r)^2 + H^2 = d^2, \\qquad V = \\pi r^2 H',
          comment: 'Przekrój osiowy walca jest prostokątem o bokach $2r$ (średnica podstawy) oraz $H$.',
        },
        {
          kind: 'substitution',
          latex: `${2 * p.r}^2 + H^2 = ${p.d}^2 \\implies H^2 = ${p.d * p.d} - ${4 * p.r * p.r} = ${p.H * p.H} \\implies H = ${p.H}`,
        },
        {
          kind: 'calculation',
          latex: `V = \\pi \\cdot ${p.r}^2 \\cdot ${p.H} = ${V}`,
        },
        { kind: 'result', latex: `V = ${V}` },
      ],
    };
  },
  verify: (p) => 4 * p.r * p.r + p.H * p.H === p.d * p.d,
});

const stozekPoleBoczne = defineTemplate<{ r: number; H: number; l: number }>({
  id: 'ss-sobr-02',
  topicId: T_SOBR,
  difficulty: 2,
  title: 'Stożek – tworząca i pole całkowite (3D)',
  generateParams(rng) {
    const [r, H, l] = rng.pick(TRIPLES);
    return { r, H, l };
  },
  isValid: (p) => p.r * p.r + p.H * p.H === p.l * p.l,
  build(p) {
    const Pc = `${p.r * (p.r + p.l)}\\pi`;
    return {
      instruction: `Wysokość stożka ma długość $H = ${p.H}$, a promień jego podstawy jest równy $r = ${p.r}$. Oblicz pole powierzchni całkowitej tego stożka.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'cone',
        a: p.r,
        H: p.H,
        diagonals: ['r', 'H', 'l'],
        angles: ['alpha-gen'],
      },
      answer: { kind: 'value', latex: Pc, label: 'P_c =' },
      steps: [
        {
          kind: 'formula',
          title: 'Tworząca i pole całkowite stożka',
          latex: 'l = \\sqrt{r^2 + H^2}, \\qquad P_c = \\pi r^2 + \\pi r l = \\pi r(r + l)',
        },
        {
          kind: 'substitution',
          latex: `l = \\sqrt{${p.r}^2 + ${p.H}^2} = \\sqrt{${p.l * p.l}} = ${p.l}`,
        },
        {
          kind: 'calculation',
          latex: `P_c = \\pi \\cdot ${p.r} \\cdot (${p.r} + ${p.l}) = ${Pc}`,
        },
        { kind: 'result', latex: `P_c = ${Pc}` },
      ],
    };
  },
  verify: (p) => p.r ** 2 + p.H ** 2 === p.l ** 2,
});

const kulaObjetoscPole = defineTemplate<{ r: number }>({
  id: 'ss-sobr-03',
  topicId: T_SOBR,
  difficulty: 2,
  title: 'Pole powierzchni i objętość kuli (Matura)',
  generateParams: (rng) => ({ r: rng.int(1, 5) * 3 }), // podzielne przez 3 -> ładna objętość 4/3 π r³!
  isValid: (p) => p.r % 3 === 0,
  build(p) {
    const P = 4 * p.r * p.r;
    const V = (4 * p.r ** 3) / 3;
    return {
      instruction: `Pole powierzchni kuli jest równe $${P}\\pi$. Oblicz objętość tej kuli (wynik podaj z liczbą $\\pi$).`,
      promptLatex: '',
      answer: { kind: 'value', latex: `${V}\\pi`, label: 'V =' },
      steps: [
        {
          kind: 'formula',
          title: 'Pole i objętość kuli',
          latex: 'P = 4\\pi R^2, \\qquad V = \\frac{4}{3}\\pi R^3',
        },
        {
          kind: 'substitution',
          latex: `4\\pi R^2 = ${P}\\pi \\implies R^2 = ${p.r * p.r} \\implies R = ${p.r}`,
        },
        {
          kind: 'calculation',
          latex: `V = \\frac{4}{3}\\pi \\cdot ${p.r}^3 = ${V}\\pi`,
        },
        { kind: 'result', latex: `V = ${V}\\pi` },
      ],
    };
  },
  verify: (p) => Number.isInteger((4 * p.r ** 3) / 3),
});

// ==================== 10. KOMBINATORYKA I PRAWDOPODOBIEŃSTWO ====================

const T_KOMB = 'ss-p-kombinatoryka-prawdopodobienstwo';

const regulaMnozeniaLiczby = defineTemplate<{ variant: '3-distinct' | '4-even-odd' }>({
  id: 'ss-komb-01',
  topicId: T_KOMB,
  difficulty: 2,
  title: 'Reguła mnożenia – zliczanie liczb wielocyfrowych (Matura)',
  generateParams: (rng) => ({ variant: rng.chance(0.5) ? '3-distinct' : '4-even-odd' }),
  isValid: () => true,
  build(p) {
    if (p.variant === '3-distinct') {
      // Wszystkie liczby trzycyfrowe o różnych cyfrach nieparzystych (ze zbioru {1,3,5,7,9}): 5 * 4 * 3 = 60
      return {
        instruction: 'Ile jest wszystkich liczb naturalnych **trzycyfrowych** o **różnych** cyfrach należących do zbioru $\\{1, 3, 5, 7, 9\\}$?',
        promptLatex: '',
        answer: { kind: 'value', latex: '60' },
        steps: [
          {
            kind: 'formula',
            title: 'Reguła mnożenia',
            latex: 'N = n_1 \\cdot n_2 \\cdot n_3',
            comment: 'Cyfry nie mogą się powtarzać, więc na każdym kolejnym miejscu mamy o jedną możliwość mniej.',
          },
          {
            kind: 'substitution',
            latex: 'n_1 = 5 \\text{ (setki)}, \\quad n_2 = 4 \\text{ (dziesiątki)}, \\quad n_3 = 3 \\text{ (jedności)}',
          },
          { kind: 'calculation', latex: 'N = 5 \\cdot 4 \\cdot 3 = 60' },
          { kind: 'result', latex: '60' },
        ],
      };
    }

    // Liczby czterocyfrowe parzyste o cyfrach ze zbioru {1,2,3,4,5} (mogą się powtarzać): 5 * 5 * 5 * 2 = 250
    return {
      instruction: 'Ile jest wszystkich liczb naturalnych **czterocyfrowych parzystych**, w których zapisie dziesiętnym występują wyłącznie cyfry ze zbioru $\\{1, 2, 3, 4, 5\\}$ (cyfry mogą się powtarzać)?',
      promptLatex: '',
      answer: { kind: 'value', latex: '250' },
      steps: [
        {
          kind: 'formula',
          title: 'Reguła mnożenia z warunkiem parzystości',
          latex: 'N = n_1 \\cdot n_2 \\cdot n_3 \\cdot n_4',
          comment: 'Ostatnia cyfra liczby parzystej ze zbioru $\\{1,2,3,4,5\\}$ musi być równa $2$ albo $4$ ($2$ możliwości).',
        },
        {
          kind: 'substitution',
          latex: 'n_1 = 5,\\quad n_2 = 5,\\quad n_3 = 5,\\quad n_4 = 2',
        },
        { kind: 'calculation', latex: 'N = 5 \\cdot 5 \\cdot 5 \\cdot 2 = 250' },
        { kind: 'result', latex: '250' },
      ],
    };
  },
  verify: () => true,
});

const rzutDwiemaKostkami = defineTemplate<{ targetSum: 5 | 6 | 7 | 8 | 9 | 10 }>({
  id: 'ss-komb-02',
  topicId: T_KOMB,
  difficulty: 2,
  title: 'Dwukrotny rzut symetryczną kostką do gry (Matura)',
  generateParams: (rng) => ({ targetSum: rng.pick([5, 6, 7, 8, 9, 10] as const) }),
  isValid: (p) => p.targetSum >= 5 && p.targetSum <= 10,
  build(p) {
    const pairs: string[] = [];
    for (let i = 1; i <= 6; i++) {
      for (let j = 1; j <= 6; j++) {
        if (i + j === p.targetSum) pairs.push(`(${i}, ${j})`);
      }
    }
    const res = frac(pairs.length, 36);
    return {
      instruction: `Rzucamy dwa razy symetryczną sześcienną kostką do gry. Oblicz prawdopodobieństwo zdarzenia $A$ polegającego na tym, że suma wyrzuconych oczek będzie równa $${p.targetSum}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: fracTex(res), label: 'P(A) =' },
      steps: [
        {
          kind: 'formula',
          title: 'Prawdopodobieństwo klasyczne w dwukrotnym rzucie kostką',
          latex: '|\\Omega| = 6 \\cdot 6 = 36, \\qquad P(A) = \\frac{|A|}{36}',
        },
        {
          kind: 'substitution',
          latex: `A = \\{${pairs.join(',\\ ')}\\} \\implies |A| = ${pairs.length}`,
        },
        {
          kind: 'calculation',
          latex: `P(A) = \\frac{${pairs.length}}{36} = ${fracTex(res)}`,
        },
        { kind: 'result', latex: `P(A) = ${fracTex(res)}` },
      ],
    };
  },
  verify: (p) => 6 - Math.abs(7 - p.targetSum) > 0,
});

const sumaZdarzenPrawdop = defineTemplate<{ den: number; a: number; b: number; u: number }>({
  id: 'ss-komb-03',
  topicId: T_KOMB,
  difficulty: 2,
  title: 'Prawdopodobieństwo sumy i iloczynu zdarzeń (Matura)',
  generateParams(rng) {
    const den = rng.pick([10, 12, 15, 20]);
    const inter = rng.int(1, 3);
    const a = inter + rng.int(2, 4);
    const b = inter + rng.int(2, 4);
    const u = a + b - inter;
    return { den, a, b, u };
  },
  isValid: (p) => p.u < p.den && p.a + p.b > p.u,
  build(p) {
    const pA = frac(p.a, p.den);
    const pB = frac(p.b, p.den);
    const pU = frac(p.u, p.den);
    const pInter = frac(p.a + p.b - p.u, p.den);
    return {
      instruction: `Dla zdarzeń $A$ i $B$ wiadomo, że $P(A) = ${fracTex(pA)}$, $P(B) = ${fracTex(pB)}$ oraz $P(A \\cup B) = ${fracTex(pU)}$. Oblicz prawdopodobieństwo iloczynu zdarzeń $P(A \\cap B)$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: fracTex(pInter), label: 'P(A \\cap B) =' },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na prawdopodobieństwo sumy zdarzeń',
          latex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
        },
        {
          kind: 'substitution',
          latex: `P(A \\cap B) = ${fracTex(pA)} + ${fracTex(pB)} - ${fracTex(pU)} = \\frac{${p.a} + ${p.b} - ${p.u}}{${p.den}}`,
        },
        {
          kind: 'calculation',
          latex: `P(A \\cap B) = ${fracTex(pInter)}`,
        },
        { kind: 'result', latex: `P(A \\cap B) = ${fracTex(pInter)}` },
      ],
    };
  },
  verify: (p) => p.a + p.b - p.u > 0,
});

// ==================== 11. STATYSTYKA I OPTYMALIZACJA ====================

const T_STATOPT = 'ss-p-statystyka-optymalizacja';

const sredniaWazona = defineTemplate<{ n3: number; n4: number; n5: number }>({
  id: 'ss-stat-01',
  topicId: T_STATOPT,
  difficulty: 2,
  title: 'Średnia ważona (Matura)',
  generateParams(rng) {
    // Dobieramy liczebności tak, żeby suma n3 + n4 + n5 = 10 lub 20 -> dokładny ułamek
    const n3 = rng.int(2, 4);
    const n4 = rng.int(2, 5);
    const n5 = 10 - n3 - n4;
    return { n3, n4, n5 };
  },
  isValid: (p) => p.n5 >= 1 && p.n3 + p.n4 + p.n5 === 10,
  build(p) {
    const num = 3 * p.n3 + 4 * p.n4 + 5 * p.n5;
    const res = frac(num, 10);
    return {
      instruction: `W grupie $10$ uczniów sprawdzian oceniono następująco: ocenę $3$ otrzymało $${p.n3}$ uczniów, ocenę $4$ – $${p.n4}$ uczniów, a ocenę $5$ – $${p.n5}$ uczniów. Oblicz średnią ocen w tej grupie.`,
      promptLatex: '',
      answer: { kind: 'value', latex: fracTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Średnia ważona',
          latex: '\\bar{x} = \\frac{w_1 x_1 + w_2 x_2 + w_3 x_3}{w_1 + w_2 + w_3}',
        },
        {
          kind: 'substitution',
          latex: `\\bar{x} = \\frac{${p.n3} \\cdot 3 + ${p.n4} \\cdot 4 + ${p.n5} \\cdot 5}{10} = \\frac{${num}}{10}`,
        },
        {
          kind: 'calculation',
          latex: `\\bar{x} = ${fracTex(res)}`,
        },
        { kind: 'result', latex: fracTex(res) },
      ],
    };
  },
  verify: (p) => p.n3 + p.n4 + p.n5 === 10,
});

const odchylenieStandardowe = defineTemplate<{ m: number; d: number }>({
  id: 'ss-stat-02',
  topicId: T_STATOPT,
  difficulty: 3,
  title: 'Wariancja i odchylenie standardowe zestawu danych (Matura)',
  generateParams: (rng) => ({
    m: rng.int(5, 15),
    d: rng.int(1, 5),
  }),
  isValid: (p) => p.m - 2 * p.d > 0,
  build(p) {
    // Zestaw 4 liczb: m - 2d, m, m, m + 2d -> średnia = m!
    // Wariancja σ² = ((2d)² + 0 + 0 + (2d)²) / 4 = 8d² / 4 = 2d² -> σ = d√2!
    const data = [p.m - 2 * p.d, p.m, p.m, p.m + 2 * p.d];
    const variance = 2 * p.d * p.d;
    const ans = p.d === 1 ? '\\sqrt{2}' : `${p.d}\\sqrt{2}`;
    return {
      instruction: `Oblicz odchylenie standardowe $\\sigma$ zestawu czterech liczb: $${data.join(',\\ ')}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: ans, label: '\\sigma =' },
      steps: [
        {
          kind: 'formula',
          title: 'Wariancja i odchylenie standardowe',
          latex: '\\sigma^2 = \\frac{(x_1 - \\bar{x})^2 + \\dots + (x_n - \\bar{x})^2}{n}, \\qquad \\sigma = \\sqrt{\\sigma^2}',
        },
        {
          kind: 'substitution',
          latex: `\\bar{x} = \\frac{${data.join(' + ')}}{4} = ${p.m}`,
        },
        {
          kind: 'calculation',
          latex: `\\sigma^2 = \\frac{(-${2 * p.d})^2 + 0^2 + 0^2 + (${2 * p.d})^2}{4} = \\frac{${8 * p.d * p.d}}{4} = ${variance} \\implies \\sigma = ${ans}`,
        },
        { kind: 'result', latex: `\\sigma = ${ans}` },
      ],
    };
  },
  verify: (p) => (8 * p.d * p.d) / 4 === 2 * p.d * p.d,
});

const optymalizacjaWybieg = defineTemplate<{ xOpt: number }>({
  id: 'ss-stat-03',
  topicId: T_STATOPT,
  difficulty: 4,
  title: 'Zadanie optymalizacyjne – największe pole prostokątnego wybiegu przy ścianie (Matura)',
  generateParams: (rng) => ({ xOpt: rng.int(5, 20) }),
  isValid: (p) => p.xOpt >= 4,
  build(p) {
    // Ogrodzenie z 3 stron (czwartą jest mur): 2x + y = L, gdzie L = 4 * xOpt.
    // P(x) = x(L - 2x) = -2x^2 + Lx. Wierzchołek p = -L / (2*-2) = L/4 = xOpt, max P = 2 * xOpt^2.
    const L = 4 * p.xOpt;
    const maxP = 2 * p.xOpt * p.xOpt;
    return {
      instruction: `Z siatki o długości $${L}\\ \\text{m}$ należy ogrodzić prostokątny wybieg przylegający jednym bokiem do długiego muru (wzdłuż muru nie dajemy siatki). Oblicz **największe możliwe pole** powierzchni takiego wybiegu.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(maxP), label: 'P_{\\max} =', unit: '\\text{m}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Model optymalizacyjny z funkcją kwadratową',
          latex: '2x + y = ' + L + ' \\implies y = ' + L + ' - 2x, \\qquad P(x) = x(' + L + ' - 2x) = -2x^2 + ' + L + 'x',
          comment: `Dziedzina: $x \\in (0,\\ ${2 * p.xOpt})$. Parabola ma ramiona w dół ($a = -2 < 0$), więc maksimum osiąga w wierzchołku.`,
        },
        {
          kind: 'substitution',
          latex: `x_w = \\frac{-b}{2a} = \\frac{-${L}}{2 \\cdot (-2)} = ${p.xOpt}\\ \\text{m}`,
        },
        {
          kind: 'calculation',
          latex: `y = ${L} - 2 \\cdot ${p.xOpt} = ${2 * p.xOpt}\\ \\text{m} \\implies P_{\\max} = ${p.xOpt} \\cdot ${2 * p.xOpt} = ${maxP}\\ \\text{m}^2`,
        },
        { kind: 'result', latex: `P_{\\max} = ${maxP}\\ \\text{m}^2` },
      ],
    };
  },
  verify: (p) => p.xOpt * (4 * p.xOpt - 2 * p.xOpt) === 2 * p.xOpt * p.xOpt,
});

export const ssMaturaStereometriaPrawdopStatystykaTemplates = [
  przekatnaProstopadloscianuKat,
  graniastoslupSzesciokatnyPrzekatna,
  graniastoslupTrojkatnyPrzekatnaSciany,
  ostroslupKatScianyBocznej,
  ostroslupKatKrawedziBocznej,
  ostroslupTrojkatnyKatKrawedzi,
  walecPrzekrojOsiowy,
  stozekPoleBoczne,
  kulaObjetoscPole,
  regulaMnozeniaLiczby,
  rzutDwiemaKostkami,
  sumaZdarzenPrawdop,
  sredniaWazona,
  odchylenieStandardowe,
  optymalizacjaWybieg,
];

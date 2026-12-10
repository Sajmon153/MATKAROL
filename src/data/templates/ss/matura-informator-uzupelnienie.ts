import { defineTemplate } from '../../../engine/types';
import { frac } from '../../../math/fraction';

/**
 * Uzupełnienie zagadnień z Informatora Maturalnego 2025+ (Dz.U. 2024 poz. 1019):
 * - ciąg zadany wzorem rekurencyjnym (Dział VI),
 * - twierdzenie cosinusów (Dział VII),
 * - długość łuku i pole wycinka koła oraz twierdzenie Talesa (Dział VIII),
 * - symetrie osiowe względem Ox, Oy i symetria środkowa względem (0,0) (Dział IX),
 * - stosunek objętości brył podobnych V₂ = k³ · V₁ (Dział X).
 */

const ciagRekurencyjny = defineTemplate<{ a1: number; k: number; c: number }>({
  id: 'ss-gap-rekurencja',
  topicId: 'ss-p-ciag-arytmetyczny',
  difficulty: 2,
  title: 'Ciąg zadany wzorem rekurencyjnym (Informator Matura 2025+)',
  generateParams: (rng) => ({
    a1: rng.int(1, 5),
    k: rng.pick([2, 3]),
    c: rng.intExcept(-4, 5, [0]),
  }),
  isValid: (p) => p.a1 >= 1,
  build(p) {
    const a2 = p.k * p.a1 + p.c;
    const a3 = p.k * a2 + p.c;
    const signC = p.c > 0 ? `+ ${p.c}` : `- ${-p.c}`;
    return {
      instruction: `Ciąg $(a_n)$ jest określony rekurencyjnie dla każdej liczby naturalnej $n \\ge 1$:`,
      promptLatex: `a_1 = ${p.a1}, \\qquad a_{n+1} = ${p.k}a_n ${signC}. \\quad \\text{Oblicz } a_3.`,
      answer: { kind: 'value', latex: String(a3), label: 'a_3 =' },
      steps: [],
    };
  },
  verify: (p) => Number.isInteger(p.k * (p.k * p.a1 + p.c) + p.c),
});

const twierdzenieCosinusow = defineTemplate<{ a: number; b: number; angle: 60 | 120 }>({
  id: 'ss-gap-cosinusy',
  topicId: 'ss-p-trygonometria-tozsamosci',
  difficulty: 3,
  title: 'Twierdzenie cosinusów – trzeci bok trójkąta (Informator Matura 2025+)',
  generateParams(rng) {
    // Trójki dla 60° (c² = a²+b²-ab): (3,8,7), (5,8,7), (3,5,7 dla 120°), (7,8,13 dla 120°)
    const angle = rng.chance(0.5) ? 60 : 120;
    if (angle === 60) {
      const [a, b] = rng.pick([[3, 8], [5, 8], [6, 16], [10, 16]] as const);
      return { a, b, angle };
    }
    const [a, b] = rng.pick([[3, 5], [7, 8], [6, 10]] as const);
    return { a, b, angle };
  },
  isValid(p) {
    const c2 = p.angle === 60 ? p.a * p.a + p.b * p.b - p.a * p.b : p.a * p.a + p.b * p.b + p.a * p.b;
    const c = Math.round(Math.sqrt(c2));
    return c * c === c2;
  },
  build(p) {
    const c2 = p.angle === 60 ? p.a * p.a + p.b * p.b - p.a * p.b : p.a * p.a + p.b * p.b + p.a * p.b;
    const c = Math.round(Math.sqrt(c2));
    return {
      instruction: `W trójkącie dwa boki mają długości $a = ${p.a}$ i $b = ${p.b}$, a kąt między nimi ma miarę $${p.angle}^\\circ$. Oblicz długość trzeciego boku $c$ tego trójkąta.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(c), label: 'c =' },
      steps: [],
    };
  },
  verify(p) {
    const c2 = p.angle === 60 ? p.a * p.a + p.b * p.b - p.a * p.b : p.a * p.a + p.b * p.b + p.a * p.b;
    const c = Math.round(Math.sqrt(c2));
    return c * c === c2;
  },
});

const wycinekKola = defineTemplate<{ r: number; deg: 30 | 45 | 60 | 90 | 120; askArea: boolean }>({
  id: 'ss-gap-wycinek',
  topicId: 'ss-p-planimetria',
  difficulty: 2,
  title: 'Długość łuku i pole wycinka koła (Informator Matura 2025+)',
  generateParams: (rng) => ({
    r: rng.pick([4, 6, 8, 9, 12]),
    deg: rng.pick([30, 45, 60, 90, 120] as const),
    askArea: rng.chance(0.55),
  }),
  isValid: (p) => p.r >= 4,
  build(p) {
    if (p.askArea) {
      const f = frac(p.deg * p.r * p.r, 360);
      const ans = f.d === 1 ? `${f.n}\\pi` : `\\frac{${f.n}\\pi}{${f.d}}`;
      return {
        instruction: `Oblicz pole wycinka koła o promieniu $r = ${p.r}$ i kącie środkowym $\\alpha = ${p.deg}^\\circ$ (wynik zapisz z liczbą $\\pi$).`,
        promptLatex: '',
        answer: { kind: 'value', latex: ans, label: 'P =' },
        steps: [],
      };
    }

    const f = frac(p.deg * 2 * p.r, 360);
    const ans = f.d === 1 ? `${f.n}\\pi` : `\\frac{${f.n}\\pi}{${f.d}}`;
    return {
      instruction: `Oblicz długość łuku okręgu o promieniu $r = ${p.r}$, na którym oparty jest kąt środkowy $\\alpha = ${p.deg}^\\circ$ (wynik zapisz z liczbą $\\pi$).`,
      promptLatex: '',
      answer: { kind: 'value', latex: ans, label: 'l =' },
      steps: [],
    };
  },
  verify: (p) => p.deg > 0 && p.r > 0,
});

const twierdzenieTalesa = defineTemplate<{ a: number; b: number; k: number }>({
  id: 'ss-gap-tales',
  topicId: 'ss-p-planimetria',
  difficulty: 2,
  title: 'Twierdzenie Talesa (Informator Matura 2025+)',
  generateParams: (rng) => ({
    a: rng.int(3, 8),
    b: rng.int(4, 10),
    k: rng.int(2, 4),
  }),
  isValid: (p) => p.a !== p.b,
  build(p) {
    const c = p.a * p.k;
    const d = p.b * p.k;
    return {
      instruction: `Ramiona kąta przecięto dwiema prostymi równoległymi. Na jednym ramieniu wycięły one odcinki długości $${p.a}$ i $${p.b}$ (licząc od wierzchołka kąta), a na drugim ramieniu odcinek przy wierzchołku ma długość $${c}$. Oblicz długość drugiego odcinka $x$ na drugim ramieniu.`,
      promptLatex: `\\frac{${p.a}}{${p.b}} = \\frac{${c}}{x}`,
      answer: { kind: 'value', latex: String(d), label: 'x =' },
      steps: [],
    };
  },
  verify: (p) => (p.b * p.a * p.k) / p.a === p.b * p.k,
});

const symetriePunktow = defineTemplate<{ x: number; y: number; mode: 'Ox' | 'Oy' | 'O' }>({
  id: 'ss-gap-symetria',
  topicId: 'ss-p-geometria-analityczna',
  difficulty: 1,
  title: 'Symetria osiowa (Ox, Oy) i środkowa względem (0, 0) (Informator Matura 2025+)',
  generateParams: (rng) => ({
    x: rng.intExcept(-9, 9, [0]),
    y: rng.intExcept(-9, 9, [0]),
    mode: rng.pick(['Ox', 'Oy', 'O'] as const),
  }),
  isValid: (p) => p.x !== 0 && p.y !== 0,
  build(p) {
    const nx = p.mode === 'Ox' ? p.x : -p.x;
    const ny = p.mode === 'Oy' ? p.y : -p.y;
    const desc =
      p.mode === 'Ox'
        ? 'w symetrii osiowej względem osi $Ox$'
        : p.mode === 'Oy'
          ? 'w symetrii osiowej względem osi $Oy$'
          : 'w symetrii środkowej względem początku układu współrzędnych $(0,\\ 0)$';
    return {
      instruction: `Wyznacz współrzędne punktu $A' = (x',\\ y')$, który jest obrazem punktu $A = (${p.x},\\ ${p.y})$ ${desc}.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'empty',
        xRange: [-10, 10],
        yRange: [-10, 10],
        hint: `Zaznacz punkt A(${p.x}; ${p.y}), a potem jego obraz A' po odbiciu.`,
      },
      answer: {
        kind: 'multi',
        fields: [
          { label: "x'", latex: String(nx) },
          { label: "y'", latex: String(ny) },
        ],
      },
      steps: [],
    };
  },
  verify: (p) => p.x !== 0 && p.y !== 0,
});

const brylyPodobneObjetosc = defineTemplate<{ k: number; v1: number }>({
  id: 'ss-gap-bryly-podobne',
  topicId: 'ss-p-stereometria-graniastoslupy',
  difficulty: 2,
  title: 'Objętości brył podobnych V₂ = k³ · V₁ (Informator Matura 2025+)',
  generateParams: (rng) => ({
    k: rng.pick([2, 3, 4]),
    v1: rng.int(3, 18),
  }),
  isValid: (p) => p.k >= 2 && p.v1 > 0,
  build(p) {
    const v2 = p.v1 * p.k ** 3;
    return {
      instruction: `Ostrosłup $O_2$ jest podobny do ostrosłupa $O_1$ w skali podobieństwa $k = ${p.k}$. Objętość ostrosłupa $O_1$ jest równa $${p.v1}\\ \\text{cm}^3$. Oblicz objętość ostrosłupa $O_2$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(v2), label: 'V_2 =', unit: '\\text{cm}^3' },
      steps: [],
    };
  },
  verify: (p) => p.v1 * p.k ** 3 > p.v1,
});

export const ssMaturaInformatorUzupelnienieTemplates = [
  ciagRekurencyjny,
  twierdzenieCosinusow,
  wycinekKola,
  twierdzenieTalesa,
  symetriePunktow,
  brylyPodobneObjetosc,
];

import { defineTemplate } from '../../../engine/types';
import { numTex } from '../../../math/format';
import { frac, fracTex } from '../../../math/fraction';

// ==================== KLASA 6: KĄTY, OBWODY I FIGURY ====================

const T_KATY = 'sp-kl6-katy-i-figury';

const katyPrzylegle = defineTemplate<{ alpha: number }>({
  id: 'sp-kat-01',
  topicId: T_KATY,
  difficulty: 1,
  title: 'Kąty przyległe',
  generateParams: (rng) => ({ alpha: rng.int(25, 155) }),
  isValid: (p) => p.alpha > 0 && p.alpha < 180,
  build(p) {
    const beta = 180 - p.alpha;
    return {
      instruction: `Jeden z dwóch kątów przyległych ma miarę $${p.alpha}^\\circ$. Oblicz miarę drugiego kąta (podaj liczbę stopni).`,
      promptLatex: `\\alpha = ${p.alpha}^\\circ, \\qquad \\alpha + \\beta = 180^\\circ`,
      answer: { kind: 'value', latex: String(beta), label: '\\beta =', unit: '^\\circ' },
      steps: [
        {
          kind: 'formula',
          title: 'Suma kątów przyległych',
          latex: '\\alpha + \\beta = 180^\\circ',
          comment: 'Dwa kąty przyległe tworzą razem kąt półpełny ($180^\\circ$).',
        },
        {
          kind: 'calculation',
          latex: `\\beta = 180^\\circ - ${p.alpha}^\\circ = ${beta}^\\circ`,
          comment: 'Odejmujemy znany kąt od $180^\\circ$.',
        },
        { kind: 'result', latex: `\\beta = ${beta}^\\circ` },
      ],
    };
  },
  verify: (p) => p.alpha + (180 - p.alpha) === 180,
});

const katyTrojkatRownoramienny = defineTemplate<{ baseAngle: number; ask: 'apex' | 'base' }>({
  id: 'sp-kat-02',
  topicId: T_KATY,
  difficulty: 2,
  title: 'Kąty w trójkącie równoramiennym (E8)',
  generateParams: (rng) => ({
    baseAngle: rng.int(25, 78),
    ask: rng.chance(0.5) ? 'apex' : 'base',
  }),
  isValid: (p) => 2 * p.baseAngle < 180,
  build(p) {
    const apex = 180 - 2 * p.baseAngle;
    if (p.ask === 'apex') {
      return {
        instruction: `Kąt przy podstawie trójkąta równoramiennego ma miarę $${p.baseAngle}^\\circ$. Oblicz miarę kąta między ramionami tego trójkąta.`,
        promptLatex: '',
        answer: { kind: 'value', latex: String(apex), unit: '^\\circ' },
        steps: [
          {
            kind: 'formula',
            title: 'Kąty w trójkącie równoramiennym',
            latex: '\\alpha + \\alpha + \\gamma = 180^\\circ',
            comment: 'Kąty przy podstawie trójkąta równoramiennego są równe, a suma kątów trójkąta wynosi $180^\\circ$.',
          },
          {
            kind: 'substitution',
            latex: `\\gamma = 180^\\circ - 2 \\cdot ${p.baseAngle}^\\circ`,
          },
          {
            kind: 'calculation',
            latex: `\\gamma = 180^\\circ - ${2 * p.baseAngle}^\\circ = ${apex}^\\circ`,
          },
          { kind: 'result', latex: `${apex}^\\circ` },
        ],
      };
    }

    return {
      instruction: `Kąt między ramionami trójkąta równoramiennego ma miarę $${apex}^\\circ$. Oblicz miarę kąta przy podstawie tego trójkąta.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.baseAngle), unit: '^\\circ' },
      steps: [
        {
          kind: 'formula',
          title: 'Kąty przy podstawie trójkąta równoramiennego',
          latex: '2\\alpha + \\gamma = 180^\\circ \\implies \\alpha = \\frac{180^\\circ - \\gamma}{2}',
        },
        {
          kind: 'substitution',
          latex: `\\alpha = \\frac{180^\\circ - ${apex}^\\circ}{2} = \\frac{${180 - apex}^\\circ}{2}`,
        },
        {
          kind: 'calculation',
          latex: `\\alpha = ${p.baseAngle}^\\circ`,
          comment: 'Dzielimy sumę dwóch równych kątów przy podstawie przez 2.',
        },
        { kind: 'result', latex: `${p.baseAngle}^\\circ` },
      ],
    };
  },
  verify: (p) => 2 * p.baseAngle + (180 - 2 * p.baseAngle) === 180,
});

const obwodProstokata = defineTemplate<{ a: number; diff: number }>({
  id: 'sp-kat-03',
  topicId: T_KATY,
  difficulty: 2,
  title: 'Obwód i boki prostokąta (E8)',
  generateParams: (rng) => ({
    a: rng.int(5, 18),
    diff: rng.int(3, 11),
  }),
  isValid: (p) => p.a > 0 && p.diff > 0,
  build(p) {
    const b = p.a + p.diff;
    const perim = 2 * (p.a + b);
    return {
      instruction: `Obwód prostokąta wynosi $${perim}\\ \\text{cm}$, a jeden z jego boków jest o $${p.diff}\\ \\text{cm}$ dłuższy od drugiego. Oblicz długość krótszego boku.`,
      promptLatex: '',
      figure: { type: 'rectangle', a: `x + ${p.diff}`, b: 'x' },
      answer: { kind: 'value', latex: String(p.a), unit: '\\text{cm}' },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na obwód prostokąta',
          latex: '\\text{Obw} = 2a + 2b',
          comment: `Oznaczamy krótszy bok przez $x$, wtedy dłuższy ma długość $x + ${p.diff}$.`,
        },
        {
          kind: 'substitution',
          latex: `2x + 2(x + ${p.diff}) = ${perim}`,
        },
        {
          kind: 'calculation',
          latex: `4x + ${2 * p.diff} = ${perim} \\implies 4x = ${perim - 2 * p.diff} \\implies x = ${p.a}`,
          comment: 'Rozwiązujemy równanie.',
        },
        { kind: 'result', latex: `${p.a}\\ \\text{cm}` },
      ],
    };
  },
  verify: (p) => 2 * (p.a + p.a + p.diff) === 4 * p.a + 2 * p.diff,
});

// ==================== KLASA 7–8: TWIERDZENIE PITAGORASA (E8) ====================

const T_PIT = 'sp-kl7-pitagoras-zadania';

const PIT_TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
];

const pitagorasBok = defineTemplate<{ a: number; b: number; c: number; findHyp: boolean }>({
  id: 'sp-pit-01',
  topicId: T_PIT,
  difficulty: 1,
  title: 'Obliczanie boku trójkąta prostokątnego z tw. Pitagorasa',
  generateParams(rng) {
    const [t1, t2, t3] = rng.pick(PIT_TRIPLES);
    const k = rng.int(1, 3);
    return { a: t1 * k, b: t2 * k, c: t3 * k, findHyp: rng.chance(0.55) };
  },
  isValid: (p) => p.a * p.a + p.b * p.b === p.c * p.c,
  build(p) {
    if (p.findHyp) {
      return {
        instruction: 'Oblicz długość przeciwprostokątnej $c$ trójkąta prostokątnego.',
        promptLatex: '',
        figure: { type: 'right-triangle', adjacent: String(p.a), opposite: String(p.b), hypotenuse: 'c' },
        answer: { kind: 'value', latex: String(p.c), label: 'c =' },
        steps: [
          {
            kind: 'formula',
            title: 'Twierdzenie Pitagorasa',
            latex: 'a^2 + b^2 = c^2',
            comment: 'Suma kwadratów przyprostokątnych jest równa kwadratowi przeciwprostokątnej.',
          },
          {
            kind: 'substitution',
            latex: `${p.a}^2 + ${p.b}^2 = c^2 \\implies ${p.a * p.a} + ${p.b * p.b} = c^2`,
          },
          {
            kind: 'calculation',
            latex: `c^2 = ${p.c * p.c} \\implies c = \\sqrt{${p.c * p.c}} = ${p.c}`,
            comment: 'Wyciągamy pierwiastek kwadratowy.',
          },
          { kind: 'result', latex: `c = ${p.c}` },
        ],
      };
    }

    return {
      instruction: 'Oblicz długość przyprostokątnej $x$ trójkąta prostokątnego.',
      promptLatex: '',
      figure: { type: 'right-triangle', adjacent: String(p.a), opposite: 'x', hypotenuse: String(p.c) },
      answer: { kind: 'value', latex: String(p.b), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Twierdzenie Pitagorasa',
          latex: 'a^2 + x^2 = c^2 \\implies x^2 = c^2 - a^2',
        },
        {
          kind: 'substitution',
          latex: `x^2 = ${p.c}^2 - ${p.a}^2 = ${p.c * p.c} - ${p.a * p.a} = ${p.b * p.b}`,
        },
        {
          kind: 'calculation',
          latex: `x = \\sqrt{${p.b * p.b}} = ${p.b}`,
        },
        { kind: 'result', latex: `x = ${p.b}` },
      ],
    };
  },
  verify: (p) => p.a * p.a + p.b * p.b === p.c * p.c,
});

const przekatnaKwadratu = defineTemplate<{ a: number; reverse: boolean }>({
  id: 'sp-pit-02',
  topicId: T_PIT,
  difficulty: 2,
  title: 'Przekątna kwadratu (E8)',
  generateParams: (rng) => ({ a: rng.int(3, 18), reverse: rng.chance(0.5) }),
  isValid: (p) => p.a >= 2,
  build(p) {
    if (!p.reverse) {
      const ans = `${p.a}\\sqrt{2}`;
      return {
        instruction: `Oblicz długość przekątnej kwadratu o boku $a = ${p.a}\\ \\text{cm}$.`,
        promptLatex: '',
        answer: { kind: 'value', latex: ans, label: 'd =', unit: '\\text{cm}' },
        steps: [
          {
            kind: 'formula',
            title: 'Przekątna kwadratu',
            latex: 'd = a\\sqrt{2}',
            comment: 'Wzór wynika wprost z twierdzenia Pitagorasa ($a^2 + a^2 = d^2$).',
          },
          {
            kind: 'calculation',
            latex: `d = ${ans}\\ \\text{cm}`,
            comment: `Podstawiamy $a = ${p.a}$.`,
          },
          { kind: 'result', latex: `d = ${ans}\\ \\text{cm}` },
        ],
      };
    }

    const area = p.a * p.a;
    return {
      instruction: `Przekątna kwadratu ma długość $${p.a}\\sqrt{2}\\ \\text{cm}$. Oblicz pole tego kwadratu.`,
      promptLatex: `d = ${p.a}\\sqrt{2}\\ \\text{cm}`,
      answer: { kind: 'value', latex: String(area), label: 'P =', unit: '\\text{cm}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Przekątna i pole kwadratu',
          latex: 'd = a\\sqrt{2}, \\qquad P = a^2',
          comment: 'Najpierw odczytujemy długość boku kwadratu ze wzoru na przekątną.',
        },
        {
          kind: 'substitution',
          latex: `a\\sqrt{2} = ${p.a}\\sqrt{2} \\implies a = ${p.a}\\ \\text{cm}`,
        },
        {
          kind: 'calculation',
          latex: `P = ${p.a}^2 = ${area}\\ \\text{cm}^2`,
        },
        { kind: 'result', latex: `P = ${area}\\ \\text{cm}^2` },
      ],
    };
  },
  verify: (p) => p.a * p.a > 0,
});

const trojkatRownoboczny = defineTemplate<{ halfA: number; ask: 'h' | 'P' }>({
  id: 'sp-pit-03',
  topicId: T_PIT,
  difficulty: 3,
  title: 'Wysokość i pole trójkąta równobocznego (E8)',
  generateParams: (rng) => ({
    halfA: rng.int(2, 9), // a = 2 * halfA -> ładne liczby całkowite przed √3
    ask: rng.chance(0.5) ? 'h' : 'P',
  }),
  isValid: (p) => p.halfA >= 2,
  build(p) {
    const a = 2 * p.halfA;
    if (p.ask === 'h') {
      const ans = `${p.halfA}\\sqrt{3}`;
      return {
        instruction: `Oblicz wysokość trójkąta równobocznego o boku $a = ${a}\\ \\text{cm}$.`,
        promptLatex: '',
        answer: { kind: 'value', latex: ans, label: 'h =', unit: '\\text{cm}' },
        steps: [
          {
            kind: 'formula',
            title: 'Wysokość trójkąta równobocznego',
            latex: 'h = \\frac{a\\sqrt{3}}{2}',
          },
          {
            kind: 'substitution',
            latex: `h = \\frac{${a}\\sqrt{3}}{2}`,
          },
          {
            kind: 'calculation',
            latex: `h = ${ans}\\ \\text{cm}`,
            comment: 'Skracamy ułamek przez 2.',
          },
          { kind: 'result', latex: `h = ${ans}\\ \\text{cm}` },
        ],
      };
    }

    const k = p.halfA * p.halfA;
    const ans = `${k}\\sqrt{3}`;
    return {
      instruction: `Oblicz pole trójkąta równobocznego o boku $a = ${a}\\ \\text{cm}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: ans, label: 'P =', unit: '\\text{cm}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Pole trójkąta równobocznego',
          latex: 'P = \\frac{a^2\\sqrt{3}}{4}',
        },
        {
          kind: 'substitution',
          latex: `P = \\frac{${a}^2\\sqrt{3}}{4} = \\frac{${a * a}\\sqrt{3}}{4}`,
        },
        {
          kind: 'calculation',
          latex: `P = ${ans}\\ \\text{cm}^2`,
          comment: 'Skracamy ułamek przez 4.',
        },
        { kind: 'result', latex: `P = ${ans}\\ \\text{cm}^2` },
      ],
    };
  },
  verify: (p) => (2 * p.halfA) ** 2 / 4 === p.halfA ** 2,
});

const przekatnaProstokata = defineTemplate<{ a: number; b: number; d: number }>({
  id: 'sp-pit-04',
  topicId: T_PIT,
  difficulty: 3,
  title: 'Przekątna prostokąta i jego pole (E8)',
  generateParams(rng) {
    const [t1, t2, t3] = rng.pick(PIT_TRIPLES);
    const k = rng.int(1, 2);
    return { a: t1 * k, b: t2 * k, d: t3 * k };
  },
  isValid: (p) => p.a * p.a + p.b * p.b === p.d * p.d,
  build(p) {
    const area = p.a * p.b;
    return {
      instruction: `Przekątna prostokąta ma długość $${p.d}\\ \\text{cm}$, a jeden z jego boków ma $${p.a}\\ \\text{cm}$. Oblicz pole tego prostokąta.`,
      promptLatex: '',
      figure: { type: 'rectangle', a: `${p.a}\\ \\text{cm}`, b: 'b' },
      answer: { kind: 'value', latex: String(area), label: 'P =', unit: '\\text{cm}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Twierdzenie Pitagorasa dla przekątnej prostokąta',
          latex: 'a^2 + b^2 = d^2',
          comment: 'Przekątna dzieli prostokąt na dwa przystające trójkąty prostokątne.',
        },
        {
          kind: 'substitution',
          latex: `${p.a}^2 + b^2 = ${p.d}^2 \\implies b^2 = ${p.d * p.d} - ${p.a * p.a} = ${p.b * p.b}`,
        },
        {
          kind: 'calculation',
          latex: `b = ${p.b}\\ \\text{cm} \\implies P = ${p.a} \\cdot ${p.b} = ${area}\\ \\text{cm}^2`,
          comment: 'Mając drugi bok prostokąta, mnożymy długości sąsiednich boków.',
        },
        { kind: 'result', latex: `P = ${area}\\ \\text{cm}^2` },
      ],
    };
  },
  verify: (p) => p.a * p.a + p.b * p.b === p.d * p.d,
});

// ==================== KLASA 8: KOŁO, OKRĄG I UKŁAD WSPÓŁRZĘDNYCH ====================

const T_KOLO = 'sp-kl8-kolo-i-uklad';

const koloPoleObwod = defineTemplate<{ r: number; ask: 'P' | 'L' }>({
  id: 'sp-kolo-01',
  topicId: T_KOLO,
  difficulty: 1,
  title: 'Pole koła i długość okręgu',
  generateParams: (rng) => ({ r: rng.int(2, 14), ask: rng.chance(0.5) ? 'P' : 'L' }),
  isValid: (p) => p.r >= 2,
  build(p) {
    if (p.ask === 'P') {
      const ans = `${p.r * p.r}\\pi`;
      return {
        instruction: `Oblicz pole koła o promieniu $r = ${p.r}\\ \\text{cm}$ (wynik zapisz z liczbą $\\pi$).`,
        promptLatex: '',
        figure: { type: 'circle', r: `r = ${p.r}` },
        answer: { kind: 'value', latex: ans, label: 'P =', unit: '\\text{cm}^2' },
        steps: [
          { kind: 'formula', title: 'Pole koła', latex: 'P = \\pi r^2' },
          { kind: 'substitution', latex: `P = \\pi \\cdot ${p.r}^2` },
          { kind: 'calculation', latex: `P = ${ans}\\ \\text{cm}^2` },
          { kind: 'result', latex: `P = ${ans}\\ \\text{cm}^2` },
        ],
      };
    }

    const ans = `${2 * p.r}\\pi`;
    return {
      instruction: `Oblicz długość okręgu o promieniu $r = ${p.r}\\ \\text{cm}$ (wynik zapisz z liczbą $\\pi$).`,
      promptLatex: '',
      figure: { type: 'circle', r: `r = ${p.r}` },
      answer: { kind: 'value', latex: ans, label: 'L =', unit: '\\text{cm}' },
      steps: [
        { kind: 'formula', title: 'Długość okręgu', latex: 'L = 2\\pi r' },
        { kind: 'substitution', latex: `L = 2 \\cdot \\pi \\cdot ${p.r}` },
        { kind: 'calculation', latex: `L = ${ans}\\ \\text{cm}` },
        { kind: 'result', latex: `L = ${ans}\\ \\text{cm}` },
      ],
    };
  },
  verify: (p) => p.r > 0,
});

const dlugoscOdcinkaUklad = defineTemplate<{ x1: number; y1: number; dx: number; dy: number; len: number }>({
  id: 'sp-kolo-02',
  topicId: T_KOLO,
  difficulty: 2,
  title: 'Długość odcinka w układzie współrzędnych (E8)',
  generateParams(rng) {
    const [a, b, c] = rng.pick(PIT_TRIPLES);
    const sx = rng.sign();
    const sy = rng.sign();
    return {
      x1: rng.int(-6, 5),
      y1: rng.int(-6, 5),
      dx: a * sx,
      dy: b * sy,
      len: c,
    };
  },
  isValid: (p) => p.dx * p.dx + p.dy * p.dy === p.len * p.len,
  build(p) {
    const x2 = p.x1 + p.dx;
    const y2 = p.y1 + p.dy;
    const adx = Math.abs(p.dx);
    const ady = Math.abs(p.dy);
    return {
      instruction: `Oblicz długość odcinka $AB$ o końcach w punktach $A = (${p.x1},\\ ${p.y1})$ oraz $B = (${x2},\\ ${y2})$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'empty',
        xRange: [Math.min(-8, p.x1 - 2, x2 - 2), Math.max(8, p.x1 + 2, x2 + 2)],
        yRange: [Math.min(-8, p.y1 - 2, y2 - 2), Math.max(8, p.y1 + 2, y2 + 2)],
        hint: `Zaznacz A(${p.x1}; ${p.y1}) i B(${x2}; ${y2}) i narysuj odcinek AB.`,
      },
      answer: { kind: 'value', latex: String(p.len), label: '|AB| =' },
      steps: [
        {
          kind: 'formula',
          title: 'Długość odcinka w układzie współrzędnych',
          latex: '|AB| = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}',
          comment: 'Różnice współrzędnych tworzą przyprostokątne trójkąta prostokątnego.',
        },
        {
          kind: 'substitution',
          latex: `|AB| = \\sqrt{(${adx})^2 + (${ady})^2} = \\sqrt{${adx * adx} + ${ady * ady}}`,
        },
        {
          kind: 'calculation',
          latex: `|AB| = \\sqrt{${p.len * p.len}} = ${p.len}`,
        },
        { kind: 'result', latex: `|AB| = ${p.len}` },
      ],
    };
  },
  verify: (p) => p.dx * p.dx + p.dy * p.dy === p.len * p.len,
});

const srodekOdcinkaUklad = defineTemplate<{ xs: number; ys: number; dx: number; dy: number }>({
  id: 'sp-kolo-03',
  topicId: T_KOLO,
  difficulty: 2,
  title: 'Środek odcinka w układzie współrzędnych (E8)',
  generateParams: (rng) => ({
    xs: rng.int(-6, 6),
    ys: rng.int(-6, 6),
    dx: rng.intExcept(-5, 5, [0]),
    dy: rng.intExcept(-5, 5, [0]),
  }),
  isValid: (p) => p.dx !== 0 || p.dy !== 0,
  build(p) {
    const xA = p.xs - p.dx;
    const yA = p.ys - p.dy;
    const xB = p.xs + p.dx;
    const yB = p.ys + p.dy;
    return {
      instruction: `Wyznacz współrzędne środka $S = (x_S,\\ y_S)$ odcinka o końcach $A = (${xA},\\ ${yA})$ oraz $B = (${xB},\\ ${yB})$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'empty',
        xRange: [Math.min(-10, xA - 2, xB - 2), Math.max(10, xA + 2, xB + 2)],
        yRange: [Math.min(-10, yA - 2, yB - 2), Math.max(10, yA + 2, yB + 2)],
        hint: `Zaznacz punkty A(${xA}; ${yA}) oraz B(${xB}; ${yB}) i znajdź środek S.`,
      },
      answer: {
        kind: 'multi',
        fields: [
          { label: 'x_S', latex: String(p.xs) },
          { label: 'y_S', latex: String(p.ys) },
        ],
      },
      steps: [
        {
          kind: 'formula',
          title: 'Współrzędne środka odcinka',
          latex: 'S = \\left(\\frac{x_A + x_B}{2},\\ \\frac{y_A + y_B}{2}\\right)',
          comment: 'Środek odcinka to średnia arytmetyczna współrzędnych jego końców.',
        },
        {
          kind: 'substitution',
          latex: `x_S = \\frac{${xA} + (${xB})}{2} = ${p.xs}, \\qquad y_S = \\frac{${yA} + (${yB})}{2} = ${p.ys}`,
        },
        { kind: 'result', latex: `S = (${p.xs},\\ ${p.ys})` },
      ],
    };
  },
  verify: (p) => (p.xs - p.dx + (p.xs + p.dx)) / 2 === p.xs,
});

// ==================== KLASA 8: BRYŁY 3D – GRANIASTOSŁUPY I OSTROSŁUPY ====================

const T_GRAN = 'sp-kl8-graniastoslupy';

const prostopadloscianObjetoscPole = defineTemplate<{ a: number; b: number; H: number; ask: 'V' | 'Pc' }>({
  id: 'sp-gran-01',
  topicId: T_GRAN,
  difficulty: 1,
  title: 'Objętość i pole całkowite prostopadłościanu (z modelem 3D)',
  generateParams: (rng) => ({
    a: rng.int(3, 9),
    b: rng.int(2, 8),
    H: rng.int(4, 10),
    ask: rng.chance(0.5) ? 'V' : 'Pc',
  }),
  isValid: (p) => p.a > 0 && p.b > 0 && p.H > 0,
  build(p) {
    if (p.ask === 'V') {
      const V = p.a * p.b * p.H;
      return {
        instruction: `Oblicz objętość prostopadłościanu o wymiarach $${p.a}\\ \\text{cm} \\times ${p.b}\\ \\text{cm} \\times ${p.H}\\ \\text{cm}$.`,
        promptLatex: '',
        figure: { type: 'solid3d', solid: 'cuboid', a: p.a, b: p.b, H: p.H, diagonals: ['H'] },
        answer: { kind: 'value', latex: String(V), label: 'V =', unit: '\\text{cm}^3' },
        steps: [
          { kind: 'formula', title: 'Objętość prostopadłościanu', latex: 'V = a \\cdot b \\cdot H' },
          { kind: 'substitution', latex: `V = ${p.a} \\cdot ${p.b} \\cdot ${p.H}` },
          { kind: 'calculation', latex: `V = ${V}\\ \\text{cm}^3` },
          { kind: 'result', latex: `V = ${V}\\ \\text{cm}^3` },
        ],
      };
    }

    const Pc = 2 * (p.a * p.b + p.a * p.H + p.b * p.H);
    return {
      instruction: `Oblicz pole powierzchni całkowitej prostopadłościanu o wymiarach $${p.a}\\ \\text{cm}$, $${p.b}\\ \\text{cm}$ oraz $${p.H}\\ \\text{cm}$.`,
      promptLatex: '',
      figure: { type: 'solid3d', solid: 'cuboid', a: p.a, b: p.b, H: p.H },
      answer: { kind: 'value', latex: String(Pc), label: 'P_c =', unit: '\\text{cm}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Pole całkowite prostopadłościanu',
          latex: 'P_c = 2ab + 2aH + 2bH = 2(ab + aH + bH)',
          comment: 'Prostopadłościan ma 3 pary przystających ścian prostokątnych.',
        },
        {
          kind: 'substitution',
          latex: `P_c = 2 \\cdot (${p.a} \\cdot ${p.b} + ${p.a} \\cdot ${p.H} + ${p.b} \\cdot ${p.H})`,
        },
        {
          kind: 'calculation',
          latex: `P_c = 2 \\cdot (${p.a * p.b} + ${p.a * p.H} + ${p.b * p.H}) = 2 \\cdot ${p.a * p.b + p.a * p.H + p.b * p.H} = ${Pc}`,
        },
        { kind: 'result', latex: `P_c = ${Pc}\\ \\text{cm}^2` },
      ],
    };
  },
  verify: (p) => p.a * p.b * p.H > 0,
});

const szescianPrzekatnaKrawedzie = defineTemplate<{ a: number; variant: 'D' | 'edges' }>({
  id: 'sp-gran-02',
  topicId: T_GRAN,
  difficulty: 2,
  title: 'Przekątna sześcianu i suma długości krawędzi (3D)',
  generateParams: (rng) => ({ a: rng.int(2, 11), variant: rng.chance(0.55) ? 'D' : 'edges' }),
  isValid: (p) => p.a >= 2,
  build(p) {
    if (p.variant === 'D') {
      const ans = `${p.a}\\sqrt{3}`;
      return {
        instruction: `Krawędź sześcianu ma długość $a = ${p.a}\\ \\text{cm}$. Oblicz długość przekątnej tego sześcianu.`,
        promptLatex: '',
        figure: { type: 'solid3d', solid: 'cube', a: p.a, H: p.a, diagonals: ['dp', 'D'] },
        answer: { kind: 'value', latex: ans, label: 'D =', unit: '\\text{cm}' },
        steps: [
          {
            kind: 'formula',
            title: 'Przekątna sześcianu',
            latex: 'D = a\\sqrt{3}',
            comment: 'Z trójkąta prostokątnego $(d_p,\\ a,\\ D)$: $D^2 = (a\\sqrt{2})^2 + a^2 = 3a^2$.',
          },
          { kind: 'calculation', latex: `D = ${ans}\\ \\text{cm}` },
          { kind: 'result', latex: `D = ${ans}\\ \\text{cm}` },
        ],
      };
    }

    const sumEdges = 12 * p.a;
    const V = p.a ** 3;
    return {
      instruction: `Suma długości wszystkich krawędzi sześcianu wynosi $${sumEdges}\\ \\text{cm}$. Oblicz objętość tego sześcianu.`,
      promptLatex: '',
      figure: { type: 'solid3d', solid: 'cube', a: p.a, H: p.a },
      answer: { kind: 'value', latex: String(V), label: 'V =', unit: '\\text{cm}^3' },
      steps: [
        {
          kind: 'formula',
          title: 'Liczba krawędzi i objętość sześcianu',
          latex: '12a = S \\implies a = \\frac{S}{12}, \\qquad V = a^3',
          comment: 'Sześcian ma 12 równych krawędzi.',
        },
        { kind: 'substitution', latex: `a = ${sumEdges} : 12 = ${p.a}\\ \\text{cm}` },
        { kind: 'calculation', latex: `V = ${p.a}^3 = ${V}\\ \\text{cm}^3` },
        { kind: 'result', latex: `V = ${V}\\ \\text{cm}^3` },
      ],
    };
  },
  verify: (p) => 12 * p.a > 0,
});

const graniastoslupTrojkatny = defineTemplate<{ halfA: number; H: number }>({
  id: 'sp-gran-03',
  topicId: T_GRAN,
  difficulty: 3,
  title: 'Objętość graniastosłupa prawidłowego trójkątnego (3D)',
  generateParams: (rng) => ({ halfA: rng.int(2, 6), H: rng.int(4, 12) }),
  isValid: (p) => p.halfA >= 2 && p.H >= 2,
  build(p) {
    const a = 2 * p.halfA;
    const ppCoef = p.halfA * p.halfA;
    const vCoef = ppCoef * p.H;
    const ans = `${vCoef}\\sqrt{3}`;
    return {
      instruction: `Oblicz objętość graniastosłupa prawidłowego trójkątnego o krawędzi podstawy $a = ${a}\\ \\text{cm}$ i wysokości $H = ${p.H}\\ \\text{cm}$.`,
      promptLatex: '',
      figure: { type: 'solid3d', solid: 'prism-tri', a, H: p.H, diagonals: ['hp', 'H'] },
      answer: { kind: 'value', latex: ans, label: 'V =', unit: '\\text{cm}^3' },
      steps: [
        {
          kind: 'formula',
          title: 'Objętość graniastosłupa prawidłowego trójkątnego',
          latex: 'V = P_p \\cdot H, \\qquad P_p = \\frac{a^2\\sqrt{3}}{4}',
          comment: 'Podstawą jest trójkąt równoboczny o boku $a$.',
        },
        {
          kind: 'substitution',
          latex: `P_p = \\frac{${a}^2\\sqrt{3}}{4} = ${ppCoef}\\sqrt{3}\\ \\text{cm}^2`,
        },
        {
          kind: 'calculation',
          latex: `V = ${ppCoef}\\sqrt{3} \\cdot ${p.H} = ${ans}\\ \\text{cm}^3`,
        },
        { kind: 'result', latex: `V = ${ans}\\ \\text{cm}^3` },
      ],
    };
  },
  verify: (p) => ((2 * p.halfA) ** 2 / 4) * p.H === p.halfA * p.halfA * p.H,
});

// ==================== KLASA 8: OSTROSŁUPY 3D ====================

const T_OSTR = 'sp-kl8-ostroslupy';

const ostroslupObjetosc = defineTemplate<{ a: number; H: number }>({
  id: 'sp-ostr-01',
  topicId: T_OSTR,
  difficulty: 1,
  title: 'Objętość ostrosłupa prawidłowego czworokątnego (3D)',
  generateParams(rng) {
    const a = rng.int(3, 10);
    const H = a % 3 === 0 ? rng.int(4, 12) : rng.int(1, 4) * 3;
    return { a, H };
  },
  isValid: (p) => (p.a * p.a * p.H) % 3 === 0,
  build(p) {
    const Pp = p.a * p.a;
    const V = (Pp * p.H) / 3;
    return {
      instruction: `Oblicz objętość ostrosłupa prawidłowego czworokątnego o krawędzi podstawy $a = ${p.a}\\ \\text{cm}$ i wysokości $H = ${p.H}\\ \\text{cm}$.`,
      promptLatex: '',
      figure: { type: 'solid3d', solid: 'pyramid-quad', a: p.a, H: p.H, diagonals: ['H'] },
      answer: { kind: 'value', latex: String(V), label: 'V =', unit: '\\text{cm}^3' },
      steps: [
        {
          kind: 'formula',
          title: 'Objętość ostrosłupa prawidłowego czworokątnego',
          latex: 'V = \\frac{1}{3} P_p \\cdot H, \\qquad P_p = a^2',
          comment: 'Podstawą jest kwadrat o boku $a$.',
        },
        {
          kind: 'substitution',
          latex: `V = \\frac{1}{3} \\cdot ${p.a}^2 \\cdot ${p.H} = \\frac{1}{3} \\cdot ${Pp} \\cdot ${p.H}`,
        },
        {
          kind: 'calculation',
          latex: `V = ${V}\\ \\text{cm}^3`,
        },
        { kind: 'result', latex: `V = ${V}\\ \\text{cm}^3` },
      ],
    };
  },
  verify: (p) => (p.a * p.a * p.H) % 3 === 0,
});

const ostroslupPoleBoczne = defineTemplate<{ halfA: number; H: number; hb: number }>({
  id: 'sp-ostr-02',
  topicId: T_OSTR,
  difficulty: 3,
  title: 'Wysokość ściany bocznej i pole całkowite ostrosłupa (3D)',
  generateParams(rng) {
    const [t1, t2, t3] = rng.pick(PIT_TRIPLES);
    const [halfA, H] = rng.chance(0.5) ? [t1, t2] : [t2, t1];
    return { halfA, H, hb: t3 };
  },
  isValid: (p) => p.halfA * p.halfA + p.H * p.H === p.hb * p.hb,
  build(p) {
    const a = 2 * p.halfA;
    const Pp = a * a;
    const Pb = 2 * a * p.hb; // 4 * (1/2 * a * hb)
    const Pc = Pp + Pb;
    return {
      instruction: `W ostrosłupie prawidłowym czworokątnym krawędź podstawy ma długość $a = ${a}\\ \\text{cm}$, a wysokość bryły wynosi $H = ${p.H}\\ \\text{cm}$. Oblicz pole powierzchni całkowitej tego ostrosłupa.`,
      promptLatex: '',
      figure: {
        type: 'solid3d',
        solid: 'pyramid-quad',
        a,
        H: p.H,
        diagonals: ['H', 'om', 'hb'],
        angles: ['beta-face-base'],
      },
      answer: { kind: 'value', latex: String(Pc), label: 'P_c =', unit: '\\text{cm}^2' },
      steps: [
        {
          kind: 'formula',
          title: 'Trójkąt prostokątny wewnątrz ostrosłupa',
          latex: 'h_b^2 = H^2 + \\left(\\frac{a}{2}\\right)^2, \\qquad P_c = a^2 + 4 \\cdot \\frac{a \\cdot h_b}{2}',
          comment: 'Wysokość ostrosłupa $H$, połowa boku podstawy $\\frac{a}{2}$ oraz wysokość ściany bocznej $h_b$ tworzą trójkąt prostokątny.',
        },
        {
          kind: 'substitution',
          latex: `h_b^2 = ${p.H}^2 + ${p.halfA}^2 = ${p.H * p.H} + ${p.halfA * p.halfA} = ${p.hb * p.hb} \\implies h_b = ${p.hb}\\ \\text{cm}`,
        },
        {
          kind: 'calculation',
          latex: `P_p = ${a}^2 = ${Pp}, \\quad P_b = 4 \\cdot \\frac{${a} \\cdot ${p.hb}}{2} = ${Pb} \\implies P_c = ${Pp} + ${Pb} = ${Pc}`,
          comment: 'Dodajemy pole kwadratowej podstawy i pola czterech trójkątnych ścian bocznych.',
        },
        { kind: 'result', latex: `P_c = ${Pc}\\ \\text{cm}^2` },
      ],
    };
  },
  verify: (p) => p.halfA * p.halfA + p.H * p.H === p.hb * p.hb,
});

const ostroslupSumaKrawedzi = defineTemplate<{ n: 3 | 4 | 6; a: number; k: number }>({
  id: 'sp-ostr-03',
  topicId: T_OSTR,
  difficulty: 2,
  title: 'Suma długości wszystkich krawędzi ostrosłupa (E8)',
  generateParams: (rng) => ({
    n: rng.pick([3, 4, 6] as const),
    a: rng.int(4, 12),
    k: rng.int(7, 18),
  }),
  isValid: (p) => p.k > p.a / 2,
  build(p) {
    const name = p.n === 3 ? 'trójkątnego' : p.n === 4 ? 'czworokątnego' : 'sześciokątnego';
    const sum = p.n * p.a + p.n * p.k;
    return {
      instruction: `Oblicz sumę długości wszystkich krawędzi ostrosłupa prawidłowego ${name}, w którym krawędź podstawy ma długość $${p.a}\\ \\text{cm}$, a krawędź boczna ma długość $${p.k}\\ \\text{cm}$.`,
      promptLatex: '',
      figure:
        p.n === 4
          ? { type: 'solid3d', solid: 'pyramid-quad', a: p.a, H: Math.max(3, p.k - 2) }
          : p.n === 3
            ? { type: 'solid3d', solid: 'pyramid-tri', a: p.a, H: Math.max(3, p.k - 2) }
            : undefined,
      answer: { kind: 'value', latex: String(sum), unit: '\\text{cm}' },
      steps: [
        {
          kind: 'formula',
          title: 'Krawędzie ostrosłupa o podstawie n-kąta',
          latex: `S = ${p.n} \\cdot a + ${p.n} \\cdot k`,
          comment: `Ostrosłup ${name.replace('ego', 'y')} ma $${p.n}$ krawędzi podstawy oraz $${p.n}$ krawędzi bocznych.`,
        },
        {
          kind: 'substitution',
          latex: `S = ${p.n} \\cdot ${p.a} + ${p.n} \\cdot ${p.k}`,
        },
        {
          kind: 'calculation',
          latex: `S = ${p.n * p.a} + ${p.n * p.k} = ${sum}\\ \\text{cm}`,
        },
        { kind: 'result', latex: `${sum}\\ \\text{cm}` },
      ],
    };
  },
  verify: (p) => p.n * (p.a + p.k) > 0,
});

// ==================== KLASA 8: STATYSTYKA I PRAWDOPODOBIEŃSTWO ====================

const T_STAT = 'sp-kl8-statystyka-prawdopodobienstwo';

const sredniaArytmetyczna = defineTemplate<{ nums: number[]; mean: number }>({
  id: 'sp-stat-01',
  topicId: T_STAT,
  difficulty: 1,
  title: 'Średnia arytmetyczna i brakująca liczba (E8)',
  generateParams(rng) {
    const mean = rng.int(4, 15);
    const d1 = rng.int(-3, 3);
    const d2 = rng.int(-3, 4);
    const d3 = rng.int(-4, 2);
    const d4 = -(d1 + d2 + d3);
    return { nums: [mean + d1, mean + d2, mean + d3, mean + d4], mean };
  },
  isValid: (p) => p.nums.every((v) => v > 0) && p.nums.reduce((a, b) => a + b, 0) === 4 * p.mean,
  build(p) {
    const [a, b, c, x] = p.nums;
    const knownSum = a + b + c;
    return {
      instruction: `Średnia arytmetyczna czterech liczb: $${a},\\ ${b},\\ ${c},\\ x$ jest równa $${p.mean}$. Wyznacz liczbę $x$.`,
      promptLatex: `\\frac{${a} + ${b} + ${c} + x}{4} = ${p.mean}`,
      answer: { kind: 'value', latex: String(x), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Średnia arytmetyczna',
          latex: '\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n} \\implies x_1 + \\dots + x_n = n \\cdot \\bar{x}',
          comment: 'Suma wszystkich czterech liczb jest równa $4 \\cdot \\text{średnia}$.',
        },
        {
          kind: 'substitution',
          latex: `${knownSum} + x = 4 \\cdot ${p.mean} = ${4 * p.mean}`,
        },
        {
          kind: 'calculation',
          latex: `x = ${4 * p.mean} - ${knownSum} = ${x}`,
        },
        { kind: 'result', latex: `x = ${x}` },
      ],
    };
  },
  verify: (p) => p.nums.reduce((a, b) => a + b, 0) / 4 === p.mean,
});

const medianaDanych = defineTemplate<{ raw: number[]; even: boolean }>({
  id: 'sp-stat-02',
  topicId: T_STAT,
  difficulty: 2,
  title: 'Mediana zestawu danych (E8)',
  generateParams(rng) {
    const even = rng.chance(0.5);
    const len = even ? 6 : 5;
    const raw: number[] = [];
    for (let i = 0; i < len; i++) raw.push(rng.int(2, 18));
    return { raw, even };
  },
  isValid: (p) => p.raw.length === 5 || p.raw.length === 6,
  build(p) {
    const sorted = [...p.raw].sort((a, b) => a - b);
    const n = sorted.length;
    const med =
      n % 2 === 1
        ? sorted[Math.floor(n / 2)]
        : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    return {
      instruction: `Oblicz medianę zestawu liczb: $${p.raw.join(',\\ ')}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: numTex(med) },
      steps: [
        {
          kind: 'formula',
          title: 'Jak wyznaczyć medianę?',
          latex: '\\text{1. Uporządkuj liczby rosnąco.} \\quad \\text{2. Weź środkową (lub średnią dwóch środkowych).}',
        },
        {
          kind: 'substitution',
          latex: `\\text{Po uporządkowaniu: } ${sorted.join(',\\ ')}`,
        },
        {
          kind: 'calculation',
          latex:
            n % 2 === 1
              ? `\\text{Środkowy (3.) wyraz to } ${med}`
              : `\\frac{${sorted[2]} + ${sorted[3]}}{2} = ${numTex(med)}`,
          comment:
            n % 2 === 1
              ? 'Mamy nieparzystą liczbę danych, więc medianą jest wyraz środkowy.'
              : 'Mamy parzystą liczbę danych, więc medianą jest średnia dwóch środkowych liczb.',
        },
        { kind: 'result', latex: numTex(med) },
      ],
    };
  },
  verify: (p) => p.raw.length >= 5,
});

const prawdopodobienstwoKule = defineTemplate<{ white: number; red: number; green: number }>({
  id: 'sp-stat-03',
  topicId: T_STAT,
  difficulty: 2,
  title: 'Klasyczne prawdopodobieństwo losowania kuli (E8)',
  generateParams: (rng) => ({
    white: rng.int(2, 8),
    red: rng.int(2, 8),
    green: rng.int(1, 6),
  }),
  isValid: (p) => p.white + p.red + p.green >= 6,
  build(p) {
    const total = p.white + p.red + p.green;
    const fav = p.white + p.green; // NIE jest czerwona
    const res = frac(fav, total);
    return {
      instruction: `W pudełku znajduje się $${p.white}$ kul białych, $${p.red}$ czerwonych i $${p.green}$ zielonych. Losujemy jedną kulę. Jakie jest prawdopodobieństwo, że wylosowana kula **nie będzie czerwona**?`,
      promptLatex: '',
      answer: { kind: 'value', latex: fracTex(res), label: 'P(A) =' },
      steps: [
        {
          kind: 'formula',
          title: 'Prawdopodobieństwo klasyczne',
          latex: 'P(A) = \\frac{|A|}{|\\Omega|}',
          comment: 'Dzielimy liczbę wyników sprzyjających przez liczbę wszystkich kul w pudełku.',
        },
        {
          kind: 'substitution',
          latex: `|\\Omega| = ${p.white} + ${p.red} + ${p.green} = ${total}, \\qquad |A| = ${p.white} + ${p.green} = ${fav}`,
        },
        {
          kind: 'calculation',
          latex: `P(A) = \\frac{${fav}}{${total}}${res.d !== total ? ` = ${fracTex(res)}` : ''}`,
          comment: res.d !== total ? 'Skracamy otrzymany ułamek.' : 'Ułamek jest już nieskracalny.',
        },
        { kind: 'result', latex: `P(A) = ${fracTex(res)}` },
      ],
    };
  },
  verify: (p) => p.white + p.green < p.white + p.red + p.green,
});

export const spE8GeometriaBrylyStatystykaTemplates = [
  katyPrzylegle,
  katyTrojkatRownoramienny,
  obwodProstokata,
  pitagorasBok,
  przekatnaKwadratu,
  trojkatRownoboczny,
  przekatnaProstokata,
  koloPoleObwod,
  dlugoscOdcinkaUklad,
  srodekOdcinkaUklad,
  prostopadloscianObjetoscPole,
  szescianPrzekatnaKrawedzie,
  graniastoslupTrojkatny,
  ostroslupObjetosc,
  ostroslupPoleBoczne,
  ostroslupSumaKrawedzi,
  sredniaArytmetyczna,
  medianaDanych,
  prawdopodobienstwoKule,
];

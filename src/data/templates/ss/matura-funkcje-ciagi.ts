import { defineTemplate } from '../../../engine/types';
import { linearTex, paren, quadraticTex, signed } from '../../../math/format';
import { frac, fracTex } from '../../../math/fraction';

// ==================== 4A. FUNKCJA LINIOWA ====================

const T_FLIN = 'ss-p-funkcja-liniowa';

const miejsceZeroweLiniowej = defineTemplate<{ a: number; x0: number }>({
  id: 'ss-flin-01',
  topicId: T_FLIN,
  difficulty: 1,
  title: 'Miejsce zerowe funkcji liniowej',
  generateParams: (rng) => ({
    a: rng.intExcept(-5, 5, [0]),
    x0: rng.intExcept(-8, 8, [0]),
  }),
  isValid: (p) => p.a !== 0,
  build(p) {
    const b = -p.a * p.x0;
    return {
      instruction: `Oblicz miejsce zerowe funkcji liniowej $f(x) = ${linearTex(p.a, b)}$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [Math.min(-6, p.x0 - 3), Math.max(6, p.x0 + 3)],
        yRange: [-10, 10],
        functions: [{ kind: 'linear', a: p.a, b }],
      },
      answer: { kind: 'value', latex: String(p.x0), label: 'x_0 =' },
      steps: [
        {
          kind: 'formula',
          title: 'Definicja miejsca zerowego',
          latex: 'f(x_0) = 0 \\iff a x_0 + b = 0',
          comment: 'Przyrównujemy wzór funkcji do zera.',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(p.a, b)} = 0 \\implies ${linearTex(p.a, 0)} = ${-b}`,
        },
        {
          kind: 'calculation',
          latex: `x_0 = ${p.x0}`,
        },
        { kind: 'result', latex: `x_0 = ${p.x0}` },
      ],
    };
  },
  verify: (p) => p.a * p.x0 + -p.a * p.x0 === 0,
});

const wspolczynnikKierunkowyDwaPunkty = defineTemplate<{ x1: number; y1: number; x2: number; y2: number }>({
  id: 'ss-flin-02',
  topicId: T_FLIN,
  difficulty: 2,
  title: 'Współczynnik kierunkowy prostej przechodzącej przez dwa punkty',
  generateParams(rng) {
    const x1 = rng.int(-5, 2);
    const dx = rng.int(2, 6);
    const dy = rng.intExcept(-8, 8, [0]);
    const y1 = rng.int(-5, 5);
    return { x1, y1, x2: x1 + dx, y2: y1 + dy };
  },
  isValid: (p) => p.x1 !== p.x2,
  build(p) {
    const a = frac(p.y2 - p.y1, p.x2 - p.x1);
    return {
      instruction: `Wykres funkcji liniowej $f(x) = ax + b$ przechodzi przez punkty $A = (${p.x1},\\ ${p.y1})$ oraz $B = (${p.x2},\\ ${p.y2})$. Oblicz współczynnik kierunkowy $a$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'empty',
        xRange: [Math.min(-6, p.x1 - 2), Math.max(8, p.x2 + 2)],
        yRange: [Math.min(-8, p.y1 - 2, p.y2 - 2), Math.max(8, p.y1 + 2, p.y2 + 2)],
        hint: `Zaznacz punkty A(${p.x1}; ${p.y1}) i B(${p.x2}; ${p.y2}) oraz połącz je odcinkiem.`,
      },
      answer: { kind: 'value', latex: fracTex(a), label: 'a =' },
      steps: [
        {
          kind: 'formula',
          title: 'Współczynnik kierunkowy prostej AB',
          latex: 'a = \\frac{y_B - y_A}{x_B - x_A}',
        },
        {
          kind: 'substitution',
          latex: `a = \\frac{${p.y2} - ${paren(p.y1)}}{${p.x2} - ${paren(p.x1)}} = \\frac{${p.y2 - p.y1}}{${p.x2 - p.x1}}`,
        },
        {
          kind: 'calculation',
          latex: `a = ${fracTex(a)}`,
        },
        { kind: 'result', latex: `a = ${fracTex(a)}` },
      ],
    };
  },
  verify: (p) => p.x2 - p.x1 !== 0,
});

const monotonicznoscParametr = defineTemplate<{ k: number; c: number; mode: 'increasing' | 'constant' }>({
  id: 'ss-flin-03',
  topicId: T_FLIN,
  difficulty: 2,
  title: 'Monotoniczność funkcji liniowej z parametrem m (Matura)',
  generateParams: (rng) => ({
    k: rng.pick([2, 3, 4]),
    c: rng.intExcept(-12, 12, [0]),
    mode: rng.chance(0.55) ? 'increasing' : 'constant',
  }),
  isValid: (p) => p.k > 0,
  build(p) {
    const m0 = frac(-p.c, p.k);
    if (p.mode === 'constant') {
      return {
        instruction: `Dla jakiej wartości parametru $m$ funkcja liniowa $f(x) = (${linearTex(p.k, p.c, 'm')})x + 5$ jest **stała**?`,
        promptLatex: '',
        answer: { kind: 'value', latex: fracTex(m0), label: 'm =' },
        steps: [
          {
            kind: 'formula',
            title: 'Warunek na funkcję liniową stałą',
            latex: 'f(x) = ax + b \\text{ jest stała } \\iff a = 0',
          },
          {
            kind: 'substitution',
            latex: `${linearTex(p.k, p.c, 'm')} = 0 \\implies ${p.k}m = ${-p.c}`,
          },
          { kind: 'calculation', latex: `m = ${fracTex(m0)}` },
          { kind: 'result', latex: `m = ${fracTex(m0)}` },
        ],
      };
    }

    const ans = `(${fracTex(m0)},\\ +\\infty)`;
    return {
      instruction: `Dla jakich wartości parametru $m$ funkcja liniowa $f(x) = (${linearTex(p.k, p.c, 'm')})x - 3$ jest **rosnąca**? Zapisz odpowiedź w postaci przedziału.`,
      promptLatex: '',
      answer: { kind: 'interval', latex: ans, label: 'm \\in' },
      steps: [
        {
          kind: 'formula',
          title: 'Warunek na funkcję liniową rosnącą',
          latex: 'f(x) = ax + b \\text{ jest rosnąca } \\iff a > 0',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(p.k, p.c, 'm')} > 0 \\implies ${p.k}m > ${-p.c}`,
        },
        {
          kind: 'calculation',
          latex: `m > ${fracTex(m0)} \\implies m \\in ${ans}`,
        },
        { kind: 'result', latex: `m \\in ${ans}` },
      ],
    };
  },
  verify: (p) => p.k > 0,
});

// ==================== 4B. FUNKCJA KWADRATOWA ====================

const T_FKW = 'ss-p-funkcja-kwadratowa';

const wierzcholekParaboli = defineTemplate<{ a: number; p: number; q: number }>({
  id: 'ss-fkw-01',
  topicId: T_FKW,
  difficulty: 2,
  title: 'Współrzędne wierzchołka paraboli W = (p, q)',
  generateParams: (rng) => ({
    a: rng.pick([1, -1, 2, -2]),
    p: rng.intExcept(-5, 5, [0]),
    q: rng.intExcept(-8, 8, [0]),
  }),
  isValid: (par) => par.a !== 0,
  build(par) {
    // a(x - p)^2 + q = a x^2 - 2ap x + a p^2 + q
    const b = -2 * par.a * par.p;
    const c = par.a * par.p * par.p + par.q;
    return {
      instruction: `Wyznacz współrzędne wierzchołka $W = (p,\\ q)$ paraboli będącej wykresem funkcji $f(x) = ${quadraticTex(par.a, b, c)}$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [par.p - 5, par.p + 5],
        yRange: [par.q - 8, par.q + 8],
        functions: [{ kind: 'quadratic', a: par.a, b, c }],
        hint: 'Zaznacz wierzchołek W na narysowanej paraboli.',
      },
      answer: {
        kind: 'multi',
        fields: [
          { label: 'p', latex: String(par.p) },
          { label: 'q', latex: String(par.q) },
        ],
      },
      steps: [
        {
          kind: 'formula',
          title: 'Wzory na współrzędne wierzchołka paraboli',
          latex: 'p = \\frac{-b}{2a}, \\qquad q = f(p)',
        },
        {
          kind: 'substitution',
          latex: `p = \\frac{${-b}}{2 \\cdot ${paren(par.a)}} = ${par.p}`,
        },
        {
          kind: 'calculation',
          latex: `q = f(${par.p}) = ${par.a} \\cdot ${paren(par.p)}^2 ${signed(b)} \\cdot ${paren(par.p)} ${signed(c)} = ${par.q}`,
          comment: 'Obliczamy $q$, podstawiając wyliczone $p$ do wzoru funkcji.',
        },
        { kind: 'result', latex: `W = (${par.p},\\ ${par.q})` },
      ],
    };
  },
  verify: (par) => {
    const b = -2 * par.a * par.p;
    return -b / (2 * par.a) === par.p;
  },
});

const najwiekszaNajmniejszaPrzedzial = defineTemplate<{ a: 1 | -1; p: number; q: number; u: number; w: number }>({
  id: 'ss-fkw-02',
  topicId: T_FKW,
  difficulty: 3,
  title: 'Najmniejsza / największa wartość funkcji kwadratowej w przedziale domkniętym (Matura)',
  generateParams(rng) {
    const a = rng.chance(0.5) ? 1 : -1;
    const p = rng.int(-2, 3);
    const q = rng.int(-5, 5);
    const u = p - rng.int(1, 2);
    const w = p + rng.int(2, 4);
    return { a, p, q, u, w };
  },
  isValid: (par) => par.u <= par.p && par.p <= par.w && par.u < par.w,
  build(par) {
    const b = -2 * par.a * par.p;
    const c = par.a * par.p * par.p + par.q;
    const f = (x: number) => par.a * x * x + b * x + c;
    const fu = f(par.u);
    const fw = f(par.w);
    const fp = par.q;
    const askMax = par.a === 1; // gdy a=1, min w wierzchołku, a max na którymś krańcu (ciekawsze!)
    const val = askMax ? Math.max(fu, fw, fp) : Math.min(fu, fw, fp);

    return {
      instruction: `Oblicz **${askMax ? 'największą' : 'najmniejszą'}** wartość funkcji $f(x) = ${quadraticTex(par.a, b, c)}$ w przedziale domkniętym $\\langle ${par.u},\\ ${par.w} \\rangle$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [par.u - 2, par.w + 2],
        yRange: [Math.min(fu, fw, fp) - 4, Math.max(fu, fw, fp) + 4],
        functions: [{ kind: 'quadratic', a: par.a, b, c }],
      },
      answer: { kind: 'value', latex: String(val) },
      steps: [
        {
          kind: 'formula',
          title: 'Wartość najmniejsza i największa w przedziale ⟨u, w⟩',
          latex: '1.\\ p = \\frac{-b}{2a} \\text{ (sprawdzamy, czy } p \\in \\langle u, w \\rangle), \\quad 2.\\ \\text{obliczamy } f(u),\\ f(w) \\text{ i } f(p).',
        },
        {
          kind: 'substitution',
          latex: `p = \\frac{${-b}}{${2 * par.a}} = ${par.p} \\in \\langle ${par.u},\\ ${par.w} \\rangle`,
        },
        {
          kind: 'calculation',
          latex: `f(${par.u}) = ${fu}, \\qquad f(${par.p}) = ${fp}, \\qquad f(${par.w}) = ${fw}`,
          comment: `Wybieramy ${askMax ? 'największą' : 'najmniejszą'} z obliczonych wartości.`,
        },
        { kind: 'result', latex: String(val) },
      ],
    };
  },
  verify: (par) => par.u <= par.p && par.p <= par.w,
});

const osSymetriiParaboli = defineTemplate<{ a: number; p: number }>({
  id: 'ss-fkw-03',
  topicId: T_FKW,
  difficulty: 2,
  title: 'Oś symetrii paraboli a współczynnik b (Matura)',
  generateParams: (rng) => ({
    a: rng.pick([1, 2, -1, -3]),
    p: rng.intExcept(-6, 6, [0]),
  }),
  isValid: (par) => par.a !== 0,
  build(par) {
    const b = -2 * par.a * par.p;
    const aPart = par.a === 1 ? 'x^2' : par.a === -1 ? '-x^2' : `${par.a}x^2`;
    return {
      instruction: `Prosta o równaniu $x = ${par.p}$ jest osią symetrii paraboli o równaniu $y = ${aPart} + bx + 7$. Oblicz współczynnik $b$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [par.p - 6, par.p + 6],
        yRange: [-10, 14],
        verticalLine: par.p,
        hint: `Przerywana linia oznacza oś symetrii x = ${par.p}.`,
      },
      answer: { kind: 'value', latex: String(b), label: 'b =' },
      steps: [
        {
          kind: 'formula',
          title: 'Oś symetrii paraboli',
          latex: 'x = p, \\quad \\text{gdzie } p = \\frac{-b}{2a}',
          comment: 'Oś symetrii paraboli przechodzi zawsze przez jej wierzchołek.',
        },
        {
          kind: 'substitution',
          latex: `\\frac{-b}{2 \\cdot ${paren(par.a)}} = ${par.p}`,
        },
        {
          kind: 'calculation',
          latex: `-b = ${2 * par.a * par.p} \\implies b = ${b}`,
        },
        { kind: 'result', latex: `b = ${b}` },
      ],
    };
  },
  verify: (par) => -(-2 * par.a * par.p) / (2 * par.a) === par.p,
});

// ==================== 4C. FUNKCJA WYKŁADNICZA I PRZEKSZTAŁCENIA ====================

const T_FWYK = 'ss-p-funkcja-wykladnicza';

const rownanieWykladnicze = defineTemplate<{ base: number; x: number; k: number; shift: number }>({
  id: 'ss-fwyk-01',
  topicId: T_FWYK,
  difficulty: 2,
  title: 'Proste równanie wykładnicze',
  generateParams: (rng) => ({
    base: rng.pick([2, 3, 5]),
    x: rng.int(-3, 4),
    k: rng.int(1, 3),
    shift: rng.int(-4, 4),
  }),
  isValid: (p) => {
    const exp = p.k * p.x + p.shift;
    return exp >= 1 && exp <= (p.base === 2 ? 6 : 4);
  },
  build(p) {
    const exp = p.k * p.x + p.shift;
    const rhs = p.base ** exp;
    return {
      instruction: 'Rozwiąż równanie wykładnicze.',
      promptLatex: `${p.base}^{${linearTex(p.k, p.shift)}} = ${rhs}`,
      answer: { kind: 'value', latex: String(p.x), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Równość potęg o tej samej podstawie',
          latex: 'a^u = a^w \\iff u = w \\quad (a > 0,\\ a \\ne 1)',
          comment: 'Zapisujemy prawą stronę jako potęgę o tej samej podstawie.',
        },
        {
          kind: 'substitution',
          latex: `${p.base}^{${linearTex(p.k, p.shift)}} = ${p.base}^{${exp}}`,
        },
        {
          kind: 'calculation',
          latex: `${linearTex(p.k, p.shift)} = ${exp} \\implies x = ${p.x}`,
          comment: 'Przyrównujemy wykładniki.',
        },
        { kind: 'result', latex: `x = ${p.x}` },
      ],
    };
  },
  verify: (p) => p.base ** (p.k * p.x + p.shift) > 1,
});

const funkcjaWykladniczaPunkt = defineTemplate<{ a: number; n: number }>({
  id: 'ss-fwyk-02',
  topicId: T_FWYK,
  difficulty: 2,
  title: 'Wykres funkcji wykładniczej przechodzący przez punkt (Matura)',
  generateParams: (rng) => ({
    a: rng.pick([2, 3, 4, 5]),
    n: rng.pick([2, 3]),
  }),
  isValid: (p) => p.a ** p.n <= 125,
  build(p) {
    const y = p.a ** p.n;
    return {
      instruction: `Do wykresu funkcji wykładniczej $f(x) = a^x$ (gdzie $a > 0$) należy punkt $P = (-${p.n},\\ \\frac{1}{${y}})$. Wyznacz podstawę $a$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.a), label: 'a =' },
      steps: [
        {
          kind: 'formula',
          title: 'Punkt na wykresie funkcji',
          latex: 'P = (x_0, y_0) \\in \\text{wykresu } f \\iff f(x_0) = y_0',
        },
        {
          kind: 'substitution',
          latex: `a^{-${p.n}} = \\frac{1}{${y}} \\implies \\frac{1}{a^{${p.n}}} = \\frac{1}{${p.a}^{${p.n}}}`,
        },
        {
          kind: 'calculation',
          latex: `a^{${p.n}} = ${p.a}^{${p.n}} \\implies a = ${p.a}`,
          comment: 'Uwzględniamy założenie $a > 0$.',
        },
        { kind: 'result', latex: `a = ${p.a}` },
      ],
    };
  },
  verify: (p) => p.a > 0,
});

const przesuniecieWykresu = defineTemplate<{ pVec: number; qVec: number; x0: number }>({
  id: 'ss-fwyk-03',
  topicId: T_FWYK,
  difficulty: 2,
  title: 'Przesunięcie wykresu funkcji o wektor (Matura)',
  generateParams: (rng) => ({
    pVec: rng.intExcept(-5, 5, [0]),
    qVec: rng.intExcept(-6, 6, [0]),
    x0: rng.int(-2, 4),
  }),
  isValid: (par) => par.x0 - par.pVec >= 0 && par.x0 - par.pVec <= 5,
  build(par) {
    const exp = par.x0 - par.pVec;
    const val = 2 ** exp + par.qVec;
    return {
      instruction: `Wykres funkcji $f(x) = 2^x$ przesunięto o wektor $\\vec{u} = [${par.pVec},\\ ${par.qVec}]$, otrzymując wykres funkcji $g$. Oblicz wartość $g(${par.x0})$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [-6, 6],
        yRange: [-8, 12],
        functions: [{ kind: 'exp', base: 2, color: '#4f46e5' }],
        hint: 'Narysowano wykres funkcji bazowej f(x) = 2ˣ.',
      },
      answer: { kind: 'value', latex: String(val) },
      steps: [
        {
          kind: 'formula',
          title: 'Przesunięcie wykresu o wektor [p, q]',
          latex: 'g(x) = f(x - p) + q',
          comment: 'Przesunięcie o $p$ w poziomie daje $(x - p)$ w argumencie, a o $q$ w pionie dodaje $+q$ na zewnątrz.',
        },
        {
          kind: 'substitution',
          latex: `g(x) = 2^{${linearTex(1, -par.pVec)}} ${signed(par.qVec)}`,
        },
        {
          kind: 'calculation',
          latex: `g(${par.x0}) = 2^{${par.x0} ${signed(-par.pVec)}} ${signed(par.qVec)} = 2^{${exp}} ${signed(par.qVec)} = ${val}`,
        },
        { kind: 'result', latex: String(val) },
      ],
    };
  },
  verify: (par) => Number.isInteger(2 ** (par.x0 - par.pVec) + par.qVec),
});

// ==================== 5A. CIĄG ARYTMETYCZNY ====================

const T_CARYT = 'ss-p-ciag-arytmetyczny';

const ciagArytNtyWyraz = defineTemplate<{ a1: number; r: number; k: number; n: number }>({
  id: 'ss-ca-01',
  topicId: T_CARYT,
  difficulty: 1,
  title: 'Wzór ogólny i różnica ciągu arytmetycznego',
  generateParams: (rng) => ({
    a1: rng.int(-10, 12),
    r: rng.intExcept(-6, 7, [0]),
    k: rng.int(3, 6),
    n: rng.int(9, 18),
  }),
  isValid: (p) => p.k < p.n,
  build(p) {
    const ak = p.a1 + (p.k - 1) * p.r;
    const an = p.a1 + (p.n - 1) * p.r;
    return {
      instruction: `W ciągu arytmetycznym $(a_n)$ dane są: $a_1 = ${p.a1}$ oraz $a_{${p.k}} = ${ak}$. Oblicz wyraz $a_{${p.n}}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(an), label: `a_{${p.n}} =` },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na n-ty wyraz ciągu arytmetycznego',
          latex: 'a_n = a_1 + (n - 1)r',
        },
        {
          kind: 'substitution',
          latex: `${ak} = ${p.a1} + ${p.k - 1}r \\implies ${p.k - 1}r = ${ak - p.a1} \\implies r = ${p.r}`,
          comment: 'Najpierw obliczamy różnicę ciągu $r$.',
        },
        {
          kind: 'calculation',
          latex: `a_{${p.n}} = ${p.a1} + ${p.n - 1} \\cdot ${paren(p.r)} = ${an}`,
        },
        { kind: 'result', latex: `a_{${p.n}} = ${an}` },
      ],
    };
  },
  verify: (p) => p.k < p.n,
});

const trzyWyrazyArytmetyczny = defineTemplate<{ x: number; k1: number; c1: number; k3: number; r: number }>({
  id: 'ss-ca-02',
  topicId: T_CARYT,
  difficulty: 2,
  title: 'Trzy kolejne wyrazy ciągu arytmetycznego z parametrem x (Matura)',
  generateParams: (rng) => ({
    x: rng.int(-6, 8),
    k1: 1,
    c1: rng.int(-6, 6),
    k3: 3,
    r: rng.intExcept(-7, 7, [0]),
  }),
  isValid: (p) => p.r !== 0,
  build(p) {
    // t1 = x + c1, t2 = t1 + r = 2x + d2, t3 = t1 + 2r = 3x + c3 -> równanie na x ma jednoznaczne rozwiązanie!
    const t1Val = p.x + p.c1;
    const t2Val = t1Val + p.r;
    const t3Val = t1Val + 2 * p.r;
    // t1(x) = x + c1, t2(x) = 2x + (t2Val - 2*p.x), t3(x) = 2x + ... -> lepiej t3(x) = x + (t3Val - p.x), wtedy 2*t2 = t1 + t3 => 4x + 2d2 = 2x + c1 + c3 => 2x = ...!
    const d2 = t2Val - 2 * p.x;
    const c3 = t3Val - p.x;
    const e1 = linearTex(1, p.c1);
    const e2 = linearTex(2, d2);
    const e3 = linearTex(1, c3);
    return {
      instruction: `Liczby $(${e1},\\ ${e2},\\ ${e3})$ są w podanej kolejności trzema kolejnymi wyrazami ciągu arytmetycznego. Oblicz $x$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.x), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Własność trzech kolejnych wyrazów ciągu arytmetycznego',
          latex: 'a_2 = \\frac{a_1 + a_3}{2} \\iff 2a_2 = a_1 + a_3',
          comment: 'Środkowy wyraz jest średnią arytmetyczną wyrazów sąsiednich.',
        },
        {
          kind: 'substitution',
          latex: `2(${e2}) = (${e1}) + (${e3})`,
        },
        {
          kind: 'calculation',
          latex: `${linearTex(4, 2 * d2)} = ${linearTex(2, p.c1 + c3)} \\implies 2x = ${p.c1 + c3 - 2 * d2} \\implies x = ${p.x}`,
        },
        { kind: 'result', latex: `x = ${p.x}` },
      ],
    };
  },
  verify: (p) => 2 * (p.x + p.c1 + p.r) === p.x + p.c1 + (p.x + p.c1 + 2 * p.r),
});

const sumaCiaguArytmetycznego = defineTemplate<{ a1: number; r: number; n: number }>({
  id: 'ss-ca-03',
  topicId: T_CARYT,
  difficulty: 2,
  title: 'Suma n początkowych wyrazów ciągu arytmetycznego (Matura)',
  generateParams: (rng) => ({
    a1: rng.int(-5, 10),
    r: rng.int(2, 6),
    n: rng.int(5, 12) * 2, // n parzyste -> gwarantuje całkowity wynik
  }),
  isValid: (p) => p.n >= 6,
  build(p) {
    const an = p.a1 + (p.n - 1) * p.r;
    const Sn = ((p.a1 + an) * p.n) / 2;
    return {
      instruction: `W ciągu arytmetycznym $(a_n)$ mamy $a_1 = ${p.a1}$ oraz różnicę $r = ${p.r}$. Oblicz sumę $S_{${p.n}}$ pierwszych $${p.n}$ wyrazów tego ciągu.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(Sn), label: `S_{${p.n}} =` },
      steps: [
        {
          kind: 'formula',
          title: 'Suma ciągu arytmetycznego',
          latex: 'S_n = \\frac{a_1 + a_n}{2} \\cdot n, \\qquad a_n = a_1 + (n - 1)r',
        },
        {
          kind: 'substitution',
          latex: `a_{${p.n}} = ${p.a1} + ${p.n - 1} \\cdot ${p.r} = ${an}`,
        },
        {
          kind: 'calculation',
          latex: `S_{${p.n}} = \\frac{${p.a1} + ${an}}{2} \\cdot ${p.n} = ${Sn}`,
        },
        { kind: 'result', latex: `S_{${p.n}} = ${Sn}` },
      ],
    };
  },
  verify: (p) => Number.isInteger(((2 * p.a1 + (p.n - 1) * p.r) * p.n) / 2),
});

// ==================== 5B. CIĄG GEOMETRYCZNY ====================

const T_CGEOM = 'ss-p-ciag-geometryczny';

const ciagGeomWyrazIloraz = defineTemplate<{ a1: number; q: number; n: number }>({
  id: 'ss-cg-01',
  topicId: T_CGEOM,
  difficulty: 1,
  title: 'Wzór na n-ty wyraz ciągu geometrycznego',
  generateParams: (rng) => ({
    a1: rng.intExcept(-5, 6, [0]),
    q: rng.pick([-3, -2, 2, 3]),
    n: rng.int(4, 6),
  }),
  isValid: (p) => Math.abs(p.a1 * p.q ** (p.n - 1)) <= 1000,
  build(p) {
    const an = p.a1 * p.q ** (p.n - 1);
    return {
      instruction: `W ciągu geometrycznym $(a_n)$ pierwszy wyraz $a_1 = ${p.a1}$, a iloraz $q = ${p.q}$. Oblicz wyraz $a_{${p.n}}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(an), label: `a_{${p.n}} =` },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na n-ty wyraz ciągu geometrycznego',
          latex: 'a_n = a_1 \\cdot q^{n-1}',
        },
        {
          kind: 'substitution',
          latex: `a_{${p.n}} = ${p.a1} \\cdot ${paren(p.q)}^{${p.n - 1}}`,
        },
        {
          kind: 'calculation',
          latex: `a_{${p.n}} = ${p.a1} \\cdot ${paren(p.q ** (p.n - 1))} = ${an}`,
        },
        { kind: 'result', latex: `a_{${p.n}} = ${an}` },
      ],
    };
  },
  verify: (p) => Number.isInteger(p.a1 * p.q ** (p.n - 1)),
});

const trzyWyrazyGeometryczny = defineTemplate<{ a1: number; q: number }>({
  id: 'ss-cg-02',
  topicId: T_CGEOM,
  difficulty: 2,
  title: 'Trzy kolejne wyrazy ciągu geometrycznego o wyrazach dodatnich (Matura)',
  generateParams: (rng) => ({
    a1: rng.int(2, 9),
    q: rng.int(2, 5),
  }),
  isValid: (p) => p.a1 > 0 && p.q > 1,
  build(p) {
    const mid = p.a1 * p.q;
    const a3 = mid * p.q;
    return {
      instruction: `W ciągu geometrycznym o wyrazach **dodatnich** trzy kolejne wyrazy to $(${p.a1},\\ x,\\ ${a3})$. Oblicz $x$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(mid), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Własność trzech kolejnych wyrazów ciągu geometrycznego',
          latex: 'a_2^2 = a_1 \\cdot a_3',
          comment: 'Kwadrat wyrazu środkowego jest równy iloczynowi wyrazów sąsiednich.',
        },
        {
          kind: 'substitution',
          latex: `x^2 = ${p.a1} \\cdot ${a3} = ${mid * mid}`,
        },
        {
          kind: 'calculation',
          latex: `x = \\sqrt{${mid * mid}} = ${mid} \\qquad (\\text{bo } x > 0)`,
          comment: 'Ponieważ wyrazy ciągu są dodatnie, odrzucamy rozwiązanie ujemne.',
        },
        { kind: 'result', latex: `x = ${mid}` },
      ],
    };
  },
  verify: (p) => (p.a1 * p.q) ** 2 === p.a1 * (p.a1 * p.q * p.q),
});

const sumaCiaguGeometrycznego = defineTemplate<{ a1: number; q: number; n: number }>({
  id: 'ss-cg-03',
  topicId: T_CGEOM,
  difficulty: 2,
  title: 'Suma n początkowych wyrazów ciągu geometrycznego (Matura)',
  generateParams: (rng) => ({
    a1: rng.int(1, 5),
    q: rng.pick([2, 3]),
    n: rng.int(4, 6),
  }),
  isValid: (p) => p.q > 1 && p.a1 * p.q ** p.n <= 1500,
  build(p) {
    const qn = p.q ** p.n;
    const Sn = (p.a1 * (1 - qn)) / (1 - p.q);
    return {
      instruction: `Oblicz sumę $S_{${p.n}}$ pierwszych $${p.n}$ wyrazów ciągu geometrycznego, w którym $a_1 = ${p.a1}$ oraz $q = ${p.q}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(Sn), label: `S_{${p.n}} =` },
      steps: [
        {
          kind: 'formula',
          title: 'Suma ciągu geometrycznego (dla q ≠ 1)',
          latex: 'S_n = a_1 \\cdot \\frac{1 - q^n}{1 - q}',
        },
        {
          kind: 'substitution',
          latex: `S_{${p.n}} = ${p.a1} \\cdot \\frac{1 - ${p.q}^{${p.n}}}{1 - ${p.q}} = ${p.a1} \\cdot \\frac{1 - ${qn}}{${1 - p.q}}`,
        },
        {
          kind: 'calculation',
          latex: `S_{${p.n}} = ${p.a1} \\cdot \\frac{${1 - qn}}{${1 - p.q}} = ${Sn}`,
        },
        { kind: 'result', latex: `S_{${p.n}} = ${Sn}` },
      ],
    };
  },
  verify: (p) => Number.isInteger((p.a1 * (p.q ** p.n - 1)) / (p.q - 1)),
});

export const ssMaturaFunkcjeCiagiTemplates = [
  miejsceZeroweLiniowej,
  wspolczynnikKierunkowyDwaPunkty,
  monotonicznoscParametr,
  wierzcholekParaboli,
  najwiekszaNajmniejszaPrzedzial,
  osSymetriiParaboli,
  rownanieWykladnicze,
  funkcjaWykladniczaPunkt,
  przesuniecieWykresu,
  ciagArytNtyWyraz,
  trzyWyrazyArytmetyczny,
  sumaCiaguArytmetycznego,
  ciagGeomWyrazIloraz,
  trzyWyrazyGeometryczny,
  sumaCiaguGeometrycznego,
];

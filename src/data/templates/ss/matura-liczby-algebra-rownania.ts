import { defineTemplate } from '../../../engine/types';
import { linearTex, numTex, numText, paren, quadraticTex, signed } from '../../../math/format';
import { frac, fracTex } from '../../../math/fraction';

// ==================== 1. LICZBY RZECZYWISTE, LOKATY, BŁĄD WZGLĘDNY ====================

const T_LICZ = 'ss-p-liczby-rzeczywiste';

const potegaWymierna = defineTemplate<{ rootBase: number; q: number; p: number; neg: boolean }>({
  id: 'ss-licz-01',
  topicId: T_LICZ,
  difficulty: 2,
  title: 'Potęga o wykładniku wymiernym',
  generateParams(rng) {
    const q = rng.pick([2, 3]);
    const rootBase = q === 2 ? rng.pick([2, 3, 4, 5]) : rng.pick([2, 3, 4]);
    const p = q === 2 ? rng.pick([1, 3]) : rng.pick([1, 2, 4]);
    return { rootBase, q, p, neg: rng.chance(0.45) };
  },
  isValid: (par) => par.rootBase > 1 && par.rootBase ** par.q <= 125 && par.rootBase ** par.p <= 125,
  build(par) {
    const a = par.rootBase ** par.q;
    const val = par.rootBase ** par.p;
    const expSign = par.neg ? '-' : '';
    const ans = par.neg ? fracTex(frac(1, val)) : String(val);
    return {
      instruction: 'Oblicz wartość potęgi o wykładniku wymiernym.',
      promptLatex: `${a}^{${expSign}\\frac{${par.p}}{${par.q}}}`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Potęga o wykładniku wymiernym i ujemnym',
          latex: 'a^{\\frac{p}{q}} = (\\sqrt[q]{a})^p, \\qquad a^{-w} = \\frac{1}{a^w}',
        },
        {
          kind: 'substitution',
          latex: `\\sqrt[${par.q}]{${a}} = ${par.rootBase} \\implies ${a}^{\\frac{${par.p}}{${par.q}}} = ${par.rootBase}^{${par.p}} = ${val}`,
        },
        ...(par.neg
          ? [
              {
                kind: 'calculation' as const,
                latex: `${a}^{-\\frac{${par.p}}{${par.q}}} = \\frac{1}{${val}}`,
                comment: 'Uwzględniamy ujemny wykładnik potęgi (bierzemy odwrotność).',
              },
            ]
          : []),
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (par) => par.rootBase ** par.q > 1,
});

const procentSkladany = defineTemplate<{ k0: number; p: number }>({
  id: 'ss-licz-02',
  topicId: T_LICZ,
  difficulty: 3,
  title: 'Procent składany – lokata dwuletnia (Matura)',
  generateParams: (rng) => ({
    k0: rng.pick([1000, 2000, 3000, 4000, 5000, 10000]),
    p: rng.pick([4, 5, 6, 8, 10]),
  }),
  isValid: (par) => (par.k0 * (100 + par.p) * (100 + par.p)) % 10000 === 0,
  build(par) {
    const mult100 = 100 + par.p;
    const k1 = (par.k0 * mult100) / 100;
    const k2 = (k1 * mult100) / 100;
    return {
      instruction: `Kwotę $${par.k0}\\ \\text{zł}$ wpłacono na lokatę dwuletnią oprocentowaną $${par.p}\\%$ w skali roku z roczną kapitalizacją odsetek (bez podatku). Jaka kwota będzie na lokacie po $2$ latach?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(k2), unit: '\\text{zł}' },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na procent składany',
          latex: 'K_n = K_0 \\cdot \\left(1 + \\frac{p}{100}\\right)^n',
          comment: 'Przy rocznej kapitalizacji odsetki dopisujemy na koniec każdego roku.',
        },
        {
          kind: 'substitution',
          latex: `K_2 = ${par.k0} \\cdot \\left(1 + \\frac{${par.p}}{100}\\right)^2 = ${par.k0} \\cdot (${numTex(mult100 / 100)})^2`,
        },
        {
          kind: 'calculation',
          latex: `K_1 = ${k1}\\ \\text{zł}, \\qquad K_2 = ${k2}\\ \\text{zł}`,
          comment: `Po pierwszym roku mamy $${k1}\\ \\text{zł}$, a po drugim $${k2}\\ \\text{zł}$.`,
        },
        { kind: 'result', latex: `${k2}\\ \\text{zł}` },
      ],
    };
  },
  verify: (par) => Number.isInteger((par.k0 * (100 + par.p) ** 2) / 10000),
});

const bladWzgledny = defineTemplate<{ exact: number; diff: number; sign: 1 | -1 }>({
  id: 'ss-licz-03',
  topicId: T_LICZ,
  difficulty: 2,
  title: 'Błąd względny przybliżenia w procentach (Matura)',
  generateParams(rng) {
    const exact = rng.pick([20, 25, 40, 50, 80, 125, 200]);
    const pct = rng.pick([2, 4, 5, 8, 10, 15]);
    const diff = (exact * pct) / 100;
    return { exact, diff, sign: rng.sign() };
  },
  isValid: (p) => Number.isInteger(p.diff) && p.diff > 0,
  build(p) {
    const approx = p.exact + p.sign * p.diff;
    const pct = (p.diff * 100) / p.exact;
    return {
      instruction: `Liczbę $x = ${p.exact}$ przybliżono liczbą $a = ${approx}$. Oblicz błąd względny tego przybliżenia i podaj go w procentach.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(pct), unit: '\\%' },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na błąd względny',
          latex: '\\delta = \\frac{|x - a|}{|x|} \\cdot 100\\%',
          comment: 'Dzielimy błąd bezwzględny $|x - a|$ przez wartość dokładną $|x|$.',
        },
        {
          kind: 'substitution',
          latex: `\\delta = \\frac{|${p.exact} - ${approx}|}{${p.exact}} \\cdot 100\\% = \\frac{${p.diff}}{${p.exact}} \\cdot 100\\%`,
        },
        {
          kind: 'calculation',
          latex: `\\delta = ${pct}\\%`,
        },
        { kind: 'result', latex: `${pct}\\%` },
      ],
    };
  },
  verify: (p) => Number.isInteger((p.diff * 100) / p.exact),
});

// ==================== 1B. WARTOŚĆ BEZWZGLĘDNA I PRZEDZIAŁY ====================

const T_ABS = 'ss-p-wartosc-bezwzgledna';

const nierownoscAbsMniejsza = defineTemplate<{ a: number; b: number; closed: boolean }>({
  id: 'ss-abs-01',
  topicId: T_ABS,
  difficulty: 2,
  title: 'Nierówność z wartością bezwzględną |x - a| ≤ b (przedział)',
  generateParams: (rng) => ({
    a: rng.intExcept(-6, 6, [0]),
    b: rng.int(2, 8),
    closed: rng.chance(0.5),
  }),
  isValid: (p) => p.b > 0,
  build(p) {
    const x1 = p.a - p.b;
    const x2 = p.a + p.b;
    const sign = p.closed ? '\\le' : '<';
    const lBr = p.closed ? '\\langle' : '(';
    const rBr = p.closed ? '\\rangle' : ')';
    const ans = `${lBr}${x1},\\ ${x2}${rBr}`;
    const inside = linearTex(1, -p.a);
    return {
      instruction: 'Rozwiąż nierówność i zapisz zbiór rozwiązań w postaci przedziału.',
      promptLatex: `|${inside}| ${sign} ${p.b}`,
      answer: { kind: 'interval', latex: ans, label: 'x \\in' },
      steps: [
        {
          kind: 'formula',
          title: 'Nierówność typu |w| ≤ b',
          latex: `|w| ${sign} b \\iff -b ${sign} w ${sign} b \\quad (b > 0)`,
          comment: 'Odległość liczby $x$ od liczby $a$ na osi liczbowej jest nie większa niż $b$.',
        },
        {
          kind: 'substitution',
          latex: `-${p.b} ${sign} ${inside} ${sign} ${p.b}`,
        },
        {
          kind: 'calculation',
          latex: `${x1} ${sign} x ${sign} ${x2} \\implies x \\in ${ans}`,
          comment: `Dodajemy $${numText(p.a)}$ do wszystkich części nierówności.`,
        },
        { kind: 'result', latex: `x \\in ${ans}` },
      ],
    };
  },
  verify: (p) => p.a - p.b < p.a + p.b,
});

const nierownoscAbsWieksza = defineTemplate<{ a: number; b: number; closed: boolean }>({
  id: 'ss-abs-02',
  topicId: T_ABS,
  difficulty: 3,
  title: 'Nierówność z wartością bezwzględną |x - a| ≥ b (suma przedziałów)',
  generateParams: (rng) => ({
    a: rng.int(-5, 5),
    b: rng.int(2, 7),
    closed: rng.chance(0.5),
  }),
  isValid: (p) => p.b > 0,
  build(p) {
    const x1 = p.a - p.b;
    const x2 = p.a + p.b;
    const sign = p.closed ? '\\ge' : '>';
    const rBr1 = p.closed ? '\\rangle' : ')';
    const lBr2 = p.closed ? '\\langle' : '(';
    const ans = `(-\\infty,\\ ${x1}${rBr1} \\cup ${lBr2}${x2},\\ +\\infty)`;
    const inside = linearTex(1, -p.a);
    return {
      instruction: 'Rozwiąż nierówność i zapisz rozwiązanie jako sumę przedziałów.',
      promptLatex: `|${inside}| ${sign} ${p.b}`,
      answer: { kind: 'interval', latex: ans, label: 'x \\in' },
      steps: [
        {
          kind: 'formula',
          title: 'Nierówność typu |w| ≥ b',
          latex: `|w| ${sign} b \\iff w \\le -b \\quad\\text{lub}\\quad w ${sign} b`,
        },
        {
          kind: 'substitution',
          latex: `${inside} ${p.closed ? '\\le' : '<'} -${p.b} \\qquad\\text{lub}\\qquad ${inside} ${sign} ${p.b}`,
        },
        {
          kind: 'calculation',
          latex: `x ${p.closed ? '\\le' : '<'} ${x1} \\qquad\\text{lub}\\qquad x ${sign} ${x2}`,
          comment: 'Zapisujemy odpowiedź za pomocą sumy dwóch przedziałów.',
        },
        { kind: 'result', latex: `x \\in ${ans}` },
      ],
    };
  },
  verify: (p) => p.a - p.b < p.a + p.b,
});

const wartoscBezwzglednaPierwiastek = defineTemplate<{ k: number; m: number }>({
  id: 'ss-abs-03',
  topicId: T_ABS,
  difficulty: 2,
  title: 'Wartość bezwzględna wyrażenia z pierwiastkiem (Matura)',
  generateParams(rng) {
    // k takie, że m > √k (np. √5 - 3 < 0)
    const k = rng.pick([2, 3, 5, 6, 7, 10]);
    const minM = Math.floor(Math.sqrt(k)) + 1;
    const m = rng.int(minM, minM + 3);
    return { k, m };
  },
  isValid: (p) => p.m * p.m > p.k,
  build(p) {
    // |√k - m| + √k = (m - √k) + √k = m
    return {
      instruction: 'Oblicz dokładną wartość wyrażenia.',
      promptLatex: `|\\sqrt{${p.k}} - ${p.m}| + \\sqrt{${p.k}}`,
      answer: { kind: 'value', latex: String(p.m) },
      steps: [
        {
          kind: 'formula',
          title: 'Definicja wartości bezwzględnej',
          latex: '|w| = \\begin{cases} w, & \\text{gdy } w \\ge 0 \\\\ -w, & \\text{gdy } w < 0 \\end{cases}',
          comment: 'Sprawdzamy znak liczby pod wartością bezwzględną.',
        },
        {
          kind: 'substitution',
          latex: `\\sqrt{${p.k}} < \\sqrt{${p.m * p.m}} = ${p.m} \\implies \\sqrt{${p.k}} - ${p.m} < 0`,
          comment: 'Wyrażenie pod modułem jest ujemne, więc zmieniamy znaki na przeciwne.',
        },
        {
          kind: 'calculation',
          latex: `(${p.m} - \\sqrt{${p.k}}) + \\sqrt{${p.k}} = ${p.m}`,
          comment: 'Pierwiastki redukują się do zera.',
        },
        { kind: 'result', latex: String(p.m) },
      ],
    };
  },
  verify: (p) => p.m > Math.sqrt(p.k),
});

// ==================== 2. WYRAŻENIA ALGEBRAICZNE, WIELOMIANY, WYMIERNE ====================

const T_ALG = 'ss-p-wyrazenia-wielomiany';

const wzorySkroconegoAlgebra = defineTemplate<{ a: number; b: number }>({
  id: 'ss-alg-01',
  topicId: T_ALG,
  difficulty: 2,
  title: 'Wzory skróconego mnożenia na wyrażeniach algebraicznych',
  generateParams: (rng) => ({
    a: rng.int(2, 4),
    b: rng.int(1, 5),
  }),
  isValid: (p) => p.a >= 2 && p.b >= 1,
  build(p) {
    // (ax - b)^2 - (ax + b)(ax - b) = a^2x^2 - 2abx + b^2 - (a^2x^2 - b^2) = -2abx + 2b^2
    const coefX = -2 * p.a * p.b;
    const c0 = 2 * p.b * p.b;
    const ans = linearTex(coefX, c0);
    return {
      instruction: 'Doprowadź wyrażenie do najprostszej postaci.',
      promptLatex: `(${p.a}x - ${p.b})^2 - (${p.a}x + ${p.b})(${p.a}x - ${p.b})`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Wzory skróconego mnożenia',
          latex: '(A - B)^2 = A^2 - 2AB + B^2, \\qquad (A + B)(A - B) = A^2 - B^2',
        },
        {
          kind: 'substitution',
          latex: `(${p.a * p.a}x^2 - ${2 * p.a * p.b}x + ${p.b * p.b}) - (${p.a * p.a}x^2 - ${p.b * p.b})`,
          comment: 'Pamiętamy o nawiasie po znaku minus!',
        },
        {
          kind: 'calculation',
          latex: `${p.a * p.a}x^2 - ${2 * p.a * p.b}x + ${p.b * p.b} - ${p.a * p.a}x^2 + ${p.b * p.b} = ${ans}`,
          comment: 'Wyrazy z $x^2$ się skracają.',
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (p) => {
    const x = 3;
    return (p.a * x - p.b) ** 2 - (p.a * x + p.b) * (p.a * x - p.b) === -2 * p.a * p.b * x + 2 * p.b * p.b;
  },
});

const wielomianGrupowanie = defineTemplate<{ r: number; k: number }>({
  id: 'ss-alg-02',
  topicId: T_ALG,
  difficulty: 3,
  title: 'Rozkład wielomianu 3. stopnia metodą grupowania wyrazów (Matura)',
  generateParams: (rng) => ({
    r: rng.intExcept(-5, 5, [0]),
    k: rng.int(1, 5),
  }),
  isValid: (p) => p.r !== 0 && p.k > 0 && Math.abs(p.r) !== p.k,
  build(p) {
    // (x - r)(x^2 - k^2) = x^3 - r x^2 - k^2 x + r k^2 = 0 -> pierwiastki: r, -k, k
    const k2 = p.k * p.k;
    const poly = [
      'x^3',
      p.r > 0 ? `- ${p.r === 1 ? '' : p.r}x^2` : `+ ${-p.r === 1 ? '' : -p.r}x^2`,
      `- ${k2 === 1 ? '' : k2}x`,
      signed(p.r * k2),
    ].join(' ');
    const roots = [String(p.r), String(-p.k), String(p.k)];
    return {
      instruction: 'Rozwiąż równanie wielomianowe.',
      promptLatex: `${poly} = 0`,
      answer: { kind: 'set', values: roots },
      steps: [
        {
          kind: 'formula',
          title: 'Metoda grupowania wyrazów',
          latex: 'x^2(x - r) - k^2(x - r) = (x - r)(x^2 - k^2) = (x - r)(x - k)(x + k)',
          comment: 'Wyłączamy wspólny czynnik przed nawias w parach wyrazów.',
        },
        {
          kind: 'substitution',
          latex: `x^2(${linearTex(1, -p.r)}) - ${k2}(${linearTex(1, -p.r)}) = 0`,
        },
        {
          kind: 'calculation',
          latex: `(${linearTex(1, -p.r)})(x - ${p.k})(x + ${p.k}) = 0`,
          comment: 'Iloczyn jest równy zero, gdy co najmniej jeden z czynników jest równy zero.',
        },
        { kind: 'result', latex: `x \\in \\{${roots.join(',\\ ')}\\}` },
      ],
    };
  },
  verify: (p) => Math.abs(p.r) !== p.k,
});

const skracanieWymiernych = defineTemplate<{ a: number; b: number }>({
  id: 'ss-alg-03',
  topicId: T_ALG,
  difficulty: 3,
  title: 'Skracanie ułamka algebraicznego (Matura)',
  generateParams: (rng) => ({
    a: rng.int(1, 6),
    b: rng.intExcept(-6, 6, [0]),
  }),
  isValid: (p) => p.b !== p.a && p.b !== -p.a,
  build(p) {
    // (x^2 - a^2) / ((x - a)(x + b))? Lepiej rozwinięty mianownik: x^2 + (b - a)x - ab = (x - a)(x + b)
    // Uproszczenie daje (x + a) / (x + b)
    const den = quadraticTex(1, p.b - p.a, -p.a * p.b);
    const ans = `\\frac{${linearTex(1, p.a)}}{${linearTex(1, p.b)}}`;
    return {
      instruction: `Skróć ułamek algebraiczny (dla $x \\ne ${p.a}$ oraz $x \\ne ${-p.b}$).`,
      promptLatex: `\\frac{x^2 - ${p.a * p.a}}{${den}}`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Rozkład licznika i mianownika na czynniki',
          latex: 'x^2 - a^2 = (x - a)(x + a)',
          comment: 'Aby skrócić ułamek algebraiczny, zapisujemy licznik i mianownik w postaci iloczynowej.',
        },
        {
          kind: 'substitution',
          latex: `\\frac{(x - ${p.a})(x + ${p.a})}{(x - ${p.a})(${linearTex(1, p.b)})}`,
        },
        {
          kind: 'calculation',
          latex: `= ${ans}`,
          comment: `Skracamy wspólny czynnik $(x - ${p.a})$.`,
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (p) => p.a > 0 && Math.abs(p.b) !== p.a,
});

// ==================== 3. NIERÓWNOŚCI KWADRATOWE, ILOCZYNOWE, WYMIERNE ====================

const T_NIER = 'ss-p-nierownosci-kwadratowe';

const nierownoscKwadratowaPrzedzial = defineTemplate<{ x1: number; x2: number; closed: boolean }>({
  id: 'ss-nier-01',
  topicId: T_NIER,
  difficulty: 2,
  title: 'Nierówność kwadratowa ax² + bx + c ≤ 0 (przedział pojedynczy)',
  generateParams(rng) {
    const x1 = rng.int(-6, 1);
    const x2 = rng.int(x1 + 2, 7);
    return { x1, x2, closed: rng.chance(0.55) };
  },
  isValid: (p) => p.x1 < p.x2,
  build(p) {
    const b = -(p.x1 + p.x2);
    const c = p.x1 * p.x2;
    const delta = b * b - 4 * c;
    const sqrtD = Math.round(Math.sqrt(delta));
    const sign = p.closed ? '\\le' : '<';
    const ans = `${p.closed ? '\\langle' : '('}${p.x1},\\ ${p.x2}${p.closed ? '\\rangle' : ')'}`;
    return {
      instruction: 'Rozwiąż nierówność kwadratową i zapisz rozwiązanie w postaci przedziału.',
      promptLatex: `${quadraticTex(1, b, c)} ${sign} 0`,
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [p.x1 - 3, p.x2 + 3],
        yRange: [-Math.max(8, Math.ceil(delta / 4) + 2), 10],
        functions: [{ kind: 'quadratic', a: 1, b, c }],
      },
      answer: { kind: 'interval', latex: ans, label: 'x \\in' },
      steps: [
        {
          kind: 'formula',
          title: 'Miejsca zerowe i wykres paraboli',
          latex: '\\Delta = b^2 - 4ac, \\qquad x_{1,2} = \\frac{-b \\mp \\sqrt{\\Delta}}{2a}',
          comment: 'Współczynnik $a = 1 > 0$, więc ramiona paraboli są skierowane w górę.',
        },
        {
          kind: 'substitution',
          latex: `\\Delta = ${paren(b)}^2 - 4 \\cdot 1 \\cdot ${paren(c)} = ${delta}, \\quad \\sqrt{\\Delta} = ${sqrtD}`,
        },
        {
          kind: 'calculation',
          latex: `x_1 = ${p.x1}, \\quad x_2 = ${p.x2} \\implies x \\in ${ans}`,
          comment: 'Parabola leży pod osią $OX$ między miejscami zerowymi.',
        },
        { kind: 'result', latex: `x \\in ${ans}` },
      ],
    };
  },
  verify: (p) => p.x1 < p.x2,
});

const nierownoscKwadratowaSuma = defineTemplate<{ x1: number; x2: number; closed: boolean }>({
  id: 'ss-nier-02',
  topicId: T_NIER,
  difficulty: 3,
  title: 'Nierówność kwadratowa x² + bx + c ≥ 0 (suma przedziałów)',
  generateParams(rng) {
    const x1 = rng.int(-6, 0);
    const x2 = rng.int(x1 + 2, 6);
    return { x1, x2, closed: rng.chance(0.5) };
  },
  isValid: (p) => p.x1 < p.x2,
  build(p) {
    const b = -(p.x1 + p.x2);
    const c = p.x1 * p.x2;
    const delta = b * b - 4 * c;
    const sign = p.closed ? '\\ge' : '>';
    const r1 = p.closed ? '\\rangle' : ')';
    const l2 = p.closed ? '\\langle' : '(';
    const ans = `(-\\infty,\\ ${p.x1}${r1} \\cup ${l2}${p.x2},\\ +\\infty)`;
    return {
      instruction: 'Rozwiąż nierówność kwadratową.',
      promptLatex: `${quadraticTex(1, b, c)} ${sign} 0`,
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [p.x1 - 3, p.x2 + 3],
        yRange: [-Math.max(8, Math.ceil(delta / 4) + 2), 10],
        functions: [{ kind: 'quadratic', a: 1, b, c }],
      },
      answer: { kind: 'interval', latex: ans, label: 'x \\in' },
      steps: [
        {
          kind: 'formula',
          title: 'Szkic paraboli',
          latex: 'a = 1 > 0 \\implies \\text{ramiona paraboli skierowane w górę}',
        },
        {
          kind: 'substitution',
          latex: `\\Delta = ${delta} \\implies x_1 = ${p.x1},\\quad x_2 = ${p.x2}`,
        },
        {
          kind: 'calculation',
          latex: `x \\in ${ans}`,
          comment: 'Wartości dodatnie (nad osią $OX$) leżą na zewnątrz miejsc zerowych.',
        },
        { kind: 'result', latex: `x \\in ${ans}` },
      ],
    };
  },
  verify: (p) => p.x1 < p.x2,
});

const nierownoscKwadratowaUjemneA = defineTemplate<{ x1: number; x2: number }>({
  id: 'ss-nier-03',
  topicId: T_NIER,
  difficulty: 3,
  title: 'Nierówność kwadratowa z ujemnym współczynnikiem a (Matura)',
  generateParams(rng) {
    const x1 = rng.int(-5, 1);
    const x2 = rng.int(x1 + 2, 7);
    return { x1, x2 };
  },
  isValid: (p) => p.x1 < p.x2,
  build(p) {
    // -(x - x1)(x - x2) >= 0  <=> -x^2 + (x1+x2)x - x1*x2 >= 0
    const b = p.x1 + p.x2;
    const c = -p.x1 * p.x2;
    const ans = `\\langle ${p.x1},\\ ${p.x2} \\rangle`;
    return {
      instruction: 'Rozwiąż nierówność kwadratową.',
      promptLatex: `${quadraticTex(-1, b, c)} \\ge 0`,
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [p.x1 - 3, p.x2 + 3],
        yRange: [-10, Math.max(8, Math.ceil(((p.x2 - p.x1) ** 2) / 4) + 2)],
        functions: [{ kind: 'quadratic', a: -1, b, c }],
      },
      answer: { kind: 'interval', latex: ans, label: 'x \\in' },
      steps: [
        {
          kind: 'formula',
          title: 'Kierunek ramion paraboli',
          latex: 'a = -1 < 0 \\implies \\text{ramiona paraboli skierowane w dół}',
          comment: 'Wartości nieujemne ($\\ge 0$) parabola przyjmuje pomiędzy swoimi miejscami zerowymi.',
        },
        {
          kind: 'substitution',
          latex: `\\Delta = ${b * b - 4 * -1 * c}, \\qquad x_1 = ${p.x1},\\ x_2 = ${p.x2}`,
        },
        {
          kind: 'calculation',
          latex: `x \\in ${ans}`,
        },
        { kind: 'result', latex: `x \\in ${ans}` },
      ],
    };
  },
  verify: (p) => p.x1 < p.x2,
});

const T_ILOCZ = 'ss-p-rownania-iloczynowe-uklady';

const rownanieIloczynowe = defineTemplate<{ r1: number; r2: number; posSquare: number }>({
  id: 'ss-ilocz-01',
  topicId: T_ILOCZ,
  difficulty: 2,
  title: 'Równanie wielomianowe w postaci iloczynowej (Matura)',
  generateParams: (rng) => ({
    r1: rng.intExcept(-7, 7, [0]),
    r2: rng.intExcept(-7, 7, [0]),
    posSquare: rng.int(1, 9),
  }),
  isValid: (p) => p.r1 !== p.r2,
  build(p) {
    return {
      instruction: 'Rozwiąż równanie.',
      promptLatex: `(${linearTex(1, -p.r1)})(${linearTex(1, -p.r2)})(x^2 + ${p.posSquare}) = 0`,
      answer: { kind: 'set', values: [String(p.r1), String(p.r2)] },
      steps: [
        {
          kind: 'formula',
          title: 'Kiedy iloczyn jest równy zero?',
          latex: 'A \\cdot B \\cdot C = 0 \\iff A = 0 \\ \\lor\\ B = 0 \\ \\lor\\ C = 0',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(1, -p.r1)} = 0 \\quad\\lor\\quad ${linearTex(1, -p.r2)} = 0 \\quad\\lor\\quad x^2 + ${p.posSquare} = 0`,
        },
        {
          kind: 'calculation',
          latex: `x = ${p.r1} \\quad\\lor\\quad x = ${p.r2} \\qquad (x^2 + ${p.posSquare} > 0 \\text{ dla każdego } x \\in \\mathbb{R})`,
          comment: `Trzeci nawias $x^2 + ${p.posSquare}$ nigdy nie jest równy zero w zbiorze liczb rzeczywistych.`,
        },
        { kind: 'result', latex: `x_1 = ${p.r1},\\quad x_2 = ${p.r2}` },
      ],
    };
  },
  verify: (p) => p.r1 !== p.r2 && p.posSquare > 0,
});

const rownanieWymierneDziedzina = defineTemplate<{ validRoot: number; forbiddenRoot: number }>({
  id: 'ss-ilocz-02',
  topicId: T_ILOCZ,
  difficulty: 3,
  title: 'Równanie wymierne z pułapką dziedziny (Matura)',
  generateParams(rng) {
    const k = rng.int(2, 7);
    const sign = rng.sign();
    return { validRoot: sign * k, forbiddenRoot: -sign * k };
  },
  isValid: (p) => Math.abs(p.validRoot) === Math.abs(p.forbiddenRoot) && p.validRoot !== p.forbiddenRoot,
  build(p) {
    const k2 = p.validRoot * p.validRoot;
    return {
      instruction: 'Rozwiąż równanie wymierne, pamiętając o wyznaczeniu dziedziny.',
      promptLatex: `\\frac{x^2 - ${k2}}{${linearTex(1, -p.forbiddenRoot)}} = 0`,
      answer: { kind: 'set', values: [String(p.validRoot)] },
      steps: [
        {
          kind: 'formula',
          title: 'Równanie wymierne',
          latex: '\\frac{L(x)}{M(x)} = 0 \\iff L(x) = 0 \\quad\\text{oraz}\\quad M(x) \\ne 0',
          comment: 'Mianownik ułamka nigdy nie może być równy zero!',
        },
        {
          kind: 'substitution',
          latex: `\\text{Dziedzina: } ${linearTex(1, -p.forbiddenRoot)} \\ne 0 \\implies x \\ne ${p.forbiddenRoot}`,
        },
        {
          kind: 'calculation',
          latex: `x^2 - ${k2} = 0 \\implies x = ${p.validRoot} \\ \\lor\\ x = ${p.forbiddenRoot} \\notin D`,
          comment: `Odrzucamy $x = ${p.forbiddenRoot}$, ponieważ nie należy do dziedziny równania.`,
        },
        { kind: 'result', latex: `x = ${p.validRoot}` },
      ],
    };
  },
  verify: (p) => p.validRoot ** 2 === p.forbiddenRoot ** 2 && p.validRoot !== p.forbiddenRoot,
});

const ukladPunktPrzeciecia = defineTemplate<{ x: number; y: number; a1: number; a2: number }>({
  id: 'ss-ilocz-03',
  topicId: T_ILOCZ,
  difficulty: 2,
  title: 'Punkt przecięcia dwóch prostych (układ równań)',
  generateParams: (rng) => ({
    x: rng.int(-5, 5),
    y: rng.int(-6, 6),
    a1: rng.int(1, 3),
    a2: rng.int(-3, -1),
  }),
  isValid: (p) => p.a1 !== p.a2,
  build(p) {
    const b1 = p.y - p.a1 * p.x;
    const b2 = p.y - p.a2 * p.x;
    return {
      instruction: `Wyznacz współrzędne punktu przecięcia prostych o równaniach $y = ${linearTex(p.a1, b1)}$ oraz $y = ${linearTex(p.a2, b2)}$.`,
      promptLatex: '',
      figure: {
        type: 'coord-plane',
        mode: 'plot',
        xRange: [p.x - 6, p.x + 6],
        yRange: [p.y - 6, p.y + 6],
        functions: [
          { kind: 'linear', a: p.a1, b: b1, color: '#4f46e5' },
          { kind: 'linear', a: p.a2, b: b2, color: '#0284c7' },
        ],
      },
      answer: {
        kind: 'multi',
        fields: [
          { label: 'x', latex: String(p.x) },
          { label: 'y', latex: String(p.y) },
        ],
      },
      steps: [
        {
          kind: 'formula',
          title: 'Punkt przecięcia dwóch wykresów',
          latex: 'y_1 = y_2 \\implies a_1 x + b_1 = a_2 x + b_2',
          comment: 'Przyrównujemy prawe strony równań obu prostych.',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(p.a1, b1)} = ${linearTex(p.a2, b2)}`,
        },
        {
          kind: 'calculation',
          latex: `${p.a1 - p.a2}x = ${b2 - b1} \\implies x = ${p.x}, \\qquad y = ${p.y}`,
          comment: 'Obliczamy $x$, a następnie podstawiamy do równania pierwszej prostej.',
        },
        { kind: 'result', latex: `(${p.x},\\ ${p.y})` },
      ],
    };
  },
  verify: (p) => p.a1 !== p.a2,
});

export const ssMaturaLiczbyAlgebraRownaniaTemplates = [
  potegaWymierna,
  procentSkladany,
  bladWzgledny,
  nierownoscAbsMniejsza,
  nierownoscAbsWieksza,
  wartoscBezwzglednaPierwiastek,
  wzorySkroconegoAlgebra,
  wielomianGrupowanie,
  skracanieWymiernych,
  nierownoscKwadratowaPrzedzial,
  nierownoscKwadratowaSuma,
  nierownoscKwadratowaUjemneA,
  rownanieIloczynowe,
  rownanieWymierneDziedzina,
  ukladPunktPrzeciecia,
];

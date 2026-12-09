import { defineTemplate } from '../../../engine/types';
import { numTex, numText, paren } from '../../../math/format';
import { eq, frac, fracTex, gcd, lcm, rawFracTex } from '../../../math/fraction';

// ==================== KLASA 4: KOLEJNOŚĆ DZIAŁAŃ I LICZBY UJEMNE ====================

const T_KOL = 'sp-kl4-kolejnosc';

const kolNawiasy = defineTemplate<{ a: number; b: number; c: number; d: number }>({
  id: 'sp-kol-01',
  topicId: T_KOL,
  difficulty: 1,
  title: 'Kolejność wykonywania działań z nawiasem',
  generateParams: (rng) => ({
    a: rng.int(12, 40),
    b: rng.int(2, 8),
    c: rng.int(2, 7),
    d: rng.int(2, 6),
  }),
  isValid: (p) => p.a > 0 && p.b > 0,
  build(p) {
    const sum = p.b + p.c;
    const prod = sum * p.d;
    const res = p.a + prod;
    return {
      instruction: 'Oblicz, pamiętając o kolejności wykonywania działań.',
      promptLatex: `${p.a} + (${p.b} + ${p.c}) \\cdot ${p.d}`,
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Kolejność wykonywania działań',
          latex: '1.\\ (\\dots) \\quad\\rightarrow\\quad 2.\\ \\cdot,\\ : \\quad\\rightarrow\\quad 3.\\ +,\\ -',
          comment: 'Najpierw obliczamy działanie w nawiasie, potem mnożenie, a na końcu dodawanie.',
        },
        {
          kind: 'substitution',
          latex: `${p.a} + ${sum} \\cdot ${p.d}`,
          comment: `W nawiasie: $${p.b} + ${p.c} = ${sum}$.`,
        },
        {
          kind: 'calculation',
          latex: `${p.a} + ${prod} = ${res}`,
          comment: `Mnożymy $${sum} \\cdot ${p.d} = ${prod}$, a na końcu dodajemy $${p.a}$.`,
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify: (p) => p.a + (p.b + p.c) * p.d > 0,
});

const kolLiczbyUjemne = defineTemplate<{ a: number; b: number; c: number }>({
  id: 'sp-kol-02',
  topicId: T_KOL,
  difficulty: 2,
  title: 'Dodawanie i odejmowanie liczb całkowitych (ujemnych)',
  generateParams: (rng) => ({
    a: rng.int(-15, -3),
    b: rng.int(-12, -2),
    c: rng.int(4, 18),
  }),
  isValid: (p) => p.a < 0 && p.b < 0 && p.c > 0,
  build(p) {
    // a - b + c = a + (-b) + c
    const first = p.a - p.b;
    const res = first + p.c;
    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: `${p.a} - (${p.b}) + ${p.c}`,
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Odejmowanie liczby ujemnej',
          latex: 'a - (-k) = a + k',
          comment: 'Dwa minusy obok siebie zamieniają się na plus.',
        },
        {
          kind: 'substitution',
          latex: `${p.a} + ${-p.b} + ${p.c}`,
        },
        {
          kind: 'calculation',
          latex: `${first} + ${p.c} = ${res}`,
          comment: `Najpierw $${numText(p.a)} + ${-p.b} = ${numText(first)}$, a potem dodajemy $${p.c}$.`,
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify: (p) => Number.isInteger(p.a - p.b + p.c),
});

const kolMnozenieDzielenieUjemnych = defineTemplate<{ q: number; d: number; m: number }>({
  id: 'sp-kol-03',
  topicId: T_KOL,
  difficulty: 3,
  title: 'Mnożenie i dzielenie liczb całkowitych',
  generateParams: (rng) => ({
    q: rng.intExcept(-8, 8, [0, 1, -1]),
    d: rng.intExcept(-7, 7, [0, 1, -1]),
    m: rng.intExcept(-6, 6, [0, 1, -1]),
  }),
  isValid: (p) => p.q * p.d < 0 || p.m < 0,
  build(p) {
    const dividend = p.q * p.d;
    const prod = p.d * p.m;
    const res = p.q - prod;
    return {
      instruction: 'Oblicz.',
      promptLatex: `${paren(dividend)} : ${paren(p.d)} - ${paren(p.d)} \\cdot ${paren(p.m)}`,
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Znaki w mnożeniu i dzieleniu',
          latex: '(-) \\cdot (-) = (+), \\qquad (+) \\cdot (-) = (-)',
          comment: 'Najpierw wykonujemy dzielenie oraz mnożenie, zwracając uwagę na znaki.',
        },
        {
          kind: 'substitution',
          latex: `${p.q} - ${paren(prod)}`,
          comment: `Iloraz to $${numText(p.q)}$, a iloczyn to $${numText(prod)}$.`,
        },
        {
          kind: 'calculation',
          latex: `${p.q} ${prod < 0 ? `+ ${-prod}` : `- ${prod}`} = ${res}`,
          comment: 'Wykonujemy końcowe działanie.',
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify: (p) => (p.q * p.d) / p.d - p.d * p.m === p.q - p.d * p.m,
});

// ==================== KLASA 5: SKRACANIE UŁAMKÓW, NWD I NWW ====================

const T_SKR = 'sp-kl5-ulamki-skracanie';

const skracanieUlamka = defineTemplate<{ p: number; q: number; k: number }>({
  id: 'sp-skr-01',
  topicId: T_SKR,
  difficulty: 1,
  title: 'Skracanie ułamka do postaci nieskracalnej',
  generateParams(rng) {
    const q = rng.pick([3, 4, 5, 6, 7, 8, 9]);
    const p = rng.int(1, q - 1);
    const g = gcd(p, q);
    return { p: p / g, q: q / g, k: rng.int(3, 9) };
  },
  isValid: (p) => p.q > 1 && gcd(p.p, p.q) === 1 && p.k > 1,
  build(p) {
    const bigN = p.p * p.k;
    const bigD = p.q * p.k;
    const res = frac(p.p, p.q);
    return {
      instruction: 'Skróć ułamek do postaci nieskracalnej.',
      promptLatex: rawFracTex(bigN, bigD),
      answer: { kind: 'value', latex: fracTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Skracanie ułamka',
          latex: '\\frac{a \\cdot k}{b \\cdot k} = \\frac{a}{b}',
          comment: 'Dzielimy licznik i mianownik przez ich największy wspólny dzielnik (NWD).',
        },
        {
          kind: 'substitution',
          latex: `\\text{NWD}(${bigN},\\ ${bigD}) = ${p.k}`,
        },
        {
          kind: 'calculation',
          latex: `\\frac{${bigN} : ${p.k}}{${bigD} : ${p.k}} = ${fracTex(res)}`,
          comment: `Dzielimy górę i dół przez $${p.k}$.`,
        },
        { kind: 'result', latex: fracTex(res) },
      ],
    };
  },
  verify: (p) => eq(frac(p.p * p.k, p.q * p.k), frac(p.p, p.q)),
});

const nwdDwochLiczb = defineTemplate<{ a: number; b: number; g: number }>({
  id: 'sp-skr-02',
  topicId: T_SKR,
  difficulty: 2,
  title: 'Największy wspólny dzielnik (NWD)',
  generateParams(rng) {
    const g = rng.pick([4, 6, 7, 8, 9, 12, 15]);
    const m1 = rng.pick([2, 3, 4, 5]);
    const m2 = rng.pick([2, 3, 5, 7]);
    return { a: g * m1, b: g * m2, g: gcd(g * m1, g * m2) };
  },
  isValid: (p) => p.a !== p.b && p.g > 1 && p.a <= 150 && p.b <= 150,
  build(p) {
    return {
      instruction: `Oblicz największy wspólny dzielnik liczb $${p.a}$ oraz $${p.b}$.`,
      promptLatex: `\\text{NWD}(${p.a},\\ ${p.b}) =`,
      answer: { kind: 'value', latex: String(p.g) },
      steps: [
        {
          kind: 'formula',
          title: 'Największy wspólny dzielnik',
          latex: `a = d \\cdot k_1,\\quad b = d \\cdot k_2`,
          comment: 'Szukamy największej liczby naturalnej, przez którą dzielą się obie liczby bez reszty.',
        },
        {
          kind: 'calculation',
          latex: `${p.a} = ${p.g} \\cdot ${p.a / p.g}, \\qquad ${p.b} = ${p.g} \\cdot ${p.b / p.g}`,
          comment: `Liczby $${p.a / p.g}$ oraz $${p.b / p.g}$ nie mają już wspólnych dzielników większych od 1.`,
        },
        { kind: 'result', latex: String(p.g) },
      ],
    };
  },
  verify: (p) => gcd(p.a, p.b) === p.g,
});

const nwwZadanie = defineTemplate<{ a: number; b: number }>({
  id: 'sp-skr-03',
  topicId: T_SKR,
  difficulty: 3,
  title: 'Najmniejsza wspólna wielokrotność (NWW) – zadanie praktyczne',
  generateParams: (rng) => ({
    a: rng.pick([6, 8, 9, 10, 12, 15]),
    b: rng.pick([8, 10, 12, 15, 18, 20]),
  }),
  isValid: (p) => p.a !== p.b && p.a % p.b !== 0 && p.b % p.a !== 0,
  build(p) {
    const g = gcd(p.a, p.b);
    const l = lcm(p.a, p.b);
    return {
      instruction: `Autobus linii A odjeżdża z pętli co $${p.a}$ minut, a linii B co $${p.b}$ minut. Oba autobusy odjechały jednocześnie. Za ile minut ponownie odjadą razem?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(l), unit: '\\text{min}' },
      steps: [
        {
          kind: 'formula',
          title: 'Związek między NWW i NWD',
          latex: '\\text{NWW}(a, b) = \\frac{a \\cdot b}{\\text{NWD}(a, b)}',
          comment: 'Szukany czas to najmniejsza wspólna wielokrotność obu odstępów czasu.',
        },
        {
          kind: 'substitution',
          latex: `\\text{NWD}(${p.a},\\ ${p.b}) = ${g} \\implies \\text{NWW}(${p.a},\\ ${p.b}) = \\frac{${p.a} \\cdot ${p.b}}{${g}}`,
        },
        {
          kind: 'calculation',
          latex: `= \\frac{${p.a * p.b}}{${g}} = ${l}`,
          comment: 'Obliczamy iloraz.',
        },
        { kind: 'result', latex: `${l}\\ \\text{min}` },
      ],
    };
  },
  verify: (p) => lcm(p.a, p.b) % p.a === 0 && lcm(p.a, p.b) % p.b === 0,
});

// ==================== KLASA 6: UŁAMKI DZIESIĘTNE I ZAOKRĄGLANIE ====================

const T_DZIES = 'sp-kl6-dziesietne-dzialania';

/** Działania na ułamkach dziesiętnych reprezentowanych jako liczby całkowite setnych. */
const dziesDodawanieOdejmowanie = defineTemplate<{ a100: number; b100: number; op: '+' | '-' }>({
  id: 'sp-dzies-01',
  topicId: T_DZIES,
  difficulty: 1,
  title: 'Dodawanie i odejmowanie ułamków dziesiętnych',
  generateParams(rng) {
    const a100 = rng.int(215, 985); // np. 4,35
    const b100 = rng.int(110, a100 - 25); // różna liczba cyfr po przecinku też się zdarzy
    return { a100, b100, op: rng.chance(0.5) ? '+' : '-' };
  },
  isValid: (p) => p.a100 % 100 !== 0 && p.b100 % 100 !== 0 && p.a100 > p.b100,
  build(p) {
    const a = p.a100 / 100;
    const b = p.b100 / 100;
    const res100 = p.op === '+' ? p.a100 + p.b100 : p.a100 - p.b100;
    const res = res100 / 100;
    return {
      instruction: 'Oblicz.',
      promptLatex: `${numTex(a)} ${p.op} ${numTex(b)}`,
      answer: { kind: 'value', latex: numTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Przecinek pod przecinkiem',
          latex: '\\text{jedności do jedności, części dziesiąte do dziesiątych, setne do setnych}',
          comment: 'Wyrównujemy liczbę cyfr po przecinku (w razie potrzeby dopisujemy zero na końcu).',
        },
        {
          kind: 'calculation',
          latex: `${numTex(a)} ${p.op} ${numTex(b)} = ${numTex(res)}`,
          comment: p.op === '+' ? 'Dodajemy ułamki dziesiętne.' : 'Odejmujemy ułamki dziesiętne.',
        },
        { kind: 'result', latex: numTex(res) },
      ],
    };
  },
  verify: (p) => (p.op === '+' ? p.a100 + p.b100 : p.a100 - p.b100) > 0,
});

const dziesMnozenieDzielenie = defineTemplate<{ q10: number; d10: number; op: 'mul' | 'div' }>({
  id: 'sp-dzies-02',
  topicId: T_DZIES,
  difficulty: 2,
  title: 'Mnożenie i dzielenie ułamków dziesiętnych',
  generateParams: (rng) => ({
    q10: rng.intExcept(12, 65, [20, 30, 40, 50, 60]),
    d10: rng.pick([2, 4, 5, 8, 12, 15, 25]),
    op: rng.chance(0.5) ? 'mul' : 'div',
  }),
  isValid: (p) => p.q10 % 10 !== 0 && p.d10 % 10 !== 0,
  build(p) {
    if (p.op === 'mul') {
      const a = p.q10 / 10;
      const b = p.d10 / 10;
      const prodInt = p.q10 * p.d10;
      const res = prodInt / 100;
      return {
        instruction: 'Oblicz iloczyn ułamków dziesiętnych.',
        promptLatex: `${numTex(a)} \\cdot ${numTex(b)}`,
        answer: { kind: 'value', latex: numTex(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Mnożenie ułamków dziesiętnych',
            latex: '\\text{Mnożymy jak liczby naturalne i oddzielamy tyle cyfr po przecinku, ile było łącznie.}',
          },
          {
            kind: 'substitution',
            latex: `${p.q10} \\cdot ${p.d10} = ${prodInt}`,
            comment: 'W obu czynnikach są łącznie 2 cyfry po przecinku.',
          },
          {
            kind: 'calculation',
            latex: `${numTex(a)} \\cdot ${numTex(b)} = ${numTex(res)}`,
            comment: 'Oddzielamy przecinkiem dwie cyfry od prawej strony.',
          },
          { kind: 'result', latex: numTex(res) },
        ],
      };
    }

    // Dzielenie od wyniku w tył: dividend = (q10 * d10) / 100, dzielnik = d10 / 10, wynik = q10 / 10
    const dividend100 = p.q10 * p.d10;
    const dividend = dividend100 / 100;
    const divisor = p.d10 / 10;
    const res = p.q10 / 10;
    return {
      instruction: 'Oblicz iloraz ułamków dziesiętnych.',
      promptLatex: `${numTex(dividend)} : ${numTex(divisor)}`,
      answer: { kind: 'value', latex: numTex(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Przesuwanie przecinka w dzieleniu',
          latex: 'a : b = (a \\cdot 10) : (b \\cdot 10)',
          comment: 'Przesuwamy przecinek w obu liczbach w prawo tak, aby dzielnik był liczbą naturalną.',
        },
        {
          kind: 'substitution',
          latex: `${numTex(dividend)} : ${numTex(divisor)} = ${numTex(dividend100 / 10)} : ${p.d10}`,
          comment: 'Przesuwamy przecinek o 1 miejsce w prawo.',
        },
        {
          kind: 'calculation',
          latex: `${numTex(dividend100 / 10)} : ${p.d10} = ${numTex(res)}`,
          comment: 'Dzielimy przez liczbę naturalną.',
        },
        { kind: 'result', latex: numTex(res) },
      ],
    };
  },
  verify: (p) => p.q10 * p.d10 > 0,
});

const dziesZaokraglanie = defineTemplate<{ intPart: number; d1: number; d2: number; d3: number; place: 'tenth' | 'hundredth' }>({
  id: 'sp-dzies-03',
  topicId: T_DZIES,
  difficulty: 2,
  title: 'Zaokrąglanie ułamków dziesiętnych',
  generateParams: (rng) => ({
    intPart: rng.int(2, 49),
    d1: rng.int(1, 8),
    d2: rng.int(1, 8),
    d3: rng.intExcept(1, 9, []),
    place: rng.chance(0.5) ? 'tenth' : 'hundredth',
  }),
  isValid: (p) => p.d1 < 9 && p.d2 < 9,
  build(p) {
    const rawStr = `${p.intPart}{,}${p.d1}${p.d2}${p.d3}`;
    if (p.place === 'tenth') {
      const up = p.d2 >= 5;
      const ans = `${p.intPart}{,}${p.d1 + (up ? 1 : 0)}`;
      return {
        instruction: 'Zaokrąglij podaną liczbę do części dziesiątych.',
        promptLatex: rawStr,
        answer: { kind: 'value', latex: ans },
        steps: [
          {
            kind: 'formula',
            title: 'Reguła zaokrąglania',
            latex: '0,1,2,3,4 \\rightarrow \\text{bez zmian}, \\qquad 5,6,7,8,9 \\rightarrow \\text{w górę (+1)}',
            comment: 'Patrzymy na kolejną cyfrę na prawo od rzędu części dziesiątych (czyli na części setne).',
          },
          {
            kind: 'calculation',
            latex: `\\text{Cyfra części setnych to } ${p.d2} \\implies ${rawStr} \\approx ${ans}`,
            comment: up
              ? `Ponieważ $${p.d2} \\ge 5$, zwiększamy cyfrę części dziesiątych o 1.`
              : `Ponieważ $${p.d2} < 5$, cyfra części dziesiątych zostaje bez zmian.`,
          },
          { kind: 'result', latex: ans },
        ],
      };
    }

    const up = p.d3 >= 5;
    const ans = `${p.intPart}{,}${p.d1}${p.d2 + (up ? 1 : 0)}`;
    return {
      instruction: 'Zaokrąglij podaną liczbę do części setnych.',
      promptLatex: rawStr,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Reguła zaokrąglania',
          latex: '0,1,2,3,4 \\rightarrow \\text{bez zmian}, \\qquad 5,6,7,8,9 \\rightarrow \\text{w górę (+1)}',
          comment: 'Sprawdzamy trzecią cyfrę po przecinku (części tysięczne).',
        },
        {
          kind: 'calculation',
          latex: `\\text{Cyfra części tysięcznych to } ${p.d3} \\implies ${rawStr} \\approx ${ans}`,
          comment: up
            ? `Ponieważ $${p.d3} \\ge 5$, zaokrąglamy w górę.`
            : `Ponieważ $${p.d3} < 5$, zaokrąglamy w dół.`,
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (p) => p.d1 < 9 && p.d2 < 9,
});

// ==================== KLASA 6–8: PROCENTY (E8) ====================

const T_PROC = 'sp-kl6-procenty-wstep';

const procentLiczby = defineTemplate<{ pct: number; base: number }>({
  id: 'sp-proc-01',
  topicId: T_PROC,
  difficulty: 1,
  title: 'Obliczanie procentu danej liczby',
  generateParams(rng) {
    const pct = rng.pick([10, 15, 20, 25, 30, 40, 60, 75]);
    const step = 100 / gcd(100, pct);
    const base = step * rng.int(2, 16);
    return { pct, base };
  },
  isValid: (p) => (p.pct * p.base) % 100 === 0,
  build(p) {
    const res = (p.pct * p.base) / 100;
    const f = frac(p.pct, 100);
    return {
      instruction: `Oblicz $${p.pct}\\%$ liczby $${p.base}$.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Zamiana procentu na ułamek',
          latex: `p\\% = \\frac{p}{100}`,
          comment: 'Zamieniamy procent na ułamek i mnożymy przez podaną liczbę.',
        },
        {
          kind: 'substitution',
          latex: `${p.pct}\\% \\cdot ${p.base} = \\frac{${p.pct}}{100} \\cdot ${p.base} = ${fracTex(f)} \\cdot ${p.base}`,
        },
        {
          kind: 'calculation',
          latex: `= ${res}`,
          comment: 'Skracamy i mnożymy.',
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify: (p) => Number.isInteger((p.pct * p.base) / 100),
});

const jakimProcentem = defineTemplate<{ part: number; whole: number; pct: number }>({
  id: 'sp-proc-02',
  topicId: T_PROC,
  difficulty: 2,
  title: 'Jakim procentem jednej liczby jest druga liczba',
  generateParams(rng) {
    const pct = rng.pick([15, 20, 25, 35, 40, 45, 60, 75, 80]);
    const step = 100 / gcd(100, pct);
    const k = rng.int(2, 12);
    const whole = step * k;
    return { part: (pct * whole) / 100, whole, pct };
  },
  isValid: (p) => p.part > 0 && p.whole > p.part && (p.part * 100) / p.whole === p.pct,
  build(p) {
    const f = frac(p.part, p.whole);
    return {
      instruction: `Jakim procentem liczby $${p.whole}$ jest liczba $${p.part}$? Podaj samą liczbę procentów.`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.pct), unit: '\\%' },
      steps: [
        {
          kind: 'formula',
          title: 'Jakim procentem liczby b jest liczba a?',
          latex: '\\frac{a}{b} \\cdot 100\\%',
          comment: 'Zapisujemy stosunek obu liczb w postaci ułamka i mnożymy przez $100\\%$.',
        },
        {
          kind: 'substitution',
          latex: `\\frac{${p.part}}{${p.whole}} \\cdot 100\\% = ${fracTex(f)} \\cdot 100\\%`,
        },
        {
          kind: 'calculation',
          latex: `= ${p.pct}\\%`,
          comment: 'Obliczamy wartość w procentach.',
        },
        { kind: 'result', latex: `${p.pct}\\%` },
      ],
    };
  },
  verify: (p) => p.part * 100 === p.pct * p.whole,
});

const podwyzkaObnizka = defineTemplate<{ price: number; pct: number; kind: 'down' | 'up' }>({
  id: 'sp-proc-03',
  topicId: T_PROC,
  difficulty: 3,
  title: 'Obniżka i podwyżka ceny o podany procent (E8)',
  generateParams(rng) {
    const pct = rng.pick([10, 15, 20, 25, 30, 40]);
    const step = 100 / gcd(100, pct);
    const price = step * rng.int(4, 25);
    return { price, pct, kind: rng.chance(0.6) ? 'down' : 'up' };
  },
  isValid: (p) => (p.price * p.pct) % 100 === 0,
  build(p) {
    const change = (p.price * p.pct) / 100;
    const finalPrice = p.kind === 'down' ? p.price - change : p.price + change;
    const newPct = p.kind === 'down' ? 100 - p.pct : 100 + p.pct;
    return {
      instruction:
        p.kind === 'down'
          ? `Cena kurtki wynosiła $${p.price}\\ \\text{zł}$. W czasie promocji obniżono ją o $${p.pct}\\%$. Ile kosztuje kurtka po obniżce?`
          : `Rower kosztował $${p.price}\\ \\text{zł}$. Jego cenę podwyższono o $${p.pct}\\%$. Ile kosztuje rower po podwyżce?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(finalPrice), unit: '\\text{zł}' },
      steps: [
        {
          kind: 'formula',
          title: p.kind === 'down' ? 'Cena po obniżce' : 'Cena po podwyżce',
          latex:
            p.kind === 'down'
              ? `100\\% - ${p.pct}\\% = ${newPct}\\%`
              : `100\\% + ${p.pct}\\% = ${newPct}\\%`,
          comment: `Możemy najpierw policzyć kwotę zmiany ($${p.pct}\\%$ z $${p.price}\\ \\text{zł}$).`,
        },
        {
          kind: 'substitution',
          latex: `${p.pct}\\% \\cdot ${p.price} = \\frac{${p.pct}}{100} \\cdot ${p.price} = ${change}`,
          comment: `Kwota ${p.kind === 'down' ? 'obniżki' : 'podwyżki'} wynosi $${change}\\ \\text{zł}$.`,
        },
        {
          kind: 'calculation',
          latex: `${p.price} ${p.kind === 'down' ? '-' : '+'} ${change} = ${finalPrice}`,
          comment: p.kind === 'down' ? 'Odejmujemy rabat od ceny początkowej.' : 'Dodajemy podwyżkę do ceny początkowej.',
        },
        { kind: 'result', latex: `${finalPrice}\\ \\text{zł}` },
      ],
    };
  },
  verify: (p) => (p.price * p.pct) % 100 === 0,
});

const liczbaZProcentu = defineTemplate<{ whole: number; pct: number; part: number }>({
  id: 'sp-proc-04',
  topicId: T_PROC,
  difficulty: 4,
  title: 'Wyznaczanie liczby na podstawie jej procentu (E8)',
  generateParams(rng) {
    const pct = rng.pick([20, 25, 30, 40, 60, 75, 80]);
    const step = 100 / gcd(100, pct);
    const whole = step * rng.int(3, 20);
    return { whole, pct, part: (whole * pct) / 100 };
  },
  isValid: (p) => p.part > 0 && (p.whole * p.pct) % 100 === 0,
  build(p) {
    return {
      instruction: `$${p.pct}\\%$ pewnej liczby jest równe $${p.part}$. Wyznacz tę liczbę.`,
      promptLatex: `${p.pct}\\% \\cdot x = ${p.part}`,
      answer: { kind: 'value', latex: String(p.whole), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Równanie z procentem',
          latex: '\\frac{p}{100} \\cdot x = a \\implies x = a \\cdot \\frac{100}{p}',
          comment: 'Dzielimy podaną część przez ułamek odpowiadający procentowi.',
        },
        {
          kind: 'substitution',
          latex: `x = ${p.part} : \\frac{${p.pct}}{100} = ${p.part} \\cdot \\frac{100}{${p.pct}}`,
        },
        {
          kind: 'calculation',
          latex: `x = \\frac{${p.part * 100}}{${p.pct}} = ${p.whole}`,
          comment: 'Obliczamy szukaną całość ($100\\%$).',
        },
        { kind: 'result', latex: `x = ${p.whole}` },
      ],
    };
  },
  verify: (p) => (p.whole * p.pct) / 100 === p.part,
});

export const spE8LiczbyProcentyTemplates = [
  kolNawiasy,
  kolLiczbyUjemne,
  kolMnozenieDzielenieUjemnych,
  skracanieUlamka,
  nwdDwochLiczb,
  nwwZadanie,
  dziesDodawanieOdejmowanie,
  dziesMnozenieDzielenie,
  dziesZaokraglanie,
  procentLiczby,
  jakimProcentem,
  podwyzkaObnizka,
  liczbaZProcentu,
];

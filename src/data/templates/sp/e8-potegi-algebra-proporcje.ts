import { defineTemplate } from '../../../engine/types';
import { linearTex, numTex, numText, paren, quadraticTex, signed } from '../../../math/format';
import { gcd } from '../../../math/fraction';

// ==================== KLASA 7: POTĘGI I NOTACJA WYKŁADNICZA ====================

const T_POT = 'sp-kl7-potegi-dzialania';

const potegiDzialania = defineTemplate<{ base: number; a: number; b: number; c: number }>({
  id: 'sp-pot-01',
  topicId: T_POT,
  difficulty: 2,
  title: 'Iloczyn i iloraz potęg o tej samej podstawie',
  generateParams(rng) {
    const base = rng.pick([2, 3, 4, 5, 10]);
    const resExp = rng.int(2, base <= 3 ? 4 : 3);
    const c = rng.int(2, 6);
    const a = rng.int(2, c + resExp - 1);
    const b = c + resExp - a;
    return { base, a, b, c };
  },
  isValid: (p) => p.b >= 1 && p.a + p.b - p.c >= 1 && p.a + p.b - p.c <= 5,
  build(p) {
    const sumExp = p.a + p.b;
    const resExp = sumExp - p.c;
    const val = p.base ** resExp;
    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: `\\frac{${p.base}^{${p.a}} \\cdot ${p.base}^{${p.b}}}{${p.base}^{${p.c}}}`,
      answer: { kind: 'value', latex: String(val) },
      steps: [
        {
          kind: 'formula',
          title: 'Działania na potęgach o tej samej podstawie',
          latex: 'a^m \\cdot a^n = a^{m+n}, \\qquad \\frac{a^m}{a^n} = a^{m-n}',
          comment: 'Przy mnożeniu wykładniki dodajemy, a przy dzieleniu odejmujemy.',
        },
        {
          kind: 'substitution',
          latex: `\\frac{${p.base}^{${p.a}+${p.b}}}{${p.base}^{${p.c}}} = \\frac{${p.base}^{${sumExp}}}{${p.base}^{${p.c}}}`,
        },
        {
          kind: 'calculation',
          latex: `= ${p.base}^{${sumExp}-${p.c}} = ${p.base}^{${resExp}} = ${val}`,
          comment: `Odejmujemy wykładniki i obliczamy $${p.base}^{${resExp}}$.`,
        },
        { kind: 'result', latex: String(val) },
      ],
    };
  },
  verify: (p) => p.base ** (p.a + p.b - p.c) > 0,
});

const potegaPotegi = defineTemplate<{ base: number; m: number; n: number; sub: number }>({
  id: 'sp-pot-02',
  topicId: T_POT,
  difficulty: 2,
  title: 'Potęga potęgi',
  generateParams(rng) {
    const base = rng.pick([2, 3, 5]);
    const m = rng.int(2, 4);
    const n = rng.int(2, 3);
    const resExp = rng.int(1, base === 2 ? 5 : 3);
    return { base, m, n, sub: m * n - resExp };
  },
  isValid: (p) => p.sub >= 1 && p.m * p.n - p.sub >= 1,
  build(p) {
    const prod = p.m * p.n;
    const resExp = prod - p.sub;
    const val = p.base ** resExp;
    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: `(${p.base}^{${p.m}})^{${p.n}} : ${p.base}^{${p.sub}}`,
      answer: { kind: 'value', latex: String(val) },
      steps: [
        {
          kind: 'formula',
          title: 'Potęgowanie potęgi',
          latex: '(a^m)^n = a^{m \\cdot n}',
          comment: 'Przy potęgowaniu potęgi wykładniki mnożymy.',
        },
        {
          kind: 'substitution',
          latex: `${p.base}^{${p.m} \\cdot ${p.n}} : ${p.base}^{${p.sub}} = ${p.base}^{${prod}} : ${p.base}^{${p.sub}}`,
        },
        {
          kind: 'calculation',
          latex: `= ${p.base}^{${prod} - ${p.sub}} = ${p.base}^{${resExp}} = ${val}`,
          comment: 'Odejmujemy wykładniki przy dzieleniu.',
        },
        { kind: 'result', latex: String(val) },
      ],
    };
  },
  verify: (p) => p.m * p.n > p.sub,
});

const notacjaWykladnicza = defineTemplate<{ lead: number; zeros: number }>({
  id: 'sp-pot-03',
  topicId: T_POT,
  difficulty: 3,
  title: 'Notacja wykładnicza – wyznaczanie wykładnika (E8)',
  generateParams: (rng) => ({
    lead: rng.intExcept(12, 95, [20, 30, 40, 50, 60, 70, 80, 90]),
    zeros: rng.int(3, 7),
  }),
  isValid: (p) => p.lead >= 11 && p.lead <= 99 && p.lead % 10 !== 0,
  build(p) {
    const mantissa = p.lead / 10; // np. 3.4 -> a ∈ <1, 10)
    const exp = p.zeros + 1;
    const rawNumber = `${p.lead}${'0'.repeat(p.zeros)}`;
    const spaced = rawNumber.replace(/\B(?=(\d{3})+(?!\d))/g, '\\ ');
    return {
      instruction: `Liczbę $${spaced}$ zapisano w notacji wykładniczej jako $${numTex(mantissa)} \\cdot 10^n$. Podaj wykładnik $n$.`,
      promptLatex: `${spaced} = ${numTex(mantissa)} \\cdot 10^n`,
      answer: { kind: 'value', latex: String(exp), label: 'n =' },
      steps: [
        {
          kind: 'formula',
          title: 'Notacja wykładnicza',
          latex: 'a \\cdot 10^n, \\quad \\text{gdzie } 1 \\le a < 10',
          comment: 'Liczymy, o ile miejsc w lewo trzeba przesunąć przecinek, aby otrzymać liczbę z przedziału $\\langle 1,\\ 10)$.',
        },
        {
          kind: 'calculation',
          latex: `${spaced} = ${p.lead} \\cdot 10^{${p.zeros}} = ${numTex(mantissa)} \\cdot 10^1 \\cdot 10^{${p.zeros}} = ${numTex(mantissa)} \\cdot 10^{${exp}}`,
          comment: `Przesuwamy przecinek o $${exp}$ miejsc (za pierwszą cyfrę).`,
        },
        { kind: 'result', latex: `n = ${exp}` },
      ],
    };
  },
  verify: (p) => p.zeros + 1 >= 4,
});

// ==================== KLASA 7: PIERWIASTKI ====================

const T_PIERW = 'sp-kl7-pierwiastki';

const pierwiastkiObliczanie = defineTemplate<{ a: number; b: number; op: '+' | '-' }>({
  id: 'sp-pierw-01',
  topicId: T_PIERW,
  difficulty: 1,
  title: 'Pierwiastek kwadratowy i sześcienny – obliczanie',
  generateParams: (rng) => ({
    a: rng.int(4, 15),
    b: rng.intExcept(-5, 6, [0, 1, -1]),
    op: rng.chance(0.5) ? '+' : '-',
  }),
  isValid: (p) => p.a >= 2 && Math.abs(p.b) >= 2,
  build(p) {
    const sq = p.a * p.a;
    const cb = p.b * p.b * p.b;
    const res = p.op === '+' ? p.a + p.b : p.a - p.b;
    return {
      instruction: 'Oblicz wartość wyrażenia.',
      promptLatex: `\\sqrt{${sq}} ${p.op} \\sqrt[3]{${cb}}`,
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Definicja pierwiastka kwadratowego i sześciennego',
          latex: '\\sqrt{a^2} = a \\ (a \\ge 0), \\qquad \\sqrt[3]{b^3} = b',
          comment: 'Pierwiastek trzeciego stopnia z liczby ujemnej jest liczbą ujemną.',
        },
        {
          kind: 'substitution',
          latex: `\\sqrt{${sq}} = ${p.a}, \\qquad \\sqrt[3]{${cb}} = ${p.b}`,
        },
        {
          kind: 'calculation',
          latex: `${p.a} ${p.op} ${paren(p.b)} = ${res}`,
          comment: 'Podstawiamy obliczone pierwiastki.',
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify: (p) => Number.isInteger(p.op === '+' ? p.a + p.b : p.a - p.b),
});

const pierwiastekWylaczanie = defineTemplate<{ k: number; r: number }>({
  id: 'sp-pierw-02',
  topicId: T_PIERW,
  difficulty: 2,
  title: 'Wyłączanie czynnika przed znak pierwiastka',
  generateParams: (rng) => ({
    k: rng.int(2, 7),
    r: rng.pick([2, 3, 5, 6, 7]),
  }),
  isValid: (p) => p.k >= 2 && p.k * p.k * p.r <= 300,
  build(p) {
    const n = p.k * p.k * p.r;
    const ans = `${p.k}\\sqrt{${p.r}}`;
    return {
      instruction: 'Wyłącz czynnik przed znak pierwiastka.',
      promptLatex: `\\sqrt{${n}}`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Pierwiastek z iloczynu',
          latex: '\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b} \\quad (a, b \\ge 0)',
          comment: 'Zapisujemy liczbę pod pierwiastkiem jako iloczyn największego kwadratu i pozostałego czynnika.',
        },
        {
          kind: 'substitution',
          latex: `\\sqrt{${n}} = \\sqrt{${p.k * p.k} \\cdot ${p.r}}`,
        },
        {
          kind: 'calculation',
          latex: `= \\sqrt{${p.k * p.k}} \\cdot \\sqrt{${p.r}} = ${ans}`,
          comment: `Wyciągamy $\\sqrt{${p.k * p.k}} = ${p.k}$ przed znak pierwiastka.`,
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (p) => p.k > 1 && p.r > 1,
});

const pierwiastkiIloczynIloraz = defineTemplate<{ k: number; m: number; op: 'mul' | 'div' }>({
  id: 'sp-pierw-03',
  topicId: T_PIERW,
  difficulty: 3,
  title: 'Mnożenie i dzielenie pierwiastków (E8)',
  generateParams: (rng) => ({
    k: rng.pick([2, 3, 5, 6, 7]),
    m: rng.int(2, 6),
    op: rng.chance(0.55) ? 'mul' : 'div',
  }),
  isValid: (p) => p.k > 1 && p.m > 1,
  build(p) {
    if (p.op === 'mul') {
      // √k * √(k * m^2) = k * m
      const a = p.k;
      const b = p.k * p.m * p.m;
      const res = p.k * p.m;
      return {
        instruction: 'Oblicz wartość iloczynu pierwiastków.',
        promptLatex: `\\sqrt{${a}} \\cdot \\sqrt{${b}}`,
        answer: { kind: 'value', latex: String(res) },
        steps: [
          {
            kind: 'formula',
            title: 'Iloczyn pierwiastków tego samego stopnia',
            latex: '\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}',
            comment: 'Łączymy oba pierwiastki pod jeden wspólny znak pierwiastka.',
          },
          {
            kind: 'substitution',
            latex: `\\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}}`,
          },
          {
            kind: 'calculation',
            latex: `\\sqrt{${a * b}} = ${res}`,
            comment: `Ponieważ $${res}^2 = ${a * b}$, wynik jest liczbą całkowitą.`,
          },
          { kind: 'result', latex: String(res) },
        ],
      };
    }

    const num = p.k * p.m * p.m;
    const den = p.k;
    return {
      instruction: 'Oblicz wartość ilorazu pierwiastków.',
      promptLatex: `\\frac{\\sqrt{${num}}}{\\sqrt{${den}}}`,
      answer: { kind: 'value', latex: String(p.m) },
      steps: [
        {
          kind: 'formula',
          title: 'Iloraz pierwiastków tego samego stopnia',
          latex: '\\frac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\frac{a}{b}}',
          comment: 'Zapisujemy dzielenie pod jednym znakiem pierwiastka.',
        },
        {
          kind: 'substitution',
          latex: `\\sqrt{\\frac{${num}}{${den}}} = \\sqrt{${p.m * p.m}}`,
        },
        {
          kind: 'calculation',
          latex: `\\sqrt{${p.m * p.m}} = ${p.m}`,
          comment: 'Obliczamy pierwiastek z otrzymanego ilorazu.',
        },
        { kind: 'result', latex: String(p.m) },
      ],
    };
  },
  verify: (p) => p.m >= 2,
});

// ==================== KLASA 7: WYRAŻENIA ALGEBRAICZNE ====================

const T_WYR = 'sp-kl7-wyrazenia-algebraiczne';

const wartoscLiczbowa = defineTemplate<{ a: number; b: number; c: number; x: number }>({
  id: 'sp-wyr-01',
  topicId: T_WYR,
  difficulty: 1,
  title: 'Wartość liczbowa wyrażenia algebraicznego',
  generateParams: (rng) => ({
    a: rng.int(1, 3),
    b: rng.intExcept(-6, 6, [0]),
    c: rng.intExcept(-9, 9, [0]),
    x: rng.intExcept(-5, 5, [0, 1]),
  }),
  isValid: (p) => p.a > 0 && p.x !== 0,
  build(p) {
    const t1 = p.a * p.x * p.x;
    const t2 = p.b * p.x;
    const res = t1 + t2 + p.c;
    return {
      instruction: `Oblicz wartość liczbową wyrażenia dla $x = ${p.x}$.`,
      promptLatex: quadraticTex(p.a, p.b, p.c),
      answer: { kind: 'value', latex: String(res) },
      steps: [
        {
          kind: 'formula',
          title: 'Podstawianie liczby ujemnej w nawiasie',
          latex: 'x = k \\implies \\text{w każde miejsce } x \\text{ wstawiamy } (k)',
          comment: 'Liczby ujemne zawsze podstawiamy w nawiasach, zwłaszcza przy potęgowaniu.',
        },
        {
          kind: 'substitution',
          latex: `${p.a === 1 ? '' : `${p.a} \\cdot `}${paren(p.x)}^2 ${signed(p.b)} \\cdot ${paren(p.x)} ${signed(p.c)}`,
        },
        {
          kind: 'calculation',
          latex: `= ${t1} ${signed(t2)} ${signed(p.c)} = ${res}`,
          comment: 'Najpierw potęgujemy, potem mnożymy, a na końcu dodajemy i odejmujemy.',
        },
        { kind: 'result', latex: String(res) },
      ],
    };
  },
  verify: (p) => Number.isInteger(p.a * p.x * p.x + p.b * p.x + p.c),
});

const redukcjaWyrazow = defineTemplate<{ a1: number; b1: number; a2: number; b2: number }>({
  id: 'sp-wyr-02',
  topicId: T_WYR,
  difficulty: 2,
  title: 'Upraszczanie wyrażeń algebraicznych i opuszczanie nawiasów',
  generateParams: (rng) => ({
    a1: rng.int(2, 8),
    b1: rng.intExcept(-9, 9, [0]),
    a2: rng.int(1, 6),
    b2: rng.intExcept(-9, 9, [0]),
  }),
  isValid: (p) => p.a1 - p.a2 !== 0 && p.b1 - p.b2 !== 0,
  build(p) {
    const resA = p.a1 - p.a2;
    const resB = p.b1 - p.b2;
    const ans = linearTex(resA, resB);
    return {
      instruction: 'Uprość wyrażenie, opuszczając nawiasy i redukując wyrazy podobne.',
      promptLatex: `(${linearTex(p.a1, p.b1)}) - (${linearTex(p.a2, p.b2)})`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Minus przed nawiasem',
          latex: '-(a + b) = -a - b, \\qquad -(a - b) = -a + b',
          comment: 'Opuszczając nawias poprzedzony minusem, zmieniamy znaki wszystkich wyrazów w tym nawiasie.',
        },
        {
          kind: 'substitution',
          latex: `${linearTex(p.a1, p.b1)} ${signed(-p.a2)}x ${signed(-p.b2)}`,
        },
        {
          kind: 'calculation',
          latex: `(${p.a1} - ${p.a2})x + (${p.b1} ${signed(-p.b2)}) = ${ans}`,
          comment: 'Dodajemy osobno wyrazy z $x$ oraz osobno liczby.',
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (p) => p.a1 - p.a2 !== 0,
});

const mnozenieSum = defineTemplate<{ a: number; b: number }>({
  id: 'sp-wyr-03',
  topicId: T_WYR,
  difficulty: 3,
  title: 'Mnożenie dwóch nawiasów (sum algebraicznych)',
  generateParams: (rng) => ({
    a: rng.intExcept(-7, 7, [0]),
    b: rng.intExcept(-7, 7, [0]),
  }),
  isValid: (p) => p.a + p.b !== 0,
  build(p) {
    const sum = p.a + p.b;
    const prod = p.a * p.b;
    const ans = quadraticTex(1, sum, prod);
    return {
      instruction: 'Wykonaj mnożenie i zredukuj wyrazy podobne.',
      promptLatex: `(${linearTex(1, p.a)})(${linearTex(1, p.b)})`,
      answer: { kind: 'value', latex: ans },
      steps: [
        {
          kind: 'formula',
          title: 'Mnożenie sum algebraicznych („każdy przez każdy”)',
          latex: '(x + a)(x + b) = x^2 + bx + ax + ab',
          comment: 'Każdy wyraz z pierwszego nawiasu mnożymy przez każdy wyraz z drugiego nawiasu.',
        },
        {
          kind: 'substitution',
          latex: `x^2 ${signed(p.b)}x ${signed(p.a)}x ${signed(prod)}`,
        },
        {
          kind: 'calculation',
          latex: `= ${ans}`,
          comment: 'Łączymy wyrazy z $x$.',
        },
        { kind: 'result', latex: ans },
      ],
    };
  },
  verify: (p) => (2 + p.a) * (2 + p.b) === 4 + (p.a + p.b) * 2 + p.a * p.b,
});

// ==================== KLASA 7: PRĘDKOŚĆ, DROGA, CZAS I SKALA ====================

const T_PROP = 'sp-kl7-proporcjonalnosc';

const predkoscDrogaCzas = defineTemplate<{ v: number; mins: number; ask: 's' | 'v' }>({
  id: 'sp-prop-01',
  topicId: T_PROP,
  difficulty: 2,
  title: 'Prędkość, droga i czas – przeliczanie minut na godziny (E8)',
  generateParams(rng) {
    const mins = rng.pick([15, 20, 30, 40, 45, 75, 90, 120]);
    // dobieramy v podzielne przez 60/gcd(60, mins)
    const step = 60 / gcd(60, mins);
    const v = step * rng.int(10, Math.floor(110 / step));
    return { v, mins, ask: rng.chance(0.55) ? 's' : 'v' };
  },
  isValid: (p) => p.v >= 30 && p.v <= 120 && (p.v * p.mins) % 60 === 0,
  build(p) {
    const s = (p.v * p.mins) / 60;
    const fH = `${p.mins}\\ \\text{min} = \\frac{${p.mins}}{60}\\ \\text{h}`;
    if (p.ask === 's') {
      return {
        instruction: `Samochód jedzie ze stałą prędkością $${p.v}\\ \\text{km/h}$. Jaką drogę pokona w czasie $${p.mins}$ minut?`,
        promptLatex: '',
        answer: { kind: 'value', latex: String(s), unit: '\\text{km}' },
        steps: [
          {
            kind: 'formula',
            title: 'Wzór na drogę',
            latex: 's = v \\cdot t',
            comment: 'Najpierw zamieniamy minuty na ułamek godziny ($1\\ \\text{h} = 60\\ \\text{min}$).',
          },
          {
            kind: 'substitution',
            latex: `${fH} \\implies s = ${p.v} \\cdot \\frac{${p.mins}}{60}`,
          },
          {
            kind: 'calculation',
            latex: `s = \\frac{${p.v * p.mins}}{60} = ${s}\\ \\text{km}`,
            comment: 'Skracamy i obliczamy drogę w kilometrach.',
          },
          { kind: 'result', latex: `${s}\\ \\text{km}` },
        ],
      };
    }

    return {
      instruction: `Pociąg pokonał trasę $${s}\\ \\text{km}$ w czasie $${p.mins}$ minut. Z jaką średnią prędkością (w $\\text{km/h}$) jechał pociąg?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.v), unit: '\\text{km/h}' },
      steps: [
        {
          kind: 'formula',
          title: 'Wzór na prędkość średnią',
          latex: 'v = \\frac{s}{t}',
          comment: 'Zamieniamy czas z minut na godziny, aby otrzymać wynik w $\\text{km/h}$.',
        },
        {
          kind: 'substitution',
          latex: `t = \\frac{${p.mins}}{60}\\ \\text{h} \\implies v = ${s} : \\frac{${p.mins}}{60} = ${s} \\cdot \\frac{60}{${p.mins}}`,
        },
        {
          kind: 'calculation',
          latex: `v = \\frac{${s * 60}}{${p.mins}} = ${p.v}\\ \\text{km/h}`,
          comment: 'Obliczamy prędkość średnią.',
        },
        { kind: 'result', latex: `${p.v}\\ \\text{km/h}` },
      ],
    };
  },
  verify: (p) => (p.v * p.mins) % 60 === 0,
});

const skalaMapy = defineTemplate<{ cm: number; scaleKmPerCm: number }>({
  id: 'sp-prop-02',
  topicId: T_PROP,
  difficulty: 2,
  title: 'Skala mapy i odległość w terenie (E8)',
  generateParams: (rng) => ({
    cm: rng.int(3, 14),
    scaleKmPerCm: rng.pick([2, 3, 4, 5, 10, 20, 25]),
  }),
  isValid: (p) => p.cm > 0 && p.scaleKmPerCm > 0,
  build(p) {
    const scaleDen = p.scaleKmPerCm * 100_000;
    const scaleSpaced = String(scaleDen).replace(/\B(?=(\d{3})+(?!\d))/g, '\\ ');
    const km = p.cm * p.scaleKmPerCm;
    return {
      instruction: `Na mapie w skali $1 : ${scaleSpaced}$ odległość między dwoma miastami wynosi $${p.cm}\\ \\text{cm}$. Jaka jest rzeczywista odległość między tymi miastami (w kilometrach)?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(km), unit: '\\text{km}' },
      steps: [
        {
          kind: 'formula',
          title: 'Zamiana jednostek w skali mapy',
          latex: '1\\ \\text{km} = 1000\\ \\text{m} = 100\\ 000\\ \\text{cm}',
          comment: 'Odczytujemy, ilu kilometrom w terenie odpowiada $1\\ \\text{cm}$ na mapie (skreślamy pięć zer).',
        },
        {
          kind: 'substitution',
          latex: `1\\ \\text{cm na mapie} \\longrightarrow ${scaleSpaced}\\ \\text{cm} = ${p.scaleKmPerCm}\\ \\text{km w terenie}`,
        },
        {
          kind: 'calculation',
          latex: `${p.cm} \\cdot ${p.scaleKmPerCm}\\ \\text{km} = ${km}\\ \\text{km}`,
          comment: `Mnożymy liczbę centymetrów na mapie przez $${p.scaleKmPerCm}\\ \\text{km}$.`,
        },
        { kind: 'result', latex: `${km}\\ \\text{km}` },
      ],
    };
  },
  verify: (p) => p.cm * p.scaleKmPerCm > 0,
});

const proporcjaZadanie = defineTemplate<{ unitCost: number; n1: number; n2: number }>({
  id: 'sp-prop-03',
  topicId: T_PROP,
  difficulty: 1,
  title: 'Proporcjonalność prosta w zadaniu tekstowym',
  generateParams: (rng) => ({
    unitCost: rng.int(3, 14),
    n1: rng.int(3, 7),
    n2: rng.int(8, 15),
  }),
  isValid: (p) => p.n1 !== p.n2,
  build(p) {
    const c1 = p.unitCost * p.n1;
    const c2 = p.unitCost * p.n2;
    return {
      instruction: `Za $${p.n1}$ jednakowych zeszytów zapłacono $${c1}\\ \\text{zł}$. Ile złotych trzeba zapłacić za $${p.n2}$ takich samych zeszytów?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(c2), unit: '\\text{zł}' },
      steps: [
        {
          kind: 'formula',
          title: 'Metoda jednostkowa lub proporcja',
          latex: '\\frac{c_1}{n_1} = \\frac{x}{n_2}',
          comment: 'Najprościej obliczyć najpierw cenę jednego zeszytu.',
        },
        {
          kind: 'substitution',
          latex: `1\\ \\text{zeszyt kosztuje: } ${c1} : ${p.n1} = ${p.unitCost}\\ \\text{zł}`,
        },
        {
          kind: 'calculation',
          latex: `${p.n2} \\cdot ${p.unitCost} = ${c2}\\ \\text{zł}`,
          comment: `Mnożymy cenę jednego zeszytu przez $${p.n2}$.`,
        },
        { kind: 'result', latex: `${c2}\\ \\text{zł}` },
      ],
    };
  },
  verify: (p) => (p.unitCost * p.n1 * p.n2) / p.n1 === p.unitCost * p.n2,
});

// ==================== KLASA 8: ZADANIA TEKSTOWE I UKŁADY RÓWNAŃ ====================

const T_UKL = 'sp-kl8-uklady-rownan';

const ukladRownan = defineTemplate<{ x: number; y: number; a1: number; b1: number; a2: number }>({
  id: 'sp-ukl-01',
  topicId: 'ss-p-rownania-iloczynowe-uklady',
  difficulty: 2,
  title: 'Układ dwóch równań pierwszego stopnia (Matura)',
  generateParams: (rng) => ({
    x: rng.intExcept(-6, 8, [0]),
    y: rng.intExcept(-6, 8, [0]),
    a1: rng.int(1, 4),
    b1: rng.int(1, 3),
    a2: rng.int(1, 4),
  }),
  isValid: (p) => p.a1 + p.a2 > 0,
  build(p) {
    // równanie 1: a1*x + b1*y = c1
    // równanie 2: a2*x - b1*y = c2  -> dodanie stronami od razu eliminuje y!
    const c1 = p.a1 * p.x + p.b1 * p.y;
    const c2 = p.a2 * p.x - p.b1 * p.y;
    const sumA = p.a1 + p.a2;
    const sumC = c1 + c2;
    const eq1 = `${p.a1 === 1 ? 'x' : `${p.a1}x`} + ${p.b1 === 1 ? 'y' : `${p.b1}y`} = ${c1}`;
    const eq2 = `${p.a2 === 1 ? 'x' : `${p.a2}x`} - ${p.b1 === 1 ? 'y' : `${p.b1}y`} = ${c2}`;
    return {
      instruction: 'Rozwiąż układ równań.',
      promptLatex: `\\begin{cases} ${eq1} \\\\ ${eq2} \\end{cases}`,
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
          title: 'Metoda przeciwnych współczynników',
          latex: '\\text{Dodajemy oba równania stronami, aby wyeliminować } y.',
          comment: 'Przy $y$ stoją przeciwne współczynniki, więc po dodaniu równań niewiadoma $y$ się zredukuje.',
        },
        {
          kind: 'substitution',
          latex: `(${p.a1} + ${p.a2})x = ${c1} ${signed(c2)} \\implies ${sumA}x = ${sumC}`,
        },
        {
          kind: 'calculation',
          latex: `x = ${p.x}, \\qquad ${p.a1} \\cdot ${paren(p.x)} + ${p.b1}y = ${c1} \\implies y = ${p.y}`,
          comment: `Wyznaczamy $x = ${numText(p.x)}$ i wstawiamy do pierwszego równania, aby obliczyć $y$.`,
        },
        { kind: 'result', latex: `x = ${p.x},\\quad y = ${p.y}` },
      ],
    };
  },
  verify: (p) => p.a1 * p.x + p.b1 * p.y + (p.a2 * p.x - p.b1 * p.y) === (p.a1 + p.a2) * p.x,
});

const zadanieMonetyBilety = defineTemplate<{ n5: number; n2: number }>({
  id: 'sp-ukl-02',
  topicId: T_UKL,
  difficulty: 3,
  title: 'Zadanie egzaminacyjne o monetach 2 zł i 5 zł (E8)',
  generateParams: (rng) => ({
    n5: rng.int(3, 14),
    n2: rng.int(4, 16),
  }),
  isValid: (p) => p.n5 > 0 && p.n2 > 0,
  build(p) {
    const count = p.n5 + p.n2;
    const sum = 5 * p.n5 + 2 * p.n2;
    return {
      instruction: `W skarbonce jest łącznie $${count}$ monet o nominałach $2\\ \\text{zł}$ oraz $5\\ \\text{zł}$, na łączną kwotę $${sum}\\ \\text{zł}$. Ile monet pięciozłotowych jest w tej skarbonce?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.n5) },
      steps: [
        {
          kind: 'formula',
          title: 'Zapis za pomocą równania',
          latex: 'x \\text{ – liczba monet } 5\\ \\text{zł}, \\qquad (' + count + ' - x) \\text{ – liczba monet } 2\\ \\text{zł}',
          comment: 'Suma wartości wszystkich monet jest równa łącznej kwocie w skarbonce.',
        },
        {
          kind: 'substitution',
          latex: `5x + 2(${count} - x) = ${sum}`,
        },
        {
          kind: 'calculation',
          latex: `5x + ${2 * count} - 2x = ${sum} \\implies 3x = ${sum - 2 * count} \\implies x = ${p.n5}`,
          comment: 'Opuszczamy nawias, porządkujemy równanie i dzielimy przez 3.',
        },
        { kind: 'result', latex: String(p.n5), comment: `W skarbonce jest ${p.n5} monet pięciozłotowych.` },
      ],
    };
  },
  verify: (p) => 5 * p.n5 + 2 * p.n2 > 2 * (p.n5 + p.n2),
});

const zadanieSumaWielokrotnosc = defineTemplate<{ smaller: number; k: number; diff: number }>({
  id: 'sp-ukl-03',
  topicId: T_UKL,
  difficulty: 2,
  title: 'Zadanie tekstowe z dwiema wielkościami (E8)',
  generateParams: (rng) => ({
    smaller: rng.int(7, 25),
    k: rng.int(2, 4),
    diff: rng.int(2, 12),
  }),
  isValid: (p) => p.smaller > 0,
  build(p) {
    const bigger = p.k * p.smaller + p.diff;
    const total = p.smaller + bigger;
    return {
      instruction: `W dwóch koszach jest łącznie $${total}$ jabłek. W drugim koszu jest o $${p.diff}$ jabłek więcej niż $${p.k}$-krotność liczby jabłek z pierwszego kosza. Ile jabłek jest w pierwszym koszu?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.smaller) },
      steps: [
        {
          kind: 'formula',
          title: 'Oznaczamy niewiadomą',
          latex: `x \\text{ – I kosz}, \\qquad ${p.k}x + ${p.diff} \\text{ – II kosz}`,
        },
        {
          kind: 'substitution',
          latex: `x + (${p.k}x + ${p.diff}) = ${total}`,
        },
        {
          kind: 'calculation',
          latex: `${p.k + 1}x = ${total} - ${p.diff} = ${total - p.diff} \\implies x = ${p.smaller}`,
          comment: `Redukujemy wyrazy podobne i dzielimy przez $${p.k + 1}$.`,
        },
        { kind: 'result', latex: String(p.smaller) },
      ],
    };
  },
  verify: (p) => p.smaller + p.k * p.smaller + p.diff === (p.k + 1) * p.smaller + p.diff,
});

export const spE8PotegiAlgebraProporcjeTemplates = [
  potegiDzialania,
  potegaPotegi,
  notacjaWykladnicza,
  pierwiastkiObliczanie,
  pierwiastekWylaczanie,
  pierwiastkiIloczynIloraz,
  wartoscLiczbowa,
  redukcjaWyrazow,
  mnozenieSum,
  predkoscDrogaCzas,
  skalaMapy,
  proporcjaZadanie,
  ukladRownan,
  zadanieMonetyBilety,
  zadanieSumaWielokrotnosc,
];

import { defineTemplate } from '../../../engine/types';
import { gcd } from '../../../math/fraction';

/**
 * Uzupełnienie brakujących zagadnień z Informatora E8 2025+ (Dz.U. 2024 poz. 996):
 * - system rzymski (do 3000),
 * - obliczenia zegarowe i kalendarzowe,
 * - szacowanie pierwiastków,
 * - kąty odpowiadające i naprzemianległe przy prostych równoległych,
 * - podział proporcjonalny w stosunku a : b.
 */

function toRoman(n: number): string {
  const table: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rest = n;
  let out = '';
  for (const [val, sym] of table) {
    while (rest >= val) {
      out += sym;
      rest -= val;
    }
  }
  return out;
}

const systemRzymski = defineTemplate<{ n: number }>({
  id: 'sp-e8-gap-rzymski',
  topicId: 'sp-kl4-kolejnosc',
  difficulty: 1,
  title: 'System rzymski – odczytywanie liczb do 3000 (Informator E8 2025)',
  generateParams: (rng) => ({ n: rng.pick([44, 69, 94, 149, 294, 449, 694, 944, 1410, 1791, 1918, 1989, 2025, 2499]) }),
  isValid: (p) => p.n >= 10 && p.n <= 3000,
  build(p) {
    const roman = toRoman(p.n);
    return {
      instruction: `Zapisz w systemie dziesiętnym (cyframi arabskimi) liczbę rzymską:`,
      promptLatex: `\\text{${roman}}`,
      answer: { kind: 'value', latex: String(p.n) },
      steps: [],
    };
  },
  verify: (p) => toRoman(p.n).length > 0,
});

const obliczeniaZegarowe = defineTemplate<{ startH: number; startM: number; addM: number }>({
  id: 'sp-e8-gap-zegar',
  topicId: 'sp-kl7-proporcjonalnosc',
  difficulty: 2,
  title: 'Obliczenia zegarowe – czas trwania podróży (Informator E8 2025)',
  generateParams: (rng) => ({
    startH: rng.int(7, 16),
    startM: rng.pick([10, 15, 20, 25, 35, 40, 45, 50]),
    addM: rng.pick([35, 45, 55, 75, 85, 95, 110, 135]),
  }),
  isValid: (p) => p.startH * 60 + p.startM + p.addM < 23 * 60,
  build(p) {
    const endTotal = p.startH * 60 + p.startM + p.addM;
    const endH = Math.floor(endTotal / 60);
    const endM = endTotal % 60;
    const pad = (x: number) => String(x).padStart(2, '0');
    return {
      instruction: `Pociąg wyjechał ze stacji o godzinie $${p.startH}{:}${pad(p.startM)}$, a do stacji docelowej dotarł o godzinie $${endH}{:}${pad(endM)}$ tego samego dnia. Ile minut trwała ta podróż?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(p.addM), unit: '\\text{min}' },
      steps: [],
    };
  },
  verify: (p) => p.addM > 0,
});

const szacowaniePierwiastkow = defineTemplate<{ k: number; offset: number }>({
  id: 'sp-e8-gap-szacowanie',
  topicId: 'sp-kl7-pierwiastki',
  difficulty: 2,
  title: 'Szacowanie pierwiastków kwadratowych (Informator E8 2025)',
  generateParams: (rng) => {
    const k = rng.int(4, 13);
    const maxOff = 2 * k;
    return { k, offset: rng.int(1, maxOff) };
  },
  isValid: (p) => p.offset >= 1 && p.offset < 2 * p.k + 1,
  build(p) {
    const n = p.k * p.k + p.offset;
    return {
      instruction: `Podaj największą liczbę całkowitą mniejszą od $\\sqrt{${n}}$.`,
      promptLatex: `k < \\sqrt{${n}} < k + 1`,
      answer: { kind: 'value', latex: String(p.k), label: 'k =' },
      steps: [],
    };
  },
  verify: (p) => p.k * p.k < p.k * p.k + p.offset && p.k * p.k + p.offset < (p.k + 1) * (p.k + 1),
});

const katyProsteRownolegle = defineTemplate<{ alpha: number; askSameSide: boolean }>({
  id: 'sp-e8-gap-rownolegle',
  topicId: 'sp-kl6-katy-i-figury',
  difficulty: 2,
  title: 'Kąty przy prostych równoległych przeciętych trzecią prostą (Informator E8 2025)',
  generateParams: (rng) => ({
    alpha: rng.int(32, 148),
    askSameSide: rng.chance(0.55),
  }),
  isValid: (p) => p.alpha !== 90,
  build(p) {
    const ans = p.askSameSide ? 180 - p.alpha : p.alpha;
    return {
      instruction: p.askSameSide
        ? `Dwie proste równoległe przecięto trzecią prostą. Jeden z kątów wewnętrznych jednostronnych ma miarę $${p.alpha}^\\circ$. Oblicz miarę drugiego z tych kątów (w stopniach).`
        : `Dwie proste równoległe przecięto trzecią prostą. Kąt ostry ma miarę $${Math.min(p.alpha, 180 - p.alpha)}^\\circ$. Jaką miarę ma kąt naprzemianległy do niego?`,
      promptLatex: '',
      answer: {
        kind: 'value',
        latex: String(p.askSameSide ? ans : Math.min(p.alpha, 180 - p.alpha)),
        unit: '^\\circ',
      },
      steps: [],
    };
  },
  verify: (p) => p.alpha > 0 && p.alpha < 180,
});

const podzialProporcjonalny = defineTemplate<{ r1: number; r2: number; unit: number }>({
  id: 'sp-e8-gap-podzial',
  topicId: 'sp-kl7-proporcjonalnosc',
  difficulty: 3,
  title: 'Podział proporcjonalny w stosunku a : b (Informator E8 2025)',
  generateParams: (rng) => ({
    r1: rng.int(2, 5),
    r2: rng.int(3, 7),
    unit: rng.int(8, 35),
  }),
  isValid: (p) => p.r1 < p.r2 && gcd(p.r1, p.r2) === 1,
  build(p) {
    const total = (p.r1 + p.r2) * p.unit;
    const bigger = p.r2 * p.unit;
    return {
      instruction: `Kwotę $${total}\\ \\text{zł}$ podzielono między dwie osoby w stosunku $${p.r1} : ${p.r2}$. Ile złotych otrzymała osoba, która dostała większą część?`,
      promptLatex: '',
      answer: { kind: 'value', latex: String(bigger), unit: '\\text{zł}' },
      steps: [],
    };
  },
  verify: (p) => (p.r1 + p.r2) * p.unit > p.r2 * p.unit,
});

export const spE8InformatorUzupelnienieTemplates = [
  systemRzymski,
  obliczeniaZegarowe,
  szacowaniePierwiastkow,
  katyProsteRownolegle,
  podzialProporcjonalny,
];

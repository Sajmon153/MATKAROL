import { defineTemplate } from '../../../engine/types';

const TOPIC = 'sp-kl1-dodawanie-20';

interface PairParams {
  a: number;
  b: number;
  sum: number;
}

/** 1. Dodawanie w zakresie do 10. */
const kl1Dodawanie10 = defineTemplate<PairParams>({
  id: 'sp-kl1-01',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Klasa 1 SP: Dodawanie do 10',
  generateParams(rng) {
    const sum = rng.int(3, 10);
    const a = rng.int(1, sum - 1);
    return { a, b: sum - a, sum };
  },
  isValid(p) {
    return p.a > 0 && p.b > 0 && p.a + p.b === p.sum && p.sum <= 10;
  },
  build(p) {
    return {
      instruction: 'Dodaj liczby.',
      promptLatex: `${p.a} + ${p.b} =`,
      answer: { kind: 'value', latex: String(p.sum) },
      steps: [
        {
          kind: 'formula',
          title: 'Zasada dodawania',
          latex: `${p.a} + ${p.b}`,
          comment: `Zaczynamy od liczby ${p.a} i doliczamy po 1 jeszcze ${p.b} razy.`,
        },
        {
          kind: 'calculation',
          latex: `${p.a} + ${p.b} = ${p.sum}`,
          comment: `Po doliczeniu ${p.b} otrzymujemy ${p.sum}.`,
        },
        { kind: 'result', latex: String(p.sum) },
      ],
    };
  },
  verify(p) {
    return p.a + p.b === p.sum && p.sum <= 10;
  },
});

/** 2. Odejmowanie w zakresie do 10. */
const kl1Odejmowanie10 = defineTemplate<PairParams>({
  id: 'sp-kl1-02',
  topicId: TOPIC,
  difficulty: 1,
  title: 'Klasa 1 SP: Odejmowanie do 10',
  generateParams(rng) {
    const sum = rng.int(3, 10); // odjemna
    const b = rng.int(1, sum - 1); // odjemnik
    return { a: sum - b, b, sum }; // wynik = a
  },
  isValid(p) {
    return p.a > 0 && p.b > 0 && p.sum - p.b === p.a && p.sum <= 10;
  },
  build(p) {
    return {
      instruction: 'Odejmij liczby.',
      promptLatex: `${p.sum} - ${p.b} =`,
      answer: { kind: 'value', latex: String(p.a) },
      steps: [
        {
          kind: 'formula',
          title: 'Zasada odejmowania',
          latex: `${p.sum} - ${p.b}`,
          comment: `Od ${p.sum} odliczamy wstecz ${p.b}.`,
        },
        {
          kind: 'calculation',
          latex: `${p.sum} - ${p.b} = ${p.a}`,
          comment: `Zostaje nam ${p.a} (sprawdzenie: $${p.a} + ${p.b} = ${p.sum}$).`,
        },
        { kind: 'result', latex: String(p.a) },
      ],
    };
  },
  verify(p) {
    return p.sum - p.b === p.a && p.a >= 0;
  },
});

/** 3. Dodawanie z przekroczeniem progu 10 (rozbicie do 10). */
const kl1DodawanieDo20 = defineTemplate<PairParams>({
  id: 'sp-kl1-03',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Klasa 1 SP: Dodawanie z przekroczeniem progu 10',
  generateParams(rng) {
    const a = rng.int(5, 9);
    const minB = 11 - a;
    const b = rng.int(minB, 9);
    return { a, b, sum: a + b };
  },
  isValid(p) {
    return p.a < 10 && p.b < 10 && p.sum > 10 && p.sum <= 20 && p.a + p.b === p.sum;
  },
  build(p) {
    const toTen = 10 - p.a;
    const rest = p.b - toTen;
    return {
      instruction: 'Oblicz sumę.',
      promptLatex: `${p.a} + ${p.b} =`,
      answer: { kind: 'value', latex: String(p.sum) },
      steps: [
        {
          kind: 'formula',
          title: 'Dopełnianie do 10',
          latex: `${p.a} + ${toTen} = 10`,
          comment: `Najpierw uzupełniamy ${p.a} do pełnej dziesiątki, a potem dodajemy resztę.`,
        },
        {
          kind: 'substitution',
          latex: `${p.a} + ${p.b} = ${p.a} + ${toTen} + ${rest}`,
          comment: `Rozbijamy liczbę ${p.b} na ${toTen} i ${rest}.`,
        },
        {
          kind: 'calculation',
          latex: `= 10 + ${rest} = ${p.sum}`,
          comment: `Dodajemy do dziesiątki pozostałe ${rest}.`,
        },
        { kind: 'result', latex: String(p.sum) },
      ],
    };
  },
  verify(p) {
    return p.a + p.b === p.sum && p.sum > 10 && p.sum <= 20;
  },
});

/** 4. Odejmowanie w zakresie do 20 (z przekroczeniem progu 10). */
const kl1OdejmowanieDo20 = defineTemplate<PairParams>({
  id: 'sp-kl1-04',
  topicId: TOPIC,
  difficulty: 2,
  title: 'Klasa 1 SP: Odejmowanie do 20 z przekroczeniem progu 10',
  generateParams(rng) {
    const sum = rng.int(11, 18); // odjemna
    const units = sum - 10;
    const b = rng.int(units + 1, 9);
    return { a: sum - b, b, sum };
  },
  isValid(p) {
    return p.sum > 10 && p.sum <= 20 && p.a > 0 && p.a < 10 && p.sum - p.b === p.a;
  },
  build(p) {
    const toTen = p.sum - 10;
    const rest = p.b - toTen;
    return {
      instruction: 'Oblicz różnicę.',
      promptLatex: `${p.sum} - ${p.b} =`,
      answer: { kind: 'value', latex: String(p.a) },
      steps: [
        {
          kind: 'formula',
          title: 'Odejmowanie przez dziesiątkę',
          latex: `${p.sum} - ${toTen} = 10`,
          comment: 'Najpierw odejmujemy tyle, żeby zostało 10, a potem resztę.',
        },
        {
          kind: 'substitution',
          latex: `${p.sum} - ${p.b} = ${p.sum} - ${toTen} - ${rest}`,
          comment: `Rozbijamy ${p.b} na ${toTen} i ${rest}.`,
        },
        {
          kind: 'calculation',
          latex: `= 10 - ${rest} = ${p.a}`,
          comment: `Odejmujemy od 10 pozostałe ${rest}.`,
        },
        { kind: 'result', latex: String(p.a) },
      ],
    };
  },
  verify(p) {
    return p.sum - p.b === p.a && p.a > 0 && p.sum <= 20;
  },
});

interface WordProblemParams {
  story: 'apples' | 'stickers' | 'missing-addend' | 'money';
  a: number;
  b: number;
  total: number;
}

/** 5. Zadania tekstowe i brakujący składnik w zakresie do 20. */
const kl1Tekstowe = defineTemplate<WordProblemParams>({
  id: 'sp-kl1-05',
  topicId: TOPIC,
  difficulty: 3,
  title: 'Klasa 1 SP: Zadania tekstowe i brakujący składnik (do 20)',
  generateParams(rng) {
    const story = rng.pick(['apples', 'stickers', 'missing-addend', 'money'] as const);
    const total = rng.int(8, 20);
    const a = rng.int(3, total - 2);
    return { story, a, b: total - a, total };
  },
  isValid(p) {
    return p.a > 0 && p.b > 0 && p.a + p.b === p.total && p.total <= 20;
  },
  build(p) {
    if (p.story === 'apples') {
      return {
        instruction: `Kasia miała ${p.a} jabłek. Mama dała jej jeszcze ${p.b} jabłek. Ile jabłek ma teraz Kasia?`,
        promptLatex: '',
        answer: { kind: 'value', latex: String(p.total) },
        steps: [
          {
            kind: 'formula',
            title: 'Co wiemy z zadania?',
            latex: `\\text{Było: } ${p.a}, \\quad \\text{doszło: } ${p.b}`,
            comment: 'Ponieważ jabłek przybyło, musimy dodać obie liczby.',
          },
          { kind: 'substitution', latex: `${p.a} + ${p.b}` },
          { kind: 'calculation', latex: `${p.a} + ${p.b} = ${p.total}` },
          { kind: 'result', latex: `${p.total}`, comment: `Kasia ma teraz ${p.total} jabłek.` },
        ],
      };
    }

    if (p.story === 'stickers') {
      return {
        instruction: `Tomek miał ${p.total} naklejek. Oddał koledze ${p.b} naklejek. Ile naklejek mu zostało?`,
        promptLatex: '',
        answer: { kind: 'value', latex: String(p.a) },
        steps: [
          {
            kind: 'formula',
            title: 'Co wiemy z zadania?',
            latex: `\\text{Było: } ${p.total}, \\quad \\text{oddał: } ${p.b}`,
            comment: 'Naklejek ubyło, więc odejmujemy.',
          },
          { kind: 'substitution', latex: `${p.total} - ${p.b}` },
          { kind: 'calculation', latex: `${p.total} - ${p.b} = ${p.a}` },
          { kind: 'result', latex: `${p.a}`, comment: `Tomkowi zostało ${p.a} naklejek.` },
        ],
      };
    }

    if (p.story === 'money') {
      return {
        instruction: `Zeszyt kosztuje ${p.a} zł, a ołówek ${p.b} zł. Ile złotych zapłacisz za oba zakupy?`,
        promptLatex: '',
        answer: { kind: 'value', latex: String(p.total), unit: '\\text{zł}' },
        steps: [
          {
            kind: 'formula',
            title: 'Liczymy łączny koszt',
            latex: `\\text{Zeszyt} + \\text{ołówek}`,
            comment: 'Dodajemy ceny obu rzeczy.',
          },
          { kind: 'substitution', latex: `${p.a} + ${p.b}` },
          { kind: 'calculation', latex: `${p.a} + ${p.b} = ${p.total}` },
          { kind: 'result', latex: `${p.total}\\ \\text{zł}` },
        ],
      };
    }

    // missing-addend
    return {
      instruction: 'Jaką liczbę trzeba wpisać w miejsce $x$?',
      promptLatex: `${p.a} + x = ${p.total}`,
      answer: { kind: 'value', latex: String(p.b), label: 'x =' },
      steps: [
        {
          kind: 'formula',
          title: 'Szukamy brakującego składnika',
          latex: `x = ${p.total} - ${p.a}`,
          comment: 'Aby znaleźć brakującą liczbę, od wyniku odejmujemy znany składnik.',
        },
        {
          kind: 'calculation',
          latex: `x = ${p.total} - ${p.a} = ${p.b}`,
          comment: `Sprawdzenie: $${p.a} + ${p.b} = ${p.total}$.`,
        },
        { kind: 'result', latex: `x = ${p.b}` },
      ],
    };
  },
  verify(p) {
    return p.a + p.b === p.total && p.total <= 20;
  },
});

export const spKlasa1Templates = [
  kl1Dodawanie10,
  kl1Odejmowanie10,
  kl1DodawanieDo20,
  kl1OdejmowanieDo20,
  kl1Tekstowe,
];

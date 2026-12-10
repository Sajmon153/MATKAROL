import { defineTemplate, type AnswerSpec, type Difficulty, type FigureSpec } from '../../../engine/types';

interface CkeStaticSpec {
  id: string;
  topicId: string;
  difficulty: Difficulty;
  source: string;
  title: string;
  instruction: string;
  promptLatex?: string;
  figure?: FigureSpec;
  answer: AnswerSpec;
}

function ckeTask(spec: CkeStaticSpec) {
  return defineTemplate<Record<string, never>>({
    id: spec.id,
    topicId: spec.topicId,
    difficulty: spec.difficulty,
    title: `${spec.source} – ${spec.title}`,
    generateParams: () => ({}),
    isValid: () => true,
    build: () => ({
      source: spec.source,
      instruction: spec.instruction,
      promptLatex: spec.promptLatex ?? '',
      figure: spec.figure,
      answer: spec.answer,
      steps: [],
    }),
    verify: () => true,
  });
}

/**
 * 30 autentycznych zadań z oficjalnych arkuszy CKE Matury Podstawowej
 * (Maj 2023, Maj 2024, Grudzień 2024, Maj 2025, Marzec 2026, Czerwiec 2026, Sierpień 2026).
 */
export const ssMaturaCkeArkuszeTemplates = [
  // ---------- MAJ 2023 ----------
  ckeTask({
    id: 'cke-mat-2023-05-02',
    topicId: 'ss-p-liczby-rzeczywiste',
    difficulty: 2,
    source: 'Matura podstawowa · Maj 2023 · Zad. 2',
    title: 'Pierwiastek sześcienny z liczby ujemnej',
    instruction: 'Oblicz wartość wyrażenia:',
    promptLatex: '\\sqrt[3]{-\\frac{27}{16}} \\cdot \\sqrt[3]{2}',
    answer: { kind: 'value', latex: '-\\frac{3}{2}' },
  }),
  ckeTask({
    id: 'cke-mat-2023-05-04',
    topicId: 'ss-p-logarytmy-definicja',
    difficulty: 2,
    source: 'Matura podstawowa · Maj 2023 · Zad. 4',
    title: 'Suma logarytmów o podstawie 9',
    instruction: 'Oblicz wartość wyrażenia:',
    promptLatex: '\\log_9 27 + \\log_9 3',
    answer: { kind: 'value', latex: '2' },
  }),
  ckeTask({
    id: 'cke-mat-2023-05-06',
    topicId: 'ss-p-wartosc-bezwzgledna',
    difficulty: 2,
    source: 'Matura podstawowa · Maj 2023 · Zad. 6',
    title: 'Nierówność liniowa – zapis przedziałowy',
    instruction: 'Wyznacz zbiór wszystkich rozwiązań nierówności (zapisz w postaci przedziału):',
    promptLatex: '-2(x + 3) \\le \\frac{2 - x}{3}',
    answer: { kind: 'interval', latex: '\\langle -4,\\ +\\infty)', label: 'x \\in' },
  }),
  ckeTask({
    id: 'cke-mat-2023-05-17',
    topicId: 'ss-p-ciag-arytmetyczny',
    difficulty: 4,
    source: 'Matura podstawowa · Maj 2023 · Zad. 17',
    title: 'Ciąg arytmetyczny – spłata pożyczki w ratach',
    instruction:
      'Pan Stanisław spłacił pożyczkę w wysokości $8910\\ \\text{zł}$ w osiemnastu ratach. Każda kolejna rata była mniejsza od poprzedniej o $30\\ \\text{zł}$. Oblicz kwotę pierwszej raty.',
    answer: { kind: 'value', latex: '750', unit: '\\text{zł}' },
  }),
  ckeTask({
    id: 'cke-mat-2023-05-30',
    topicId: 'ss-p-kombinatoryka-prawdopodobienstwo',
    difficulty: 4,
    source: 'Matura podstawowa · Maj 2023 · Zad. 30',
    title: 'Losowanie ze zwracaniem – iloczyn podzielny przez 15',
    instruction:
      'Ze zbioru ośmiu liczb $\\{2, 3, 4, 5, 6, 7, 8, 9\\}$ losujemy ze zwracaniem kolejno dwa razy po jednej liczbie. Oblicz prawdopodobieństwo zdarzenia $A$ polegającego na tym, że iloczyn wylosowanych liczb jest podzielny przez $15$.',
    answer: { kind: 'value', latex: '\\frac{3}{32}', label: 'P(A) =' },
  }),

  // ---------- MAJ 2024 ----------
  ckeTask({
    id: 'cke-mat-2024-05-09',
    topicId: 'ss-p-wyrazenia-wielomiany',
    difficulty: 3,
    source: 'Matura podstawowa · Maj 2024 · Zad. 9',
    title: 'Równanie wielomianowe – grupowanie wyrazów',
    instruction: 'Rozwiąż równanie:',
    promptLatex: 'x^3 - 2x^2 - 3x + 6 = 0',
    answer: { kind: 'set', values: ['-\\sqrt{3}', '\\sqrt{3}', '2'] },
  }),
  ckeTask({
    id: 'cke-mat-2024-05-13',
    topicId: 'ss-p-funkcja-liniowa',
    difficulty: 2,
    source: 'Matura podstawowa · Maj 2024 · Zad. 13',
    title: 'Wspólne miejsce zerowe dwóch funkcji liniowych',
    instruction:
      'Funkcje liniowe $f$ oraz $g$, określone wzorami $f(x) = 3x + 6$ oraz $g(x) = ax + 7$, mają to samo miejsce zerowe. Oblicz współczynnik $a$.',
    figure: {
      type: 'coord-plane',
      mode: 'plot',
      xRange: [-6, 6],
      yRange: [-6, 10],
      functions: [{ kind: 'linear', a: 3, b: 6, color: '#4f46e5' }],
      points: [{ x: 0, y: 7, label: '(0, 7)', color: '#e11d48' }],
      hint: 'Na wykresie narysowano prostą f(x) = 3x + 6 oraz punkt (0, 7) prostej g.',
    },
    answer: { kind: 'value', latex: '\\frac{7}{2}', label: 'a =' },
  }),
  ckeTask({
    id: 'cke-mat-2024-05-21',
    topicId: 'ss-p-planimetria',
    difficulty: 2,
    source: 'Matura podstawowa · Maj 2024 · Zad. 21',
    title: 'Pole równoległoboku z kątem rozwartym 120°',
    instruction:
      'Dany jest równoległobok o bokach długości $3$ i $4$ oraz o kącie między nimi o mierze $120^\\circ$. Oblicz pole tego równoległoboku.',
    answer: { kind: 'value', latex: '6\\sqrt{3}', label: 'P =' },
  }),
  ckeTask({
    id: 'cke-mat-2024-05-24',
    topicId: 'ss-p-geometria-analityczna',
    difficulty: 4,
    source: 'Matura podstawowa · Maj 2024 · Zad. 24',
    title: 'Równoległobok w układzie współrzędnych',
    instruction:
      'W układzie współrzędnych $(x, y)$ dany jest równoległobok $ABCD$, w którym $A = (-2,\\ 6)$ oraz $B = (10,\\ 2)$. Przekątne $AC$ oraz $BD$ tego równoległoboku przecinają się w punkcie $P = (6,\\ 7)$. Oblicz długość boku $BC$.',
    figure: {
      type: 'coord-plane',
      mode: 'empty',
      xRange: [-4, 16],
      yRange: [-2, 14],
      hint: 'Zaznacz na pustym układzie punkty A(-2, 6), B(10, 2) oraz środek przekątnych P(6, 7).',
    },
    answer: { kind: 'value', latex: '2\\sqrt{13}', label: '|BC| =' },
  }),
  ckeTask({
    id: 'cke-mat-2024-05-28',
    topicId: 'ss-p-statystyka-optymalizacja',
    difficulty: 1,
    source: 'Matura podstawowa · Maj 2024 · Zad. 28',
    title: 'Średnia arytmetyczna podwojonego zestawu liczb',
    instruction:
      'Średnia arytmetyczna trzech liczb: $a, b, c$, jest równa $9$. Oblicz średnią arytmetyczną sześciu liczb: $a, a, b, b, c, c$.',
    answer: { kind: 'value', latex: '9' },
  }),

  // ---------- GRUDZIEŃ 2024 (PRÓBNA) ----------
  ckeTask({
    id: 'cke-mat-2024-12-01',
    topicId: 'ss-p-wartosc-bezwzgledna',
    difficulty: 2,
    source: 'Matura podstawowa (próbna) · Grudzień 2024 · Zad. 1',
    title: 'Suma rozwiązań równania z wartością bezwzględną',
    instruction:
      'Liczby $x_1$ i $x_2$ są różnymi rozwiązaniami równania $|x + 4| = 7$. Oblicz sumę $x_1 + x_2$.',
    answer: { kind: 'value', latex: '-8' },
  }),
  ckeTask({
    id: 'cke-mat-2024-12-05',
    topicId: 'ss-p-liczby-rzeczywiste',
    difficulty: 4,
    source: 'Matura podstawowa (próbna) · Grudzień 2024 · Zad. 5',
    title: 'Procent składany – wyznaczanie oprocentowania lokaty',
    instruction:
      'Pani Aniela wpłaciła do banku kwotę $60\\ 000\\ \\text{zł}$ na lokatę dwuletnią z roczną kapitalizacją odsetek ($p\\%$ w skali roku, bez podatku). Po $2$ latach kwota na lokacie była równa $67\\ 925{,}76\\ \\text{zł}$. Oblicz oprocentowanie $p$ tej lokaty.',
    answer: { kind: 'value', latex: '6{,}4', label: 'p =', unit: '\\%' },
  }),
  ckeTask({
    id: 'cke-mat-2024-12-09',
    topicId: 'ss-p-nierownosci-kwadratowe',
    difficulty: 2,
    source: 'Matura podstawowa (próbna) · Grudzień 2024 · Zad. 9',
    title: 'Nierówność kwadratowa x(x - 6) ≤ 7',
    instruction: 'Rozwiąż nierówność i zapisz rozwiązanie w postaci przedziału:',
    promptLatex: 'x(x - 6) \\le 7',
    figure: {
      type: 'coord-plane',
      mode: 'plot',
      xRange: [-3, 9],
      yRange: [-18, 10],
      functions: [{ kind: 'quadratic', a: 1, b: -6, c: -7, color: '#4f46e5' }],
      hint: 'Szkic paraboli y = x² − 6x − 7.',
    },
    answer: { kind: 'interval', latex: '\\langle -1,\\ 7 \\rangle', label: 'x \\in' },
  }),
  ckeTask({
    id: 'cke-mat-2024-12-18',
    topicId: 'ss-p-trygonometria-tozsamosci',
    difficulty: 3,
    source: 'Matura podstawowa (próbna) · Grudzień 2024 · Zad. 18',
    title: 'Cosinus kąta rozwartego z jedynki trygonometrycznej',
    instruction:
      'Kąt o mierze $\\alpha$ jest **rozwarty** oraz $\\sin\\alpha = \\frac{\\sqrt{3}}{4}$. Oblicz $\\cos\\alpha$.',
    answer: { kind: 'value', latex: '-\\frac{\\sqrt{13}}{4}', label: '\\cos\\alpha =' },
  }),
  ckeTask({
    id: 'cke-mat-2024-12-26',
    topicId: 'ss-p-stereometria-obrotowe',
    difficulty: 4,
    source: 'Matura podstawowa (próbna) · Grudzień 2024 · Zad. 26',
    title: 'Kąt rozwarcia stożka z objętości i wysokości (3D)',
    instruction:
      'Objętość stożka o wysokości $H = 2$ jest równa $8\\pi$. Oblicz miarę kąta rozwarcia tego stożka (w stopniach).',
    figure: { type: 'solid3d', solid: 'cone', a: 4, H: 2, diagonals: ['r', 'H', 'l'], angles: ['beta-apex'] },
    answer: { kind: 'value', latex: '120', unit: '^\\circ' },
  }),

  // ---------- MAJ 2025 ----------
  ckeTask({
    id: 'cke-mat-2025-05-03',
    topicId: 'ss-p-logarytmy-definicja',
    difficulty: 2,
    source: 'Matura podstawowa · Maj 2025 · Zad. 3',
    title: 'Różnica logarytmów o podstawie 3',
    instruction: 'Oblicz wartość wyrażenia:',
    promptLatex: '\\log_3 108 - 2\\log_3 2',
    answer: { kind: 'value', latex: '3' },
  }),
  ckeTask({
    id: 'cke-mat-2025-05-08',
    topicId: 'ss-p-wyrazenia-wielomiany',
    difficulty: 3,
    source: 'Matura podstawowa · Maj 2025 · Zad. 8',
    title: 'Mnożenie i skracanie wyrażeń wymiernych',
    instruction: 'Uprość wyrażenie (dla $x \\ne -2$ oraz $x \\ne 0$):',
    promptLatex: '\\frac{x^2 + x}{x^2 + 4x + 4} \\cdot \\frac{x + 2}{x}',
    answer: { kind: 'value', latex: '\\frac{x + 1}{x + 2}' },
  }),
  ckeTask({
    id: 'cke-mat-2025-05-10',
    topicId: 'ss-p-nierownosci-kwadratowe',
    difficulty: 3,
    source: 'Matura podstawowa · Maj 2025 · Zad. 10',
    title: 'Nierówność kwadratowa 3(2x² + 1) < 11x',
    instruction: 'Rozwiąż nierówność i zapisz rozwiązanie w postaci przedziału:',
    promptLatex: '3(2x^2 + 1) < 11x',
    figure: {
      type: 'coord-plane',
      mode: 'plot',
      xRange: [-2, 4],
      yRange: [-4, 8],
      functions: [{ kind: 'quadratic', a: 6, b: -11, c: 3, color: '#4f46e5' }],
      hint: 'Szkic paraboli y = 6x² − 11x + 3.',
    },
    answer: { kind: 'interval', latex: '(\\frac{1}{3},\\ \\frac{3}{2})', label: 'x \\in' },
  }),
  ckeTask({
    id: 'cke-mat-2025-05-15',
    topicId: 'ss-p-ciag-arytmetyczny',
    difficulty: 4,
    source: 'Matura podstawowa · Maj 2025 · Zad. 15',
    title: 'Trzywyrazowy malejący ciąg arytmetyczny',
    instruction:
      'Wyznacz wartość $m$, dla której trzywyrazowy ciąg $(2m + 11,\\ m^2 + 3,\\ 5 - m)$ jest arytmetyczny i **malejący**.',
    answer: { kind: 'value', latex: '\\frac{5}{2}', label: 'm =' },
  }),
  ckeTask({
    id: 'cke-mat-2025-05-25',
    topicId: 'ss-p-stereometria-obrotowe',
    difficulty: 4,
    source: 'Matura podstawowa · Maj 2025 · Zad. 25',
    title: 'Objętość stożka z tworzącej i kąta rozwarcia 120° (3D)',
    instruction:
      'Tworząca stożka ma długość $l = 8$. Kąt rozwarcia tego stożka ma miarę $120^\\circ$. Oblicz objętość tego stożka (wynik zapisz z liczbą $\\pi$).',
    figure: { type: 'solid3d', solid: 'cone', a: 7, H: 4, diagonals: ['r', 'H', 'l'], angles: ['beta-apex'] },
    answer: { kind: 'value', latex: '64\\pi', label: 'V =' },
  }),

  // ---------- MARZEC 2026 (PRÓBNA) ----------
  ckeTask({
    id: 'cke-mat-2026-03-03',
    topicId: 'ss-p-liczby-rzeczywiste',
    difficulty: 2,
    source: 'Matura podstawowa (próbna) · Marzec 2026 · Zad. 3',
    title: 'Działania na potęgach o podstawach 3, 9, 27',
    instruction: 'Oblicz wartość wyrażenia:',
    promptLatex: '\\frac{3^{10} \\cdot 9^{20}}{27^{15}}',
    answer: { kind: 'value', latex: '243' },
  }),
  ckeTask({
    id: 'cke-mat-2026-03-12',
    topicId: 'ss-p-funkcja-kwadratowa',
    difficulty: 4,
    source: 'Matura podstawowa (próbna) · Marzec 2026 · Zad. 12',
    title: 'Pole trójkąta o wierzchołkach w miejscach zerowych i wierzchołku paraboli',
    instruction:
      'Wykresem funkcji $f(x) = -16x^2 + 40x + 11$ jest parabola o wierzchołku $C$, przecinająca oś $Ox$ w punktach $A$ i $B$. Oblicz pole trójkąta $ABC$.',
    figure: {
      type: 'coord-plane',
      mode: 'plot',
      xRange: [-2, 4],
      yRange: [-10, 42],
      functions: [{ kind: 'quadratic', a: -16, b: 40, c: 11, color: '#4f46e5' }],
      hint: 'Wykres paraboli f(x) = -16x² + 40x + 11.',
    },
    answer: { kind: 'value', latex: '54', label: 'P =' },
  }),
  ckeTask({
    id: 'cke-mat-2026-03-17',
    topicId: 'ss-p-trygonometria-tozsamosci',
    difficulty: 4,
    source: 'Matura podstawowa (próbna) · Marzec 2026 · Zad. 17',
    title: 'Wyrażenie trygonometryczne dla kąta rozwartego',
    instruction:
      'Kąt o mierze $\\alpha$ jest **rozwarty** oraz $\\sin\\alpha = \\frac{1}{\\sqrt{3}}$. Oblicz wartość wyrażenia $\\frac{3\\sin\\alpha}{\\operatorname{tg}\\alpha}$.',
    answer: { kind: 'value', latex: '-\\sqrt{6}' },
  }),
  ckeTask({
    id: 'cke-mat-2026-03-30',
    topicId: 'ss-p-statystyka-optymalizacja',
    difficulty: 2,
    source: 'Matura podstawowa (próbna) · Marzec 2026 · Zad. 30',
    title: 'Średnia ważona ocen studentki',
    instruction:
      'Ocenom przypisano wagi: kartkówka – waga $2$, projekt – waga $3$, aktywność – waga $4$. Karolina otrzymała oceny: kartkówki – $4, 4, 3$; projekty – $2, 5$; aktywność – $5, 4$. Oblicz średnią ważoną jej ocen.',
    answer: { kind: 'value', latex: '3{,}95' },
  }),

  // ---------- CZERWIEC 2026 ----------
  ckeTask({
    id: 'cke-mat-2026-06-06',
    topicId: 'ss-p-wyrazenia-wielomiany',
    difficulty: 2,
    source: 'Matura podstawowa · Czerwiec 2026 · Zad. 6',
    title: 'Działania na wielomianach',
    instruction:
      'Dane są wielomiany $W(x) = x^4$, $V(x) = x^3 + 1$ oraz $H(x) = x - 2$. Zapisz wzór wielomianu $W(x) - V(x) \\cdot H(x)$ w najprostszej postaci.',
    answer: { kind: 'value', latex: '2x^3 - x + 2' },
  }),
  ckeTask({
    id: 'cke-mat-2026-06-08',
    topicId: 'ss-p-rownania-iloczynowe-uklady',
    difficulty: 4,
    source: 'Matura podstawowa · Czerwiec 2026 · Zad. 8',
    title: 'Równanie wymierne w zadanym przedziale',
    instruction:
      'Wyznacz wszystkie rozwiązania równania $\\frac{3x + 4}{x - 1} = \\frac{x + 3}{3x}$ ($x \\ne 0,\\ x \\ne 1$) należące do przedziału $(-\\infty,\\ -\\frac{2}{3})$.',
    answer: { kind: 'value', latex: '-\\frac{3}{4}', label: 'x =' },
  }),
  ckeTask({
    id: 'cke-mat-2026-06-16',
    topicId: 'ss-p-ciag-geometryczny',
    difficulty: 3,
    source: 'Matura podstawowa · Czerwiec 2026 · Zad. 16',
    title: 'Iloczyn pięciu wyrazów ciągu geometrycznego',
    instruction:
      'Pięciowyrazowy ciąg $(a_1, a_2, 2, a_4, a_5)$ jest geometryczny. Oblicz iloczyn $a_1 \\cdot a_2 \\cdot 2 \\cdot a_4 \\cdot a_5$.',
    answer: { kind: 'value', latex: '32' },
  }),
  ckeTask({
    id: 'cke-mat-2026-06-22',
    topicId: 'ss-p-geometria-analityczna',
    difficulty: 4,
    source: 'Matura podstawowa · Czerwiec 2026 · Zad. 22',
    title: 'Przecięcie przekątnych równoległoboku z równań prostych',
    instruction:
      'W równoległoboku $ABCD$ mamy $D = (6,\\ 19)$. Bok $AB$ zawiera się w prostej $y = \\frac{1}{2}x + 9$, a bok $AD$ w prostej $y = 4x - 5$. Punkt $K = (10,\\ 14)$ jest środkiem boku $AB$. Oblicz współrzędne punktu $S = (x_S,\\ y_S)$ przecięcia przekątnych równoległoboku.',
    figure: {
      type: 'coord-plane',
      mode: 'plot',
      xRange: [0, 20],
      yRange: [0, 24],
      functions: [
        { kind: 'linear', a: 0.5, b: 9, color: '#4f46e5' },
        { kind: 'linear', a: 4, b: -5, color: '#0284c7' },
      ],
      points: [
        { x: 6, y: 19, label: 'D', color: '#e11d48' },
        { x: 10, y: 14, label: 'K', color: '#16a34a' },
      ],
      hint: 'Narysowano proste AB i AD oraz punkty D(6, 19) i K(10, 14).',
    },
    answer: {
      kind: 'multi',
      fields: [
        { label: 'x_S', latex: '11' },
        { label: 'y_S', latex: '18' },
      ],
    },
  }),
  ckeTask({
    id: 'cke-mat-2026-06-31',
    topicId: 'ss-p-kombinatoryka-prawdopodobienstwo',
    difficulty: 4,
    source: 'Matura podstawowa · Czerwiec 2026 · Zad. 31',
    title: 'Losowanie bez zwracania – pierwsza parzysta i iloczyn > 16',
    instruction:
      'Ze zbioru $K = \\{2, 3, 4, 5, 6, 7\\}$ losujemy bez zwracania kolejno dwie liczby. Oblicz prawdopodobieństwo, że pierwsza wylosowana liczba jest parzysta oraz iloczyn obu wylosowanych liczb jest większy od $16$.',
    answer: { kind: 'value', latex: '\\frac{7}{30}', label: 'P(A) =' },
  }),

  // ---------- SIERPIEŃ 2026 (POPRAWKOWA) ----------
  ckeTask({
    id: 'cke-mat-2026-08-02',
    topicId: 'ss-p-liczby-rzeczywiste',
    difficulty: 2,
    source: 'Matura podstawowa (poprawkowa) · Sierpień 2026 · Zad. 2',
    title: 'Potęgi o wykładnikach ujemnych i ułamkowych',
    instruction: 'Oblicz wartość wyrażenia:',
    promptLatex: '\\frac{3^{-1} \\cdot 4^{0{,}5}}{3^{-2} \\cdot 2^{-1}}',
    answer: { kind: 'value', latex: '12' },
  }),
  ckeTask({
    id: 'cke-mat-2026-08-10',
    topicId: 'ss-p-rownania-iloczynowe-uklady',
    difficulty: 3,
    source: 'Matura podstawowa (poprawkowa) · Sierpień 2026 · Zad. 10',
    title: 'Układ równań – ceny czekolady i batona',
    instruction:
      'Piotr kupił $8$ czekolad i $4$ batony, płacąc $82\\ \\text{zł}$. Natalia kupiła $3$ czekolady i $9$ batonów, płacąc $60\\ \\text{zł}$. Oblicz cenę jednej czekolady.',
    answer: { kind: 'value', latex: '8{,}3', unit: '\\text{zł}' },
  }),
  ckeTask({
    id: 'cke-mat-2026-08-12',
    topicId: 'ss-p-funkcja-liniowa',
    difficulty: 3,
    source: 'Matura podstawowa (poprawkowa) · Sierpień 2026 · Zad. 12',
    title: 'Punkt przecięcia funkcji liniowej z osią Oy',
    instruction:
      'Wykres funkcji liniowej $f(x) = 5x + m^2 + 6m$ przecina oś $Oy$ w punkcie $(0,\\ -9)$. Oblicz $m$.',
    figure: {
      type: 'coord-plane',
      mode: 'plot',
      xRange: [-4, 4],
      yRange: [-12, 6],
      functions: [{ kind: 'linear', a: 5, b: -9, color: '#4f46e5' }],
      points: [{ x: 0, y: -9, label: '(0, -9)', color: '#e11d48' }],
    },
    answer: { kind: 'value', latex: '-3', label: 'm =' },
  }),
  ckeTask({
    id: 'cke-mat-2026-08-25',
    topicId: 'ss-p-stereometria-graniastoslupy',
    difficulty: 3,
    source: 'Matura podstawowa (poprawkowa) · Sierpień 2026 · Zad. 25',
    title: 'Objętość graniastosłupa prawidłowego sześciokątnego (3D)',
    instruction:
      'Każda z krawędzi graniastosłupa prawidłowego sześciokątnego ma długość $3$. Oblicz objętość tego graniastosłupa.',
    figure: { type: 'solid3d', solid: 'prism-hex', a: 3, H: 3, diagonals: ['dp-long'] },
    answer: { kind: 'value', latex: '\\frac{81\\sqrt{3}}{2}', label: 'V =' },
  }),
  ckeTask({
    id: 'cke-mat-2026-08-30',
    topicId: 'ss-p-statystyka-optymalizacja',
    difficulty: 4,
    source: 'Matura podstawowa (poprawkowa) · Sierpień 2026 · Zad. 30',
    title: 'Optymalizacja – największe pole boczne walca (3D)',
    instruction:
      'Rozważamy wszystkie walce, w których suma średnicy podstawy $2r$ i wysokości $H$ jest równa $10$. Oblicz promień $r$ podstawy tego walca, którego pole powierzchni bocznej jest największe.',
    figure: { type: 'solid3d', solid: 'cylinder', a: 3, H: 5, diagonals: ['diam', 'axis'] },
    answer: { kind: 'value', latex: '\\frac{5}{2}', label: 'r =' },
  }),
];

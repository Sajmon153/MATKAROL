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
 * 20 autentycznych zadań obliczeniowych z oficjalnych arkuszy CKE
 * Egzaminu Ósmoklasisty (2023, 2024, 2025, 2026).
 */
export const spE8CkeArkuszeTemplates = [
  // ---------- E8 MAJ 2023 ----------
  ckeTask({
    id: 'cke-e8-2023-06',
    topicId: 'sp-kl6-procenty-wstep',
    difficulty: 3,
    source: 'Egzamin ósmoklasisty · Maj 2023 · Zad. 6',
    title: 'Procenty i równanie – grusze i jabłonie',
    instruction:
      'W sadzie rosną drzewa owocowe: grusze i jabłonie. Liczba grusz jest o $40\\%$ większa od liczby jabłoni. Jabłoni jest o $50$ mniej niż grusz. Ile jabłoni rośnie w tym sadzie?',
    answer: { kind: 'value', latex: '125' },
  }),
  ckeTask({
    id: 'cke-e8-2023-09',
    topicId: 'sp-kl8-graniastoslupy',
    difficulty: 2,
    source: 'Egzamin ósmoklasisty · Maj 2023 · Zad. 9',
    title: 'Liczba wierzchołków ostrosłupa i graniastosłupa',
    instruction:
      'Pewien ostrosłup ma $16$ wierzchołków. Ile wierzchołków ma graniastosłup o takiej samej podstawie, jaką ma ten ostrosłup?',
    answer: { kind: 'value', latex: '30' },
  }),
  ckeTask({
    id: 'cke-e8-2023-16',
    topicId: 'sp-kl8-uklady-rownan',
    difficulty: 3,
    source: 'Egzamin ósmoklasisty · Maj 2023 · Zad. 16',
    title: 'Zadanie tekstowe z równaniem – bilety do teatru i kina',
    instruction:
      'Cena biletu do teatru jest o $64\\ \\text{zł}$ większa od ceny biletu do kina. Za $4$ bilety do teatru i $5$ biletów do kina zapłacono łącznie $400\\ \\text{zł}$. Oblicz cenę jednego biletu do teatru.',
    answer: { kind: 'value', latex: '80', unit: '\\text{zł}' },
  }),
  ckeTask({
    id: 'cke-e8-2023-17',
    topicId: 'sp-kl7-proporcjonalnosc',
    difficulty: 3,
    source: 'Egzamin ósmoklasisty · Maj 2023 · Zad. 17',
    title: 'Prędkość, droga, czas – długość pociągu',
    instruction:
      'Pociąg przebył ze stałą prędkością drogę $700\\ \\text{m}$ w czasie $50$ sekund. Przy zachowaniu tej samej, stałej prędkości ten sam pociąg drogę równą jego długości przebył w czasie $15$ sekund. Oblicz długość tego pociągu.',
    answer: { kind: 'value', latex: '210', unit: '\\text{m}' },
  }),
  ckeTask({
    id: 'cke-e8-2023-18',
    topicId: 'sp-kl5-pola-wielokatow',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2023 · Zad. 18',
    title: 'Pole czworokąta podzielonego przekątną',
    instruction:
      'W czworokącie $ABCD$ o polu $48\\ \\text{cm}^2$ przekątna $AC$ ma długość $8\\ \\text{cm}$ i dzieli ten czworokąt na dwa trójkąty: $ABC$ i $ACD$. Wysokość trójkąta $ACD$ poprowadzona z wierzchołka $D$ do prostej $AC$ jest równa $2\\ \\text{cm}$. Oblicz wysokość trójkąta $ABC$ poprowadzoną z wierzchołka $B$ do prostej $AC$.',
    answer: { kind: 'value', latex: '10', unit: '\\text{cm}' },
  }),

  // ---------- E8 MAJ 2024 ----------
  ckeTask({
    id: 'cke-e8-2024-08',
    topicId: 'sp-kl8-statystyka-prawdopodobienstwo',
    difficulty: 3,
    source: 'Egzamin ósmoklasisty · Maj 2024 · Zad. 8',
    title: 'Prawdopodobieństwo – losowanie balonów',
    instruction:
      'Karolina kupiła jedno pudełko balonów zawierające: $10$ balonów czerwonych, $8$ niebieskich, $6$ zielonych i $8$ żółtych. Karolina wyjmowała losowo po jednym balonie z pudełka. Pierwsze dwa wyjęte balony były w kolorze czerwonym. Jakie jest prawdopodobieństwo, że trzeci balon losowo wyjęty przez Karolinę będzie w kolorze czerwonym?',
    answer: { kind: 'value', latex: '\\frac{4}{15}', label: 'P =' },
  }),
  ckeTask({
    id: 'cke-e8-2024-16',
    topicId: 'sp-kl7-rownania-liniowe',
    difficulty: 3,
    source: 'Egzamin ósmoklasisty · Maj 2024 · Zad. 16',
    title: 'Ułamki i równanie – zestawy puzzli',
    instruction:
      'Ela i Ania dostały w prezencie po jednym zestawie puzzli o takiej samej liczbie elementów. Ela ułożyła $\\frac{2}{5}$ swoich puzzli, a Ania $\\frac{1}{3}$ swoich. Dziewczynki ułożyły łącznie $440$ elementów. Oblicz, z ilu elementów składa się jeden zestaw puzzli.',
    answer: { kind: 'value', latex: '600' },
  }),
  ckeTask({
    id: 'cke-e8-2024-17',
    topicId: 'sp-kl7-pitagoras-zadania',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2024 · Zad. 17',
    title: 'Twierdzenie Pitagorasa i pole trapezu',
    instruction:
      'Prostokąt $ABCD$ podzielono na trzy trójkąty: $AED$, $ACE$, $ABC$, gdzie $E$ leży na boku $CD$. Trójkąt $AED$ jest prostokątny o przyprostokątnych $|AD| = 20\\ \\text{cm}$ i $|DE| = 15\\ \\text{cm}$, a w trójkącie $ACE$ kąty przy boku $AC$ mają równe miary ($|EC| = |AE|$). Oblicz pole trapezu $ABCE$.',
    answer: { kind: 'value', latex: '650', label: 'P =', unit: '\\text{cm}^2' },
  }),
  ckeTask({
    id: 'cke-e8-2024-18',
    topicId: 'sp-kl6-procenty-wstep',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2024 · Zad. 18',
    title: 'Procenty i obliczenia praktyczne – sprzedaż truskawek',
    instruction:
      'Pan Jan sprzedał w swoim sklepie $120\\ \\text{kg}$ truskawek. Połowę masy tych truskawek sprzedał w dużych opakowaniach ($1\\ \\text{kg}$ za $18\\ \\text{zł}$), $10\\%$ masy truskawek – w średnich ($0{,}5\\ \\text{kg}$ za $10\\ \\text{zł}$), a pozostałe w małych opakowaniach ($0{,}25\\ \\text{kg}$ za $6\\ \\text{zł}$). Oblicz, jaką kwotę otrzymał pan Jan ze sprzedaży wszystkich truskawek.',
    answer: { kind: 'value', latex: '2472', unit: '\\text{zł}' },
  }),
  ckeTask({
    id: 'cke-e8-2024-19',
    topicId: 'sp-kl8-ostroslupy',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2024 · Zad. 19',
    title: 'Objętość ostrosłupa i sześciany – dwie wieże',
    instruction:
      'Z trzech jednakowych klocków w kształcie sześcianu o krawędzi $10\\ \\text{cm}$ i jednego ostrosłupa prawidłowego czworokątnego zbudowano dwie wieże: pierwszą z jednego sześcianu i stojącego na nim ostrosłupa, a drugą z dwóch sześcianów jeden na drugim. Krawędź podstawy ostrosłupa ma długość $9\\ \\text{cm}$, a jego objętość jest równa $324\\ \\text{cm}^3$. Oblicz różnicę wysokości obu wież.',
    figure: { type: 'solid3d', solid: 'pyramid-quad', a: 9, H: 12, diagonals: ['H'] },
    answer: { kind: 'value', latex: '2', unit: '\\text{cm}' },
  }),

  // ---------- E8 MAJ 2025 ----------
  ckeTask({
    id: 'cke-e8-2025-02',
    topicId: 'sp-kl5-ulamki-dzialania',
    difficulty: 3,
    source: 'Egzamin ósmoklasisty · Maj 2025 · Zad. 2',
    title: 'Działania na ułamkach zwykłych i dziesiętnych',
    instruction: 'Oblicz wartość wyrażenia:',
    promptLatex: '\\left(2{,}4 - 5\\frac{1}{3}\\right) : (-2)',
    answer: { kind: 'value', latex: '\\frac{22}{15}' },
  }),
  ckeTask({
    id: 'cke-e8-2025-08',
    topicId: 'sp-kl7-potegi-dzialania',
    difficulty: 2,
    source: 'Egzamin ósmoklasisty · Maj 2025 · Zad. 8',
    title: 'Dzielenie potęg o różnych podstawach',
    instruction: 'Oblicz wartość wyrażenia (możesz podać w postaci potęgi liczby $2$ lub liczby całkowitej):',
    promptLatex: '8^6 : 4^3',
    answer: { kind: 'value', latex: '2^{12}' },
  }),
  ckeTask({
    id: 'cke-e8-2025-10',
    topicId: 'sp-kl8-statystyka-prawdopodobienstwo',
    difficulty: 2,
    source: 'Egzamin ósmoklasisty · Maj 2025 · Zad. 10',
    title: 'Prawdopodobieństwo – loteria fantowa',
    instruction:
      'Na loterię przygotowano $72$ losy ponumerowane kolejnymi liczbami naturalnymi od $1$ do $72$. Wygrywają losy o numerach od $1$ do $9$ i od $46$ do $72$. Pozostałe losy są puste. Ada jako pierwsza wyciąga jeden los. Jakie jest prawdopodobieństwo wyciągnięcia losu pustego?',
    answer: { kind: 'value', latex: '\\frac{1}{2}', label: 'P =' },
  }),
  ckeTask({
    id: 'cke-e8-2025-19',
    topicId: 'sp-kl7-proporcjonalnosc',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2025 · Zad. 19',
    title: 'Skala i porównanie pól prostokątów',
    instruction:
      'Na ścianie wiszą dwie tablice: mała kwadratowa i duża prostokątna. Mała tablica narysowana w skali $1 : 20$ jest kwadratem o boku $3\\ \\text{cm}$. Rzeczywiste wymiary dużej prostokątnej tablicy są równe $240\\ \\text{cm}$ i $90\\ \\text{cm}$. Oblicz, ile razy pole dużej tablicy jest większe od pola małej tablicy.',
    answer: { kind: 'value', latex: '6' },
  }),
  ckeTask({
    id: 'cke-e8-2025-21',
    topicId: 'sp-kl8-ostroslupy',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2025 · Zad. 21',
    title: 'Suma długości krawędzi ostrosłupa prawidłowego czworokątnego',
    instruction:
      'Dany jest ostrosłup prawidłowy czworokątny, w którym wysokość ściany bocznej poprowadzona do krawędzi podstawy jest równa $12\\ \\text{cm}$. Pole powierzchni jednej ściany bocznej tego ostrosłupa jest równe $108\\ \\text{cm}^2$. Oblicz sumę długości wszystkich krawędzi tego ostrosłupa.',
    figure: { type: 'solid3d', solid: 'pyramid-quad', a: 10, H: 9, diagonals: ['hb'] },
    answer: { kind: 'value', latex: '132', unit: '\\text{cm}' },
  }),

  // ---------- E8 MAJ 2026 ----------
  ckeTask({
    id: 'cke-e8-2026-09',
    topicId: 'sp-kl8-statystyka-prawdopodobienstwo',
    difficulty: 2,
    source: 'Egzamin ósmoklasisty · Maj 2026 · Zad. 9',
    title: 'Średnia arytmetyczna dwóch i trzech liczb',
    instruction:
      'Średnia arytmetyczna dwóch liczb $x$ i $y$ jest równa $4$, a średnia arytmetyczna trzech liczb $x, y, z$ jest równa $5$. Oblicz liczbę $z$.',
    answer: { kind: 'value', latex: '7', label: 'z =' },
  }),
  ckeTask({
    id: 'cke-e8-2026-15',
    topicId: 'sp-kl8-uklady-rownan',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2026 · Zad. 15',
    title: 'Zadanie tekstowe z równaniem – kartki origami',
    instruction:
      'Do wykonania origami Ela przygotowała łącznie $160$ kartek w czterech kolorach: białym, niebieskim, zielonym i czerwonym. Kartek białych było $37$. Kartek niebieskich było $1{,}5$ raza więcej niż czerwonych, a kartek zielonych było o $10$ mniej niż czerwonych. Oblicz, ile kartek niebieskich przygotowała Ela.',
    answer: { kind: 'value', latex: '57' },
  }),
  ckeTask({
    id: 'cke-e8-2026-17',
    topicId: 'sp-kl6-procenty-wstep',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2026 · Zad. 17',
    title: 'Procenty i analiza danych – Dzień Sportu',
    instruction:
      'Podczas Dnia Sportu w szkole rozegrano trzy turnieje (każde dziecko brało udział w dokładnie jednym). W piłce nożnej wzięło udział $15$ dziewcząt i $46$ chłopców, w tańcu – $65$ dziewcząt i $16$ chłopców, a w tenisie stołowym – $34$ chłopców i pewna liczba dziewcząt. Łączna liczba dziewcząt była o $8$ większa od łącznej liczby chłopców. Jaki procent wszystkich uczestników stanowiły dzieci biorące udział w turnieju tenisa stołowego?',
    answer: { kind: 'value', latex: '29', unit: '\\%' },
  }),
  ckeTask({
    id: 'cke-e8-2026-18',
    topicId: 'sp-kl8-ostroslupy',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2026 · Zad. 18',
    title: 'Ostrosłup wpisany w sześcian',
    instruction:
      'Dany jest sześcian $ABCDA\'B\'C\'D\'$ o krawędzi długości $a$. Punkt $S$ jest środkiem krawędzi $DD\'$ tego sześcianu. Punkty $A, C, D, S$ są wierzchołkami ostrosłupa trójkątnego. Oblicz, ile razy objętość ostrosłupa $ACDS$ jest mniejsza od objętości całego sześcianu.',
    figure: { type: 'solid3d', solid: 'cube', a: 6, H: 6, diagonals: ['dp'] },
    answer: { kind: 'value', latex: '12' },
  }),
  ckeTask({
    id: 'cke-e8-2026-19',
    topicId: 'sp-kl5-pola-wielokatow',
    difficulty: 4,
    source: 'Egzamin ósmoklasisty · Maj 2026 · Zad. 19',
    title: 'Pole trapezu i obliczenia praktyczne – łąka kwietna',
    instruction:
      'Ogródek pani Anny ma kształt trapezu o podstawach $18\\ \\text{m}$ i $12\\ \\text{m}$ oraz wysokości $9\\ \\text{m}$. Jedno opakowanie nasion wystarcza na obsianie $25\\ \\text{m}^2$ powierzchni i kosztuje $23{,}80\\ \\text{zł}$. Oblicz, ile złotych musi zapłacić pani Anna za najmniejszą liczbę opakowań potrzebnych na obsianie całego ogródka.',
    figure: { type: 'trapezoid', a: '18\\ \\text{m}', b: '12\\ \\text{m}', height: '9\\ \\text{m}' },
    answer: { kind: 'value', latex: '142{,}8', unit: '\\text{zł}' },
  }),
];

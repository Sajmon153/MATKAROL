---
name: math-generator-architect
description: >-
  Używaj podczas projektowania lub pisania szablonów zadań matematycznych
  (TaskTemplate) i generatorów wariantów liczbowych w aplikacji do nauki
  matematyki (React + TypeScript). Aktywuj, gdy tworzysz nowe zadanie do bazy,
  losujesz parametry, blokujesz przypadki brzegowe lub budujesz strukturę
  hintSteps z wyjaśnieniem krok po kroku w stylu Szalonych Liczb.
---

# Architekt generatorów zadań matematycznych

Ten skill opisuje, jak budować **parametryczne szablony zadań** (`TaskTemplate`),
które łączą mechanikę treningu Matzoo (wiele szybkich wariantów tego samego typu)
z wyjaśnieniami krok po kroku w stylu Szalonych Liczb.

## Zasada 1: Zadanie = parametryczny szablon, nie pojedyncze zadanie

- Każde zadanie w bazie to **szablon**, który na podstawie ziarna losowości
  generuje **nieskończenie wiele wariantów** z różnymi liczbami.
- Nigdy nie zapisuj w bazie „zahardkodowanych” zadań z konkretnymi liczbami
  (wyjątek: zadania przykładowe w testach).
- Generator musi być **deterministyczny względem ziarna** (`seed`) – ten sam
  seed daje ten sam wariant (powtarzalność, testy, możliwość „pokaż jeszcze raz”).
  Używaj własnego PRNG (np. mulberry32), nie `Math.random()` bezpośrednio.

### Kontrakt typów (wzorcowy)

```ts
export type HintStepKind = 'formula' | 'substitution' | 'calculation' | 'result';

export interface HintStep {
  kind: HintStepKind;
  /** Wyrażenie w LaTeX (renderowane przez KaTeX). */
  latex: string;
  /** Krótki komentarz słowny po polsku (prosty język, bez żargonu). */
  comment?: string;
}

export interface GeneratedTask {
  id: string;            // np. `${templateId}:${seed}`
  promptLatex: string;   // treść zadania (LaTeX / tekst z wstawkami LaTeX)
  promptText?: string;   // polecenie słowne, np. „Rozwiąż równanie.”
  answerLatex: string;   // poprawna odpowiedź w LaTeX (do walidacji przez Compute Engine)
  answerKind: 'number' | 'expression' | 'equation' | 'interval' | 'set';
  hintSteps: HintStep[]; // ZAWSZE wymagane
}

export interface TaskTemplate<P = Record<string, number>> {
  id: string;                 // np. 'sp7-rownania-liniowe-01'
  curriculumPath: string[];   // np. ['liceum', 'podstawowy', 'funkcja-kwadratowa']
  difficulty: 1 | 2 | 3 | 4 | 5;
  generateParams(rng: () => number): P;
  isValid(params: P): boolean;      // blokada przypadków brzegowych
  build(params: P): GeneratedTask;  // treść + odpowiedź + hintSteps
}
```

Pętla generowania: `generateParams → isValid → (jeśli false, losuj ponownie,
maks. np. 100 prób, potem rzuć czytelny błąd) → build`.

## Zasada 2: Generuj „od wyniku w tył”

Najpierw losuj **ładny wynik**, a dopiero potem wyznaczaj z niego dane zadania.
Dzięki temu unikasz brzydkich ułamków i błędów zmiennoprzecinkowych JavaScriptu
(`0.1 + 0.2 !== 0.3`).

Przykłady:

| Typ zadania | Losuj najpierw | Potem wyznacz |
|---|---|---|
| Równanie kwadratowe | pierwiastki `x1, x2 ∈ ℤ`, `a ≠ 0` | `b = -a(x1 + x2)`, `c = a·x1·x2` |
| Równanie liniowe `ax + b = c` | rozwiązanie `x`, `a ≠ 0`, `b` | `c = a·x + b` |
| Dzielenie pisemne | dzielnik i iloraz | dzielna = dzielnik · iloraz |
| Logarytm `log_a b = ?` | podstawa `a` i wynik `k` | `b = a^k` |
| Skracanie ułamków | ułamek nieskracalny `p/q`, mnożnik `k` | `(k·p)/(k·q)` |
| Układ równań | rozwiązanie `(x, y)` i współczynniki | wyrazy wolne |

Reguły numeryczne:
- Pracuj na **liczbach całkowitych** lub na parach licznik/mianownik
  (własny typ `Fraction` z `gcd`), nie na `float`.
- Ułamki dziesiętne reprezentuj jako liczby całkowite × 10^-n (np. 2,35 → `235`, `n = 2`)
  i formatuj dopiero przy budowaniu LaTeX (z przecinkiem: `2{,}35`).
- Jeśli musisz użyć `float`, zaokrąglaj przez `Math.round(x * 10**n) / 10**n`
  i nigdy nie porównuj floatów operatorem `===`.

## Zasada 3: Blokuj przypadki brzegowe

`isValid` (lub konstrukcja w `generateParams`) musi wykluczać m.in.:

- **dzielenie przez zero** (mianownik, dzielnik, `a = 0` w równaniu kwadratowym/liniowym),
- **liczbę logarytmowaną ≤ 0** oraz podstawę logarytmu `≤ 0` lub `= 1`,
- **ujemną deltę**, gdy zadanie wymaga rozwiązań rzeczywistych (i analogicznie
  `Δ = 0`, jeśli polecenie zakłada dwa różne pierwiastki),
- pierwiastki parzystego stopnia z liczb ujemnych,
- `tg` dla kątów `90° + k·180°`, `ctg` dla `k·180°`,
- warianty **trywialne lub mylące**: współczynnik `1` / `-1` zapisany jawnie,
  `+ -3` zamiast `- 3`, `0x`, wynik równy jednej z danych, identyczne pierwiastki
  (o ile nie są zamierzone),
- liczby wychodzące poza zakres przewidziany dla danej klasy (np. kl. 2 SP – do 100).

Formatowanie wyrażeń (znaki, pomijanie `1`, nawiasy przy liczbach ujemnych
`3 \cdot (-2)`) wydziel do wspólnych helperów (`formatTerm`, `formatSigned`,
`formatNumberPL`), zamiast sklejać stringi ad hoc.

## Zasada 4: Każdy szablon zwraca `hintSteps` w stylu Szalonych Liczb

Wyjaśnienie ma **zawsze** tę strukturę (w tej kolejności):

1. **`formula`** – wzór lub zasada, renderowana w wyróżnionej ramce
   (np. `\Delta = b^2 - 4ac`).
2. **`substitution`** – podstawienie danych **z wylosowanego wariantu**
   (np. `\Delta = (-5)^2 - 4 \cdot 2 \cdot 3`).
3. **`calculation`** – jeden lub więcej kroków obliczeń pośrednich, każdy
   z krótkim komentarzem słownym po polsku (np. „Najpierw podnosimy do kwadratu,
   potem mnożymy.”).
4. **`result`** – wyróżniony wynik końcowy (np. `x_1 = 1,\; x_2 = \tfrac{3}{2}`).

Przykład dla `2x^2 - 5x + 3 = 0`:

```ts
hintSteps: [
  { kind: 'formula', latex: '\\Delta = b^2 - 4ac', comment: 'Liczymy deltę ze wzoru.' },
  { kind: 'substitution', latex: '\\Delta = (-5)^2 - 4 \\cdot 2 \\cdot 3', comment: 'Wstawiamy a = 2, b = −5, c = 3.' },
  { kind: 'calculation', latex: '\\Delta = 25 - 24 = 1', comment: 'Delta jest dodatnia, więc są dwa rozwiązania.' },
  { kind: 'formula', latex: 'x_{1,2} = \\frac{-b \\mp \\sqrt{\\Delta}}{2a}', comment: 'Wzór na pierwiastki.' },
  { kind: 'calculation', latex: 'x_1 = \\frac{5 - 1}{4} = 1,\\quad x_2 = \\frac{5 + 1}{4} = \\frac{3}{2}' },
  { kind: 'result', latex: 'x_1 = 1,\\; x_2 = \\frac{3}{2}', comment: 'To jest odpowiedź.' },
]
```

Zasady dla kroków:
- Podstawienie i obliczenia muszą używać **tych samych liczb**, co wylosowany
  wariant (kroki budujesz w `build(params)`, nigdy statycznie).
- Komentarze krótkie (1 zdanie), po polsku, w polskiej notacji
  (patrz skill `polish-curriculum-expert`).
- LaTeX musi być zgodny z KaTeX (patrz skill `math-rendering-and-input`).

## Checklista dla nowego szablonu

- [ ] Parametry losowane od wyniku w tył, bez floatów.
- [ ] `isValid` blokuje wszystkie przypadki brzegowe.
- [ ] Deterministyczność względem `seed`.
- [ ] `answerLatex` daje się sparsować przez Compute Engine.
- [ ] `hintSteps` zawiera kolejno: wzór → podstawienie → obliczenia z komentarzem → wynik.
- [ ] Test jednostkowy: 1000 losowych seedów → każdy wariant poprawny, odpowiedź
      zgodna z niezależnym przeliczeniem, brak `NaN`/`Infinity` w treści.

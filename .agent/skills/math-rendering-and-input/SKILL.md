---
name: math-rendering-and-input
description: >-
  Używaj podczas pracy nad wyświetlaniem wzorów (KaTeX), polem odpowiedzi ucznia
  (MathLive math-field), wirtualną klawiaturą matematyczną oraz sprawdzaniem
  poprawności odpowiedzi (CortexJS Compute Engine) w aplikacji do nauki
  matematyki. Aktywuj także przy obsłudze polskiego przecinka dziesiętnego
  i porównywaniu równoważności wyrażeń.
---

# Renderowanie wzorów i wprowadzanie odpowiedzi

Stos technologiczny jest **stały** – nie zastępuj go innymi bibliotekami:

| Zadanie | Biblioteka |
|---|---|
| Wyświetlanie treści zadań i kroków rozwiązania | **KaTeX** (`katex`) |
| Pole odpowiedzi ucznia + klawiatura | **MathLive** (`mathlive`, element `<math-field>`) |
| Walidacja odpowiedzi | **CortexJS Compute Engine** (`@cortex-js/compute-engine`) |

## 1. Wyświetlanie: wyłącznie KaTeX

- Do renderowania treści zadań i `hintSteps` używaj **tylko KaTeX** (bez MathJax,
  bez wyświetlania przez MathLive w trybie read-only).
- Utwórz jeden komponent, np. `<Tex latex="..." block? />`, który używa
  `katex.renderToString(latex, { throwOnError: false, displayMode, strict: 'ignore' })`
  i wstawia wynik przez `dangerouslySetInnerHTML` (memoizuj przez `useMemo`).
- Importuj `katex/dist/katex.min.css` raz, globalnie.
- Notacja polska w LaTeX:
  - przecinek dziesiętny: `0{,}5` (klamry usuwają zbędną spację po przecinku),
  - przedziały: `\langle a, b \rangle`, `(a, b)`, `\langle a, +\infty)`;
    gdy końce przedziału są ułamkami dziesiętnymi, separatorem jest średnik:
    `\langle 1{,}5;\ 3 \rangle`,
  - `\operatorname{tg}`, `\operatorname{ctg}`, `\log` (logarytm dziesiętny).
- Tekst mieszany (słowa + wzory) renderuj jako tekst z wstawkami `$...$`
  parsowanymi do segmentów – nie wkładaj polskich zdań do `\text{}` w całości.

## 2. Pole odpowiedzi: MathLive `<math-field>`

- Odpowiedź ucznia zawsze wprowadzana przez `<math-field>` (nie przez `<input>`).
- W React: `import 'mathlive'`, element przez `ref`, wartość czytaj z
  `mf.value` (LaTeX) w zdarzeniu `input`. Dodaj deklarację typu JSX dla
  `math-field` w `src/types/mathlive.d.ts`.
- Konfiguracja:
  - `MathfieldElement.decimalSeparator = ','` (polski przecinek),
  - `mathVirtualKeyboardPolicy = 'manual'` i pokazywanie klawiatury przez
    `window.mathVirtualKeyboard.show()` przy fokusie (na urządzeniach dotykowych
    zawsze, na desktopie przyciskiem „Klawiatura”),
  - zatwierdzanie klawiszem `Enter` → zdarzenie `change` / obsługa `keydown`
    wywołuje `onSubmit` (bez wstawiania nowej linii).
- **Dedykowana, wizualna klawiatura** (`window.mathVirtualKeyboard.layouts`)
  z zakładkami po polsku, zawierająca co najmniej:
  - cyfry, `,`, `+ − · :`, `=`, `x`, `y`,
  - **ułamek piętrowy** `\frac{#@}{#?}`,
  - **pierwiastek** `\sqrt{#0}` oraz `\sqrt[#?]{#0}`,
  - **potęga** `#@^{#?}` oraz `x^2`,
  - **nawiasy przedziałów** `\langle`, `\rangle`, `(`, `)`,
  - symbole **`\pi`, `\infty`, `\in`**, a także `-\infty`, `\cup`, `\varnothing`, `;`,
  - klawisze nawigacji: `[left]`, `[right]`, `[backspace]`, `[return]`.

```ts
window.mathVirtualKeyboard.layouts = [
  {
    label: '123',
    rows: [
      ['7', '8', '9', '+', { latex: '\\frac{#@}{#?}', class: 'small' }, { latex: '\\sqrt{#0}' }],
      ['4', '5', '6', '-', { latex: '#@^{#?}' }, { latex: '\\pi' }],
      ['1', '2', '3', '\\cdot', { latex: '\\langle' }, { latex: '\\rangle' }],
      ['0', ',', 'x', '=', { latex: '\\infty' }, { latex: '\\in' }],
      ['[left]', '[right]', '[backspace]', { label: 'Sprawdź', command: ['performWithFeedback', 'commit'] }],
    ],
  },
];
```

(Sprawdzaj aktualne API MathLive w dokumentacji – nazwy opcji mogą się różnić
między wersjami.)

## 3. Walidacja: CortexJS Compute Engine, równoważność matematyczna

- **Nigdy** nie porównuj odpowiedzi jako stringów (`answer === expected`).
- Sprawdzaj **równoważność matematyczną**: `\frac{2}{4}`, `\frac{1}{2}`, `0{,}5`
  muszą być uznane za równe; `2x + 1` i `1 + 2x` – również.
- Wzorcowy moduł `src/math/checkAnswer.ts`:

```ts
import { ComputeEngine } from '@cortex-js/compute-engine';
const ce = new ComputeEngine();

export function normalizePolishDecimal(latex: string): string {
  return latex
    .replace(/\{,\}/g, '.')               // 0{,}5 -> 0.5
    .replace(/(\d)\s*,\s*(?=\d)/g, '$1.') // 0,5 -> 0.5 (tylko między cyframi)
    .replace(/\\left|\\right/g, '');
}

export function isEquivalent(userLatex: string, expectedLatex: string): boolean {
  const a = ce.parse(normalizePolishDecimal(userLatex));
  const b = ce.parse(normalizePolishDecimal(expectedLatex));
  if (!a.isValid || !b.isValid) return false;
  // 1) próba symboliczna
  if (a.isEqual(b) === true) return true;
  // 2) fallback numeryczny: podstaw losowe wartości zmiennych i porównaj z tolerancją
  return numericallyEqual(a, b);
}
```

- **Równania** (`2x + 1 = 3`): porównuj zbiór rozwiązań albo różnicę stron
  (`lhs - rhs`) z dokładnością do stałego czynnika – nie sam zapis.
- **Przedziały i zbiory**: parsuj własnym parserem (`\langle`, `\rangle`, `(`, `)`,
  `\cup`, `;`) do struktury `{ left, right, leftClosed, rightClosed }`, a końce
  porównuj przez Compute Engine.
- Fallback numeryczny: tolerancja względna ~`1e-9`, kilka losowych punktów,
  pomijaj punkty, w których wyrażenie nie jest określone.
- Odpowiedź niekompletna (puste pole, `#?` w LaTeX) → komunikat „Uzupełnij odpowiedź”,
  a nie „Błąd”.

## 4. Polski przecinek dziesiętny

- Uczeń może wpisać `0,5` lub `0.5` – oba zapisy są poprawne.
- Normalizację (`,` → `.`) wykonuj **zawsze przed** przekazaniem do Compute Engine
  (`normalizePolishDecimal`), ale tylko dla przecinka **między cyframi** – przecinek
  jako separator (np. w przedziale `\langle 1, 3 \rangle` lub liście `x_1 = 1, x_2 = 2`)
  musi zostać zachowany i obsłużony przez parser przedziałów/list.
- W widoku (KaTeX) zawsze pokazuj przecinek: formatter `formatNumberPL(0.5) → "0{,}5"`.

## Checklista

- [ ] Wzory renderowane tylko przez KaTeX, `throwOnError: false`.
- [ ] `<math-field>` z polską klawiaturą (ułamki, pierwiastki, potęgi, `\langle \rangle`, `\pi`, `\infty`, `\in`).
- [ ] `Enter` zatwierdza odpowiedź.
- [ ] Walidacja przez Compute Engine + fallback numeryczny, testy jednostkowe
      dla par: `\frac{2}{4}` ≡ `0,5`, `2x+1` ≡ `1+2x`, `0.5` ≡ `0{,}5`.

import { MathfieldElement } from 'mathlive';
import type { VirtualKeyboardLayout } from 'mathlive';

/** Klawisze szybkiego wstawiania (pasek nad polem odpowiedzi). */
export const QUICK_INSERTS: { label: string; latex: string; title: string }[] = [
  { label: '\\frac{\\square}{\\square}', latex: '\\frac{#@}{#?}', title: 'Ułamek' },
  { label: '\\sqrt{\\square}', latex: '\\sqrt{#0}', title: 'Pierwiastek kwadratowy' },
  { label: '\\sqrt[\\square]{\\square}', latex: '\\sqrt[#?]{#0}', title: 'Pierwiastek n-tego stopnia' },
  { label: '\\square^{\\square}', latex: '#@^{#?}', title: 'Potęga' },
  { label: '\\pi', latex: '\\pi', title: 'Liczba pi' },
  { label: '\\langle', latex: '\\langle', title: 'Lewy nawias przedziału domkniętego' },
  { label: '\\rangle', latex: '\\rangle', title: 'Prawy nawias przedziału domkniętego' },
  { label: '\\infty', latex: '\\infty', title: 'Nieskończoność' },
  { label: '\\cup', latex: '\\cup', title: 'Suma przedziałów' },
  { label: ';', latex: ';', title: 'Średnik – oddziela rozwiązania' },
  { label: '\\varnothing', latex: '\\varnothing', title: 'Zbiór pusty – brak rozwiązań' },
];

const nav = ['[left]', '[right]', '[backspace]'];

const numbersLayout: VirtualKeyboardLayout = {
  label: '123',
  tooltip: 'Cyfry i działania',
  rows: [
    ['7', '8', '9', '+', { latex: '\\frac{#@}{#?}', class: 'small', tooltip: 'Ułamek' }, { latex: '\\sqrt{#0}', tooltip: 'Pierwiastek' }, { latex: '#@^{2}', tooltip: 'Kwadrat' }],
    ['4', '5', '6', '-', { latex: ':', tooltip: 'Dzielenie' }, { latex: '\\sqrt[#?]{#0}', class: 'small', tooltip: 'Pierwiastek stopnia n' }, { latex: '#@^{#?}', tooltip: 'Potęga' }],
    ['1', '2', '3', { latex: '\\cdot', tooltip: 'Mnożenie' }, '(', ')', { latex: 'x', variants: ['y', 'a', 'b', 'n'] }],
    ['0', { label: ',', command: 'insertDecimalSeparator', tooltip: 'Przecinek dziesiętny' }, '=', { latex: ';', tooltip: 'Oddziel rozwiązania' }, { latex: '\\pi' }, ...nav],
  ],
};

const symbolsLayout: VirtualKeyboardLayout = {
  label: 'Symbole',
  tooltip: 'Przedziały, zbiory i symbole',
  rows: [
    [{ latex: '\\langle', tooltip: 'Nawias przedziału domkniętego (lewy)' }, { latex: '\\rangle', tooltip: 'Nawias przedziału domkniętego (prawy)' }, '(', ')', { latex: '\\infty' }, { latex: '-\\infty' }, { latex: '\\varnothing', tooltip: 'Zbiór pusty' }],
    [{ latex: '\\in' }, { latex: '\\notin' }, { latex: '\\cup' }, { latex: '\\cap' }, { latex: '\\mathbb{R}' }, { latex: '^{\\circ}', tooltip: 'Stopnie' }, { latex: '\\pi' }],
    [{ latex: '<' }, { latex: '>' }, { latex: '\\le' }, { latex: '\\ge' }, { latex: '\\ne' }, { latex: '\\alpha' }, { latex: '\\beta' }],
    [{ latex: '|#0|', tooltip: 'Wartość bezwzględna' }, { latex: '\\log_{#?}{#0}', class: 'small', tooltip: 'Logarytm' }, { latex: '\\sin' }, { latex: '\\cos' }, ...nav],
  ],
};

let configured = false;

/** Globalna konfiguracja MathLive: polski przecinek, czcionki, klawiatura. */
export function setupMathLive(): void {
  if (configured || typeof window === 'undefined') return;
  configured = true;
  MathfieldElement.decimalSeparator = ',';
  MathfieldElement.fontsDirectory = `${import.meta.env.BASE_URL}mathlive/fonts`;
  MathfieldElement.soundsDirectory = null;
  MathfieldElement.keypressSound = null;
  MathfieldElement.plonkSound = null;
  window.mathVirtualKeyboard.layouts = [numbersLayout, symbolsLayout, 'alphabetic'];
}

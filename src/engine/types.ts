import type { Rng } from './rng';
import type { SolidKind } from '../math/solids3d';

/** Rodzaj kroku rozwiązania (styl Szalone Liczby). */
export type SolutionStepKind = 'formula' | 'substitution' | 'calculation' | 'result';

export interface SolutionStep {
  kind: SolutionStepKind;
  /** Wyrażenie w LaTeX renderowane przez KaTeX. */
  latex: string;
  /** Krótki komentarz po polsku; może zawierać wstawki $...$. */
  comment?: string;
  /** Nagłówek ramki (głównie dla kroku 'formula'). */
  title?: string;
}

/**
 * Specyfikacja poprawnej odpowiedzi.
 * - value: jedna liczba / wyrażenie (sprawdzane przez równoważność),
 * - multi: kilka osobnych pól z etykietami (np. a = …, b = …),
 * - set: zbiór rozwiązań wpisywany w jednym polu, rozdzielany średnikiem;
 *        pusta tablica = „brak rozwiązań” (∅). Nie zdradza liczby rozwiązań.
 * - interval: przedział w polskiej notacji, np. \langle 1, 3).
 */
export type AnswerSpec =
  | { kind: 'value'; latex: string; label?: string; unit?: string }
  | { kind: 'multi'; fields: { label: string; latex: string }[]; orderless?: boolean }
  | { kind: 'set'; values: string[]; label?: string }
  | { kind: 'interval'; latex: string; label?: string };

export type CoordFunctionSpec =
  | { kind: 'linear'; a: number; b: number; color?: string; label?: string }
  | { kind: 'quadratic'; a: number; b: number; c: number; color?: string; label?: string }
  | { kind: 'exp'; base: number; shiftX?: number; shiftY?: number; color?: string; label?: string };

/** Prosty opis rysunku (2D, bryła 3D lub interaktywny układ współrzędnych). */
export type FigureSpec =
  | { type: 'rectangle'; a: string; b: string }
  | { type: 'triangle'; base: string; height: string }
  | { type: 'trapezoid'; a: string; b: string; height: string }
  | { type: 'parallelogram'; a: string; height: string }
  | { type: 'circle'; r: string }
  | {
      type: 'right-triangle';
      /** Etykiety boków: przyprostokątna pozioma, pionowa, przeciwprostokątna. */
      adjacent: string;
      opposite: string;
      hypotenuse: string;
      /** Kąt oznaczany przy wierzchołku poziomej przyprostokątnej. */
      angle?: string;
    }
  | {
      type: 'solid3d';
      solid: SolidKind;
      a: number;
      b?: number;
      H: number;
      /** Domyślnie podświetlone przekątne/odcinki. */
      diagonals?: string[];
      /** Domyślnie podświetlone kąty. */
      angles?: string[];
    }
  | {
      type: 'coord-plane';
      /** 'empty' = pusty układ współrzędnych do zaznaczania, 'plot' = z narysowaną funkcją/figurą. */
      mode: 'empty' | 'plot';
      xRange?: [number, number];
      yRange?: [number, number];
      functions?: CoordFunctionSpec[];
      circles?: { cx: number; cy: number; r: number; color?: string }[];
      points?: { x: number; y: number; label?: string; color?: string }[];
      segments?: { x1: number; y1: number; x2: number; y2: number; color?: string; dashed?: boolean }[];
      verticalLine?: number;
      hint?: string;
    };

export interface GeneratedTask {
  id: string;
  templateId: string;
  topicId: string;
  difficulty: Difficulty;
  /** Opcjonalne źródło zadania z oficjalnego arkusza CKE, np. „Egzamin ósmoklasisty · Maj 2025 · Zad. 6”. */
  source?: string;
  /** Polecenie słowne, np. „Rozwiąż równanie.” (może zawierać $...$). */
  instruction: string;
  /** Główne wyrażenie zadania (LaTeX). Może być puste, gdy wystarcza polecenie + rysunek. */
  promptLatex: string;
  figure?: FigureSpec;
  answer: AnswerSpec;
  steps: SolutionStep[];
}

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type TaskContent = Omit<GeneratedTask, 'id' | 'templateId' | 'topicId' | 'difficulty'>;

export interface TaskTemplate<P = unknown> {
  id: string;
  topicId: string;
  difficulty: Difficulty;
  /** Opis wewnętrzny szablonu. */
  title: string;
  /** Losowanie parametrów „od wyniku w tył”. */
  generateParams(rng: Rng): P;
  /** Blokada przypadków brzegowych. */
  isValid(params: P): boolean;
  /** Treść, odpowiedź i kroki rozwiązania. */
  build(params: P): TaskContent;
  /** Niezależne sprawdzenie poprawności wariantu (używane w testach). */
  verify(params: P): boolean;
}

/** Pomocnik zachowujący typ parametrów przy definiowaniu szablonu. */
export function defineTemplate<P>(t: TaskTemplate<P>): TaskTemplate<P> {
  return t;
}

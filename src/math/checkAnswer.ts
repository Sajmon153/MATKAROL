import { ComputeEngine } from '@cortex-js/compute-engine';
import type { AnswerSpec } from '../engine/types';
import { isEmptySetLatex, isIncomplete, normalizeLatex, splitTopLevel, stripLabel } from './normalize';

const ce = new ComputeEngine();

type Expr = NonNullable<ReturnType<ComputeEngine['parse']>>;

export type CheckStatus = 'correct' | 'wrong' | 'incomplete';

export interface CheckResult {
  status: CheckStatus;
  /** Dla 'multi' – poprawność każdego pola osobno. */
  fieldResults?: boolean[];
  message?: string;
}

const TOLERANCE = 1e-9;

function parse(latex: string): Expr | null {
  try {
    const expr = ce.parse(normalizeLatex(stripLabel(normalizeLatex(latex))));
    return expr.isValid ? expr : null;
  } catch {
    return null;
  }
}

function numericValue(expr: Expr): number | null {
  try {
    const v = expr.N();
    const re = v.re;
    const im = v.im;
    if (typeof re !== 'number' || !Number.isFinite(re)) return null;
    if (typeof im === 'number' && Math.abs(im) > TOLERANCE) return null;
    return re;
  } catch {
    return null;
  }
}

function close(a: number, b: number): boolean {
  return Math.abs(a - b) <= TOLERANCE * Math.max(1, Math.abs(a), Math.abs(b));
}

/** Fallback: porównanie numeryczne w kilku losowych punktach. */
function numericallyEqual(a: Expr, b: Expr): boolean {
  const vars = Array.from(new Set([...(a.unknowns ?? []), ...(b.unknowns ?? [])]));
  if (vars.length === 0) {
    const va = numericValue(a);
    const vb = numericValue(b);
    return va !== null && vb !== null && close(va, vb);
  }
  const samples = [0.37, 1.91, -2.43, 3.17, -0.71];
  let checked = 0;
  for (const s of samples) {
    const subs: Record<string, number> = {};
    vars.forEach((v, i) => (subs[v] = s + i * 0.53));
    const va = numericValue(a.subs(subs));
    const vb = numericValue(b.subs(subs));
    if (va === null && vb === null) continue; // punkt poza dziedziną obu wyrażeń
    if (va === null || vb === null || !close(va, vb)) return false;
    checked++;
  }
  return checked >= 2;
}

/** Matematyczna równoważność dwóch wyrażeń LaTeX (np. 2/4 ≡ 0,5; 2x+1 ≡ 1+2x). */
export function isEquivalent(userLatex: string, expectedLatex: string): boolean {
  const a = parse(userLatex);
  const b = parse(expectedLatex);
  if (!a || !b) return false;
  try {
    const eq = a.isEqual(b);
    if (eq === true) return true;
    if (eq === false) return false;
  } catch {
    // przechodzimy do porównania numerycznego
  }
  return numericallyEqual(a, b);
}

// ---------- Przedziały (polska notacja) ----------

export interface Interval {
  left: string;
  right: string;
  leftClosed: boolean;
  rightClosed: boolean;
}

export function parseInterval(latex: string): Interval | null {
  const s = stripLabel(latex)
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:,|:|!|;|quad|qquad|\s)/g, '')
    .replace(/\s+/g, '')
    .replace(/\\langle|⟨/g, '<')
    .replace(/\\rangle|⟩/g, '>')
    .replace(/\\lbrack/g, '[')
    .replace(/\\rbrack/g, ']');
  const m = s.match(/^([<[(])(.+)([>\])])$/);
  if (!m) return null;
  // {,} to zawsze przecinek dziesiętny (MathLive); separatorem jest średnik
  // lub – gdy go brak – jedyny „zwykły” przecinek.
  const inner = m[2].replace(/\{,\}/g, '.');
  let parts = splitTopLevel(inner, ';');
  if (parts.length !== 2) parts = splitTopLevel(inner, ',');
  if (parts.length !== 2) return null;
  return {
    left: parts[0],
    right: parts[1],
    leftClosed: m[1] === '<' || m[1] === '[',
    rightClosed: m[3] === '>' || m[3] === ']',
  };
}

function singleIntervalsEqual(user: string, expected: string): boolean {
  const a = parseInterval(user);
  const b = parseInterval(expected);
  if (!a || !b) return false;
  const normInf = (x: string) =>
    normalizeLatex(x)
      .replace(/\s+/g, '')
      .replace(/^\+\\infty$/, '\\infty');
  const inf = (x: string) => /\\infty/.test(x);
  const endEq = (x: string, y: string) =>
    inf(x) || inf(y) ? normInf(x) === normInf(y) : isEquivalent(x, y);
  return (
    a.leftClosed === b.leftClosed &&
    a.rightClosed === b.rightClosed &&
    endEq(a.left, b.left) &&
    endEq(a.right, b.right)
  );
}

function intervalsEqual(user: string, expected: string): boolean {
  const cleanU = stripLabel(user).trim();
  const cleanE = stripLabel(expected).trim();
  if (isEmptySetLatex(cleanE)) return isEmptySetLatex(cleanU);
  if (/^\\mathbb\{R\}$/.test(cleanE.replace(/\s+/g, ''))) {
    const uNoSpace = cleanU.replace(/\s+/g, '');
    if (uNoSpace === '\\mathbb{R}' || uNoSpace === 'R') return true;
    const single = parseInterval(cleanU);
    return Boolean(
      single &&
        !single.leftClosed &&
        !single.rightClosed &&
        /-\\infty/.test(single.left) &&
        /^(\+)?\\infty$/.test(single.right),
    );
  }
  const uParts = cleanU.split(/\\cup|∪/).map((s) => s.trim()).filter(Boolean);
  const eParts = cleanE.split(/\\cup|∪/).map((s) => s.trim()).filter(Boolean);
  if (uParts.length !== eParts.length || uParts.length === 0) return false;
  return (
    uParts.every((up) => eParts.some((ep) => singleIntervalsEqual(up, ep))) &&
    eParts.every((ep) => uParts.some((up) => singleIntervalsEqual(up, ep)))
  );
}

// ---------- Zbiory rozwiązań ----------

function setsEqual(user: string, expected: string[]): boolean {
  const u = normalizeLatex(user);
  if (expected.length === 0) return isEmptySetLatex(u);
  if (isEmptySetLatex(u)) return false;
  const userItems = splitTopLevel(u, ';');
  if (userItems.length === 0) return false;
  // każdy element ucznia musi pasować do jakiegoś oczekiwanego i odwrotnie (duplikaty dozwolone)
  const allUserMatch = userItems.every((ui) => expected.some((e) => isEquivalent(ui, e)));
  const allExpectedCovered = expected.every((e) => userItems.some((ui) => isEquivalent(ui, e)));
  return allUserMatch && allExpectedCovered;
}

/** Sprawdza odpowiedź ucznia (wartości z pól MathLive) względem specyfikacji. */
export function checkAnswer(spec: AnswerSpec, userValues: string[]): CheckResult {
  switch (spec.kind) {
    case 'value': {
      const v = userValues[0] ?? '';
      if (isIncomplete(v)) return { status: 'incomplete', message: 'Uzupełnij odpowiedź.' };
      return { status: isEquivalent(v, spec.latex) ? 'correct' : 'wrong' };
    }
    case 'multi': {
      if (spec.fields.some((_, i) => isIncomplete(userValues[i] ?? ''))) {
        return { status: 'incomplete', message: 'Uzupełnij wszystkie pola.' };
      }
      let fieldResults: boolean[];
      if (spec.orderless) {
        const used = new Set<number>();
        fieldResults = userValues.slice(0, spec.fields.length).map((v) => {
          const idx = spec.fields.findIndex((f, i) => !used.has(i) && isEquivalent(v, f.latex));
          if (idx >= 0) used.add(idx);
          return idx >= 0;
        });
      } else {
        fieldResults = spec.fields.map((f, i) => isEquivalent(userValues[i] ?? '', f.latex));
      }
      return { status: fieldResults.every(Boolean) ? 'correct' : 'wrong', fieldResults };
    }
    case 'set': {
      const v = userValues[0] ?? '';
      if (isIncomplete(v)) return { status: 'incomplete', message: 'Uzupełnij odpowiedź.' };
      return { status: setsEqual(v, spec.values) ? 'correct' : 'wrong' };
    }
    case 'interval': {
      const v = userValues[0] ?? '';
      if (isIncomplete(v)) return { status: 'incomplete', message: 'Uzupełnij odpowiedź.' };
      return { status: intervalsEqual(v, spec.latex) ? 'correct' : 'wrong' };
    }
  }
}

/** Wartości „wzorcowe” – odpowiedź idealna wpisana przez ucznia (do testów). */
export function expectedUserValues(spec: AnswerSpec): string[] {
  switch (spec.kind) {
    case 'value':
    case 'interval':
      return [spec.latex];
    case 'multi':
      return spec.fields.map((f) => f.latex);
    case 'set':
      return [spec.values.length ? spec.values.join('; ') : '\\varnothing'];
  }
}

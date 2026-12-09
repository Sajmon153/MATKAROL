/**
 * Formatowanie liczb i wyrażeń do LaTeX w polskiej notacji.
 * Przecinek dziesiętny zapisujemy jako {,} – KaTeX nie dodaje wtedy spacji.
 */

/** Liczba w polskim zapisie LaTeX, np. 2.5 → "2{,}5". Zaokrągla do `maxDecimals`. */
export function numTex(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value)) throw new Error(`numTex: niepoprawna liczba ${value}`);
  const rounded = Number(value.toFixed(maxDecimals));
  const s = String(Object.is(rounded, -0) ? 0 : rounded);
  return s.replace('.', '{,}');
}

/** Liczba w polskim zapisie tekstowym (do komentarzy), np. 2.5 → "2,5". */
export function numText(value: number, maxDecimals = 6): string {
  return numTex(value, maxDecimals).replace('{,}', ',').replace('-', '−');
}

/** Liczba w nawiasie, jeśli ujemna: -3 → "(-3)". */
export function paren(value: number): string {
  return value < 0 ? `(${numTex(value)})` : numTex(value);
}

/** Wyraz ze znakiem do doklejenia: 3 → "+ 3", -3 → "- 3". */
export function signed(value: number): string {
  return value < 0 ? `- ${numTex(-value)}` : `+ ${numTex(value)}`;
}

export interface Term {
  coef: number;
  /** Część literowa, np. "x", "x^2" lub "" dla wyrazu wolnego. */
  variable: string;
}

/**
 * Wielomian/wyrażenie liniowe w LaTeX: pomija zera, nie pisze współczynnika 1,
 * łączy znaki („+ -3” → „- 3”). Pusta suma → "0".
 */
export function polyTex(terms: Term[]): string {
  let out = '';
  for (const { coef, variable } of terms) {
    if (coef === 0) continue;
    const abs = Math.abs(coef);
    const body = variable ? (abs === 1 ? variable : `${numTex(abs)}${variable}`) : numTex(abs);
    if (out === '') out = coef < 0 ? `-${body}` : body;
    else out += coef < 0 ? ` - ${body}` : ` + ${body}`;
  }
  return out === '' ? '0' : out;
}

/** Skrót: ax + b. */
export const linearTex = (a: number, b: number, v = 'x') =>
  polyTex([
    { coef: a, variable: v },
    { coef: b, variable: '' },
  ]);

/** Skrót: ax^2 + bx + c. */
export const quadraticTex = (a: number, b: number, c: number, v = 'x') =>
  polyTex([
    { coef: a, variable: `${v}^2` },
    { coef: b, variable: v },
    { coef: c, variable: '' },
  ]);

/** Ładny zapis odpowiedzi tekstowej z polskim przecinkiem (do komentarzy). */
export function plural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n);
  if (abs === 1) return one;
  const last = abs % 10;
  const lastTwo = abs % 100;
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return few;
  return many;
}

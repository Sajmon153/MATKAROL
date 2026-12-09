/**
 * Normalizacja LaTeX z pola MathLive przed przekazaniem do Compute Engine.
 * Obsługuje polski przecinek dziesiętny (zamiennie z kropką).
 */
export function normalizeLatex(latex: string): string {
  let s = latex.trim();
  s = s
    .replace(/\{,\}/g, '.') // 0{,}5 → 0.5 (MathLive z decimalSeparator=',')
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:,|:|!|;|quad|qquad|\s)/g, ' ') // odstępy LaTeX
    .replace(/\\(?:mathrm|text)\{([^}]*)\}/g, (_, t: string) => t.trim())
    .replace(/(\d)\s*,\s*(?=\d)/g, '$1.') // 0,5 → 0.5 (tylko między cyframi)
    .replace(/\\dfrac|\\tfrac/g, '\\frac')
    .replace(/\\times/g, '\\cdot')
    .replace(/(^|[^\\a-zA-Z]):/g, '$1\\div ') // dzielenie zapisane dwukropkiem
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

/** Usuwa prefiks w rodzaju „x =”, „x_1 =”, „P =”, aby porównać samą wartość. */
export function stripLabel(latex: string): string {
  const m = latex.match(/^\s*(?:[a-zA-Z]|\\alpha|\\beta|\\Delta)(?:_\{?[\w,]+\}?)?\s*=\s*(.+)$/);
  return m ? m[1] : latex;
}

/** Dzieli tekst po średnikach na najwyższym poziomie (poza nawiasami klamrowymi). */
export function splitTopLevel(latex: string, sep = ';'): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of latex) {
    if (ch === '{' || ch === '(' || ch === '[') depth++;
    if (ch === '}' || ch === ')' || ch === ']') depth--;
    if (ch === sep && depth === 0) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  parts.push(cur);
  return parts.map((p) => p.trim()).filter((p) => p.length > 0);
}

/** Czy pole zawiera niewypełnione miejsca (#?, placeholdery MathLive)? */
export function isIncomplete(latex: string): boolean {
  return latex.trim() === '' || /#\?|#@|\\placeholder/.test(latex);
}

export function isEmptySetLatex(latex: string): boolean {
  const s = latex.replace(/\s+/g, '');
  return /^(\\varnothing|\\emptyset|\\O|∅|\{\}|\\\{\\\})$/.test(s) || /brak/i.test(s);
}

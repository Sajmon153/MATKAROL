/** Ułamek zwykły na liczbach całkowitych (zawsze skrócony, mianownik dodatni). */
export interface Fraction {
  readonly n: number;
  readonly d: number;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function frac(n: number, d = 1): Fraction {
  if (!Number.isInteger(n) || !Number.isInteger(d)) {
    throw new Error(`frac: oczekiwano liczb całkowitych, otrzymano ${n}/${d}`);
  }
  if (d === 0) throw new Error('frac: mianownik równy 0');
  const g = gcd(n, d) || 1;
  const sign = d < 0 ? -1 : 1;
  return { n: (sign * n) / g + 0, d: (sign * d) / g };
}

export const add = (a: Fraction, b: Fraction) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Fraction, b: Fraction) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Fraction, b: Fraction) => frac(a.n * b.n, a.d * b.d);
export const div = (a: Fraction, b: Fraction) => {
  if (b.n === 0) throw new Error('div: dzielenie przez 0');
  return frac(a.n * b.d, a.d * b.n);
};
export const eq = (a: Fraction, b: Fraction) => a.n === b.n && a.d === b.d;
export const isInteger = (a: Fraction) => a.d === 1;
export const toNumber = (a: Fraction) => a.n / a.d;
export const neg = (a: Fraction) => frac(-a.n, a.d);

/** LaTeX ułamka: liczba całkowita lub \frac{n}{d} ze znakiem minus przed kreską. */
export function fracTex(a: Fraction): string {
  if (a.d === 1) return String(a.n);
  const sign = a.n < 0 ? '-' : '';
  return `${sign}\\frac{${Math.abs(a.n)}}{${a.d}}`;
}

/** LaTeX ułamka bez skracania (np. do pokazania kroku pośredniego). */
export function rawFracTex(n: number, d: number): string {
  const sign = n * d < 0 ? '-' : '';
  return `${sign}\\frac{${Math.abs(n)}}{${Math.abs(d)}}`;
}

/** Ułamek w nawiasie, jeśli jest ujemny (do podstawień). */
export function fracTexParen(a: Fraction): string {
  return a.n < 0 ? `\\left(${fracTex(a)}\\right)` : fracTex(a);
}

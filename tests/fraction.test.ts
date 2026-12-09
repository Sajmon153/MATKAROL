import { describe, expect, it } from 'vitest';
import { add, div, eq, frac, fracTex, mul, sub } from '../src/math/fraction';

describe('Arytmetyka ułamków (Fraction)', () => {
  it('skraca ułamki i normalizuje znak mianownika', () => {
    expect(frac(6, 8)).toEqual({ n: 3, d: 4 });
    expect(frac(2, -4)).toEqual({ n: -1, d: 2 });
    expect(frac(-6, -3)).toEqual({ n: 2, d: 1 });
  });

  it('wykonuje działania dokładnie bez błędów zmiennoprzecinkowych', () => {
    expect(eq(add(frac(1, 10), frac(2, 10)), frac(3, 10))).toBe(true);
    expect(eq(sub(frac(5, 6), frac(1, 3)), frac(1, 2))).toBe(true);
    expect(eq(mul(frac(2, 3), frac(9, 4)), frac(3, 2))).toBe(true);
    expect(eq(div(frac(3, 4), frac(3, 8)), frac(2, 1))).toBe(true);
  });

  it('formatuje LaTeX zgodnie z polską notacją', () => {
    expect(fracTex(frac(-3, 4))).toBe('-\\frac{3}{4}');
    expect(fracTex(frac(5, 1))).toBe('5');
  });

  it('rzuca błąd przy dzieleniu przez zero', () => {
    expect(() => frac(1, 0)).toThrow();
    expect(() => div(frac(1, 2), frac(0, 1))).toThrow();
  });
});

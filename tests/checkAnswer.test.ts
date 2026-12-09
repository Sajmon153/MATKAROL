import { describe, expect, it } from 'vitest';
import { checkAnswer, isEquivalent, parseInterval } from '../src/math/checkAnswer';
import { normalizeLatex } from '../src/math/normalize';

describe('Normalizacja polskiego przecinka i walidacja Compute Engine', () => {
  it('zamienia polski przecinek dziesiętny na kropkę, zachowując inne przecinki', () => {
    expect(normalizeLatex('0{,}5')).toBe('0.5');
    expect(normalizeLatex('12,75')).toBe('12.75');
  });

  it('uznaje równoważne zapisy liczb i ułamków', () => {
    expect(isEquivalent('\\frac{2}{4}', '\\frac{1}{2}')).toBe(true);
    expect(isEquivalent('0{,}5', '\\frac{1}{2}')).toBe(true);
    expect(isEquivalent('0,5', '\\frac{2}{4}')).toBe(true);
    expect(isEquivalent('0.5', '0{,}5')).toBe(true);
    expect(isEquivalent('\\frac{6}{3}', '2')).toBe(true);
    expect(isEquivalent('\\sqrt{8}', '2\\sqrt{2}')).toBe(true);
    expect(isEquivalent('0,5', '0,6')).toBe(false);
  });

  it('uznaje równoważne wyrażenia algebraiczne', () => {
    expect(isEquivalent('2x + 1', '1 + 2x')).toBe(true);
    expect(isEquivalent('(x+1)^2', 'x^2 + 2x + 1')).toBe(true);
    expect(isEquivalent('2x + 1', '2x + 2')).toBe(false);
  });

  it('akceptuje odpowiedź z etykietą zmiennej', () => {
    expect(checkAnswer({ kind: 'value', latex: '5' }, ['x = 5']).status).toBe('correct');
  });

  it('wykrywa pustą lub niekompletną odpowiedź', () => {
    expect(checkAnswer({ kind: 'value', latex: '5' }, ['']).status).toBe('incomplete');
    expect(checkAnswer({ kind: 'value', latex: '5' }, ['\\frac{#?}{2}']).status).toBe('incomplete');
  });

  it('sprawdza zbiory rozwiązań niezależnie od kolejności oraz zbiór pusty', () => {
    expect(checkAnswer({ kind: 'set', values: ['-2', '3'] }, ['3; -2']).status).toBe('correct');
    expect(checkAnswer({ kind: 'set', values: ['\\frac{1}{2}', '-1'] }, ['-1; 0,5']).status).toBe('correct');
    expect(checkAnswer({ kind: 'set', values: [] }, ['\\varnothing']).status).toBe('correct');
    expect(checkAnswer({ kind: 'set', values: ['-2', '3'] }, ['3']).status).toBe('wrong');
  });

  it('parsuje i porównuje przedziały oraz sumy przedziałów w polskiej notacji', () => {
    const p = parseInterval('\\langle 1{,}5;\\ 3 )');
    expect(p).toEqual({ left: '1.5', right: '3', leftClosed: true, rightClosed: false });
    expect(checkAnswer({ kind: 'interval', latex: '\\langle 1{,}5; 3 )' }, ['\\langle \\frac{3}{2}; 3 )']).status).toBe(
      'correct',
    );
    expect(checkAnswer({ kind: 'interval', latex: '\\langle 1; 3 \\rangle' }, ['(1; 3\\rangle']).status).toBe('wrong');
    expect(
      checkAnswer(
        { kind: 'interval', latex: '(-\\infty,\\ -2\\rangle \\cup \\langle 3,\\ +\\infty)' },
        ['(-\\infty, -2\\rangle \\cup \\langle 3, \\infty)'],
      ).status,
    ).toBe('correct');
  });
});

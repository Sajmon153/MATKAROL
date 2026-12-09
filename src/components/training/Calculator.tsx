import { useState } from 'react';

interface HistoryItem {
  expr: string;
  result: string;
}

interface Props {
  /** Wstawia wynik kalkulatora do aktywnego pola odpowiedzi. */
  onUseResult?(latex: string): void;
}

/**
 * Bezpieczny ewaluator prostych wyrażeń arytmetycznych (rekurencyjny parser, bez eval).
 * Obsługuje: +, -, *, /, ^, nawiasy oraz polski przecinek dziesiętny.
 */
function evaluateExpression(raw: string): number {
  const s = raw.replace(/\s+/g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷|:/g, '/');
  if (!s) throw new Error('Puste wyrażenie');
  let pos = 0;

  const peek = () => s[pos];
  const consume = () => s[pos++];

  function parseExpr(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parsePower();
      if (op === '/' && right === 0) throw new Error('Dzielenie przez 0');
      val = op === '*' ? val * right : val / right;
    }
    return val;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      return base ** exp;
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === '(') {
      consume();
      const val = parseExpr();
      if (consume() !== ')') throw new Error('Brak nawiasu zamykającego');
      return val;
    }
    const start = pos;
    while (pos < s.length && /[\d.]/.test(s[pos])) pos++;
    if (start === pos) throw new Error('Nieoczekiwany znak');
    const num = Number(s.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Niepoprawna liczba');
    return num;
  }

  const result = parseExpr();
  if (pos !== s.length || !Number.isFinite(result)) throw new Error('Błąd składni');
  return result;
}

function formatCalcResult(n: number): string {
  const rounded = Number(n.toFixed(8));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', ',');
}

/** Wbudowany kalkulator matematyczny (panel boczny na ekranie treningu). */
export function Calculator({ onUseResult }: Props) {
  const [display, setDisplay] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const append = (token: string) => {
    setError(null);
    setDisplay((prev) => prev + token);
  };

  const clear = () => {
    setDisplay('');
    setError(null);
  };

  const backspace = () => {
    setError(null);
    setDisplay((prev) => prev.slice(0, -1));
  };

  const calculate = () => {
    if (!display.trim()) return;
    try {
      const val = evaluateExpression(display);
      const formatted = formatCalcResult(val);
      setHistory((prev) => [{ expr: display, result: formatted }, ...prev].slice(0, 5));
      setLastResult(formatted);
      setDisplay(formatted);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd');
    }
  };

  const applyUnary = (fn: 'sqrt' | 'sq') => {
    if (!display.trim()) return;
    try {
      const val = evaluateExpression(display);
      if (fn === 'sqrt' && val < 0) {
        setError('Pierwiastek z liczby ujemnej');
        return;
      }
      const next = fn === 'sqrt' ? Math.sqrt(val) : val * val;
      const formatted = formatCalcResult(next);
      const label = fn === 'sqrt' ? `√(${display})` : `(${display})²`;
      setHistory((prev) => [{ expr: label, result: formatted }, ...prev].slice(0, 5));
      setLastResult(formatted);
      setDisplay(formatted);
      setError(null);
    } catch {
      setError('Błąd');
    }
  };

  const btnBase =
    'flex h-11 items-center justify-center rounded-xl text-base font-semibold transition active:scale-95 select-none';
  const btnNum = `${btnBase} bg-slate-100 text-slate-900 hover:bg-slate-200`;
  const btnOp = `${btnBase} bg-indigo-50 text-indigo-700 hover:bg-indigo-100`;

  return (
    <aside
      aria-label="Kalkulator"
      className="rounded-3xl border border-slate-200 bg-white p-4 shadow-lg"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
          <span aria-hidden="true">🧮</span> Kalkulator
        </h2>
        {lastResult !== null && onUseResult && (
          <button
            type="button"
            onClick={() => onUseResult(lastResult.replace(',', '{,}'))}
            className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            title="Wstaw ostatni wynik do pola odpowiedzi"
          >
            Wstaw wynik ↵
          </button>
        )}
      </div>

      {/* Wyświetlacz */}
      <div className="mb-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-right">
        <input
          type="text"
          value={display}
          onChange={(e) => {
            setError(null);
            setDisplay(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              calculate();
            }
          }}
          placeholder="0"
          aria-label="Wyrażenie w kalkulatorze"
          className="w-full bg-transparent text-right font-mono text-xl font-bold text-slate-900 outline-none"
        />
        <div className="mt-0.5 h-4 text-xs font-medium text-rose-600">{error ?? ''}</div>
      </div>

      {/* Klawisze */}
      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={clear} className={`${btnBase} bg-rose-50 text-rose-700 hover:bg-rose-100`}>
          C
        </button>
        <button type="button" onClick={() => append('(')} className={btnOp}>
          (
        </button>
        <button type="button" onClick={() => append(')')} className={btnOp}>
          )
        </button>
        <button type="button" onClick={backspace} className={btnOp} aria-label="Cofnij">
          ⌫
        </button>

        <button type="button" onClick={() => applyUnary('sq')} className={btnOp} title="Do kwadratu">
          x²
        </button>
        <button type="button" onClick={() => applyUnary('sqrt')} className={btnOp} title="Pierwiastek kwadratowy">
          √
        </button>
        <button type="button" onClick={() => append('^')} className={btnOp} title="Potęga">
          xʸ
        </button>
        <button type="button" onClick={() => append('÷')} className={btnOp} aria-label="Podziel">
          ÷
        </button>

        {['7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => append(d)} className={btnNum}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => append('×')} className={btnOp} aria-label="Pomnóż">
          ×
        </button>

        {['4', '5', '6'].map((d) => (
          <button key={d} type="button" onClick={() => append(d)} className={btnNum}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => append('-')} className={btnOp} aria-label="Odejmij">
          −
        </button>

        {['1', '2', '3'].map((d) => (
          <button key={d} type="button" onClick={() => append(d)} className={btnNum}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => append('+')} className={btnOp} aria-label="Dodaj">
          +
        </button>

        <button type="button" onClick={() => append('0')} className={`${btnNum} col-span-2`}>
          0
        </button>
        <button type="button" onClick={() => append(',')} className={btnNum}>
          ,
        </button>
        <button
          type="button"
          onClick={calculate}
          className={`${btnBase} bg-indigo-600 text-white shadow hover:bg-indigo-700`}
          aria-label="Oblicz"
        >
          =
        </button>
      </div>

      {/* Historia */}
      {history.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-2.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Ostatnie</span>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-[11px] font-medium text-slate-400 hover:text-slate-600"
            >
              Wyczyść
            </button>
          </div>
          <ul className="space-y-1 text-xs">
            {history.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-2 text-slate-600">
                <button
                  type="button"
                  onClick={() => setDisplay(h.result)}
                  className="truncate text-left font-mono hover:text-indigo-600"
                  title="Kliknij, aby użyć wyniku"
                >
                  {h.expr} = <strong className="text-slate-900">{h.result}</strong>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

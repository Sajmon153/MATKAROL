import { QUICK_INSERTS } from '../../math/keyboard';
import { Tex } from './Tex';

interface Props {
  onInsert(latex: string): void;
  onToggleKeyboard(): void;
  /** Ogranicza przyciski do wybranych (domyślnie wszystkie). */
  only?: string[];
}

/** Pasek szybkiego wstawiania: ułamek, pierwiastek, potęga… */
export function QuickInsertBar({ onInsert, onToggleKeyboard, only }: Props) {
  const items = only ? QUICK_INSERTS.filter((q) => only.includes(q.title)) : QUICK_INSERTS;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {items.map((q) => (
        <button
          key={q.title}
          type="button"
          title={q.title}
          aria-label={q.title}
          // nie zabieraj fokusu polu MathLive
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(q.latex)}
          className="flex h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-lg shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 active:scale-95"
        >
          <Tex latex={q.label} />
        </button>
      ))}
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onToggleKeyboard}
        className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
        title="Pokaż / ukryj klawiaturę matematyczną"
      >
        ⌨️ <span className="hidden sm:inline">Klawiatura</span>
      </button>
    </div>
  );
}

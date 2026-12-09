import type { TaskOutcome } from '../../engine/seriesReducer';

interface Props {
  title: string;
  outcomes: TaskOutcome[];
  index: number;
  correct: number;
  wrong: number;
  onExit(): void;
}

/** Górny pasek ekranu treningu: zakończ, temat, licznik ✅/❌ i pasek serii. */
export function SeriesHeader({ title, outcomes, index, correct, wrong, onExit }: Props) {
  return (
    <header className="mx-auto w-full max-w-3xl px-4 pt-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="rounded-xl px-2 py-1 text-xl text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
          aria-label="Zakończ trening"
          title="Zakończ trening"
        >
          ✕
        </button>
        <h1 className="flex-1 truncate text-sm font-semibold text-slate-600 sm:text-base">{title}</h1>
        <div className="flex items-center gap-3 text-sm font-bold tabular-nums sm:text-base" aria-live="polite">
          <span className="rounded-lg bg-emerald-100 px-2 py-1 text-emerald-700" title="Poprawne odpowiedzi">
            ✓ {correct}
          </span>
          <span className="rounded-lg bg-rose-100 px-2 py-1 text-rose-700" title="Błędne odpowiedzi">
            ✗ {wrong}
          </span>
        </div>
      </div>
      <div className="mt-3 flex gap-1.5" aria-label={`Zadanie ${index + 1} z ${outcomes.length}`}>
        {outcomes.map((o, i) => (
          <div
            key={i}
            className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
              o === 'correct'
                ? 'bg-emerald-500'
                : o === 'wrong'
                  ? 'bg-rose-500'
                  : i === index
                    ? 'bg-indigo-400 animate-pulse'
                    : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-right text-xs font-medium text-slate-400">
        Zadanie {Math.min(index + 1, outcomes.length)} / {outcomes.length}
      </p>
    </header>
  );
}

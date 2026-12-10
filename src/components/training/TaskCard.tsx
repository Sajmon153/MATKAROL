import type { GeneratedTask } from '../../engine/types';
import { MathText, Tex } from '../math/Tex';
import { Figure } from './Figure';

const DIFF_LABEL = ['', 'Rozgrzewka', 'Łatwe', 'Średnie', 'Trudniejsze', 'Wyzwanie'];

/** Duże, czytelne pole zadania na środku ekranu. */
export function TaskCard({ task, status }: { task: GeneratedTask; status: 'idle' | 'correct' | 'wrong' }) {
  const ring =
    status === 'correct'
      ? 'ring-4 ring-emerald-400'
      : status === 'wrong'
        ? 'ring-4 ring-rose-400 animate-[shake_0.4s_ease-in-out]'
        : 'ring-1 ring-slate-200';
  return (
    <div className={`rounded-3xl bg-white p-6 shadow-lg transition-shadow sm:p-10 ${ring}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <span>{DIFF_LABEL[task.difficulty]}</span>
        {task.source && (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold normal-case tracking-normal text-indigo-700">
            📄 {task.source}
          </span>
        )}
        <span>{'●'.repeat(task.difficulty)}</span>
      </div>
      <p className="text-center text-lg text-slate-600 sm:text-xl">
        <MathText text={task.instruction} />
      </p>
      {task.promptLatex && (
        <div className="mt-4 overflow-x-auto py-2 text-center text-3xl text-slate-900 sm:text-4xl">
          <Tex latex={task.promptLatex} block />
        </div>
      )}
      {task.figure && (
        <div className="mt-4">
          <Figure figure={task.figure} />
        </div>
      )}
    </div>
  );
}

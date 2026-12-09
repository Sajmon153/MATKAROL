import { useEffect, useState } from 'react';
import type { SolutionStep } from '../../engine/types';
import { MathText, Tex } from '../math/Tex';

const KIND_LABEL: Record<SolutionStep['kind'], string> = {
  formula: 'Wzór',
  substitution: 'Podstawiamy',
  calculation: 'Liczymy',
  result: 'Wynik',
};

function StepView({ step, index }: { step: SolutionStep; index: number }) {
  switch (step.kind) {
    case 'formula':
      return (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 shadow-sm">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-700">
            📌 {step.title ?? KIND_LABEL.formula}
          </div>
          <Tex latex={step.latex} block className="text-xl text-slate-900" />
          {step.comment && <MathText text={step.comment} className="mt-1 block text-sm text-amber-800" />}
        </div>
      );
    case 'substitution':
      return (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-sky-700">
            {index}. {step.title ?? KIND_LABEL.substitution}
          </div>
          <Tex latex={step.latex} block className="text-xl text-sky-900" />
          {step.comment && <MathText text={step.comment} className="mt-1 block text-sm font-medium text-sky-700" />}
        </div>
      );
    case 'calculation':
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
            {index}. {step.title ?? KIND_LABEL.calculation}
          </div>
          <Tex latex={step.latex} block className="text-xl text-slate-900" />
          {step.comment && (
            <p className="mt-2 border-l-4 border-violet-300 pl-3 text-sm font-medium text-violet-700">
              <MathText text={step.comment} />
            </p>
          )}
        </div>
      );
    case 'result':
      return (
        <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-4 shadow-md">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
            ✅ {step.title ?? 'Odpowiedź'}
          </div>
          <Tex latex={step.latex} block className="text-2xl font-bold text-emerald-900" />
          {step.comment && <MathText text={step.comment} className="mt-1 block text-sm text-emerald-800" />}
        </div>
      );
  }
}

/** Karta rozwiązania krok po kroku (styl Szalone Liczby), płynnie rozwijana. */
export function SolutionCard({ steps }: { steps: SolutionStep[] }) {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(1);

  useEffect(() => {
    const id = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const allShown = visible >= steps.length;
  let counter = 0;

  return (
    <div
      className={`grid transition-all duration-500 ease-out motion-reduce:transition-none ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <section className="overflow-hidden" aria-label="Rozwiązanie krok po kroku">
        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-800">🧠 Rozwiązanie krok po kroku</h2>
          <ol className="space-y-3">
            {steps.slice(0, visible).map((step, i) => {
              if (step.kind === 'substitution' || step.kind === 'calculation') counter++;
              return (
                <li key={i} className="animate-[fadeIn_0.35s_ease-out] motion-reduce:animate-none">
                  <StepView step={step} index={counter} />
                </li>
              );
            })}
          </ol>
          {!allShown && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setVisible((v) => v + 1)}
                className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white shadow hover:bg-indigo-700"
              >
                Następny krok ↓
              </button>
              <button
                type="button"
                onClick={() => setVisible(steps.length)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Pokaż wszystko
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

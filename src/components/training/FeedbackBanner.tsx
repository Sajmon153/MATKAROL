import type { TaskPhase } from '../../engine/seriesReducer';
import type { AnswerSpec } from '../../engine/types';
import { Tex } from '../math/Tex';

const PRAISE = ['Świetnie!', 'Brawo!', 'Doskonale!', 'Super!', 'Tak trzymaj!', 'Rewelacja!'];

function answerLatex(spec: AnswerSpec): string {
  switch (spec.kind) {
    case 'value':
      return `${spec.label ? spec.label + ' ' : ''}${spec.latex}${spec.unit ? '\\ ' + spec.unit : ''}`;
    case 'multi':
      return spec.fields.map((f) => `${f.label} ${f.latex}`).join(',\\quad ');
    case 'set':
      return spec.values.length === 0 ? '\\text{brak rozwiązań } (\\varnothing)' : spec.values.join(';\\ ');
    case 'interval':
      return spec.latex;
  }
}

interface Props {
  phase: TaskPhase;
  solvedOnRetry: boolean;
  message?: string;
  answer: AnswerSpec;
  seed: number;
}

/** Natychmiastowy, wyraźny komunikat po sprawdzeniu odpowiedzi. */
export function FeedbackBanner({ phase, solvedOnRetry, message, answer, seed }: Props) {
  if (message && (phase === 'answering' || phase === 'retry')) {
    return (
      <div role="status" className="rounded-2xl bg-slate-100 px-4 py-3 text-center font-medium text-slate-600">
        ✏️ {message}
      </div>
    );
  }
  if (phase === 'correct') {
    return (
      <div
        role="status"
        className="animate-[popIn_0.3s_ease-out] rounded-2xl bg-emerald-100 px-4 py-3 text-center text-lg font-bold text-emerald-800"
      >
        {solvedOnRetry ? '👍 Teraz dobrze! Za drugim razem też się liczy do nauki.' : `🎉 ${PRAISE[seed % PRAISE.length]}`}
        <span className="mt-1 block text-xs font-medium text-emerald-700">Naciśnij Enter, aby przejść dalej</span>
      </div>
    );
  }
  if (phase === 'retry') {
    return (
      <div role="status" className="rounded-2xl bg-amber-100 px-4 py-3 text-center font-semibold text-amber-800">
        🤔 Prawie! Sprawdź obliczenia i spróbuj jeszcze raz.
      </div>
    );
  }
  if (phase === 'revealed') {
    return (
      <div role="status" className="rounded-2xl bg-rose-50 px-4 py-3 text-center text-rose-800">
        <span className="font-semibold">Poprawna odpowiedź: </span>
        <Tex latex={answerLatex(answer)} className="text-lg" />
        <span className="mt-1 block text-xs font-medium text-rose-600">Naciśnij Enter, aby przejść dalej</span>
      </div>
    );
  }
  return null;
}

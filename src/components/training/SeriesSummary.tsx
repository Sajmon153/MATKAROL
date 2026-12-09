import { Link } from 'react-router-dom';
import { starsForSeries } from '../../storage/progress';
import { StarRating } from '../ui/Progress';

interface Props {
  correct: number;
  total: number;
  onRestart(): void;
  backTo: string;
}

export function SeriesSummary({ correct, total, onRestart, backTo }: Props) {
  const stars = starsForSeries(correct, total);
  const msg =
    stars === 3
      ? 'Bezbłędnie! Jesteś mistrzem tego tematu! 🏆'
      : stars === 2
        ? 'Bardzo dobrze! Jeszcze trochę i będzie komplet.'
        : stars === 1
          ? 'Dobra robota! Poćwicz jeszcze, żeby zdobyć więcej gwiazdek.'
          : 'Nie poddawaj się! Przejrzyj rozwiązania i spróbuj ponownie.';
  return (
    <div className="mx-auto mt-10 max-w-md animate-[popIn_0.4s_ease-out] rounded-3xl bg-white p-8 text-center shadow-xl ring-1 ring-slate-200">
      <div className="text-6xl">{stars >= 2 ? '🎉' : stars === 1 ? '👍' : '💪'}</div>
      <h2 className="mt-4 text-2xl font-bold">Seria ukończona!</h2>
      <p className="mt-2 text-5xl font-extrabold tabular-nums text-indigo-600">
        {correct}/{total}
      </p>
      <div className="mt-3">
        <StarRating stars={stars} size="text-4xl" />
      </div>
      <p className="mt-4 text-slate-600">{msg}</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          autoFocus
          onClick={onRestart}
          className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow hover:bg-indigo-700"
        >
          Jeszcze raz
        </button>
        <Link
          to={backTo}
          className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
        >
          Wróć do tematów
        </Link>
      </div>
    </div>
  );
}

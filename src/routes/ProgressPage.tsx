import { useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import { MasteryBar, StarRating } from '../components/ui/Progress';
import { allTopics } from '../data/curriculum';
import { getTemplatesForTopic } from '../data/templates';
import { useProgress } from '../hooks/useProgress';
import { exportProgress, importProgress } from '../storage/backup';
import { BADGES } from '../storage/badges';
import { mastery } from '../storage/progress';

export function ProgressPage() {
  const { progress, replaceProgress, resetProgress } = useProgress();
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeTopics = allTopics().filter((t) => getTemplatesForTopic(t.id).length > 0);
  const accuracy =
    progress.totals.answers > 0 ? Math.round((progress.totals.correct / progress.totals.answers) * 100) : 0;

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const next = await importProgress(file);
      if (window.confirm('Czy na pewno zastąpić obecne postępy danymi z pliku?')) {
        replaceProgress(next);
        setNotice({ type: 'ok', text: 'Wczytano postępy z pliku.' });
      }
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Nie udało się wczytać pliku.' });
    }
  }

  function handleReset() {
    if (window.confirm('Czy na pewno wyzerować wszystkie postępy i odznaki? Tej operacji nie można cofnąć.')) {
      resetProgress();
      setNotice({ type: 'ok', text: 'Postępy zostały wyzerowane.' });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold text-slate-900">Twoje postępy</h1>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportProgress(progress)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
            >
              ⬇️ Eksportuj JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
            >
              ⬆️ Importuj JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
              Resetuj
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`mt-4 rounded-2xl px-4 py-3 text-sm font-semibold ${
              notice.type === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {notice.text}
          </div>
        )}

        <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Podsumowanie statystyk">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Rozwiązane zadania</p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">{progress.totals.answers}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Skuteczność</p>
            <p className="mt-1 text-3xl font-extrabold text-emerald-600">{accuracy}%</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Ukończone serie</p>
            <p className="mt-1 text-3xl font-extrabold text-indigo-600">{progress.totals.series}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Seria dni</p>
            <p className="mt-1 text-3xl font-extrabold text-amber-600">🔥 {progress.streak.days}</p>
          </div>
        </section>

        <section className="mt-8" aria-label="Opanowanie tematów">
          <h2 className="text-xl font-bold text-slate-900">Tematy</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {activeTopics.map((t) => {
              const s = progress.topics[t.id];
              return (
                <Link
                  key={t.id}
                  to={`/trening/${t.id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{t.title}</span>
                    <StarRating stars={s?.stars ?? 0} />
                  </div>
                  <MasteryBar value={mastery(s)} className="mt-3" />
                  <p className="mt-2 text-xs text-slate-500">
                    {s ? `Próby: ${s.attempts} · Najlepsza seria: ${s.bestSeries}/${t.seriesLength ?? 10}` : 'Jeszcze nie ćwiczono'}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-8" aria-label="Odznaki">
          <h2 className="text-xl font-bold text-slate-900">Odznaki</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BADGES.map((b) => {
              const earnedAt = progress.badges[b.id];
              return (
                <div
                  key={b.id}
                  className={`rounded-2xl border p-4 ${
                    earnedAt
                      ? 'border-amber-300 bg-amber-50/70'
                      : 'border-slate-200 bg-white opacity-60 grayscale'
                  }`}
                >
                  <div className="text-3xl">{b.icon}</div>
                  <h3 className="mt-2 font-bold text-slate-900">{b.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{b.description}</p>
                  {earnedAt && (
                    <p className="mt-2 text-[11px] font-semibold text-amber-800">
                      Zdobyta: {earnedAt.slice(0, 10)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

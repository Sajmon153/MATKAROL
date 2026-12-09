import { Link } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import { MasteryBar, StarRating } from '../components/ui/Progress';
import { curriculum, findNode, topicsUnder } from '../data/curriculum';
import { getTemplatesForTopic } from '../data/templates';
import { useProgress } from '../hooks/useProgress';
import { plural } from '../math/format';
import { mastery } from '../storage/progress';

export function HomePage() {
  const { progress } = useProgress();

  const activeTopics = curriculum
    .flatMap(topicsUnder)
    .filter((t) => getTemplatesForTopic(t.id).length > 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <header className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Trenuj matematykę krok po kroku
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
            Pełny materiał do <strong>Egzaminu Ósmoklasisty</strong> oraz <strong>Matury Podstawowej</strong>, szybkie serie zadań i interaktywny eksplorator brył 3D.
          </p>
        </header>

        {/* Karty wyboru etapu */}
        <section className="mt-8 grid gap-5 sm:grid-cols-2" aria-label="Wybór etapu edukacji">
          {curriculum.map((stage) => {
            const topics = topicsUnder(stage);
            const active = topics.filter((t) => getTemplatesForTopic(t.id).length > 0);
            const avgMastery =
              active.length > 0
                ? active.reduce((sum, t) => sum + mastery(progress.topics[t.id]), 0) / active.length
                : 0;

            return (
              <Link
                key={stage.id}
                to={`/nauka/${stage.id}`}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-4xl" aria-hidden="true">
                      {stage.icon}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                      {active.length} {plural(active.length, 'aktywny temat', 'aktywne tematy', 'aktywnych tematów')}
                    </span>
                  </div>
                  <h2 className="mt-4 text-2xl font-bold text-slate-900 group-hover:text-indigo-700">
                    {stage.title}
                  </h2>
                  {stage.subtitle && <p className="mt-1 text-slate-500">{stage.subtitle}</p>}
                </div>

                <div className="mt-6">
                  <div className="mb-1 flex justify-between text-xs font-medium text-slate-500">
                    <span>Opanowanie aktywnych tematów</span>
                  </div>
                  <MasteryBar value={avgMastery} />
                </div>
              </Link>
            );
          })}
        </section>

        {/* Wyróżnione moduły: Eksplorator 3D + Arkusze E8 i Matura */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Moduły specjalne">
          <Link
            to="/bryly"
            className="flex flex-col justify-between rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
          >
            <div>
              <span className="text-3xl" aria-hidden="true">🧊</span>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900">Eksplorator Brył 3D</h2>
              <p className="mt-1 text-xs text-slate-600">
                Obracaj bryły, zaznaczaj przekątne, wysokości i kąty z trójkątem prostokątnym.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-indigo-700">Otwórz eksplorator 3D →</span>
          </Link>

          <Link
            to="/trening/sp-e8-arkusz"
            className="flex flex-col justify-between rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
          >
            <div>
              <span className="text-3xl" aria-hidden="true">📝</span>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900">Egzamin Ósmoklasisty</h2>
              <p className="mt-1 text-xs text-slate-600">
                Przekrojowy arkusz treningowy (20 zadań) ze wszystkich działów CKE kl. 4–8.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-emerald-700">Rozwiąż serię 20 zadań →</span>
          </Link>

          <Link
            to="/trening/ss-p-matura-arkusz"
            className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/70 to-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
          >
            <div>
              <span className="text-3xl" aria-hidden="true">🎓</span>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900">Matura Podstawowa</h2>
              <p className="mt-1 text-xs text-slate-600">
                Przekrojowy arkusz maturalny (20 zadań) obejmujący wszystkie 11 działów matury.
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-amber-800">Rozwiąż serię 20 zadań →</span>
          </Link>
        </section>

        {activeTopics.length > 0 && (
          <section className="mt-12" aria-label="Dostępne tematy treningowe">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Wszystkie aktywne tematy ({activeTopics.length})
              </h2>
              <Link to="/postepy" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                Zobacz wszystkie postępy →
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeTopics.map((topic) => {
                const stats = progress.topics[topic.id];
                const parentStage = findNode(topic.id.startsWith('sp') ? 'sp' : 'ss');
                return (
                  <Link
                    key={topic.id}
                    to={`/trening/${topic.id}`}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          {parentStage?.title}
                        </span>
                        <StarRating stars={stats?.stars ?? 0} />
                      </div>
                      <h3 className="mt-1 font-bold text-slate-900">{topic.title}</h3>
                      {topic.subtitle && <p className="mt-0.5 text-xs text-slate-500">{topic.subtitle}</p>}
                    </div>
                    <MasteryBar value={mastery(stats)} className="mt-4" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

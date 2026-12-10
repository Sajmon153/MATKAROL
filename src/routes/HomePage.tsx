import { Link } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import { MasteryBar } from '../components/ui/Progress';
import { curriculum, findNode, topicsUnder } from '../data/curriculum';
import { getTemplatesForTopic } from '../data/templates';
import { useProgress } from '../hooks/useProgress';
import { mastery } from '../storage/progress';

export function HomePage() {
  const { progress } = useProgress();

  const spTopics = topicsUnder(findNode('sp')!).filter((t) => getTemplatesForTopic(t.id).length > 0);
  const ssTopics = topicsUnder(findNode('ss-p')!).filter((t) => getTemplatesForTopic(t.id).length > 0);

  const avg = (list: typeof spTopics) =>
    list.length > 0 ? list.reduce((sum, t) => sum + mastery(progress.topics[t.id]), 0) / list.length : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12 2xl:max-w-7xl">
        <header className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Trenuj matematykę – E8 i Matura
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
            Wybierz zakładkę <strong>E8</strong> lub <strong>Matura</strong> — w każdej znajdziesz pełny materiał dział po dziale oraz zakładkę <strong>Ćwicz</strong> z losowymi zadaniami z oficjalnych arkuszy CKE.
          </p>
        </header>

        {/* Dwie główne zakładki: E8 i Matura */}
        <section className="mt-8 grid gap-6 sm:grid-cols-2" aria-label="Zakładki E8 i Matura">
          <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-4xl" aria-hidden="true">📝</span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  Egzamin Ósmoklasisty 2025+
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-900">E8</h2>
              <p className="mt-1 text-sm text-slate-600">
                Wszystkie działy wymagane na Egzaminie Ósmoklasisty (bez kalkulatora) oraz oficjalne arkusze CKE 2023–2026.
              </p>
              <div className="mt-5">
                <MasteryBar value={avg(spTopics)} />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to="/e8"
                className="flex-1 rounded-2xl bg-emerald-600 px-4 py-3 text-center text-sm font-bold text-white shadow transition hover:bg-emerald-700"
              >
                📚 Wszystkie działy E8
              </Link>
              <Link
                to="/e8/cwicz"
                className="rounded-2xl bg-amber-500 px-5 py-3 text-center text-sm font-extrabold text-white shadow transition hover:bg-amber-600"
              >
                🎯 Ćwicz
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border-2 border-indigo-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-4xl" aria-hidden="true">🎓</span>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  Matura Podstawowa 2025+
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Matura</h2>
              <p className="mt-1 text-sm text-slate-600">
                Komplet wszystkich działów I–XIII na poziomie podstawowym (z kalkulatorem) oraz oficjalne arkusze CKE 2023–2026.
              </p>
              <div className="mt-5">
                <MasteryBar value={avg(ssTopics)} />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to="/matura"
                className="flex-1 rounded-2xl bg-indigo-600 px-4 py-3 text-center text-sm font-bold text-white shadow transition hover:bg-indigo-700"
              >
                📚 Wszystkie działy Matury
              </Link>
              <Link
                to="/matura/cwicz"
                className="rounded-2xl bg-amber-500 px-5 py-3 text-center text-sm font-extrabold text-white shadow transition hover:bg-amber-600"
              >
                🎯 Ćwicz
              </Link>
            </div>
          </div>
        </section>

        {/* Eksplorator 3D + przegląd wg klas */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Dodatkowe narzędzia">
          <Link
            to="/bryly"
            className="flex flex-col justify-between rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
          >
            <div>
              <span className="text-3xl" aria-hidden="true">🧊</span>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900">Eksplorator Brył 3D</h2>
              <p className="mt-1 text-xs text-slate-600">
                Obracaj bryły na pełnym ekranie, zaznaczaj przekątne i kąty (α, β, γ).
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-indigo-700">Otwórz bryły 3D →</span>
          </Link>

          {curriculum.map((stage) => (
            <Link
              key={stage.id}
              to={`/nauka/${stage.id}`}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <span className="text-3xl" aria-hidden="true">{stage.icon}</span>
                <h2 className="mt-2 text-lg font-extrabold text-slate-900">{stage.title} (wg klas)</h2>
                <p className="mt-1 text-xs text-slate-500">{stage.subtitle}</p>
              </div>
              <span className="mt-4 text-xs font-bold text-slate-700">Przeglądaj klasy →</span>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}

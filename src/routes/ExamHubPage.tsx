import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/ui/Navbar';
import { MasteryBar, StarRating } from '../components/ui/Progress';
import { findNode, topicsUnder, type CurriculumNode } from '../data/curriculum';
import { getTemplatesForTopic } from '../data/templates';
import { useProgress } from '../hooks/useProgress';
import { mastery } from '../storage/progress';

interface Props {
  exam: 'e8' | 'matura';
  initialSubTab?: 'dzialy' | 'cwicz';
}

const EXAM_META = {
  e8: {
    title: 'Egzamin Ósmoklasisty (E8)',
    subtitle: 'Kompletny materiał zgodny z Informatorem CKE 2025+ (Dz.U. 2024 poz. 996) — bez kalkulatora.',
    cwiczTopicId: 'sp-e8-cke-2023-2026',
    fullPoolTopicId: 'sp-e8-arkusz',
    sourcePapers: [
      'Egzamin ósmoklasisty · Maj 2023',
      'Egzamin ósmoklasisty · Maj 2024',
      'Egzamin ósmoklasisty · Maj 2025',
      'Egzamin ósmoklasisty · Maj 2026',
    ],
  },
  matura: {
    title: 'Matura Podstawowa',
    subtitle: 'Komplet 11 działów zgodny z Informatorem CKE 2025+ (Dz.U. 2024 poz. 1019) — z kalkulatorem.',
    cwiczTopicId: 'ss-p-matura-cke-2023-2026',
    fullPoolTopicId: 'ss-p-matura-arkusz',
    sourcePapers: [
      'Matura podstawowa · Maj 2023',
      'Matura podstawowa · Maj 2024',
      'Matura podstawowa (próbna) · Grudzień 2024',
      'Matura podstawowa · Maj 2025',
      'Matura podstawowa (próbna) · Marzec 2026',
      'Matura podstawowa · Czerwiec 2026',
      'Matura podstawowa (poprawkowa) · Sierpień 2026',
    ],
  },
};

function collectSections(exam: 'e8' | 'matura'): CurriculumNode[] {
  if (exam === 'e8') {
    const sp = findNode('sp');
    if (!sp?.children) return [];
    // Zbieramy wszystkie działy E8 (klasy 4–8, bez osobnych sekcji arkusza na końcu)
    const sections: CurriculumNode[] = [];
    for (const gradeNode of sp.children) {
      if (['sp-kl1', 'sp-kl2', 'sp-kl3'].includes(gradeNode.id)) continue;
      for (const sec of gradeNode.children ?? []) {
        if (sec.id === 'sp-e8-powtorka') continue;
        sections.push(sec);
      }
    }
    return sections;
  }

  const ssP = findNode('ss-p');
  return (ssP?.children ?? []).filter((sec) => sec.id !== 'ss-p-arkusz-sec');
}

export function ExamHubPage({ exam, initialSubTab = 'dzialy' }: Props) {
  const [subTab, setSubTab] = useState<'dzialy' | 'cwicz'>(initialSubTab);
  const { progress } = useProgress();
  const navigate = useNavigate();

  const meta = EXAM_META[exam];
  const sections = collectSections(exam);
  const ckeTasksCount = getTemplatesForTopic(meta.cwiczTopicId).length;
  const allTopicsInExam = sections.flatMap(topicsUnder);
  const avgMastery =
    allTopicsInExam.length > 0
      ? allTopicsInExam.reduce((sum, t) => sum + mastery(progress.topics[t.id]), 0) / allTopicsInExam.length
      : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8 2xl:max-w-7xl">
        {/* Dwie główne zakładki: E8 i Matura */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={exam === 'e8'}
              onClick={() => navigate('/e8')}
              className={`rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                exam === 'e8'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              📝 E8
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={exam === 'matura'}
              onClick={() => navigate('/matura')}
              className={`rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                exam === 'matura'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              🎓 Matura
            </button>
          </div>

          {/* Podzakładki: Działy | Ćwicz */}
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'dzialy'}
              onClick={() => setSubTab('dzialy')}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                subTab === 'dzialy'
                  ? 'bg-slate-900 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              📚 Działy ({sections.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'cwicz'}
              onClick={() => setSubTab('cwicz')}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                subTab === 'cwicz'
                  ? 'bg-amber-500 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              🎯 Ćwicz
            </button>
          </div>
        </div>

        {/* Nagłówek zakładki */}
        <header className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{meta.title}</h1>
              <p className="mt-1 text-sm text-slate-600">{meta.subtitle}</p>
            </div>
            <div className="w-full sm:w-56">
              <p className="mb-1 text-xs font-semibold text-slate-500">Opanowanie materiału</p>
              <MasteryBar value={avgMastery} />
            </div>
          </div>
        </header>

        {subTab === 'cwicz' ? (
          <section className="mt-6 space-y-5" aria-label="Ćwicz – zadania z arkuszy źródłowych">
            <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-white p-6 shadow-md sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                    🎯 Zakładka Ćwicz · Oficjalne arkusze CKE
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                    Losowe zadania z arkuszy źródłowych ({exam === 'e8' ? 'E8' : 'Matura'})
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    Każda seria losuje <strong>20 autentycznych zadań</strong> z wrzuconych arkuszy CKE (łącznie{' '}
                    <strong>{ckeTasksCount} zadań źródłowych</strong>). Nad każdym zadaniem wyświetlany jest dokładny arkusz i rok.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/trening/${meta.cwiczTopicId}`}
                    className="rounded-2xl bg-amber-500 px-6 py-3.5 text-base font-extrabold text-white shadow-md transition hover:bg-amber-600"
                  >
                    ▶ Ćwicz (losowe z arkuszy)
                  </Link>
                  <Link
                    to={`/trening/${meta.fullPoolTopicId}`}
                    className="rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Pełny mix z generatorami (20 zadań)
                  </Link>
                </div>
              </div>

              <div className="mt-6 border-t border-amber-200/70 pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-900/70">
                  Arkusze źródłowe uwzględnione w puli:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {meta.sourcePapers.map((paper) => (
                    <span
                      key={paper}
                      className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      📄 {paper}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="mt-6 space-y-6" aria-label="Wszystkie działy egzaminacyjne">
            {sections.map((sec) => {
              const secTopics = topicsUnder(sec);
              return (
                <div key={sec.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    {sec.icon && <span aria-hidden="true">{sec.icon}</span>}
                    <span>{sec.title}</span>
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {secTopics.map((topic) => {
                      const stats = progress.topics[topic.id];
                      const count = getTemplatesForTopic(topic.id).length;
                      return (
                        <Link
                          key={topic.id}
                          to={`/trening/${topic.id}`}
                          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-indigo-300 hover:bg-white hover:shadow"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                                {count} {count === 1 ? 'typ' : count >= 2 && count <= 4 ? 'typy' : 'typów'}
                              </span>
                              <StarRating stars={stats?.stars ?? 0} />
                            </div>
                            <h3 className="mt-2 font-bold text-slate-900">{topic.title}</h3>
                            {topic.subtitle && <p className="mt-1 text-xs text-slate-500">{topic.subtitle}</p>}
                          </div>
                          <MasteryBar value={mastery(stats)} className="mt-4" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MathAnswerField, type MathAnswerFieldHandle } from '../components/math/MathAnswerField';
import { QuickInsertBar } from '../components/math/QuickInsertBar';
import { Calculator } from '../components/training/Calculator';
import { FeedbackBanner } from '../components/training/FeedbackBanner';
import { Figure } from '../components/training/Figure';
import { SeriesHeader } from '../components/training/SeriesHeader';
import { SeriesSummary } from '../components/training/SeriesSummary';
import { TaskCard } from '../components/training/TaskCard';
import { findNode, nodePath } from '../data/curriculum';
import { getTemplatesForTopic } from '../data/templates';
import { buildSeries, SERIES_LENGTH } from '../engine/series';
import { countOutcomes, initSeries, seriesReducer } from '../engine/seriesReducer';
import { useProgress } from '../hooks/useProgress';
import { checkAnswer } from '../math/checkAnswer';

export function TrainingPage() {
  const { topicId = '' } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const { recordAnswer, recordSeries } = useProgress();

  const topic = findNode(topicId);
  const path = nodePath(topicId);
  const backTo = path.length >= 2 ? `/nauka/${path[path.length - 2].id}` : '/';
  const templates = useMemo(() => getTemplatesForTopic(topicId), [topicId]);
  const seriesLength = topic?.seriesLength ?? SERIES_LENGTH;

  const [state, dispatch] = useReducer(seriesReducer, templates, (tpls) => initSeries(buildSeries(tpls, seriesLength)));
  const [inputs, setInputs] = useState<string[]>(['']);
  const [activeField, setActiveField] = useState(0);
  const [seriesSaved, setSeriesSaved] = useState(false);
  const [showCalcMobile, setShowCalcMobile] = useState(false);

  const fieldRefs = useRef<(MathAnswerFieldHandle | null)[]>([]);
  const task = state.tasks[state.index];
  const counts = countOutcomes(state);

  // reset pól odpowiedzi przy zmianie zadania
  useEffect(() => {
    if (!task) return;
    const count = task.answer.kind === 'multi' ? task.answer.fields.length : 1;
    setInputs(Array(count).fill(''));
    setActiveField(0);
  }, [task?.id]);

  // zapis ukończonej serii dokładnie raz
  useEffect(() => {
    if (state.finished && !seriesSaved && state.tasks.length > 0) {
      setSeriesSaved(true);
      recordSeries(topicId, counts.correct, state.tasks.length);
    }
  }, [state.finished, seriesSaved, topicId, counts.correct, state.tasks.length, recordSeries]);

  const handleSubmit = useCallback(() => {
    if (!task) return;
    if (state.phase === 'correct' || state.phase === 'revealed') {
      dispatch({ type: 'NEXT' });
      return;
    }
    const result = checkAnswer(task.answer, inputs);
    if (result.status !== 'incomplete' && state.outcomes[state.index] === null) {
      recordAnswer(topicId, result.status === 'correct');
    }
    dispatch({ type: 'SUBMIT', result });
  }, [task, state.phase, state.outcomes, state.index, inputs, recordAnswer, topicId]);

  const handleReveal = useCallback(() => {
    if (!task) return;
    if (state.outcomes[state.index] === null) {
      recordAnswer(topicId, false);
    }
    dispatch({ type: 'REVEAL' });
  }, [task, state.outcomes, state.index, recordAnswer, topicId]);

  const handleRestart = useCallback(() => {
    setSeriesSaved(false);
    dispatch({ type: 'RESTART', tasks: buildSeries(templates, seriesLength) });
  }, [templates, seriesLength]);

  // Enter po zakończeniu zadania przechodzi do kolejnego (nawet gdy pole jest nieaktywne)
  useEffect(() => {
    if (state.phase !== 'correct' && state.phase !== 'revealed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        dispatch({ type: 'NEXT' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.phase]);

  if (!topic || templates.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          {topic ? `Temat „${topic.title}” wkrótce będzie dostępny` : 'Nie znaleziono tematu'}
        </h1>
        <Link to={backTo} className="mt-4 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white">
          Wróć do działów
        </Link>
      </div>
    );
  }

  if (state.finished) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <SeriesSummary correct={counts.correct} total={state.tasks.length} onRestart={handleRestart} backTo={backTo} />
      </div>
    );
  }

  const cardStatus =
    state.phase === 'correct' ? 'correct' : state.phase === 'retry' || state.phase === 'revealed' ? 'wrong' : 'idle';
  const locked = state.phase === 'correct' || state.phase === 'revealed';
  const seed = Number(task.id.split(':').pop() ?? 1) || 1;
  const showCalculator = topicId.startsWith('ss');
  const hasFigure = Boolean(task.figure);
  const hasSidePanel = hasFigure || showCalculator;

  const figureTitle =
    task.figure?.type === 'solid3d'
      ? '🧊 Interaktywna bryła 3D'
      : task.figure?.type === 'coord-plane'
        ? task.figure.mode === 'empty'
          ? '📈 Układ współrzędnych (rysuj i zaznaczaj)'
          : '📈 Wykres w układzie współrzędnych'
        : '📐 Rysunek pomocniczy';

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <SeriesHeader
        title={topic.title}
        outcomes={state.outcomes}
        index={state.index}
        correct={counts.correct}
        wrong={counts.wrong}
        onExit={() => navigate(backTo)}
      />

      <div
        className={
          hasSidePanel
            ? 'mx-auto mt-6 max-w-6xl px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:items-start lg:gap-6 2xl:max-w-7xl'
            : 'mx-auto mt-6 max-w-2xl px-4'
        }
      >
        <main className="mx-auto w-full max-w-2xl">
          <TaskCard task={task} status={cardStatus} />

          <div className="mt-5 space-y-4">
            {task.answer.kind === 'multi' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {task.answer.fields.map((f, idx) => {
                  const fieldStatus =
                    state.lastCheck?.fieldResults && state.lastCheck.fieldResults[idx] !== undefined
                      ? state.lastCheck.fieldResults[idx]
                        ? 'correct'
                        : 'wrong'
                      : cardStatus;
                  return (
                    <MathAnswerField
                      key={`${task.id}-${idx}`}
                      ref={(el) => {
                        fieldRefs.current[idx] = el;
                      }}
                      label={`${f.label} =`}
                      value={inputs[idx] ?? ''}
                      onChange={(val) => setInputs((prev) => prev.map((p, i) => (i === idx ? val : p)))}
                      onEnter={handleSubmit}
                      onFocus={() => setActiveField(idx)}
                      status={fieldStatus}
                      disabled={locked}
                      autoFocus={idx === 0}
                    />
                  );
                })}
              </div>
            ) : (
              <MathAnswerField
                key={task.id}
                ref={(el) => {
                  fieldRefs.current[0] = el;
                }}
                label={task.answer.label}
                unit={task.answer.kind === 'value' ? task.answer.unit : undefined}
                value={inputs[0] ?? ''}
                onChange={(val) => setInputs([val])}
                onEnter={handleSubmit}
                onFocus={() => setActiveField(0)}
                status={cardStatus}
                disabled={locked}
                autoFocus
              />
            )}

            {task.answer.kind === 'set' && (
              <p className="text-center text-xs text-slate-500">
                Jeśli są dwa rozwiązania, oddziel je średnikiem (np. <code className="font-mono">2; -3</code>). Brak rozwiązań: kliknij{' '}
                <span className="font-semibold">∅</span>.
              </p>
            )}
            {task.answer.kind === 'interval' && (
              <p className="text-center text-xs text-slate-500">
                Przedział domknięty: użyj przycisków <span className="font-semibold">⟨</span> i <span className="font-semibold">⟩</span>, otwarty: <code className="font-mono">( )</code>, suma przedziałów: <span className="font-semibold">∪</span>.
              </p>
            )}

            {!locked && (
              <div className="space-y-2">
                <QuickInsertBar
                  onInsert={(latex) => fieldRefs.current[activeField]?.insert(latex)}
                  onToggleKeyboard={() => {
                    if (window.mathVirtualKeyboard.visible) window.mathVirtualKeyboard.hide();
                    else {
                      fieldRefs.current[activeField]?.focus();
                      window.mathVirtualKeyboard.show();
                    }
                  }}
                />
                {showCalculator && (
                  <div className="flex justify-center lg:hidden">
                    <button
                      type="button"
                      onClick={() => setShowCalcMobile((v) => !v)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-100"
                    >
                      🧮 {showCalcMobile ? 'Ukryj kalkulator' : 'Pokaż kalkulator'}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              {!locked ? (
                <>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="h-12 rounded-2xl bg-indigo-600 px-8 text-lg font-bold text-white shadow-md transition hover:bg-indigo-700 active:scale-[0.98]"
                  >
                    Sprawdź
                  </button>
                  <button
                    type="button"
                    onClick={handleReveal}
                    className="h-12 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Pokaż poprawną odpowiedź
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'NEXT' })}
                  className="h-12 rounded-2xl bg-emerald-600 px-8 text-lg font-bold text-white shadow-md transition hover:bg-emerald-700"
                >
                  {state.index + 1 >= state.tasks.length ? 'Zobacz podsumowanie →' : 'Następne zadanie →'}
                </button>
              )}
            </div>

            <FeedbackBanner
              phase={state.phase}
              solvedOnRetry={state.solvedOnRetry}
              message={state.lastCheck?.message}
              answer={task.answer}
              seed={seed}
            />
          </div>
        </main>

        {/* Interaktywny panel pomocniczy obok zadania (bryła 3D / układ współrzędnych / figura + kalkulator dla SŚ) */}
        {hasSidePanel && (
          <div className="mt-6 space-y-5 lg:sticky lg:top-6 lg:mt-0">
            {task.figure && (
              <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-lg">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                  {figureTitle}
                </h2>
                <Figure key={task.id} figure={task.figure} />
              </section>
            )}

            {showCalculator && (
              <div className={`${showCalcMobile ? 'block' : 'hidden'} lg:block`}>
                <Calculator
                  onUseResult={
                    locked
                      ? undefined
                      : (latex) => fieldRefs.current[activeField]?.insert(latex)
                  }
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

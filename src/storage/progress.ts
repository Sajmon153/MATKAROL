export const PROGRESS_KEY = 'matkarol.progress.v1';
export const RECENT_WINDOW = 20;

export interface TopicStats {
  attempts: number;
  correct: number;
  /** Ostatnie odpowiedzi (true = poprawna) – podstawa wskaźnika opanowania. */
  recent: boolean[];
  /** Najlepszy wynik serii (0–10). */
  bestSeries: number;
  seriesCompleted: number;
  stars: 0 | 1 | 2 | 3;
  lastPracticed: string;
}

export interface ProgressState {
  version: 1;
  topics: Record<string, TopicStats>;
  /** badgeId → data zdobycia (ISO). */
  badges: Record<string, string>;
  streak: { days: number; lastDate: string };
  totals: { answers: number; correct: number; series: number; perfectSeries: number };
}

export function emptyProgress(): ProgressState {
  return {
    version: 1,
    topics: {},
    badges: {},
    streak: { days: 0, lastDate: '' },
    totals: { answers: 0, correct: 0, series: 0, perfectSeries: 0 },
  };
}

export function emptyTopicStats(): TopicStats {
  return {
    attempts: 0,
    correct: 0,
    recent: [],
    bestSeries: 0,
    seriesCompleted: 0,
    stars: 0,
    lastPracticed: '',
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Walidacja kształtu danych (localStorage / import pliku). */
export function isValidProgress(data: unknown): data is ProgressState {
  if (!isObj(data) || data.version !== 1) return false;
  if (!isObj(data.topics) || !isObj(data.badges) || !isObj(data.streak) || !isObj(data.totals)) return false;
  return Object.values(data.topics).every(
    (t) => isObj(t) && typeof t.attempts === 'number' && typeof t.correct === 'number' && Array.isArray(t.recent),
  );
}

/** Uzupełnia brakujące pola (zgodność wstecz). */
export function migrate(data: ProgressState): ProgressState {
  const base = emptyProgress();
  const topics: Record<string, TopicStats> = {};
  for (const [id, t] of Object.entries(data.topics)) topics[id] = { ...emptyTopicStats(), ...t };
  return {
    ...base,
    ...data,
    topics,
    streak: { ...base.streak, ...data.streak },
    totals: { ...base.totals, ...data.totals },
  };
}

export function loadProgress(storage: Pick<Storage, 'getItem'> = localStorage): ProgressState {
  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const data: unknown = JSON.parse(raw);
    return isValidProgress(data) ? migrate(data) : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // brak miejsca / tryb prywatny – postęp zostaje w pamięci
  }
}

/** Opanowanie tematu 0–1 na podstawie ostatnich odpowiedzi. */
export function mastery(stats: TopicStats | undefined): number {
  if (!stats || stats.recent.length === 0) return 0;
  const correct = stats.recent.filter(Boolean).length;
  // przy małej liczbie odpowiedzi nie pokazujemy od razu 100%
  return correct / Math.max(stats.recent.length, 10);
}

export function starsForSeries(correct: number, total: number): 0 | 1 | 2 | 3 {
  const ratio = total === 0 ? 0 : correct / total;
  if (ratio === 1) return 3;
  if (ratio >= 0.8) return 2;
  if (ratio >= 0.6) return 1;
  return 0;
}

const today = (now: Date) => now.toISOString().slice(0, 10);

function updateStreak(streak: ProgressState['streak'], now: Date): ProgressState['streak'] {
  const d = today(now);
  if (streak.lastDate === d) return streak;
  const yesterday = today(new Date(now.getTime() - 86_400_000));
  return { days: streak.lastDate === yesterday ? streak.days + 1 : 1, lastDate: d };
}

/** Rejestruje pojedynczą odpowiedź (czysta funkcja). */
export function recordAnswer(state: ProgressState, topicId: string, correct: boolean, now = new Date()): ProgressState {
  const prev = state.topics[topicId] ?? emptyTopicStats();
  const stats: TopicStats = {
    ...prev,
    attempts: prev.attempts + 1,
    correct: prev.correct + (correct ? 1 : 0),
    recent: [...prev.recent, correct].slice(-RECENT_WINDOW),
    lastPracticed: now.toISOString(),
  };
  return {
    ...state,
    topics: { ...state.topics, [topicId]: stats },
    streak: updateStreak(state.streak, now),
    totals: {
      ...state.totals,
      answers: state.totals.answers + 1,
      correct: state.totals.correct + (correct ? 1 : 0),
    },
  };
}

/** Rejestruje ukończoną serię. */
export function recordSeries(state: ProgressState, topicId: string, correct: number, total: number): ProgressState {
  const prev = state.topics[topicId] ?? emptyTopicStats();
  const stars = starsForSeries(correct, total);
  const stats: TopicStats = {
    ...prev,
    bestSeries: Math.max(prev.bestSeries, correct),
    seriesCompleted: prev.seriesCompleted + 1,
    stars: Math.max(prev.stars, stars) as TopicStats['stars'],
  };
  return {
    ...state,
    topics: { ...state.topics, [topicId]: stats },
    totals: {
      ...state.totals,
      series: state.totals.series + 1,
      perfectSeries: state.totals.perfectSeries + (correct === total ? 1 : 0),
    },
  };
}

import type { ProgressState } from './progress';
import { mastery } from './progress';

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned(state: ProgressState): boolean;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'first-answer',
    title: 'Pierwszy krok',
    description: 'Udziel pierwszej poprawnej odpowiedzi.',
    icon: '👣',
    earned: (s) => s.totals.correct >= 1,
  },
  {
    id: 'first-series',
    title: 'Pierwsza seria',
    description: 'Ukończ pierwszą serię 10 zadań.',
    icon: '🏁',
    earned: (s) => s.totals.series >= 1,
  },
  {
    id: 'perfect-series',
    title: 'Bezbłędnie!',
    description: 'Ukończ serię bez żadnego błędu.',
    icon: '🌟',
    earned: (s) => s.totals.perfectSeries >= 1,
  },
  {
    id: 'hundred-correct',
    title: 'Setka',
    description: 'Zdobądź 100 poprawnych odpowiedzi.',
    icon: '💯',
    earned: (s) => s.totals.correct >= 100,
  },
  {
    id: 'streak-3',
    title: 'Trzy dni z rzędu',
    description: 'Ćwicz przez 3 dni z rzędu.',
    icon: '🔥',
    earned: (s) => s.streak.days >= 3,
  },
  {
    id: 'streak-7',
    title: 'Tydzień nauki',
    description: 'Ćwicz przez 7 dni z rzędu.',
    icon: '🏆',
    earned: (s) => s.streak.days >= 7,
  },
  {
    id: 'topic-master',
    title: 'Mistrz tematu',
    description: 'Opanuj dowolny temat w co najmniej 90%.',
    icon: '🥇',
    earned: (s) => Object.values(s.topics).some((t) => mastery(t) >= 0.9),
  },
  {
    id: 'explorer',
    title: 'Odkrywca',
    description: 'Ćwicz w co najmniej 3 różnych tematach.',
    icon: '🧭',
    earned: (s) => Object.values(s.topics).filter((t) => t.attempts > 0).length >= 3,
  },
];

/** Przyznaje nowe odznaki; zwraca nowy stan i listę świeżo zdobytych. */
export function awardBadges(state: ProgressState, now = new Date()): { state: ProgressState; newBadges: BadgeDef[] } {
  const newBadges = BADGES.filter((b) => !state.badges[b.id] && b.earned(state));
  if (newBadges.length === 0) return { state, newBadges };
  const badges = { ...state.badges };
  for (const b of newBadges) badges[b.id] = now.toISOString();
  return { state: { ...state, badges }, newBadges };
}

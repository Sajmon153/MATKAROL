import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { awardBadges, type BadgeDef } from '../storage/badges';
import {
  emptyProgress,
  loadProgress,
  recordAnswer as recordAnswerPure,
  recordSeries as recordSeriesPure,
  saveProgress,
  type ProgressState,
} from '../storage/progress';

interface ProgressContextValue {
  progress: ProgressState;
  recordAnswer(topicId: string, correct: boolean): void;
  recordSeries(topicId: string, correct: number, total: number): void;
  replaceProgress(state: ProgressState): void;
  resetProgress(): void;
  /** Odznaki zdobyte od ostatniego wyświetlenia. */
  newBadges: BadgeDef[];
  dismissBadges(): void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [newBadges, setNewBadges] = useState<BadgeDef[]>([]);

  useEffect(() => saveProgress(progress), [progress]);

  const apply = useCallback((fn: (s: ProgressState) => ProgressState) => {
    setProgress((prev) => {
      const { state, newBadges: fresh } = awardBadges(fn(prev));
      if (fresh.length) queueMicrotask(() => setNewBadges((b) => [...b, ...fresh]));
      return state;
    });
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      recordAnswer: (topicId, correct) => apply((s) => recordAnswerPure(s, topicId, correct)),
      recordSeries: (topicId, correct, total) => apply((s) => recordSeriesPure(s, topicId, correct, total)),
      replaceProgress: (state) => setProgress(state),
      resetProgress: () => setProgress(emptyProgress()),
      newBadges,
      dismissBadges: () => setNewBadges([]),
    }),
    [progress, newBadges, apply],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress musi być użyty wewnątrz <ProgressProvider>.');
  return ctx;
}

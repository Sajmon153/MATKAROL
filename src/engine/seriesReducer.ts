import type { CheckResult } from '../math/checkAnswer';
import type { GeneratedTask } from './types';

/**
 * Fazy pojedynczego zadania:
 * - answering: uczeń wpisuje odpowiedź,
 * - retry: pierwsza próba błędna – jeszcze jedna szansa,
 * - correct: odpowiedź poprawna,
 * - revealed: pokazane rozwiązanie krok po kroku (po 2. błędzie lub na życzenie).
 */
export type TaskPhase = 'answering' | 'retry' | 'correct' | 'revealed';
export type TaskOutcome = 'correct' | 'wrong' | null;

export interface SeriesState {
  tasks: GeneratedTask[];
  index: number;
  phase: TaskPhase;
  /** Wynik każdego zadania liczony z PIERWSZEJ próby. */
  outcomes: TaskOutcome[];
  /** Czy poprawna odpowiedź padła dopiero w drugiej próbie. */
  solvedOnRetry: boolean;
  lastCheck: CheckResult | null;
  finished: boolean;
}

export type SeriesAction =
  | { type: 'SUBMIT'; result: CheckResult }
  | { type: 'REVEAL' }
  | { type: 'NEXT' }
  | { type: 'RESTART'; tasks: GeneratedTask[] };

export function initSeries(tasks: GeneratedTask[]): SeriesState {
  return {
    tasks,
    index: 0,
    phase: 'answering',
    outcomes: tasks.map(() => null),
    solvedOnRetry: false,
    lastCheck: null,
    finished: false,
  };
}

const setOutcome = (outcomes: TaskOutcome[], i: number, o: TaskOutcome) =>
  outcomes.map((v, j) => (j === i && v === null ? o : v));

export function seriesReducer(state: SeriesState, action: SeriesAction): SeriesState {
  switch (action.type) {
    case 'SUBMIT': {
      if (state.phase !== 'answering' && state.phase !== 'retry') return state;
      const { result } = action;
      if (result.status === 'incomplete') return { ...state, lastCheck: result };
      if (result.status === 'correct') {
        return {
          ...state,
          phase: 'correct',
          lastCheck: result,
          solvedOnRetry: state.phase === 'retry',
          outcomes: setOutcome(state.outcomes, state.index, 'correct'),
        };
      }
      // błędna odpowiedź
      const outcomes = setOutcome(state.outcomes, state.index, 'wrong');
      if (state.phase === 'answering') return { ...state, phase: 'retry', lastCheck: result, outcomes };
      return { ...state, phase: 'revealed', lastCheck: result, outcomes };
    }
    case 'REVEAL': {
      if (state.phase === 'revealed') return state;
      // podejrzenie rozwiązania przed poprawną odpowiedzią = zadanie niezaliczone
      const outcomes = state.phase === 'correct' ? state.outcomes : setOutcome(state.outcomes, state.index, 'wrong');
      return { ...state, phase: 'revealed', outcomes };
    }
    case 'NEXT': {
      if (state.phase !== 'correct' && state.phase !== 'revealed') return state;
      if (state.index + 1 >= state.tasks.length) return { ...state, finished: true };
      return { ...state, index: state.index + 1, phase: 'answering', lastCheck: null, solvedOnRetry: false };
    }
    case 'RESTART':
      return initSeries(action.tasks);
  }
}

export const countOutcomes = (s: SeriesState) => ({
  correct: s.outcomes.filter((o) => o === 'correct').length,
  wrong: s.outcomes.filter((o) => o === 'wrong').length,
});

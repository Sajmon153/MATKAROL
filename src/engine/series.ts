import { generateTask } from './generate';
import { createRng, randomSeed } from './rng';
import type { GeneratedTask, TaskTemplate } from './types';

export const SERIES_LENGTH = 10;

/**
 * Buduje serię zadań z rosnącą trudnością: szablony sortujemy wg difficulty
 * i rozkładamy równomiernie na kolejne pozycje serii (np. 4 + 3 + 3).
 */
export function buildSeries(
  templates: TaskTemplate<any>[], // eslint-disable-line @typescript-eslint/no-explicit-any
  length = SERIES_LENGTH,
  seed = randomSeed(),
): GeneratedTask[] {
  if (templates.length === 0) return [];
  const rng = createRng(seed);
  const sorted = rng.shuffle(templates).sort((a, b) => a.difficulty - b.difficulty);
  const tasks: GeneratedTask[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < length; i++) {
    const template = sorted[Math.floor((i * sorted.length) / length)];
    let task = generateTask(template, rng.int(1, 2 ** 30));
    // unikamy identycznych wariantów w jednej serii
    for (let retry = 0; retry < 5 && seen.has(task.promptLatex + task.instruction); retry++) {
      task = generateTask(template, rng.int(1, 2 ** 30));
    }
    seen.add(task.promptLatex + task.instruction);
    tasks.push(task);
  }
  return tasks;
}

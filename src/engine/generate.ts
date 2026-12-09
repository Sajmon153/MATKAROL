import { createRng } from './rng';
import type { GeneratedTask, TaskTemplate } from './types';

const MAX_ATTEMPTS = 200;

/** Deterministycznie generuje wariant zadania dla danego ziarna. */
export function generateTask<P>(template: TaskTemplate<P>, seed: number): GeneratedTask {
  const rng = createRng(seed);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const params = template.generateParams(rng);
    if (!template.isValid(params)) continue;
    const content = template.build(params);
    return {
      ...content,
      id: `${template.id}:${seed}`,
      templateId: template.id,
      topicId: template.topicId,
      difficulty: template.difficulty,
    };
  }
  throw new Error(
    `Szablon ${template.id}: nie udało się wylosować poprawnych parametrów (seed ${seed}).`,
  );
}

/** Zwraca parametry, które generateTask użyłby dla danego ziarna (do testów). */
export function generateParams<P>(template: TaskTemplate<P>, seed: number): P {
  const rng = createRng(seed);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const params = template.generateParams(rng);
    if (template.isValid(params)) return params;
  }
  throw new Error(`Szablon ${template.id}: brak poprawnych parametrów (seed ${seed}).`);
}

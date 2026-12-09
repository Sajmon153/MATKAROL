import { describe, expect, it } from 'vitest';
import { findNode, topicsUnder } from '../src/data/curriculum';
import { ALL_TEMPLATES, getTemplatesForTopic } from '../src/data/templates';
import { generateParams, generateTask } from '../src/engine/generate';
import { buildSeries } from '../src/engine/series';
import { checkAnswer, expectedUserValues } from '../src/math/checkAnswer';

const BAD_TOKENS = /\b(NaN|Infinity|undefined|null)\b/;
const FORBIDDEN_LATEX = /\\(?:tan|cot|lg)\b/;

describe('Baza szablonów zadań (100 losowań na szablon)', () => {
  it('zawiera komplet 133 unikalnych szablonów zadań', () => {
    expect(ALL_TEMPLATES).toHaveLength(133);
    const ids = ALL_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ALL_TEMPLATES.length);
  });

  it('pokrywa 100% tematów Szkoły Podstawowej (E8) oraz Matury Podstawowej', () => {
    const spNode = findNode('sp')!;
    const maturaBasicNode = findNode('ss-p')!;
    for (const topic of [...topicsUnder(spNode), ...topicsUnder(maturaBasicNode)]) {
      expect(getTemplatesForTopic(topic.id).length, `Brak zadań dla tematu ${topic.id}`).toBeGreaterThan(0);
    }
  });

  it('buduje serie po 20 zadań dla zestawów pokazowych kl. 1 oraz arkuszy E8 i Matury Podstawowej', () => {
    for (const topicId of ['sp-kl1-dodawanie-20', 'ss-kl1-zestaw', 'sp-e8-arkusz', 'ss-p-matura-arkusz']) {
      const node = findNode(topicId);
      expect(node?.seriesLength).toBe(20);
      const series = buildSeries(getTemplatesForTopic(topicId), node!.seriesLength, 42);
      expect(series).toHaveLength(20);
    }
  });

  for (const template of ALL_TEMPLATES) {
    describe(`${template.id} (${template.title})`, () => {
      it('jest przypisany do istniejącego tematu w curriculum', () => {
        const node = findNode(template.topicId);
        expect(node?.kind).toBe('topic');
      });

      it('generuje 100 poprawnych, deterministycznych wariantów w polskiej notacji', () => {
        for (let seed = 1; seed <= 100; seed++) {
          const params = generateParams(template, seed);
          expect(template.isValid(params)).toBe(true);
          expect(template.verify(params)).toBe(true);

          const task = generateTask(template, seed);
          const taskAgain = generateTask(template, seed);
          expect(task).toEqual(taskAgain);

          // brak artefaktów typu NaN / Infinity / undefined oraz zakazanej niepolskiej notacji
          expect(task.instruction).not.toMatch(BAD_TOKENS);
          expect(task.instruction).not.toMatch(FORBIDDEN_LATEX);
          expect(task.promptLatex).not.toMatch(BAD_TOKENS);
          expect(task.promptLatex).not.toMatch(FORBIDDEN_LATEX);
          for (const step of task.steps) {
            expect(step.latex).not.toMatch(BAD_TOKENS);
            expect(step.latex).not.toMatch(FORBIDDEN_LATEX);
            if (step.comment) {
              expect(step.comment).not.toMatch(BAD_TOKENS);
              expect(step.comment).not.toMatch(FORBIDDEN_LATEX);
            }
          }

          // struktura kroków w stylu Szalonych Liczb
          expect(task.steps.length).toBeGreaterThanOrEqual(3);
          expect(task.steps.some((s) => s.kind === 'formula')).toBe(true);
          expect(task.steps[task.steps.length - 1].kind).toBe('result');

          // odpowiedź wzorcowa przechodzi walidację Compute Engine
          const expected = expectedUserValues(task.answer);
          const res = checkAnswer(task.answer, expected);
          expect(res.status).toBe('correct');
        }
      });
    });
  }
});

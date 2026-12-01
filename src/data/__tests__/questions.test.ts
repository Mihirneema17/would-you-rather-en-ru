import { describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_MAP } from '../categories';
import {
  CATEGORY_TOTAL_COUNTS,
  getQuestionById,
  inferCategoryFromQuestionId,
  loadAllQuestions,
  TOTAL_QUESTION_COUNT,
} from '../questions';

describe('bilingual question bank integrity', () => {
  it('contains all 25,088 questions across every declared category', async () => {
    const allQuestions = await loadAllQuestions();
    expect(allQuestions).toHaveLength(TOTAL_QUESTION_COUNT);
    expect(allQuestions.length).toBeGreaterThanOrEqual(25000);

    for (const category of CATEGORIES) {
      const count = allQuestions.filter(
        (q) => q.category === category.id
      ).length;
      expect(count).toBe(CATEGORY_TOTAL_COUNTS[category.id]);
      expect(count).toBeGreaterThanOrEqual(5000);
    }
  });

  it('has unique IDs, valid categories, non-empty EN & RU strings, and positive seed counts', async () => {
    const allQuestions = await loadAllQuestions();
    const seenIds = new Set<string>();
    const seenPairs = new Set<string>();

    for (const q of allQuestions) {
      expect(seenIds.has(q.id)).toBe(false);
      seenIds.add(q.id);
      expect(inferCategoryFromQuestionId(q.id)).toBe(q.category);
      expect(getQuestionById(q.id)).toBeDefined();

      expect(CATEGORY_MAP[q.category]).toBeDefined();
      expect(q.optionA.en.trim().length).toBeGreaterThan(4);
      expect(q.optionA.ru.trim().length).toBeGreaterThan(4);
      expect(q.optionB.en.trim().length).toBeGreaterThan(4);
      expect(q.optionB.ru.trim().length).toBeGreaterThan(4);

      if (q.prompt) {
        expect(q.prompt.en.trim().length).toBeGreaterThan(5);
        expect(q.prompt.ru.trim().length).toBeGreaterThan(5);
        expect(/[а-яА-ЯёЁ]/.test(q.prompt.ru)).toBe(true);
      }

      expect(q.optionA.en).not.toBe(q.optionB.en);
      expect(q.optionA.ru).not.toBe(q.optionB.ru);

      // Ensure Russian fields actually contain Cyrillic characters
      expect(/[а-яА-ЯёЁ]/.test(q.optionA.ru)).toBe(true);
      expect(/[а-яА-ЯёЁ]/.test(q.optionB.ru)).toBe(true);

      const pairKey = `${q.category}|${q.prompt?.en ?? ''}|${q.optionA.en.toLowerCase()}|${q.optionB.en.toLowerCase()}`;
      expect(seenPairs.has(pairKey)).toBe(false);
      seenPairs.add(pairKey);

      expect(Number.isInteger(q.seedVotesA)).toBe(true);
      expect(Number.isInteger(q.seedVotesB)).toBe(true);
      expect(q.seedVotesA).toBeGreaterThan(0);
      expect(q.seedVotesB).toBeGreaterThan(0);
    }
  });
});

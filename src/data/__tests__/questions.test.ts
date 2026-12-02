import { describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_MAP } from '../categories';
import {
  CATEGORY_TOTAL_COUNTS,
  getQuestionById,
  inferCategoryFromQuestionId,
  loadAllQuestions,
  TOTAL_QUESTION_COUNT,
} from '../questions';

const BANNED_PHRASING_RE =
  /near-spiritual|rare craft|timeless masterpiece|pure ecstasy|tantric|sacred art form|unshakable inner peace|fiercest storms|gilded cage|always never|fluent in fluent|духовного совершенства|бессмертный шедевр|чистого экстаза|незыблемый внутренний покой|кулинарный шедевр|благородством, как к королевским/i;

describe('bilingual question bank integrity', () => {
  it('contains all compiled and starter questions across all 7 categories', async () => {
    const allQuestions = await loadAllQuestions();
    expect(CATEGORIES).toHaveLength(7);
    expect(allQuestions).toHaveLength(TOTAL_QUESTION_COUNT);
    expect(allQuestions.length).toBeGreaterThanOrEqual(40000);

    for (const category of CATEGORIES) {
      const count = allQuestions.filter(
        (q) => q.category === category.id
      ).length;
      expect(count).toBe(CATEGORY_TOTAL_COUNTS[category.id]);
      expect(count).toBeGreaterThanOrEqual(3000);
    }
  });

  it('has unique IDs, valid categories, plain EN & RU text, no difficulty field, and positive seed counts', async () => {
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
      expect('difficulty' in q).toBe(false);

      expect(BANNED_PHRASING_RE.test(q.optionA.en)).toBe(false);
      expect(BANNED_PHRASING_RE.test(q.optionA.ru)).toBe(false);
      expect(BANNED_PHRASING_RE.test(q.optionB.en)).toBe(false);
      expect(BANNED_PHRASING_RE.test(q.optionB.ru)).toBe(false);

      const pairKey = `${q.category}|${q.prompt?.en ?? ''}|${q.optionA.en.toLowerCase()}|${q.optionB.en.toLowerCase()}`;
      expect(seenPairs.has(pairKey)).toBe(false);
      seenPairs.add(pairKey);

      expect(Number.isInteger(q.seedVotesA)).toBe(true);
      expect(Number.isInteger(q.seedVotesB)).toBe(true);
      expect(q.seedVotesA).toBeGreaterThan(0);
      expect(q.seedVotesB).toBeGreaterThan(0);
    }
  }, 30_000);

  it('includes hydrated expansion questions across every category', async () => {
    const allQuestions = await loadAllQuestions();

    for (const category of CATEGORIES) {
      const expCount = allQuestions.filter(
        (q) => q.category === category.id && q.id.startsWith(`${category.id}-exp-`)
      ).length;
      expect(expCount).toBeGreaterThanOrEqual(1500);

      const firstExp = getQuestionById(`${category.id}-exp-0001`);
      expect(firstExp).not.toBeNull();
      expect(firstExp?.category).toBe(category.id);
    }
  });
});

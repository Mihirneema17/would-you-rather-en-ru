import { describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_MAP } from '../categories';
import { ALL_QUESTIONS } from '../questions';

describe('bilingual question bank integrity', () => {
  it('contains questions across every declared category', () => {
    expect(ALL_QUESTIONS.length).toBeGreaterThanOrEqual(75);
    for (const category of CATEGORIES) {
      const count = ALL_QUESTIONS.filter(
        (q) => q.category === category.id
      ).length;
      expect(count).toBeGreaterThanOrEqual(15);
    }
  });

  it('has unique IDs, valid categories, non-empty EN & RU strings, and positive seed counts', () => {
    const seenIds = new Set<string>();

    for (const q of ALL_QUESTIONS) {
      expect(seenIds.has(q.id)).toBe(false);
      seenIds.add(q.id);

      expect(CATEGORY_MAP[q.category]).toBeDefined();
      expect(q.optionA.en.trim().length).toBeGreaterThan(5);
      expect(q.optionA.ru.trim().length).toBeGreaterThan(5);
      expect(q.optionB.en.trim().length).toBeGreaterThan(5);
      expect(q.optionB.ru.trim().length).toBeGreaterThan(5);

      expect(q.optionA.en).not.toBe(q.optionB.en);
      expect(q.optionA.ru).not.toBe(q.optionB.ru);

      // Ensure Russian fields actually contain Cyrillic characters
      expect(/[а-яА-ЯёЁ]/.test(q.optionA.ru)).toBe(true);
      expect(/[а-яА-ЯёЁ]/.test(q.optionB.ru)).toBe(true);

      expect(Number.isInteger(q.seedVotesA)).toBe(true);
      expect(Number.isInteger(q.seedVotesB)).toBe(true);
      expect(q.seedVotesA).toBeGreaterThan(0);
      expect(q.seedVotesB).toBeGreaterThan(0);
    }
  });
});

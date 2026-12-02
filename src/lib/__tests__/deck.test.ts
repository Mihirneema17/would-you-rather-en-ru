import { describe, expect, it } from 'vitest';
import { loadQuestionsForCategories } from '../../data/questions';
import { buildUnansweredQueue, getEligibleQuestions, shuffleIds } from '../deck';

describe('deck filtering and shuffling', () => {
  it('always excludes spicy questions when spicyUnlocked is false', async () => {
    const pool = await loadQuestionsForCategories(['classic', 'spicy']);
    const eligible = getEligibleQuestions(pool, ['classic', 'spicy'], false);
    expect(eligible.length).toBeGreaterThan(0);
    expect(eligible.some((q) => q.category === 'spicy')).toBe(false);
    expect(eligible.every((q) => q.category === 'classic')).toBe(true);
  });

  it('includes spicy questions when spicyUnlocked is true', async () => {
    const pool = await loadQuestionsForCategories(['spicy']);
    const eligible = getEligibleQuestions(pool, ['spicy'], true);
    expect(eligible.length).toBeGreaterThanOrEqual(5000);
    expect(eligible.every((q) => q.category === 'spicy')).toBe(true);
  });

  it('loads and filters public humor and food categories without unlocking 18+', async () => {
    const pool = await loadQuestionsForCategories(['humor', 'food']);
    const eligible = getEligibleQuestions(pool, ['humor', 'food'], false);
    expect(eligible.some((q) => q.category === 'humor')).toBe(true);
    expect(eligible.some((q) => q.category === 'food')).toBe(true);
    expect(eligible.every((q) => q.category === 'humor' || q.category === 'food')).toBe(true);
  });

  it('excludes already answered questions from unanswered queue', async () => {
    const pool = await loadQuestionsForCategories(['classic']);
    const sample = pool.slice(0, 4);
    const queue = buildUnansweredQueue(
      sample,
      { [sample[0].id]: 'A', [sample[2].id]: 'B' },
      () => 0.5
    );
    expect(queue).toHaveLength(2);
    expect(queue).not.toContain(sample[0].id);
    expect(queue).not.toContain(sample[2].id);
  });

  it('shuffles without mutating input array', () => {
    const original = ['a', 'b', 'c', 'd'];
    const shuffled = shuffleIds(original, () => 0.25);
    expect(original).toEqual(['a', 'b', 'c', 'd']);
    expect([...shuffled].sort()).toEqual(['a', 'b', 'c', 'd']);
  });
});

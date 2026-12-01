import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS } from '../../data/questions';
import { buildUnansweredQueue, getEligibleQuestions, shuffleIds } from '../deck';

describe('deck filtering and shuffling', () => {
  it('always excludes spicy questions when spicyUnlocked is false', () => {
    const eligible = getEligibleQuestions(
      ALL_QUESTIONS,
      ['classic', 'spicy'],
      false
    );
    expect(eligible.length).toBeGreaterThan(0);
    expect(eligible.some((q) => q.category === 'spicy')).toBe(false);
    expect(eligible.every((q) => q.category === 'classic')).toBe(true);
  });

  it('includes spicy questions when spicyUnlocked is true', () => {
    const eligible = getEligibleQuestions(ALL_QUESTIONS, ['spicy'], true);
    expect(eligible.length).toBeGreaterThan(0);
    expect(eligible.every((q) => q.category === 'spicy')).toBe(true);
  });

  it('excludes already answered questions from unanswered queue', () => {
    const sample = ALL_QUESTIONS.slice(0, 4);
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

import { describe, expect, it } from 'vitest';
import { computeVoteStats } from '../percentages';

describe('computeVoteStats', () => {
  it('adds the player vote and guarantees percentA + percentB === 100', () => {
    const resultA = computeVoteStats({ seedVotesA: 500, seedVotesB: 500 }, 'A');
    expect(resultA.percentA + resultA.percentB).toBe(100);
    expect(resultA.totalVotes).toBe(1001);
    expect(resultA.percentA).toBe(50);
    expect(resultA.verdict).toBe('split');

    const resultOdd = computeVoteStats({ seedVotesA: 1, seedVotesB: 2 }, 'A');
    expect(resultOdd.percentA).toBe(50);
    expect(resultOdd.percentB).toBe(50);
  });

  it('classifies majority, split, and minority outcomes accurately', () => {
    const majority = computeVoteStats({ seedVotesA: 800, seedVotesB: 200 }, 'A');
    expect(majority.pickedPercent).toBe(80);
    expect(majority.verdict).toBe('majority');

    const minority = computeVoteStats({ seedVotesA: 800, seedVotesB: 200 }, 'B');
    expect(minority.pickedPercent).toBe(20);
    expect(minority.verdict).toBe('minority');

    const split = computeVoteStats({ seedVotesA: 510, seedVotesB: 490 }, 'A');
    expect(split.verdict).toBe('split');
  });

  it('handles zero-vote edge cases gracefully', () => {
    const zeroed = computeVoteStats({ seedVotesA: 0, seedVotesB: 0 }, 'B');
    expect(zeroed.totalVotes).toBe(1);
    expect(zeroed.percentA).toBe(0);
    expect(zeroed.percentB).toBe(100);
  });
});

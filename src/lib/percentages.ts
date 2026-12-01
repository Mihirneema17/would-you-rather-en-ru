import type {
  PercentageResult,
  Question,
  VoteChoice,
  VoteVerdict,
} from '../types/game';

/**
 * Computes rounded post-vote percentages from pre-seeded community counts
 * combined with the player's local vote, guaranteeing percentA + percentB === 100.
 */
export function computeVoteStats(
  question: Pick<Question, 'seedVotesA' | 'seedVotesB'>,
  userChoice: VoteChoice
): PercentageResult {
  const safeSeedA = Math.max(0, Math.floor(question.seedVotesA));
  const safeSeedB = Math.max(0, Math.floor(question.seedVotesB));
  const countA = safeSeedA + (userChoice === 'A' ? 1 : 0);
  const countB = safeSeedB + (userChoice === 'B' ? 1 : 0);
  const totalVotes = countA + countB;

  if (totalVotes <= 0) {
    return {
      percentA: 50,
      percentB: 50,
      totalVotes: 0,
      pickedPercent: 50,
      verdict: 'split',
    };
  }

  const percentA = Math.round((countA / totalVotes) * 100);
  const percentB = 100 - percentA;
  const pickedPercent = userChoice === 'A' ? percentA : percentB;
  const verdict = classifyVerdict(pickedPercent);

  return {
    percentA,
    percentB,
    totalVotes,
    pickedPercent,
    verdict,
  };
}

function classifyVerdict(pickedPercent: number): VoteVerdict {
  if (pickedPercent >= 56) return 'majority';
  if (pickedPercent <= 44) return 'minority';
  return 'split';
}

export function formatVoteCount(count: number): string {
  return new Intl.NumberFormat('en-US').format(count);
}

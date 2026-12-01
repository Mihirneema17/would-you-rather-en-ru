import type { CategoryId, Question, VoteChoice } from '../types/game';

/**
 * Returns questions matching selected categories while enforcing the 18+ Spicy lock.
 */
export function getEligibleQuestions(
  questions: Question[],
  selectedCategories: CategoryId[],
  spicyUnlocked: boolean
): Question[] {
  const activeSet = new Set(
    selectedCategories.filter((cat) => spicyUnlocked || cat !== 'spicy')
  );
  if (activeSet.size === 0) return [];
  return questions.filter((question) => activeSet.has(question.category));
}

/**
 * Non-mutating Fisher-Yates shuffle.
 */
export function shuffleIds(
  ids: readonly string[],
  rng: () => number = Math.random
): string[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/**
 * Builds a shuffled queue of unanswered eligible question IDs.
 */
export function buildUnansweredQueue(
  eligibleQuestions: Question[],
  votes: Record<string, VoteChoice>,
  rng: () => number = Math.random
): string[] {
  const unansweredIds = eligibleQuestions
    .filter((question) => votes[question.id] === undefined)
    .map((question) => question.id);

  return shuffleIds(unansweredIds, rng);
}

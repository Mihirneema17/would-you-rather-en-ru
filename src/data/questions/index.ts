import type { CategoryId, Question } from '../../types/game';
import type { CompactQuestionPack, CompactQuestionTuple } from '../../types/packs';
import { CATEGORY_TOTAL_COUNTS, PACK_IMPORTED_COUNTS } from '../packs/meta';
import { ABSURD_QUESTIONS } from './absurd';
import { CLASSIC_QUESTIONS } from './classic';
import { COUPLES_QUESTIONS } from './couples';
import { DEEP_QUESTIONS } from './deep';
import { FOOD_QUESTIONS } from './food';
import { HUMOR_QUESTIONS } from './humor';
import { SPICY_QUESTIONS } from './spicy';

export { CATEGORY_TOTAL_COUNTS, PACK_IMPORTED_COUNTS };

export const EXISTING_BY_CATEGORY: Record<CategoryId, Question[]> = {
  classic: CLASSIC_QUESTIONS,
  deep: DEEP_QUESTIONS,
  absurd: ABSURD_QUESTIONS,
  couples: COUPLES_QUESTIONS,
  humor: HUMOR_QUESTIONS,
  food: FOOD_QUESTIONS,
  spicy: SPICY_QUESTIONS,
};

export const EXISTING_QUESTIONS: Question[] = [
  ...CLASSIC_QUESTIONS,
  ...DEEP_QUESTIONS,
  ...ABSURD_QUESTIONS,
  ...COUPLES_QUESTIONS,
  ...HUMOR_QUESTIONS,
  ...FOOD_QUESTIONS,
  ...SPICY_QUESTIONS,
];

export const EXISTING_QUESTIONS_BY_ID: Record<string, Question> =
  Object.fromEntries(EXISTING_QUESTIONS.map((q) => [q.id, q]));

export const TOTAL_QUESTION_COUNT = Object.values(CATEGORY_TOTAL_COUNTS).reduce(
  (sum, count) => sum + count,
  0
);

export const PUBLIC_QUESTION_COUNT =
  TOTAL_QUESTION_COUNT - CATEGORY_TOTAL_COUNTS.spicy;

const ID_CATEGORY_RE =
  /^(classic|deep|absurd|couples|humor|food|spicy)-(?:\d{2}|wyr-\d{4})$/;

const loadedByCategory: Partial<Record<CategoryId, Question[]>> = {};
const inflightLoads: Partial<Record<CategoryId, Promise<Question[]>>> = {};
const loadedById: Record<string, Question> = { ...EXISTING_QUESTIONS_BY_ID };

/**
 * Infers a question's category directly from its canonical ID prefix.
 */
export function inferCategoryFromQuestionId(id: string): CategoryId | null {
  const match = ID_CATEGORY_RE.exec(id);
  return match ? (match[1] as CategoryId) : null;
}

/**
 * Hydrates a compact indexed pack into full Question objects and merges existing category entries.
 */
export function hydrateCategoryPack(
  category: CategoryId,
  pack: CompactQuestionPack
): Question[] {
  const base = EXISTING_BY_CATEGORY[category];
  const hydrated = new Array<Question>(base.length + pack.items.length);

  for (let i = 0; i < base.length; i++) {
    hydrated[i] = base[i];
  }

  for (let i = 0; i < pack.items.length; i++) {
    const [id, idxA, idxB, seedVotesA, seedVotesB, promptIdx] =
      pack.items[i] as CompactQuestionTuple;
    const question: Question = {
      id,
      category,
      ...(promptIdx >= 0 ? { prompt: pack.prompts[promptIdx] } : {}),
      optionA: pack.phrases[idxA],
      optionB: pack.phrases[idxB],
      seedVotesA,
      seedVotesB,
    };
    hydrated[base.length + i] = question;
    loadedById[id] = question;
  }

  loadedByCategory[category] = hydrated;
  return hydrated;
}

async function importRawPack(category: CategoryId): Promise<CompactQuestionPack> {
  switch (category) {
    case 'classic':
      return (await import('../packs/classic.json')).default;
    case 'deep':
      return (await import('../packs/deep.json')).default;
    case 'absurd':
      return (await import('../packs/absurd.json')).default;
    case 'couples':
      return (await import('../packs/couples.json')).default;
    case 'humor':
      return (await import('../packs/humor.json')).default;
    case 'food':
      return (await import('../packs/food.json')).default;
    case 'spicy':
      return (await import('../packs/spicy.json')).default;
  }
}

export function isCategoryLoaded(category: CategoryId): boolean {
  return loadedByCategory[category] !== undefined;
}

export function getLoadedCategoryQuestions(
  category: CategoryId
): Question[] | null {
  return loadedByCategory[category] ?? null;
}

export function getLoadedQuestionsForCategories(
  categories: readonly CategoryId[],
  spicyUnlocked: boolean
): Question[] {
  const seen = new Set<CategoryId>();
  const result: Question[] = [];
  for (const cat of categories) {
    if (!spicyUnlocked && cat === 'spicy') continue;
    if (seen.has(cat)) continue;
    seen.add(cat);
    const list = loadedByCategory[cat];
    if (list) {
      result.push(...list);
    }
  }
  return result;
}

export function getQuestionById(id: string): Question | null {
  return loadedById[id] ?? null;
}

/**
 * Lazily imports and caches the full question pack for a category.
 */
export async function loadCategoryQuestions(
  category: CategoryId
): Promise<Question[]> {
  const cached = loadedByCategory[category];
  if (cached) return cached;

  const inflight = inflightLoads[category];
  if (inflight) return inflight;

  const promise = importRawPack(category)
    .then((pack) => hydrateCategoryPack(category, pack))
    .finally(() => {
      delete inflightLoads[category];
    });

  inflightLoads[category] = promise;
  return promise;
}

/**
 * Loads one or more categories concurrently, deduplicating requests.
 */
export async function loadQuestionsForCategories(
  categories: readonly CategoryId[]
): Promise<Question[]> {
  const unique = Array.from(new Set(categories));
  const lists = await Promise.all(unique.map(loadCategoryQuestions));
  return lists.flat();
}

export async function loadAllQuestions(): Promise<Question[]> {
  return loadQuestionsForCategories([
    'classic',
    'deep',
    'absurd',
    'couples',
    'humor',
    'food',
    'spicy',
  ]);
}

import type { CategoryId } from '../types/game';

/**
 * Canonical question ID pattern shared between deck hydration and storage sanitization.
 * Supports starter IDs (<cat>-01..999), legacy packs (<cat>-wyr-0001..9999),
 * and expansion packs (<cat>-exp-0001..99999).
 */
export const QUESTION_ID_CAPTURE_RE =
  /^(classic|deep|absurd|couples|humor|food|spicy)-(?:\d{2,3}|(?:wyr-\d{4}|exp-\d{4,5}))$/;

export function inferCategoryFromQuestionId(id: string): CategoryId | null {
  const match = QUESTION_ID_CAPTURE_RE.exec(id);
  return match ? (match[1] as CategoryId) : null;
}

export function isValidQuestionId(id: string): boolean {
  return QUESTION_ID_CAPTURE_RE.test(id);
}

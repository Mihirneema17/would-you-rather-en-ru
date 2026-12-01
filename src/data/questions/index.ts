import type { Question } from '../../types/game';
import { ABSURD_QUESTIONS } from './absurd';
import { CLASSIC_QUESTIONS } from './classic';
import { COUPLES_QUESTIONS } from './couples';
import { DEEP_QUESTIONS } from './deep';
import { SPICY_QUESTIONS } from './spicy';

export const ALL_QUESTIONS: Question[] = [
  ...CLASSIC_QUESTIONS,
  ...DEEP_QUESTIONS,
  ...ABSURD_QUESTIONS,
  ...COUPLES_QUESTIONS,
  ...SPICY_QUESTIONS,
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((question) => [question.id, question])
);

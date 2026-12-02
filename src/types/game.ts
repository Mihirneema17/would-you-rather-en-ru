export type LanguageCode = 'en' | 'ru';

export type ThemeMode = 'dark' | 'light';

export type AppScreen = 'home' | 'play';

export interface BilingualText {
  en: string;
  ru: string;
}

export type CategoryId =
  | 'classic'
  | 'deep'
  | 'absurd'
  | 'couples'
  | 'humor'
  | 'food'
  | 'spicy';

export interface CategoryMeta {
  id: CategoryId;
  emoji: string;
  label: BilingualText;
  description: BilingualText;
  accentClass: string;
  pillActiveClass: string;
  cardGradientClass: string;
  cardGlowClass: string;
  progressBarClass: string;
  isAdult?: boolean;
}

export interface Question {
  id: string;
  category: CategoryId;
  prompt?: BilingualText;
  optionA: BilingualText;
  optionB: BilingualText;
  seedVotesA: number;
  seedVotesB: number;
}

export type VoteChoice = 'A' | 'B';

export type VoteVerdict = 'majority' | 'split' | 'minority';

export interface PercentageResult {
  percentA: number;
  percentB: number;
  totalVotes: number;
  pickedPercent: number;
  verdict: VoteVerdict;
}

export interface UserState {
  version: number;
  topLanguage: LanguageCode;
  theme: ThemeMode;
  fontScale: number;
  selectedCategories: CategoryId[];
  spicyUnlocked: boolean;
  soundEnabled: boolean;
  votes: Record<string, VoteChoice>;
  favorites: string[];
  installBannerDismissedAt: number | null;
}

import type { CategoryId, CategoryMeta } from '../types/game';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'classic',
    emoji: '✨',
    label: { en: 'Classic', ru: 'Классика' },
    description: {
      en: 'Everyday dilemmas and fun life tradeoffs',
      ru: 'Жизненные дилеммы и забавные ситуации',
    },
    accentClass:
      'text-sky-700 border-sky-300 bg-sky-100/80 dark:text-sky-300 dark:border-sky-400/35 dark:bg-sky-500/15',
    pillActiveClass:
      'bg-sky-100 text-sky-900 border-sky-400 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/60 shadow-[0_0_16px_rgba(56,189,248,0.18)]',
    cardGradientClass:
      'from-sky-50 via-indigo-50/75 to-white border-sky-200/90 hover:border-sky-400 dark:from-sky-500/22 dark:via-indigo-500/12 dark:to-slate-900/90 dark:border-sky-400/25 dark:hover:border-sky-400/55',
    cardGlowClass: 'bg-sky-400/20',
    progressBarClass: 'from-sky-500 to-indigo-500 dark:from-sky-400 dark:to-indigo-400',
  },
  {
    id: 'deep',
    emoji: '🧠',
    label: { en: 'Deep', ru: 'Глубокое' },
    description: {
      en: 'Philosophy, values, memory, and time',
      ru: 'Философия, ценности, память и время',
    },
    accentClass:
      'text-violet-700 border-violet-300 bg-violet-100/80 dark:text-violet-300 dark:border-violet-400/35 dark:bg-violet-500/15',
    pillActiveClass:
      'bg-violet-100 text-violet-900 border-violet-400 dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-400/60 shadow-[0_0_16px_rgba(167,139,250,0.18)]',
    cardGradientClass:
      'from-violet-50 via-fuchsia-50/70 to-white border-violet-200/90 hover:border-violet-400 dark:from-violet-500/24 dark:via-fuchsia-500/10 dark:to-slate-900/90 dark:border-violet-400/25 dark:hover:border-violet-400/55',
    cardGlowClass: 'bg-violet-400/20',
    progressBarClass: 'from-violet-500 to-fuchsia-500 dark:from-violet-400 dark:to-fuchsia-400',
  },
  {
    id: 'absurd',
    emoji: '🤪',
    label: { en: 'Absurd', ru: 'Абсурд' },
    description: {
      en: 'Chaotic, weird, and hilarious hypotheticals',
      ru: 'Странные, смешные и хаотичные сценарии',
    },
    accentClass:
      'text-amber-800 border-amber-300 bg-amber-100/80 dark:text-amber-300 dark:border-amber-400/35 dark:bg-amber-500/15',
    pillActiveClass:
      'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/60 shadow-[0_0_16px_rgba(251,191,36,0.18)]',
    cardGradientClass:
      'from-amber-50 via-orange-50/75 to-white border-amber-200/90 hover:border-amber-400 dark:from-amber-500/22 dark:via-orange-500/10 dark:to-slate-900/90 dark:border-amber-400/25 dark:hover:border-amber-400/55',
    cardGlowClass: 'bg-amber-400/20',
    progressBarClass: 'from-amber-500 to-orange-500 dark:from-amber-400 dark:to-orange-400',
  },
  {
    id: 'couples',
    emoji: '❤️',
    label: { en: 'Couples', ru: 'Для пар' },
    description: {
      en: 'Dating, trust, habits, and love',
      ru: 'Отношения, доверие, привычки и любовь',
    },
    accentClass:
      'text-pink-700 border-pink-300 bg-pink-100/80 dark:text-pink-300 dark:border-pink-400/35 dark:bg-pink-500/15',
    pillActiveClass:
      'bg-pink-100 text-pink-900 border-pink-400 dark:bg-pink-500/20 dark:text-pink-200 dark:border-pink-400/60 shadow-[0_0_16px_rgba(244,114,182,0.18)]',
    cardGradientClass:
      'from-pink-50 via-rose-50/75 to-white border-pink-200/90 hover:border-pink-400 dark:from-pink-500/22 dark:via-rose-500/10 dark:to-slate-900/90 dark:border-pink-400/25 dark:hover:border-pink-400/55',
    cardGlowClass: 'bg-pink-400/20',
    progressBarClass: 'from-pink-500 to-rose-500 dark:from-pink-400 dark:to-rose-400',
  },
  {
    id: 'spicy',
    emoji: '🌶️',
    label: { en: 'Spicy 18+', ru: 'Острое 18+' },
    description: {
      en: 'Bold, flirty, and daring adult questions',
      ru: 'Смелые, пикантные и откровенные вопросы 18+',
    },
    accentClass:
      'text-rose-700 border-rose-300 bg-rose-100/85 dark:text-rose-300 dark:border-rose-500/40 dark:bg-rose-500/20',
    pillActiveClass:
      'bg-rose-100 text-rose-900 border-rose-400 dark:bg-rose-500/25 dark:text-rose-100 dark:border-rose-400/70 shadow-[0_0_18px_rgba(244,63,94,0.25)]',
    cardGradientClass:
      'from-rose-50 via-orange-50/75 to-white border-rose-200/90 hover:border-rose-400 dark:from-rose-600/26 dark:via-orange-600/12 dark:to-slate-900/92 dark:border-rose-500/30 dark:hover:border-rose-400/65',
    cardGlowClass: 'bg-rose-500/25',
    progressBarClass: 'from-rose-500 to-orange-500 dark:to-orange-400',
    isAdult: true,
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category])
) as Record<CategoryId, CategoryMeta>;

export const DEFAULT_PUBLIC_CATEGORIES: CategoryId[] = [
  'classic',
  'deep',
  'absurd',
  'couples',
];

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
    accentClass: 'text-sky-300 border-sky-400/35 bg-sky-500/15',
    pillActiveClass:
      'bg-sky-500/20 text-sky-200 border-sky-400/60 shadow-[0_0_16px_rgba(56,189,248,0.18)]',
    cardGradientClass:
      'from-sky-500/22 via-indigo-500/12 to-slate-900/90 border-sky-400/25 hover:border-sky-400/55',
    cardGlowClass: 'bg-sky-400/20',
    progressBarClass: 'from-sky-400 to-indigo-400',
  },
  {
    id: 'deep',
    emoji: '🧠',
    label: { en: 'Deep', ru: 'Глубокое' },
    description: {
      en: 'Philosophy, values, memory, and time',
      ru: 'Философия, ценности, память и время',
    },
    accentClass: 'text-violet-300 border-violet-400/35 bg-violet-500/15',
    pillActiveClass:
      'bg-violet-500/20 text-violet-200 border-violet-400/60 shadow-[0_0_16px_rgba(167,139,250,0.18)]',
    cardGradientClass:
      'from-violet-500/24 via-fuchsia-500/10 to-slate-900/90 border-violet-400/25 hover:border-violet-400/55',
    cardGlowClass: 'bg-violet-400/20',
    progressBarClass: 'from-violet-400 to-fuchsia-400',
  },
  {
    id: 'absurd',
    emoji: '🤪',
    label: { en: 'Absurd', ru: 'Абсурд' },
    description: {
      en: 'Chaotic, weird, and hilarious hypotheticals',
      ru: 'Странные, смешные и хаотичные сценарии',
    },
    accentClass: 'text-amber-300 border-amber-400/35 bg-amber-500/15',
    pillActiveClass:
      'bg-amber-500/20 text-amber-200 border-amber-400/60 shadow-[0_0_16px_rgba(251,191,36,0.18)]',
    cardGradientClass:
      'from-amber-500/22 via-orange-500/10 to-slate-900/90 border-amber-400/25 hover:border-amber-400/55',
    cardGlowClass: 'bg-amber-400/20',
    progressBarClass: 'from-amber-400 to-orange-400',
  },
  {
    id: 'couples',
    emoji: '❤️',
    label: { en: 'Couples', ru: 'Для пар' },
    description: {
      en: 'Dating, trust, habits, and love',
      ru: 'Отношения, доверие, привычки и любовь',
    },
    accentClass: 'text-pink-300 border-pink-400/35 bg-pink-500/15',
    pillActiveClass:
      'bg-pink-500/20 text-pink-200 border-pink-400/60 shadow-[0_0_16px_rgba(244,114,182,0.18)]',
    cardGradientClass:
      'from-pink-500/22 via-rose-500/10 to-slate-900/90 border-pink-400/25 hover:border-pink-400/55',
    cardGlowClass: 'bg-pink-400/20',
    progressBarClass: 'from-pink-400 to-rose-400',
  },
  {
    id: 'spicy',
    emoji: '🌶️',
    label: { en: 'Spicy 18+', ru: 'Острое 18+' },
    description: {
      en: 'Bold, flirty, and daring adult questions',
      ru: 'Смелые, пикантные и откровенные вопросы 18+',
    },
    accentClass: 'text-rose-300 border-rose-500/40 bg-rose-500/20',
    pillActiveClass:
      'bg-rose-500/25 text-rose-100 border-rose-400/70 shadow-[0_0_18px_rgba(244,63,94,0.25)]',
    cardGradientClass:
      'from-rose-600/26 via-orange-600/12 to-slate-900/92 border-rose-500/30 hover:border-rose-400/65',
    cardGlowClass: 'bg-rose-500/25',
    progressBarClass: 'from-rose-500 to-orange-400',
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

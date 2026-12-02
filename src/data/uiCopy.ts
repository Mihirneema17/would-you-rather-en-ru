import type { BilingualText, LanguageCode, VoteVerdict } from '../types/game';

/**
 * Returns bilingual text ordered according to the user's chosen top language,
 * while always preserving both languages on screen simultaneously.
 */
export function orderPair(
  text: BilingualText,
  topLanguage: LanguageCode
): { primary: string; secondary: string; primaryLang: LanguageCode; secondaryLang: LanguageCode } {
  if (topLanguage === 'ru') {
    return {
      primary: text.ru,
      secondary: text.en,
      primaryLang: 'ru',
      secondaryLang: 'en',
    };
  }
  return {
    primary: text.en,
    secondary: text.ru,
    primaryLang: 'en',
    secondaryLang: 'ru',
  };
}

/**
 * Formats a compact inline bilingual label (e.g. "Next · Далее") respecting topLanguage.
 */
export function formatDualLabel(
  text: BilingualText,
  topLanguage: LanguageCode
): string {
  const { primary, secondary } = orderPair(text, topLanguage);
  if (primary.trim().toLowerCase() === secondary.trim().toLowerCase()) {
    return primary;
  }
  return `${primary} · ${secondary}`;
}

export const UI_COPY = {
  appTitle: 'WYR · EN/RU',
  defaultPrompt: {
    en: 'Would you rather…',
    ru: 'Что ты выберешь?',
  },
  home: {
    heroTitle: {
      en: 'Choose a Category',
      ru: 'Выберите категорию',
    },
    heroSubtitle: {
      en: 'Tap any deck to dive into bilingual EN / RU dilemmas',
      ru: 'Нажмите на любую колоду, чтобы начать игру на двух языках',
    },
    mixTitle: {
      en: 'Mix All Decks',
      ru: 'Микс всех тем',
    },
    mixDescription: {
      en: 'Shuffled party deck across all unlocked categories',
      ru: 'Случайные вопросы изо всех открытых категорий',
    },
    playCta: {
      en: 'Play',
      ru: 'Играть',
    },
    completedBadge: {
      en: 'Completed',
      ru: 'Пройдено',
    },
    backToCategories: {
      en: 'Categories',
      ru: 'Категории',
    },
    swipeHint: {
      en: 'Swipe left or tap below',
      ru: 'Свайп влево или кнопка ниже',
    },
    cardsWord: {
      en: 'cards',
      ru: 'карт',
    },
    loadingDeck: {
      en: 'Loading deck…',
      ru: 'Загружаем колоду…',
    },
  },
  allCategories: {
    en: 'All',
    ru: 'Все',
  },
  yourChoice: {
    en: 'Your choice',
    ru: 'Ваш выбор',
  },
  skip: {
    en: 'Skip',
    ru: 'Пропустить',
  },
  next: {
    en: 'Next',
    ru: 'Далее',
  },
  votesWord: {
    en: 'votes',
    ru: 'голосов',
  },
  verdicts: {
    majority: {
      en: 'Popular choice',
      ru: 'Популярный выбор',
    },
    split: {
      en: 'Tough call!',
      ru: 'Мнения разделились!',
    },
    minority: {
      en: 'Bold minority!',
      ru: 'Редкое мнение!',
    },
  } satisfies Record<VoteVerdict, BilingualText>,
  spicyModal: {
    title: {
      en: 'Unlock Spicy 18+?',
      ru: 'Открыть категорию «Острое 18+»?',
    },
    body: {
      en: 'This category includes bold, flirty, and adult party questions. Confirm you are 18 or older to include them in your deck.',
      ru: 'В этой категории есть смелые, пикантные и откровенные вопросы для взрослых. Подтвердите, что вам уже исполнилось 18 лет.',
    },
    confirm: {
      en: 'I am 18+ · Unlock',
      ru: 'Мне есть 18+ · Открыть',
    },
    cancel: {
      en: 'Keep locked',
      ru: 'Оставить закрытой',
    },
  },
  deckComplete: {
    title: {
      en: 'Deck completed!',
      ru: 'Все вопросы пройдены!',
    },
    body: {
      en: 'You answered every dilemma in this category. Return to Categories to pick another deck or replay this one.',
      ru: 'Вы ответили на все вопросы в этой категории. Выберите другую колоду или пройдите эту заново.',
    },
    replay: {
      en: 'Reset & Replay',
      ru: 'Сбросить и играть снова',
    },
    backHome: {
      en: 'All Categories',
      ru: 'Все категории',
    },
  },
  statsDrawer: {
    title: {
      en: 'Stats & Settings',
      ru: 'Статистика и настройки',
    },
    statsTab: {
      en: 'Stats',
      ru: 'Статистика',
    },
    favoritesTab: {
      en: 'Favorites',
      ru: 'Избранное',
    },
    answered: {
      en: 'Answered',
      ru: 'Отвечено',
    },
    majorityRate: {
      en: 'With majority',
      ru: 'С большинством',
    },
    spicyToggle: {
      en: 'Spicy 18+ Category',
      ru: 'Категория «Острое 18+»',
    },
    soundToggle: {
      en: 'Sound Effects',
      ru: 'Звуковые эффекты',
    },
    resetVotes: {
      en: 'Reset all votes',
      ru: 'Сбросить все ответы',
    },
    confirmReset: {
      en: 'Tap again to confirm reset',
      ru: 'Нажмите ещё раз для сброса',
    },
    emptyFavorites: {
      en: 'No favorites yet. Tap the heart on any dilemma to save it here.',
      ru: 'Пока нет избранного. Нажмите на сердце на любой карточке, чтобы сохранить вопрос.',
    },
  },
  install: {
    bannerText: {
      en: 'Install on iPad / iPhone for full-screen offline play',
      ru: 'Установите на iPad / iPhone для игры офлайн на весь экран',
    },
    bannerCta: {
      en: 'How to install',
      ru: 'Как установить',
    },
    sheetTitle: {
      en: 'Add to Home Screen',
      ru: 'Добавить на экран «Домой»',
    },
    sheetSubtitle: {
      en: 'Play offline with zero Safari address bar, saved stats, and instant launch.',
      ru: 'Играйте офлайн на весь экран без панели Safari с сохранением прогресса.',
    },
    step1: {
      en: '1. Tap the Share button in Safari’s toolbar.',
      ru: '1. Нажмите кнопку «Поделиться» на панели Safari.',
    },
    step2: {
      en: '2. Scroll down and tap “Add to Home Screen”.',
      ru: '2. Пролистайте меню вниз и выберите «На экран „Домой“».',
    },
    step3: {
      en: '3. Tap “Add”, then open WYR EN/RU from your Home Screen.',
      ru: '3. Нажмите «Добавить» и запускайте игру с экрана «Домой».',
    },
    nonSafariHint: {
      en: 'Tip: If you don’t see “Add to Home Screen”, open this page in Apple Safari.',
      ru: 'Подсказка: если пункта нет, откройте эту страницу в браузере Safari.',
    },
    gotIt: {
      en: 'Got it',
      ru: 'Понятно',
    },
  },
  shareCopied: {
    en: 'Copied to clipboard!',
    ru: 'Скопировано!',
  },
  pwaUpdate: {
    message: {
      en: 'New questions or app update ready',
      ru: 'Доступно обновление приложения',
    },
    button: {
      en: 'Refresh',
      ru: 'Обновить',
    },
  },
  appearance: {
    themeLabel: {
      en: 'Appearance',
      ru: 'Тема',
    },
    darkMode: {
      en: 'Dark',
      ru: 'Тёмная',
    },
    lightMode: {
      en: 'Light',
      ru: 'Светлая',
    },
    fontSize: {
      en: 'Text Size',
      ru: 'Размер текста',
    },
    decreaseFont: {
      en: 'Smaller',
      ru: 'Меньше',
    },
    increaseFont: {
      en: 'Larger',
      ru: 'Больше',
    },
    resetFont: {
      en: 'Reset',
      ru: 'Сброс',
    },
  },
} as const;

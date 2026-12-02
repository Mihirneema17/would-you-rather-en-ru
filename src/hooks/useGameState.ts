import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, DEFAULT_PUBLIC_CATEGORIES } from '../data/categories';
import {
  CATEGORY_TOTAL_COUNTS,
  getLoadedQuestionsForCategories,
  getQuestionById,
  inferCategoryFromQuestionId,
  isCategoryLoaded,
  loadQuestionsForCategories,
} from '../data/questions';
import { buildUnansweredQueue, getEligibleQuestions } from '../lib/deck';
import { isStandaloneMode } from '../lib/iosInstall';
import { computeVoteStats } from '../lib/percentages';
import { playNextSound, playTapSound, playVoteSound } from '../lib/sound';
import {
  DEFAULT_FONT_SCALE,
  FONT_SCALE_STEPS,
  loadUserState,
  requestPersistentStorage,
  saveUserState,
} from '../lib/storage';
import type {
  AppScreen,
  CategoryId,
  PercentageResult,
  Question,
  ThemeMode,
  UserState,
  VoteChoice,
} from '../types/game';

export interface CategoryProgress {
  id: CategoryId;
  answered: number;
  total: number;
}

export interface AggregateSummary {
  totalAnswered: number;
  totalAvailable: number;
  majorityRate: number;
  categoryProgress: CategoryProgress[];
  favoriteQuestions: Question[];
}

interface GameSessionState {
  user: UserState;
  screen: AppScreen;
  queue: string[];
  activeId: string | null;
  isDeckLoading: boolean;
}

function createQueueSnapshot(
  user: UserState,
  preserveActiveId?: string | null
): { queue: string[]; activeId: string | null } {
  const loadedPool = getLoadedQuestionsForCategories(
    user.selectedCategories,
    user.spicyUnlocked
  );
  const eligible = getEligibleQuestions(
    loadedPool,
    user.selectedCategories,
    user.spicyUnlocked
  );
  const eligibleIds = new Set(eligible.map((q) => q.id));
  const newQueue = buildUnansweredQueue(eligible, user.votes);

  if (preserveActiveId && eligibleIds.has(preserveActiveId)) {
    const rest = newQueue.filter((id) => id !== preserveActiveId);
    return {
      queue: [preserveActiveId, ...rest],
      activeId: preserveActiveId,
    };
  }

  return {
    queue: newQueue,
    activeId: newQueue[0] ?? null,
  };
}

function createInitialSession(): GameSessionState {
  const user = loadUserState();
  const snapshot = createQueueSnapshot(user);
  return {
    user,
    screen: 'home',
    ...snapshot,
    isDeckLoading: false,
  };
}

export function useGameState() {
  const [session, setSession] = useState<GameSessionState>(createInitialSession);
  const [spicyModalOpen, setSpicyModalOpen] = useState(false);
  const [pendingSpicyLaunch, setPendingSpicyLaunch] = useState(false);
  const [packRevision, setPackRevision] = useState(0);
  const deckLoadNonceRef = useRef(0);

  const { user, screen, activeId, isDeckLoading } = session;

  useEffect(() => {
    saveUserState(user);
  }, [user]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('dark', user.theme === 'dark');
    root.dataset.theme = user.theme;
    root.style.colorScheme = user.theme;
    root.style.setProperty('--font-scale', String(user.fontScale));
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        user.theme === 'light' ? '#F6F7FB' : '#08090D'
      );
    }
  }, [user.fontScale, user.theme]);

  useEffect(() => {
    if (isStandaloneMode()) {
      void requestPersistentStorage();
    }
  }, []);

  const ensurePacksLoaded = useCallback(async (categories: readonly CategoryId[]) => {
    const missing = Array.from(new Set(categories)).filter(
      (cat) => !isCategoryLoaded(cat)
    );
    if (missing.length === 0) return;
    await loadQuestionsForCategories(missing);
    setPackRevision((prev) => prev + 1);
  }, []);

  // Quietly hydrate unlocked packs in the background after initial render
  useEffect(() => {
    let cancelled = false;
    const targetCats: CategoryId[] = user.spicyUnlocked
      ? [...DEFAULT_PUBLIC_CATEGORIES, 'spicy']
      : [...DEFAULT_PUBLIC_CATEGORIES];

    const timer = window.setTimeout(() => {
      void loadQuestionsForCategories(targetCats).then(() => {
        if (!cancelled) {
          setPackRevision((prev) => prev + 1);
        }
      });
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [user.spicyUnlocked]);

  // Prune any unknown question IDs once their category pack has loaded
  useEffect(() => {
    if (packRevision === 0) return;

    setSession((prev) => {
      let votesChanged = false;
      const nextVotes: Record<string, VoteChoice> = {};
      for (const [id, choice] of Object.entries(prev.user.votes)) {
        const cat = inferCategoryFromQuestionId(id);
        if (cat && isCategoryLoaded(cat) && getQuestionById(id) === null) {
          votesChanged = true;
          continue;
        }
        nextVotes[id] = choice;
      }

      const nextFavorites = prev.user.favorites.filter((id) => {
        const cat = inferCategoryFromQuestionId(id);
        return !(cat && isCategoryLoaded(cat) && getQuestionById(id) === null);
      });
      const favsChanged = nextFavorites.length !== prev.user.favorites.length;

      if (!votesChanged && !favsChanged) {
        return prev;
      }

      return {
        ...prev,
        user: {
          ...prev.user,
          ...(votesChanged ? { votes: nextVotes } : {}),
          ...(favsChanged ? { favorites: nextFavorites } : {}),
        },
      };
    });
  }, [packRevision]);

  const ensureLoadedForUserHistory = useCallback(() => {
    const needed = new Set<CategoryId>();
    for (const id of Object.keys(user.votes)) {
      const cat = inferCategoryFromQuestionId(id);
      if (cat && (user.spicyUnlocked || cat !== 'spicy')) {
        needed.add(cat);
      }
    }
    for (const id of user.favorites) {
      const cat = inferCategoryFromQuestionId(id);
      if (cat && (user.spicyUnlocked || cat !== 'spicy')) {
        needed.add(cat);
      }
    }
    if (needed.size > 0) {
      void ensurePacksLoaded(Array.from(needed));
    }
  }, [ensurePacksLoaded, user.favorites, user.spicyUnlocked, user.votes]);

  const currentQuestion: Question | null = useMemo(() => {
    void packRevision;
    return activeId ? getQuestionById(activeId) : null;
  }, [activeId, packRevision]);

  const currentVote: VoteChoice | null = currentQuestion
    ? (user.votes[currentQuestion.id] ?? null)
    : null;

  const currentStats: PercentageResult | null = useMemo(() => {
    if (!currentQuestion || !currentVote) return null;
    return computeVoteStats(currentQuestion, currentVote);
  }, [currentQuestion, currentVote]);

  const toggleTopLanguage = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        topLanguage: prev.user.topLanguage === 'en' ? 'ru' : 'en',
      },
    }));
  }, [user.soundEnabled]);

  const setTheme = useCallback(
    (nextTheme: ThemeMode) => {
      playTapSound(user.soundEnabled);
      setSession((prev) => {
        if (prev.user.theme === nextTheme) return prev;
        return {
          ...prev,
          user: {
            ...prev.user,
            theme: nextTheme,
          },
        };
      });
    },
    [user.soundEnabled]
  );

  const toggleTheme = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        theme: prev.user.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, [user.soundEnabled]);

  const stepFontScale = useCallback(
    (delta: -1 | 1) => {
      playTapSound(user.soundEnabled);
      setSession((prev) => {
        let currentIndex = 0;
        let bestDist = Infinity;
        for (let i = 0; i < FONT_SCALE_STEPS.length; i++) {
          const dist = Math.abs(prev.user.fontScale - FONT_SCALE_STEPS[i]);
          if (dist < bestDist) {
            bestDist = dist;
            currentIndex = i;
          }
        }
        const nextIndex = Math.min(
          FONT_SCALE_STEPS.length - 1,
          Math.max(0, currentIndex + delta)
        );
        const nextScale = FONT_SCALE_STEPS[nextIndex];
        if (nextScale === prev.user.fontScale) return prev;
        return {
          ...prev,
          user: {
            ...prev.user,
            fontScale: nextScale,
          },
        };
      });
    },
    [user.soundEnabled]
  );

  const increaseFontScale = useCallback(() => {
    stepFontScale(1);
  }, [stepFontScale]);

  const decreaseFontScale = useCallback(() => {
    stepFontScale(-1);
  }, [stepFontScale]);

  const resetFontScale = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => {
      if (prev.user.fontScale === DEFAULT_FONT_SCALE) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          fontScale: DEFAULT_FONT_SCALE,
        },
      };
    });
  }, [user.soundEnabled]);

  const canIncreaseFontScale =
    user.fontScale < FONT_SCALE_STEPS[FONT_SCALE_STEPS.length - 1] - 0.001;
  const canDecreaseFontScale = user.fontScale > FONT_SCALE_STEPS[0] + 0.001;

  const toggleSound = useCallback(() => {
    setSession((prev) => {
      const nextEnabled = !prev.user.soundEnabled;
      if (nextEnabled) {
        playTapSound(true);
      }
      return {
        ...prev,
        user: {
          ...prev.user,
          soundEnabled: nextEnabled,
        },
      };
    });
  }, []);

  const launchCategories = useCallback(
    (categories: CategoryId[], preserveActiveId?: string | null) => {
      const nonce = ++deckLoadNonceRef.current;
      const allReady = categories.every((cat) => isCategoryLoaded(cat));

      if (allReady) {
        setSession((prev) => {
          const nextUser: UserState = {
            ...prev.user,
            selectedCategories: categories,
          };
          return {
            user: nextUser,
            screen: 'play',
            isDeckLoading: false,
            ...createQueueSnapshot(nextUser, preserveActiveId),
          };
        });
        return;
      }

      setSession((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          selectedCategories: categories,
        },
        screen: 'play',
        queue: [],
        activeId: null,
        isDeckLoading: true,
      }));

      void loadQuestionsForCategories(categories).then(() => {
        setPackRevision((prev) => prev + 1);
        if (deckLoadNonceRef.current !== nonce) return;
        setSession((prev) => ({
          ...prev,
          isDeckLoading: false,
          ...createQueueSnapshot(prev.user, preserveActiveId),
        }));
      });
    },
    []
  );

  const startCategory = useCallback(
    (categoryId: CategoryId) => {
      if (categoryId === 'spicy' && !user.spicyUnlocked) {
        playTapSound(user.soundEnabled);
        setPendingSpicyLaunch(true);
        setSpicyModalOpen(true);
        return;
      }

      playNextSound(user.soundEnabled);
      launchCategories([categoryId]);
    },
    [launchCategories, user.soundEnabled, user.spicyUnlocked]
  );

  const startMixAll = useCallback(() => {
    playNextSound(user.soundEnabled);
    const allUnlocked: CategoryId[] = user.spicyUnlocked
      ? [...DEFAULT_PUBLIC_CATEGORIES, 'spicy']
      : [...DEFAULT_PUBLIC_CATEGORIES];
    launchCategories(allUnlocked);
  }, [launchCategories, user.soundEnabled, user.spicyUnlocked]);

  const goHome = useCallback(() => {
    deckLoadNonceRef.current += 1;
    playTapSound(user.soundEnabled);
    setSession((prev) => ({
      ...prev,
      screen: 'home',
      isDeckLoading: false,
    }));
  }, [user.soundEnabled]);

  const answerQuestion = useCallback(
    (choice: VoteChoice) => {
      if (!activeId || user.votes[activeId]) return;
      const question = getQuestionById(activeId);
      if (question) {
        const previewStats = computeVoteStats(question, choice);
        playVoteSound(user.soundEnabled, previewStats.pickedPercent >= 50);
      }
      setSession((prev) => {
        const id = prev.activeId;
        if (!id || prev.user.votes[id]) return prev;
        return {
          ...prev,
          user: {
            ...prev.user,
            votes: { ...prev.user.votes, [id]: choice },
          },
        };
      });
    },
    [activeId, user.soundEnabled, user.votes]
  );

  const nextQuestion = useCallback(() => {
    playNextSound(user.soundEnabled);
    setSession((prev) => {
      if (!prev.activeId) return prev;
      const remaining = prev.queue
        .slice(1)
        .filter((id) => prev.user.votes[id] === undefined);
      return {
        ...prev,
        queue: remaining,
        activeId: remaining[0] ?? null,
      };
    });
  }, [user.soundEnabled]);

  const skipQuestion = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => {
      if (!prev.activeId || prev.queue.length <= 1) return prev;
      const rotated = [...prev.queue.slice(1), prev.activeId];
      return {
        ...prev,
        queue: rotated,
        activeId: rotated[0] ?? null,
      };
    });
  }, [user.soundEnabled]);

  const unlockSpicy = useCallback(() => {
    const shouldLaunchSpicy = pendingSpicyLaunch;
    setPendingSpicyLaunch(false);
    setSpicyModalOpen(false);
    playVoteSound(user.soundEnabled, true);

    if (shouldLaunchSpicy) {
      const nonce = ++deckLoadNonceRef.current;
      const ready = isCategoryLoaded('spicy');
      setSession((prev) => {
        const nextUser: UserState = {
          ...prev.user,
          spicyUnlocked: true,
          selectedCategories: ['spicy'],
        };
        if (ready) {
          return {
            user: nextUser,
            screen: 'play',
            isDeckLoading: false,
            ...createQueueSnapshot(nextUser),
          };
        }
        return {
          user: nextUser,
          screen: 'play',
          queue: [],
          activeId: null,
          isDeckLoading: true,
        };
      });

      if (!ready) {
        void loadQuestionsForCategories(['spicy']).then(() => {
          setPackRevision((prev) => prev + 1);
          if (deckLoadNonceRef.current !== nonce) return;
          setSession((prev) => ({
            ...prev,
            isDeckLoading: false,
            ...createQueueSnapshot(prev.user),
          }));
        });
      }
      return;
    }

    setSession((prev) => {
      const nextCategories: CategoryId[] = prev.user.selectedCategories.includes(
        'spicy'
      )
        ? prev.user.selectedCategories
        : [...prev.user.selectedCategories, 'spicy'];

      const nextUser: UserState = {
        ...prev.user,
        spicyUnlocked: true,
        selectedCategories: nextCategories,
      };
      return {
        ...prev,
        user: nextUser,
        ...createQueueSnapshot(nextUser, prev.activeId),
      };
    });
  }, [pendingSpicyLaunch, user.soundEnabled]);

  const cancelSpicyModal = useCallback(() => {
    setPendingSpicyLaunch(false);
    setSpicyModalOpen(false);
  }, []);

  const lockSpicy = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => {
      const filtered = prev.user.selectedCategories.filter(
        (id) => id !== 'spicy'
      );
      const nextCategories =
        filtered.length > 0 ? filtered : [...DEFAULT_PUBLIC_CATEGORIES];
      const current = prev.activeId ? getQuestionById(prev.activeId) : null;
      const isCurrentSpicy =
        current?.category === 'spicy' ||
        (prev.activeId ? inferCategoryFromQuestionId(prev.activeId) === 'spicy' : false);
      const preserveId = !isCurrentSpicy ? prev.activeId : null;
      const nextUser: UserState = {
        ...prev.user,
        spicyUnlocked: false,
        selectedCategories: nextCategories,
      };
      return {
        ...prev,
        user: nextUser,
        screen: prev.screen === 'play' && isCurrentSpicy ? 'home' : prev.screen,
        ...createQueueSnapshot(nextUser, preserveId),
      };
    });
  }, [user.soundEnabled]);

  const toggleFavorite = useCallback(
    (questionId: string) => {
      playTapSound(user.soundEnabled);
      setSession((prev) => {
        const exists = prev.user.favorites.includes(questionId);
        return {
          ...prev,
          user: {
            ...prev.user,
            favorites: exists
              ? prev.user.favorites.filter((id) => id !== questionId)
              : [questionId, ...prev.user.favorites],
          },
        };
      });
    },
    [user.soundEnabled]
  );

  const openQuestionById = useCallback(
    (questionId: string) => {
      const target = getQuestionById(questionId);
      const targetCategory =
        target?.category ?? inferCategoryFromQuestionId(questionId);
      if (!targetCategory) return;

      if (targetCategory === 'spicy' && !user.spicyUnlocked) {
        setPendingSpicyLaunch(false);
        setSpicyModalOpen(true);
        return;
      }

      playNextSound(user.soundEnabled);
      const nextCategories = user.selectedCategories.includes(targetCategory)
        ? user.selectedCategories
        : [...user.selectedCategories, targetCategory];
      launchCategories(nextCategories, questionId);
    },
    [launchCategories, user.selectedCategories, user.soundEnabled, user.spicyUnlocked]
  );

  const resetActiveDeckVotes = useCallback(() => {
    playNextSound(user.soundEnabled);
    setSession((prev) => {
      const activeCats = new Set(
        prev.user.selectedCategories.filter(
          (cat) => prev.user.spicyUnlocked || cat !== 'spicy'
        )
      );
      const nextVotes: Record<string, VoteChoice> = {};
      for (const [id, choice] of Object.entries(prev.user.votes)) {
        const q = getQuestionById(id);
        const cat = q?.category ?? inferCategoryFromQuestionId(id);
        if (!cat || !activeCats.has(cat)) {
          nextVotes[id] = choice;
        }
      }
      const nextUser: UserState = { ...prev.user, votes: nextVotes };
      return {
        ...prev,
        user: nextUser,
        ...createQueueSnapshot(nextUser),
      };
    });
  }, [user.soundEnabled]);

  const resetAllVotes = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => {
      const nextUser: UserState = { ...prev.user, votes: {} };
      return {
        ...prev,
        user: nextUser,
        ...createQueueSnapshot(nextUser),
      };
    });
  }, [user.soundEnabled]);

  const dismissInstallBanner = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        installBannerDismissedAt: Date.now(),
      },
    }));
  }, []);

  const activeProgress = useMemo(() => {
    const activeCats = new Set(
      user.selectedCategories.filter(
        (cat) => user.spicyUnlocked || cat !== 'spicy'
      )
    );
    let total = 0;
    for (const cat of activeCats) {
      total += CATEGORY_TOTAL_COUNTS[cat];
    }

    let answered = 0;
    for (const id of Object.keys(user.votes)) {
      const q = getQuestionById(id);
      const cat = q?.category ?? inferCategoryFromQuestionId(id);
      if (cat && activeCats.has(cat)) {
        if (!isCategoryLoaded(cat) || q !== null) {
          answered += 1;
        }
      }
    }
    return { answered, total };
  }, [packRevision, user.selectedCategories, user.spicyUnlocked, user.votes]);

  const aggregateSummary: AggregateSummary = useMemo(() => {
    void packRevision;
    let totalAnswered = 0;
    let resolvedVotesForMajority = 0;
    let majorityCount = 0;
    const answeredByCat = Object.fromEntries(
      CATEGORIES.map((c) => [c.id, 0])
    ) as Record<CategoryId, number>;

    for (const [id, choice] of Object.entries(user.votes)) {
      const question = getQuestionById(id);
      const cat = question?.category ?? inferCategoryFromQuestionId(id);
      if (!cat) continue;
      if (isCategoryLoaded(cat) && !question) continue;

      totalAnswered += 1;
      answeredByCat[cat] += 1;

      if (question) {
        resolvedVotesForMajority += 1;
        const stats = computeVoteStats(question, choice);
        if (stats.pickedPercent >= 50) {
          majorityCount += 1;
        }
      }
    }

    const majorityRate =
      resolvedVotesForMajority > 0
        ? Math.round((majorityCount / resolvedVotesForMajority) * 100)
        : 0;

    const categoryProgress: CategoryProgress[] = CATEGORIES.map((cat) => ({
      id: cat.id,
      answered: answeredByCat[cat.id],
      total: CATEGORY_TOTAL_COUNTS[cat.id],
    }));

    const favoriteQuestions = user.favorites
      .map((id) => getQuestionById(id))
      .filter((q): q is Question => Boolean(q));

    const totalAvailable = CATEGORIES.reduce(
      (sum, cat) =>
        user.spicyUnlocked || cat.id !== 'spicy'
          ? sum + CATEGORY_TOTAL_COUNTS[cat.id]
          : sum,
      0
    );

    return {
      totalAnswered,
      totalAvailable,
      majorityRate,
      categoryProgress,
      favoriteQuestions,
    };
  }, [packRevision, user.favorites, user.spicyUnlocked, user.votes]);

  return {
    state: user,
    screen,
    isDeckLoading,
    currentQuestion,
    currentVote,
    currentStats,
    activeProgress,
    aggregateSummary,
    spicyModalOpen,
    setSpicyModalOpen,
    cancelSpicyModal,
    startCategory,
    startMixAll,
    goHome,
    toggleTopLanguage,
    toggleTheme,
    setTheme,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale,
    canIncreaseFontScale,
    canDecreaseFontScale,
    toggleSound,
    answerQuestion,
    nextQuestion,
    skipQuestion,
    unlockSpicy,
    lockSpicy,
    toggleFavorite,
    openQuestionById,
    resetActiveDeckVotes,
    resetAllVotes,
    dismissInstallBanner,
    ensureLoadedForUserHistory,
  };
}

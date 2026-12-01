import { useCallback, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, DEFAULT_PUBLIC_CATEGORIES } from '../data/categories';
import { ALL_QUESTIONS, QUESTIONS_BY_ID } from '../data/questions';
import { buildUnansweredQueue, getEligibleQuestions } from '../lib/deck';
import { isStandaloneMode } from '../lib/iosInstall';
import { computeVoteStats } from '../lib/percentages';
import { playNextSound, playTapSound, playVoteSound } from '../lib/sound';
import {
  loadUserState,
  requestPersistentStorage,
  saveUserState,
} from '../lib/storage';
import type {
  AppScreen,
  CategoryId,
  PercentageResult,
  Question,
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
}

function createQueueSnapshot(
  user: UserState,
  preserveActiveId?: string | null
): { queue: string[]; activeId: string | null } {
  const eligible = getEligibleQuestions(
    ALL_QUESTIONS,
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
  };
}

export function useGameState() {
  const [session, setSession] = useState<GameSessionState>(createInitialSession);
  const [spicyModalOpen, setSpicyModalOpen] = useState(false);
  const [pendingSpicyLaunch, setPendingSpicyLaunch] = useState(false);

  const { user, screen, activeId } = session;

  useEffect(() => {
    saveUserState(user);
  }, [user]);

  useEffect(() => {
    if (isStandaloneMode()) {
      void requestPersistentStorage();
    }
  }, []);

  const eligibleQuestions = useMemo(
    () =>
      getEligibleQuestions(
        ALL_QUESTIONS,
        user.selectedCategories,
        user.spicyUnlocked
      ),
    [user.selectedCategories, user.spicyUnlocked]
  );

  const currentQuestion: Question | null = activeId
    ? (QUESTIONS_BY_ID[activeId] ?? null)
    : null;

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

  const startCategory = useCallback(
    (categoryId: CategoryId) => {
      if (categoryId === 'spicy' && !user.spicyUnlocked) {
        playTapSound(user.soundEnabled);
        setPendingSpicyLaunch(true);
        setSpicyModalOpen(true);
        return;
      }

      playNextSound(user.soundEnabled);
      setSession((prev) => {
        const nextUser: UserState = {
          ...prev.user,
          selectedCategories: [categoryId],
        };
        return {
          user: nextUser,
          screen: 'play',
          ...createQueueSnapshot(nextUser),
        };
      });
    },
    [user.soundEnabled, user.spicyUnlocked]
  );

  const startMixAll = useCallback(() => {
    playNextSound(user.soundEnabled);
    setSession((prev) => {
      const allUnlocked: CategoryId[] = prev.user.spicyUnlocked
        ? [...DEFAULT_PUBLIC_CATEGORIES, 'spicy']
        : [...DEFAULT_PUBLIC_CATEGORIES];
      const nextUser: UserState = {
        ...prev.user,
        selectedCategories: allUnlocked,
      };
      return {
        user: nextUser,
        screen: 'play',
        ...createQueueSnapshot(nextUser),
      };
    });
  }, [user.soundEnabled]);

  const goHome = useCallback(() => {
    playTapSound(user.soundEnabled);
    setSession((prev) => ({
      ...prev,
      screen: 'home',
    }));
  }, [user.soundEnabled]);

  const answerQuestion = useCallback(
    (choice: VoteChoice) => {
      if (!activeId || user.votes[activeId]) return;
      const question = QUESTIONS_BY_ID[activeId];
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

    setSession((prev) => {
      const nextCategories: CategoryId[] = shouldLaunchSpicy
        ? ['spicy']
        : prev.user.selectedCategories.includes('spicy')
          ? prev.user.selectedCategories
          : [...prev.user.selectedCategories, 'spicy'];

      const nextUser: UserState = {
        ...prev.user,
        spicyUnlocked: true,
        selectedCategories: nextCategories,
      };
      return {
        user: nextUser,
        screen: shouldLaunchSpicy ? 'play' : prev.screen,
        ...createQueueSnapshot(
          nextUser,
          shouldLaunchSpicy ? null : prev.activeId
        ),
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
      const current = prev.activeId ? QUESTIONS_BY_ID[prev.activeId] : null;
      const preserveId =
        current && current.category !== 'spicy' ? prev.activeId : null;
      const nextUser: UserState = {
        ...prev.user,
        spicyUnlocked: false,
        selectedCategories: nextCategories,
      };
      return {
        user: nextUser,
        screen:
          prev.screen === 'play' && current?.category === 'spicy'
            ? 'home'
            : prev.screen,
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
      const target = QUESTIONS_BY_ID[questionId];
      if (!target) return;

      if (target.category === 'spicy' && !user.spicyUnlocked) {
        setPendingSpicyLaunch(false);
        setSpicyModalOpen(true);
        return;
      }

      playNextSound(user.soundEnabled);
      setSession((prev) => {
        const nextCategories = prev.user.selectedCategories.includes(
          target.category
        )
          ? prev.user.selectedCategories
          : [...prev.user.selectedCategories, target.category];
        const nextUser: UserState = {
          ...prev.user,
          selectedCategories: nextCategories,
        };
        return {
          user: nextUser,
          screen: 'play',
          ...createQueueSnapshot(nextUser, questionId),
        };
      });
    },
    [user.soundEnabled, user.spicyUnlocked]
  );

  const resetActiveDeckVotes = useCallback(() => {
    playNextSound(user.soundEnabled);
    setSession((prev) => {
      const eligibleIds = new Set(
        getEligibleQuestions(
          ALL_QUESTIONS,
          prev.user.selectedCategories,
          prev.user.spicyUnlocked
        ).map((q) => q.id)
      );
      const nextVotes: Record<string, VoteChoice> = {};
      for (const [id, choice] of Object.entries(prev.user.votes)) {
        if (!eligibleIds.has(id)) {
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
    const total = eligibleQuestions.length;
    const answered = eligibleQuestions.filter(
      (q) => user.votes[q.id] !== undefined
    ).length;
    return { answered, total };
  }, [eligibleQuestions, user.votes]);

  const aggregateSummary: AggregateSummary = useMemo(() => {
    let totalAnswered = 0;
    let majorityCount = 0;

    for (const [id, choice] of Object.entries(user.votes)) {
      const question = QUESTIONS_BY_ID[id];
      if (!question) continue;
      totalAnswered += 1;
      const stats = computeVoteStats(question, choice);
      if (stats.pickedPercent >= 50) {
        majorityCount += 1;
      }
    }

    const majorityRate =
      totalAnswered > 0 ? Math.round((majorityCount / totalAnswered) * 100) : 0;

    const categoryProgress: CategoryProgress[] = CATEGORIES.map((cat) => {
      const inCat = ALL_QUESTIONS.filter((q) => q.category === cat.id);
      const answeredInCat = inCat.filter(
        (q) => user.votes[q.id] !== undefined
      ).length;
      return {
        id: cat.id,
        answered: answeredInCat,
        total: inCat.length,
      };
    });

    const favoriteQuestions = user.favorites
      .map((id) => QUESTIONS_BY_ID[id])
      .filter((q): q is Question => Boolean(q));

    return {
      totalAnswered,
      totalAvailable: ALL_QUESTIONS.filter(
        (q) => user.spicyUnlocked || q.category !== 'spicy'
      ).length,
      majorityRate,
      categoryProgress,
      favoriteQuestions,
    };
  }, [user.favorites, user.spicyUnlocked, user.votes]);

  return {
    state: user,
    screen,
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
  };
}

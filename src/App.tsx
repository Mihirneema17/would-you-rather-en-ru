import { useEffect, useState } from 'react';
import { LayoutGrid, PartyPopper, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ActionBar } from './components/ActionBar';
import { BilingualBlock } from './components/BilingualBlock';
import { HomeView } from './components/HomeView';
import { InstallBanner } from './components/InstallBanner';
import { InstallSheet } from './components/InstallSheet';
import { PwaUpdateToast } from './components/PwaUpdateToast';
import { QuestionCard } from './components/QuestionCard';
import { SpicyGateModal } from './components/SpicyGateModal';
import { StatsDrawer } from './components/StatsDrawer';
import { TopBar } from './components/TopBar';
import { formatDualLabel, UI_COPY } from './data/uiCopy';
import { useGameState } from './hooks/useGameState';
import { isStandaloneMode, shouldShowInstallBanner } from './lib/iosInstall';

export function App() {
  const {
    state,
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
  } = useGameState();

  const [statsOpen, setStatsOpen] = useState(false);
  const [installSheetOpen, setInstallSheetOpen] = useState(false);

  const showInstallBanner = shouldShowInstallBanner(
    state.installBannerDismissedAt
  );
  const showInstallTopAction = !isStandaloneMode();

  function handleToggleSpicyInDrawer() {
    if (state.spicyUnlocked) {
      lockSpicy();
    } else {
      setStatsOpen(false);
      setSpicyModalOpen(true);
    }
  }

  function handleSwipeAdvance() {
    if (!currentQuestion) return;
    if (currentVote !== null) {
      nextQuestion();
    } else {
      skipQuestion();
    }
  }

  // Keyboard shortcuts for iPad Magic Keyboard & desktop play
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isInteractiveTarget =
        target &&
        ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName);

      if (e.key === 'Escape') {
        if (spicyModalOpen) cancelSpicyModal();
        else if (statsOpen) setStatsOpen(false);
        else if (installSheetOpen) setInstallSheetOpen(false);
        else if (screen === 'play') goHome();
        return;
      }

      if (spicyModalOpen || statsOpen || installSheetOpen || screen !== 'play') {
        return;
      }
      if (!currentQuestion) return;

      const lower = e.key.toLowerCase();
      if ((lower === '1' || lower === 'a') && currentVote === null) {
        e.preventDefault();
        answerQuestion('A');
      } else if ((lower === '2' || lower === 'b') && currentVote === null) {
        e.preventDefault();
        answerQuestion('B');
      } else if (
        e.key === 'ArrowRight' ||
        ((e.key === ' ' || e.key === 'Enter') && !isInteractiveTarget)
      ) {
        e.preventDefault();
        if (currentVote !== null) nextQuestion();
        else skipQuestion();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    answerQuestion,
    cancelSpicyModal,
    currentQuestion,
    currentVote,
    goHome,
    installSheetOpen,
    nextQuestion,
    screen,
    skipQuestion,
    spicyModalOpen,
    statsOpen,
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-[#08090D] text-slate-50">
        {/* Ambient Coral + Sky atmospheric glow backdrop */}
        <div
          aria-hidden="true"
          className="bg-noise pointer-events-none fixed inset-0 z-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -left-32 -top-32 z-0 h-96 w-96 rounded-full bg-rose-500/12 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -bottom-32 -right-32 z-0 h-96 w-96 rounded-full bg-sky-500/12 blur-[120px]"
        />

        <TopBar
          screen={screen}
          topLanguage={state.topLanguage}
          soundEnabled={state.soundEnabled}
          answeredCount={aggregateSummary.totalAnswered}
          favoritesCount={state.favorites.length}
          showInstallAction={showInstallTopAction}
          onGoHome={goHome}
          onToggleTopLanguage={toggleTopLanguage}
          onToggleSound={toggleSound}
          onOpenStats={() => setStatsOpen(true)}
          onOpenInstall={() => setInstallSheetOpen(true)}
        />

        <InstallBanner
          visible={showInstallBanner && screen === 'home'}
          topLanguage={state.topLanguage}
          onOpenGuide={() => setInstallSheetOpen(true)}
          onDismiss={dismissInstallBanner}
        />

        <main className="relative z-10 flex min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {screen === 'home' ? (
              <HomeView
                key="home"
                topLanguage={state.topLanguage}
                spicyUnlocked={state.spicyUnlocked}
                summary={aggregateSummary}
                onSelectCategory={startCategory}
                onSelectMixAll={startMixAll}
              />
            ) : (
              <motion.div
                key="play"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="px-safe flex min-h-0 flex-1 flex-col py-3 sm:py-5 lg:px-10"
              >
                {currentQuestion ? (
                  <QuestionCard
                    question={currentQuestion}
                    topLanguage={state.topLanguage}
                    userVote={currentVote}
                    stats={currentStats}
                    isFavorite={state.favorites.includes(currentQuestion.id)}
                    onVote={answerQuestion}
                    onToggleFavorite={toggleFavorite}
                    onSwipeAdvance={handleSwipeAdvance}
                  />
                ) : (
                  <div className="flex flex-1 items-center justify-center">
                    <div className="surface-glass mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl border border-white/12 p-7 text-center">
                      <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 to-sky-500/20 text-sky-300">
                        <PartyPopper className="h-8 w-8" />
                      </div>
                      <BilingualBlock
                        text={UI_COPY.deckComplete.title}
                        topLanguage={state.topLanguage}
                        primaryClassName="text-2xl font-extrabold text-white"
                        secondaryClassName="text-sm font-semibold text-sky-300 mt-0.5"
                      />
                      <BilingualBlock
                        text={UI_COPY.deckComplete.body}
                        topLanguage={state.topLanguage}
                        primaryClassName="text-sm text-slate-300 leading-relaxed"
                        secondaryClassName="text-xs text-slate-400 leading-relaxed"
                        className="mt-3"
                      />
                      <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row">
                        <button
                          type="button"
                          onClick={goHome}
                          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-white/14 bg-white/6 px-4 py-3 text-sm font-bold text-slate-100 transition active:scale-95 hover:bg-white/12"
                        >
                          <LayoutGrid className="h-4 w-4 text-sky-300" />
                          <span>
                            {formatDualLabel(
                              UI_COPY.deckComplete.backHome,
                              state.topLanguage
                            )}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={resetActiveDeckVotes}
                          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-sky-500 px-4 py-3 text-sm font-bold text-white shadow-lg transition active:scale-95"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>
                            {formatDualLabel(
                              UI_COPY.deckComplete.replay,
                              state.topLanguage
                            )}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {screen === 'play' && (
          <ActionBar
            topLanguage={state.topLanguage}
            hasAnsweredCurrent={currentVote !== null}
            hasCurrentQuestion={currentQuestion !== null}
            answeredCount={activeProgress.answered}
            totalCount={activeProgress.total}
            onSkip={skipQuestion}
            onNext={nextQuestion}
          />
        )}

        <SpicyGateModal
          open={spicyModalOpen}
          topLanguage={state.topLanguage}
          onConfirm={unlockSpicy}
          onCancel={cancelSpicyModal}
        />

        <InstallSheet
          open={installSheetOpen}
          topLanguage={state.topLanguage}
          onClose={() => setInstallSheetOpen(false)}
        />

        <StatsDrawer
          open={statsOpen}
          topLanguage={state.topLanguage}
          spicyUnlocked={state.spicyUnlocked}
          soundEnabled={state.soundEnabled}
          summary={aggregateSummary}
          onClose={() => setStatsOpen(false)}
          onToggleSpicyLock={handleToggleSpicyInDrawer}
          onToggleSound={toggleSound}
          onResetVotes={resetAllVotes}
          onOpenFavorite={openQuestionById}
          onRemoveFavorite={toggleFavorite}
        />

        <PwaUpdateToast topLanguage={state.topLanguage} />
      </div>
    </MotionConfig>
  );
}

export default App;

import { useState } from 'react';
import { PartyPopper, RotateCcw } from 'lucide-react';
import { ActionBar } from './components/ActionBar';
import { BilingualBlock } from './components/BilingualBlock';
import { CategoryStrip } from './components/CategoryStrip';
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
    currentQuestion,
    currentVote,
    currentStats,
    activeProgress,
    aggregateSummary,
    spicyModalOpen,
    setSpicyModalOpen,
    toggleTopLanguage,
    answerQuestion,
    nextQuestion,
    skipQuestion,
    toggleCategory,
    selectAllAvailableCategories,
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

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#0B0C10] text-slate-50">
      <TopBar
        topLanguage={state.topLanguage}
        answeredCount={aggregateSummary.totalAnswered}
        favoritesCount={state.favorites.length}
        showInstallAction={showInstallTopAction}
        onToggleTopLanguage={toggleTopLanguage}
        onOpenStats={() => setStatsOpen(true)}
        onOpenInstall={() => setInstallSheetOpen(true)}
      />

      <CategoryStrip
        selectedCategories={state.selectedCategories}
        spicyUnlocked={state.spicyUnlocked}
        topLanguage={state.topLanguage}
        onToggleCategory={toggleCategory}
        onSelectAll={selectAllAvailableCategories}
      />

      <InstallBanner
        visible={showInstallBanner}
        topLanguage={state.topLanguage}
        onOpenGuide={() => setInstallSheetOpen(true)}
        onDismiss={dismissInstallBanner}
      />

      <main className="px-safe flex flex-1 flex-col justify-center py-4 sm:py-6">
        {currentQuestion ? (
          <QuestionCard
            question={currentQuestion}
            topLanguage={state.topLanguage}
            userVote={currentVote}
            stats={currentStats}
            isFavorite={state.favorites.includes(currentQuestion.id)}
            onVote={answerQuestion}
            onToggleFavorite={toggleFavorite}
          />
        ) : (
          <div className="mx-auto flex w-full max-w-md flex-col items-center rounded-3xl border border-white/10 bg-[#141824] p-6 text-center shadow-xl">
            <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 to-sky-500/20 text-sky-300">
              <PartyPopper className="h-7 w-7" />
            </div>
            <BilingualBlock
              text={UI_COPY.deckComplete.title}
              topLanguage={state.topLanguage}
              primaryClassName="text-xl font-bold text-white"
              secondaryClassName="text-sm font-semibold text-sky-300"
            />
            <BilingualBlock
              text={UI_COPY.deckComplete.body}
              topLanguage={state.topLanguage}
              primaryClassName="text-sm text-slate-300 leading-relaxed"
              secondaryClassName="text-xs text-slate-400 leading-relaxed"
              className="mt-3"
            />
            <button
              type="button"
              onClick={resetActiveDeckVotes}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
              <span>
                {formatDualLabel(UI_COPY.deckComplete.replay, state.topLanguage)}
              </span>
            </button>
          </div>
        )}
      </main>

      <ActionBar
        topLanguage={state.topLanguage}
        hasAnsweredCurrent={currentVote !== null}
        hasCurrentQuestion={currentQuestion !== null}
        answeredCount={activeProgress.answered}
        totalCount={activeProgress.total}
        onSkip={skipQuestion}
        onNext={nextQuestion}
      />

      <SpicyGateModal
        open={spicyModalOpen}
        topLanguage={state.topLanguage}
        onConfirm={unlockSpicy}
        onCancel={() => setSpicyModalOpen(false)}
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
        summary={aggregateSummary}
        onClose={() => setStatsOpen(false)}
        onToggleSpicyLock={handleToggleSpicyInDrawer}
        onResetVotes={resetAllVotes}
        onOpenFavorite={openQuestionById}
        onRemoveFavorite={toggleFavorite}
      />

      <PwaUpdateToast topLanguage={state.topLanguage} />
    </div>
  );
}

export default App;

import { useState } from 'react';
import {
  Flame,
  Heart,
  Lock,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Type,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORY_MAP } from '../data/categories';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import type { AggregateSummary } from '../hooks/useGameState';
import { formatVoteCount } from '../lib/percentages';
import { DEFAULT_FONT_SCALE } from '../lib/storage';
import type { LanguageCode, ThemeMode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';
import { ModalSheet } from './ModalSheet';

interface StatsDrawerProps {
  open: boolean;
  topLanguage: LanguageCode;
  theme: ThemeMode;
  fontScale: number;
  canIncreaseFont: boolean;
  canDecreaseFont: boolean;
  spicyUnlocked: boolean;
  soundEnabled: boolean;
  summary: AggregateSummary;
  onClose: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  onIncreaseFont: () => void;
  onDecreaseFont: () => void;
  onResetFont: () => void;
  onToggleSpicyLock: () => void;
  onToggleSound: () => void;
  onResetVotes: () => void;
  onOpenFavorite: (questionId: string) => void;
  onRemoveFavorite: (questionId: string) => void;
}

export function StatsDrawer({
  open,
  topLanguage,
  theme,
  fontScale,
  canIncreaseFont,
  canDecreaseFont,
  spicyUnlocked,
  soundEnabled,
  summary,
  onClose,
  onSetTheme,
  onIncreaseFont,
  onDecreaseFont,
  onResetFont,
  onToggleSpicyLock,
  onToggleSound,
  onResetVotes,
  onOpenFavorite,
  onRemoveFavorite,
}: StatsDrawerProps) {
  const [tab, setTab] = useState<'stats' | 'favorites'>('stats');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const fontPct = Math.round(fontScale * 100);
  const isDefaultScale = Math.abs(fontScale - DEFAULT_FONT_SCALE) < 0.001;

  function handleClose() {
    setConfirmingReset(false);
    onClose();
  }

  function handleResetClick() {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setConfirmingReset(false);
    onResetVotes();
  }

  return (
    <ModalSheet
      open={open}
      labelledBy="stats-drawer-title"
      onClose={handleClose}
      maxWidthClass="max-w-xl"
      panelClassName="flex max-h-[85dvh] flex-col border-slate-200 bg-white p-0 overflow-hidden dark:border-white/12 dark:bg-[#141824]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-white/8">
        <div id="stats-drawer-title">
          <BilingualBlock
            text={UI_COPY.statsDrawer.title}
            topLanguage={topLanguage}
            primaryClassName="text-base font-bold text-slate-900 dark:text-white"
            secondaryClassName="text-xs text-slate-500 dark:text-slate-400"
          />
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close drawer"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Animated Tabs */}
      <div className="grid grid-cols-2 gap-2 border-b border-slate-200/80 px-5 py-3 dark:border-white/8">
        {(['stats', 'favorites'] as const).map((key) => {
          const isActive = tab === key;
          const label =
            key === 'stats'
              ? formatDualLabel(UI_COPY.statsDrawer.statsTab, topLanguage)
              : `${formatDualLabel(UI_COPY.statsDrawer.favoritesTab, topLanguage)} (${summary.favoriteQuestions.length})`;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`relative min-h-10 rounded-xl px-3 py-2 text-xs font-bold transition ${
                isActive
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="drawer-tab-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-slate-900/8 dark:bg-white/14"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {tab === 'stats' ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/8 dark:bg-white/[0.03]">
                <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {formatVoteCount(summary.totalAnswered)}
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {' '}
                    / {formatVoteCount(summary.totalAvailable)}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatDualLabel(UI_COPY.statsDrawer.answered, topLanguage)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-white/8 dark:bg-white/[0.03]">
                <p className="text-2xl font-extrabold tabular-nums text-sky-600 dark:text-sky-300">
                  {summary.majorityRate}%
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatDualLabel(
                    UI_COPY.statsDrawer.majorityRate,
                    topLanguage
                  )}
                </p>
              </div>
            </div>

            {/* Per-category bars */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
              {summary.categoryProgress.map((item) => {
                const meta = CATEGORY_MAP[item.id];
                const pct =
                  item.total > 0
                    ? Math.round((item.answered / item.total) * 100)
                    : 0;
                return (
                  <div key={item.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {meta.emoji} {formatDualLabel(meta.label, topLanguage)}
                      </span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {formatVoteCount(item.answered)}/
                        {formatVoteCount(item.total)}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${meta.progressBarClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Appearance & Text Size Controls */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
              {/* Theme Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {theme === 'dark' ? (
                    <Moon className="h-4 w-4 text-sky-400" />
                  ) : (
                    <Sun className="h-4 w-4 text-amber-500" />
                  )}
                  <span>
                    {formatDualLabel(
                      UI_COPY.appearance.themeLabel,
                      topLanguage
                    )}
                  </span>
                </span>

                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-black/25">
                  <button
                    type="button"
                    onClick={() => onSetTheme('dark')}
                    data-testid="drawer-theme-dark"
                    aria-pressed={theme === 'dark'}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      theme === 'dark'
                        ? 'bg-slate-900 text-white dark:bg-white/16 dark:text-white'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>
                      {topLanguage === 'ru'
                        ? UI_COPY.appearance.darkMode.ru
                        : UI_COPY.appearance.darkMode.en}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTheme('light')}
                    data-testid="drawer-theme-light"
                    aria-pressed={theme === 'light'}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      theme === 'light'
                        ? 'bg-amber-100 text-amber-950 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    <span>
                      {topLanguage === 'ru'
                        ? UI_COPY.appearance.lightMode.ru
                        : UI_COPY.appearance.lightMode.en}
                    </span>
                  </button>
                </div>
              </div>

              <div className="h-px bg-slate-200/80 dark:bg-white/8" />

              {/* Text Size Stepper */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <Type className="h-4 w-4 text-indigo-500 dark:text-sky-300" />
                  <span>
                    {formatDualLabel(UI_COPY.appearance.fontSize, topLanguage)}
                  </span>
                </span>

                <div className="flex items-center gap-1.5">
                  {!isDefaultScale && (
                    <button
                      type="button"
                      onClick={onResetFont}
                      data-testid="drawer-font-reset"
                      className="rounded-lg bg-slate-200/70 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/16"
                    >
                      {topLanguage === 'ru'
                        ? UI_COPY.appearance.resetFont.ru
                        : UI_COPY.appearance.resetFont.en}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onDecreaseFont}
                    disabled={!canDecreaseFont}
                    data-testid="drawer-font-decrease"
                    aria-label={UI_COPY.appearance.decreaseFont.en}
                    className="inline-flex h-9 w-10 items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 transition active:scale-95 enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:enabled:hover:bg-white/12"
                  >
                    <Minus className="h-3 w-3" />
                    <span>A</span>
                  </button>

                  <span
                    data-testid="drawer-font-value"
                    className="min-w-12 text-center text-xs font-extrabold tabular-nums text-sky-700 dark:text-sky-300"
                  >
                    {fontPct}%
                  </span>

                  <button
                    type="button"
                    onClick={onIncreaseFont}
                    disabled={!canIncreaseFont}
                    data-testid="drawer-font-increase"
                    aria-label={UI_COPY.appearance.increaseFont.en}
                    className="inline-flex h-9 w-10 items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800 transition active:scale-95 enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:enabled:hover:bg-white/12"
                  >
                    <Plus className="h-3 w-3" />
                    <span>A</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Other Controls */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onToggleSound}
                className="flex min-h-12 items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition active:scale-[0.99] hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  )}
                  <span>
                    {formatDualLabel(
                      UI_COPY.statsDrawer.soundToggle,
                      topLanguage
                    )}
                  </span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    soundEnabled
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                      : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleSpicyLock}
                className="flex min-h-12 items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition active:scale-[0.99] hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <Flame className="h-4 w-4 text-rose-500 dark:text-rose-400" />
                  <span>
                    {formatDualLabel(
                      UI_COPY.statsDrawer.spicyToggle,
                      topLanguage
                    )}
                  </span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                    spicyUnlocked
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                      : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {spicyUnlocked ? (
                    <>
                      <Unlock className="h-3 w-3" />
                      <span>18+ ON</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      <span>OFF</span>
                    </>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetClick}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition active:scale-[0.99] ${
                  confirmingReset
                    ? 'border-rose-400 bg-rose-100 text-rose-900 dark:border-rose-400/70 dark:bg-rose-500/25 dark:text-rose-100'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>
                  {formatDualLabel(
                    confirmingReset
                      ? UI_COPY.statsDrawer.confirmReset
                      : UI_COPY.statsDrawer.resetVotes,
                    topLanguage
                  )}
                </span>
              </button>
            </div>
          </div>
        ) : summary.favoriteQuestions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-white/8 dark:bg-white/[0.03]">
            <Heart className="mx-auto mb-2.5 h-6 w-6 text-slate-400 dark:text-slate-500" />
            <BilingualBlock
              text={UI_COPY.statsDrawer.emptyFavorites}
              topLanguage={topLanguage}
              primaryClassName="text-sm text-slate-700 dark:text-slate-300"
              secondaryClassName="text-xs text-slate-500 dark:text-slate-400"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {summary.favoriteQuestions.map((q) => {
              const cat = CATEGORY_MAP[q.category];
              return (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onOpenFavorite(q.id);
                      handleClose();
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {cat.emoji} {formatDualLabel(cat.label, topLanguage)}
                    </span>
                    {q.prompt && (
                      <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
                        {topLanguage === 'ru' ? q.prompt.ru : q.prompt.en}
                      </p>
                    )}
                    <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                      A: {topLanguage === 'ru' ? q.optionA.ru : q.optionA.en}
                    </p>
                    <p className="mt-1 text-xs text-sky-700 dark:text-sky-300/90 line-clamp-2">
                      B: {topLanguage === 'ru' ? q.optionB.ru : q.optionB.en}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(q.id)}
                    aria-label="Remove favorite"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 hover:bg-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
                  >
                    <Heart className="h-4 w-4" fill="currentColor" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalSheet>
  );
}

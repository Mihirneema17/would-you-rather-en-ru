import { useState } from 'react';
import {
  Flame,
  Heart,
  Lock,
  RotateCcw,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORY_MAP } from '../data/categories';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import type { AggregateSummary } from '../hooks/useGameState';
import type { LanguageCode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';
import { ModalSheet } from './ModalSheet';

interface StatsDrawerProps {
  open: boolean;
  topLanguage: LanguageCode;
  spicyUnlocked: boolean;
  soundEnabled: boolean;
  summary: AggregateSummary;
  onClose: () => void;
  onToggleSpicyLock: () => void;
  onToggleSound: () => void;
  onResetVotes: () => void;
  onOpenFavorite: (questionId: string) => void;
  onRemoveFavorite: (questionId: string) => void;
}

export function StatsDrawer({
  open,
  topLanguage,
  spicyUnlocked,
  soundEnabled,
  summary,
  onClose,
  onToggleSpicyLock,
  onToggleSound,
  onResetVotes,
  onOpenFavorite,
  onRemoveFavorite,
}: StatsDrawerProps) {
  const [tab, setTab] = useState<'stats' | 'favorites'>('stats');
  const [confirmingReset, setConfirmingReset] = useState(false);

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
      panelClassName="flex max-h-[85dvh] flex-col border-white/12 bg-[#141824] p-0 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
        <div id="stats-drawer-title">
          <BilingualBlock
            text={UI_COPY.statsDrawer.title}
            topLanguage={topLanguage}
            primaryClassName="text-base font-bold text-white"
            secondaryClassName="text-xs text-slate-400"
          />
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close drawer"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-slate-300 hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Animated Tabs */}
      <div className="grid grid-cols-2 gap-2 border-b border-white/8 px-5 py-3">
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
              className="relative min-h-10 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 transition"
            >
              {isActive && (
                <motion.span
                  layoutId="drawer-tab-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-white/14"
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
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5">
                <p className="text-2xl font-extrabold tabular-nums text-white">
                  {summary.totalAnswered}
                  <span className="text-sm font-medium text-slate-400">
                    {' '}
                    / {summary.totalAvailable}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {formatDualLabel(UI_COPY.statsDrawer.answered, topLanguage)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5">
                <p className="text-2xl font-extrabold tabular-nums text-sky-300">
                  {summary.majorityRate}%
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {formatDualLabel(
                    UI_COPY.statsDrawer.majorityRate,
                    topLanguage
                  )}
                </p>
              </div>
            </div>

            {/* Per-category bars */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              {summary.categoryProgress.map((item) => {
                const meta = CATEGORY_MAP[item.id];
                const pct =
                  item.total > 0
                    ? Math.round((item.answered / item.total) * 100)
                    : 0;
                return (
                  <div key={item.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        {meta.emoji} {formatDualLabel(meta.label, topLanguage)}
                      </span>
                      <span className="tabular-nums text-slate-400">
                        {item.answered}/{item.total}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${meta.progressBarClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onToggleSound}
                className="flex min-h-12 items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition active:scale-[0.99] hover:bg-white/[0.08]"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-emerald-400" />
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
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleSpicyLock}
                className="flex min-h-12 items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition active:scale-[0.99] hover:bg-white/[0.08]"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
                  <Flame className="h-4 w-4 text-rose-400" />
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
                      ? 'bg-rose-500/20 text-rose-200'
                      : 'bg-white/10 text-slate-300'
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
                    ? 'border-rose-400/70 bg-rose-500/25 text-rose-100'
                    : 'border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]'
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
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-center">
            <Heart className="mx-auto mb-2.5 h-6 w-6 text-slate-500" />
            <BilingualBlock
              text={UI_COPY.statsDrawer.emptyFavorites}
              topLanguage={topLanguage}
              primaryClassName="text-sm text-slate-300"
              secondaryClassName="text-xs text-slate-400"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {summary.favoriteQuestions.map((q) => {
              const cat = CATEGORY_MAP[q.category];
              return (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onOpenFavorite(q.id);
                      handleClose();
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="text-[11px] font-semibold text-slate-400">
                      {cat.emoji} {formatDualLabel(cat.label, topLanguage)}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-slate-100 line-clamp-2">
                      A: {topLanguage === 'ru' ? q.optionA.ru : q.optionA.en}
                    </p>
                    <p className="mt-1 text-xs text-sky-300/90 line-clamp-2">
                      B: {topLanguage === 'ru' ? q.optionB.ru : q.optionB.en}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(q.id)}
                    aria-label="Remove favorite"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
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

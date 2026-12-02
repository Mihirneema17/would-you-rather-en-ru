import { ArrowRight, CheckCircle2, Lock, Shuffle } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES } from '../data/categories';
import { CATEGORY_TOTAL_COUNTS } from '../data/questions';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import type { AggregateSummary } from '../hooks/useGameState';
import { formatVoteCount } from '../lib/percentages';
import type { CategoryId, LanguageCode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';

interface HomeViewProps {
  topLanguage: LanguageCode;
  spicyUnlocked: boolean;
  summary: AggregateSummary;
  onSelectCategory: (id: CategoryId) => void;
  onSelectMixAll: () => void;
}

export function HomeView({
  topLanguage,
  spicyUnlocked,
  summary,
  onSelectCategory,
  onSelectMixAll,
}: HomeViewProps) {
  const progressByCategory = Object.fromEntries(
    summary.categoryProgress.map((item) => [item.id, item])
  );

  const mixPct =
    summary.totalAvailable > 0
      ? Math.round((summary.totalAnswered / summary.totalAvailable) * 100)
      : 0;

  return (
    <motion.section
      key="home-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Category selection home"
      className="px-safe mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 py-4 sm:gap-6 sm:py-6 lg:px-10"
    >
      {/* Hero Title Row */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <BilingualBlock
            text={UI_COPY.home.heroTitle}
            topLanguage={topLanguage}
            primaryClassName="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            secondaryClassName="text-sm sm:text-base font-semibold text-sky-700 dark:text-sky-300/90 mt-0.5"
          />
          <BilingualBlock
            text={UI_COPY.home.heroSubtitle}
            topLanguage={topLanguage}
            primaryClassName="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5"
            secondaryClassName="text-xs text-slate-500 dark:text-slate-400 mt-0.5"
          />
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:shadow-none">
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-rose-500 to-sky-500 dark:from-rose-400 dark:to-sky-400" />
          <span className="tabular-nums">
            {formatVoteCount(summary.totalAnswered)} /{' '}
            {formatVoteCount(summary.totalAvailable)}{' '}
            {formatDualLabel(UI_COPY.statsDrawer.answered, topLanguage)}
          </span>
        </div>
      </div>

      {/* 8-Tile Full-Screen Responsive Bento Grid */}
      <div className="grid flex-1 auto-rows-fr grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-4">
        {/* Tile 1: Mix All Decks */}
        <motion.button
          type="button"
          data-testid="category-card-mix"
          onClick={onSelectMixAll}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.975 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-rose-100/80 via-indigo-50/90 to-sky-100/80 p-5 text-left shadow-lg transition-colors hover:border-indigo-400 sm:p-6 dark:border-white/18 dark:from-rose-500/20 dark:via-indigo-500/16 dark:to-sky-500/20 dark:shadow-xl dark:hover:border-white/35"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-sky-400/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-rose-500/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
          />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 text-sky-700 shadow-inner dark:border-white/15 dark:bg-white/10 dark:text-sky-200">
              <Shuffle className="h-6 w-6" />
            </span>
            <span className="rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-bold tabular-nums text-slate-800 dark:border-white/15 dark:bg-black/30 dark:text-slate-200">
              {formatVoteCount(summary.totalAvailable)}{' '}
              {topLanguage === 'ru'
                ? UI_COPY.home.cardsWord.ru
                : UI_COPY.home.cardsWord.en}
            </span>
          </div>

          <div className="relative z-10 my-4">
            <BilingualBlock
              text={UI_COPY.home.mixTitle}
              topLanguage={topLanguage}
              primaryClassName="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              secondaryClassName="text-sm font-semibold text-indigo-700 dark:text-sky-200/90 mt-0.5"
            />
            <BilingualBlock
              text={UI_COPY.home.mixDescription}
              topLanguage={topLanguage}
              primaryClassName="text-xs sm:text-sm text-slate-700 dark:text-slate-200/90 mt-2 leading-snug"
              secondaryClassName="text-xs text-slate-500 dark:text-slate-300/75 mt-0.5 leading-snug"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-sky-500 transition-all duration-500 dark:from-rose-400 dark:to-sky-400"
                style={{ width: `${mixPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                {formatVoteCount(summary.totalAnswered)}/
                {formatVoteCount(summary.totalAvailable)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/8 px-3 py-1 transition group-hover:bg-slate-900/14 dark:bg-white/15 dark:group-hover:bg-white/25">
                <span>{formatDualLabel(UI_COPY.home.playCta, topLanguage)}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </motion.button>

        {/* Tiles 2-8: 7 Category Decks */}
        {CATEGORIES.map((category, index) => {
          const stats = progressByCategory[category.id] ?? {
            answered: 0,
            total: CATEGORY_TOTAL_COUNTS[category.id],
          };
          const pct =
            stats.total > 0
              ? Math.round((stats.answered / stats.total) * 100)
              : 0;
          const isCompleted = stats.total > 0 && stats.answered >= stats.total;
          const isLockedSpicy = Boolean(category.isAdult && !spicyUnlocked);

          return (
            <motion.button
              key={category.id}
              type="button"
              data-testid={`category-card-${category.id}`}
              onClick={() => onSelectCategory(category.id)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: (index + 1) * 0.045,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.975 }}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-gradient-to-br p-5 text-left shadow-lg transition-colors sm:p-6 dark:shadow-xl ${category.cardGradientClass}`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125 ${category.cardGlowClass}`}
              />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 text-2xl shadow-inner dark:border-white/12 dark:bg-black/25">
                  {category.emoji}
                </span>

                {isLockedSpicy ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-800 dark:border-rose-400/40 dark:bg-rose-500/20 dark:text-rose-200">
                    <Lock className="h-3 w-3" />
                    <span>18+</span>
                  </span>
                ) : isCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-500/20 dark:text-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>
                      {topLanguage === 'ru'
                        ? UI_COPY.home.completedBadge.ru
                        : UI_COPY.home.completedBadge.en}
                    </span>
                  </span>
                ) : (
                  <span className="rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-bold tabular-nums text-slate-800 dark:border-white/12 dark:bg-black/25 dark:text-slate-200">
                    {formatVoteCount(stats.total)}{' '}
                    {topLanguage === 'ru'
                      ? UI_COPY.home.cardsWord.ru
                      : UI_COPY.home.cardsWord.en}
                  </span>
                )}
              </div>

              <div className="relative z-10 my-4">
                <BilingualBlock
                  text={category.label}
                  topLanguage={topLanguage}
                  primaryClassName="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                  secondaryClassName="text-sm font-semibold text-slate-700 dark:text-slate-200/85 mt-0.5"
                />
                <BilingualBlock
                  text={category.description}
                  topLanguage={topLanguage}
                  primaryClassName="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-snug"
                  secondaryClassName="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug"
                />
              </div>

              <div className="relative z-10 flex flex-col gap-2">
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${category.progressBarClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                  <span className="tabular-nums text-slate-600 dark:text-slate-300">
                    {formatVoteCount(stats.answered)}/
                    {formatVoteCount(stats.total)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/8 px-3 py-1 transition group-hover:bg-slate-900/14 dark:bg-white/10 dark:group-hover:bg-white/20">
                    <span>
                      {formatDualLabel(UI_COPY.home.playCta, topLanguage)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
}

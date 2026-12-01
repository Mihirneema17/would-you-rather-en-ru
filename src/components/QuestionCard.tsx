import { useState } from 'react';
import { Check, Heart, Share2 } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { CATEGORY_MAP } from '../data/categories';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import { formatVoteCount } from '../lib/percentages';
import type {
  LanguageCode,
  PercentageResult,
  Question,
  VoteChoice,
} from '../types/game';
import { AnimatedPercent } from './AnimatedPercent';
import { BilingualBlock } from './BilingualBlock';

interface QuestionCardProps {
  question: Question;
  topLanguage: LanguageCode;
  userVote: VoteChoice | null;
  stats: PercentageResult | null;
  isFavorite: boolean;
  onVote: (choice: VoteChoice) => void;
  onToggleFavorite: (questionId: string) => void;
  onSwipeAdvance?: () => void;
}

interface OptionVisualConfig {
  choice: VoteChoice;
  badgeLabel: string;
  surfaceClass: string;
  barClass: string;
  selectedBorderClass: string;
  idleHoverClass: string;
  badgeBgClass: string;
}

const OPTION_CONFIGS: OptionVisualConfig[] = [
  {
    choice: 'A',
    badgeLabel: 'A',
    surfaceClass: 'arena-card-a',
    barClass:
      'bg-gradient-to-r from-rose-500/22 via-pink-400/18 to-rose-300/10 dark:from-rose-500/40 dark:via-pink-500/30 dark:to-rose-400/15',
    selectedBorderClass:
      'border-rose-500 ring-1 ring-rose-500/30 shadow-[0_0_28px_rgba(244,63,94,0.18)] dark:border-rose-400/85 dark:ring-rose-400/40 dark:shadow-[0_0_36px_rgba(255,77,109,0.28)]',
    idleHoverClass: 'hover:border-rose-400 dark:hover:border-rose-400/55',
    badgeBgClass:
      'bg-rose-500/12 text-rose-700 border-rose-300 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-400/45',
  },
  {
    choice: 'B',
    badgeLabel: 'B',
    surfaceClass: 'arena-card-b',
    barClass:
      'bg-gradient-to-r from-sky-500/22 via-cyan-400/18 to-indigo-300/10 dark:from-sky-500/40 dark:via-cyan-500/28 dark:to-indigo-400/15',
    selectedBorderClass:
      'border-sky-500 ring-1 ring-sky-500/30 shadow-[0_0_28px_rgba(14,165,233,0.18)] dark:border-sky-400/85 dark:ring-sky-400/40 dark:shadow-[0_0_36px_rgba(56,189,248,0.28)]',
    idleHoverClass: 'hover:border-sky-400 dark:hover:border-sky-400/55',
    badgeBgClass:
      'bg-sky-500/12 text-sky-700 border-sky-300 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/45',
  },
];

export function QuestionCard({
  question,
  topLanguage,
  userVote,
  stats,
  isFavorite,
  onVote,
  onToggleFavorite,
  onSwipeAdvance,
}: QuestionCardProps) {
  const [copiedToast, setCopiedToast] = useState(false);
  const category = CATEGORY_MAP[question.category];
  const promptText = question.prompt ?? UI_COPY.defaultPrompt;
  const isAnswered = userVote !== null && stats !== null;

  async function handleShare() {
    const shareText = [
      `${promptText.en} / ${promptText.ru}`,
      `A: ${question.optionA.en} / ${question.optionA.ru}`,
      `B: ${question.optionB.en} / ${question.optionB.ru}`,
    ].join('\n');

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Would You Rather — EN / RU',
          text: shareText,
        });
        return;
      } catch {
        // User canceled native share or browser blocked it; fall back gracefully.
      }
    }

    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopiedToast(true);
        window.setTimeout(() => setCopiedToast(false), 1800);
      } catch {
        // Ignore clipboard errors cleanly.
      }
    }
  }

  function handleDragEnd(
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    if (!onSwipeAdvance) return;
    if (info.offset.x < -75 || info.velocity.x < -420) {
      onSwipeAdvance();
    }
  }

  return (
    <section
      aria-label="Current dilemma"
      className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-3 sm:gap-4"
    >
      {/* Category tag + Prompt + Share / Favorite actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs sm:text-sm font-semibold ${category.accentClass}`}
          >
            <span>{category.emoji}</span>
            <span>{formatDualLabel(category.label, topLanguage)}</span>
          </span>

          {onSwipeAdvance && (
            <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-500">
              · {formatDualLabel(UI_COPY.home.swipeHint, topLanguage)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {copiedToast && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
              {formatDualLabel(UI_COPY.shareCopied, topLanguage)}
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(question.id)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            aria-pressed={isFavorite}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-90 ${
              isFavorite
                ? 'border-rose-400 bg-rose-100 text-rose-600 dark:border-rose-400/60 dark:bg-rose-500/20 dark:text-rose-300'
                : 'border-slate-300/80 bg-white/80 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300 dark:hover:bg-white/12'
            }`}
          >
            <Heart
              className="h-4 w-4"
              fill={isFavorite ? 'currentColor' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="Share bilingual question"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300/80 bg-white/80 text-slate-600 transition active:scale-90 hover:bg-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300 dark:hover:bg-white/12"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bilingual prompt header */}
      <div className="px-0.5">
        <BilingualBlock
          text={promptText}
          topLanguage={topLanguage}
          primaryClassName="wyr-prompt-primary font-extrabold tracking-tight text-slate-900 dark:text-white"
          secondaryClassName="wyr-prompt-secondary font-medium text-slate-600 dark:text-slate-400 mt-0.5"
        />
      </div>

      {/* Animated Swipeable Top/Bottom Full-Height Arena */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 36, scale: 0.985 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -36, scale: 0.985 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          drag={onSwipeAdvance ? 'x' : false}
          dragConstraints={{ left: -140, right: 20 }}
          dragElastic={0.18}
          dragSnapToOrigin
          onDragEnd={handleDragEnd}
          className="relative grid min-h-0 flex-1 grid-cols-1 auto-rows-fr gap-3.5 sm:gap-4 lg:gap-5"
        >
          {OPTION_CONFIGS.map((config) => {
            const optionText =
              config.choice === 'A' ? question.optionA : question.optionB;
            const isPicked = userVote === config.choice;
            const percent =
              stats === null
                ? 0
                : config.choice === 'A'
                  ? stats.percentA
                  : stats.percentB;

            return (
              <motion.button
                key={config.choice}
                type="button"
                disabled={isAnswered}
                onClick={() => onVote(config.choice)}
                aria-pressed={isPicked}
                data-testid={`option-${config.choice}`}
                animate={{
                  scale: isAnswered && !isPicked ? 0.988 : 1,
                  opacity: isAnswered && !isPicked ? 0.72 : 1,
                }}
                whileHover={isAnswered ? undefined : { y: -2 }}
                whileTap={isAnswered ? undefined : { scale: 0.982 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className={`group relative flex h-full min-h-[140px] w-full flex-col justify-center overflow-hidden rounded-3xl border p-5 text-left transition-colors sm:p-7 lg:p-9 ${config.surfaceClass} ${
                  isAnswered
                    ? isPicked
                      ? config.selectedBorderClass
                      : 'border-slate-200 dark:border-white/8'
                    : `border-slate-200/90 dark:border-white/14 ${config.idleHoverClass}`
                }`}
              >
                {/* GPU-composited percentage sweep bar (always mounted so scaleX animates 0 -> N%) */}
                <motion.div
                  aria-hidden="true"
                  data-testid={`fill-bar-${config.choice}`}
                  initial={false}
                  animate={{ scaleX: isAnswered ? percent / 100 : 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'left center' }}
                  className={`pointer-events-none absolute inset-0 ${config.barClass}`}
                />

                <div className="relative z-10 flex w-full items-center justify-between gap-4 sm:gap-6">
                  <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:gap-5">
                    <span
                      className={`mt-1 inline-flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl border text-sm sm:text-base font-extrabold ${config.badgeBgClass}`}
                    >
                      {config.badgeLabel}
                    </span>

                    <BilingualBlock
                      text={optionText}
                      topLanguage={topLanguage}
                      showLangTags
                      primaryClassName="wyr-option-primary font-bold text-slate-900 dark:text-slate-50"
                      secondaryClassName="wyr-option-secondary font-normal text-slate-600 dark:text-slate-300 mt-2"
                      className="min-w-0 flex-1"
                    />
                  </div>

                  {isAnswered && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.84 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 24,
                      }}
                      className="flex shrink-0 flex-col items-end gap-1.5"
                    >
                      <AnimatedPercent
                        value={percent}
                        testId={`percent-${config.choice}`}
                        className="text-[clamp(1.75rem,4.5vw,3.5rem)] leading-none font-black tracking-tight tabular-nums text-slate-900 dark:text-white"
                      />
                      {isPicked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/10 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-slate-900 backdrop-blur-sm dark:bg-white/18 dark:text-white">
                          <Check className="h-3.5 w-3.5" />
                          <span>
                            {topLanguage === 'ru'
                              ? UI_COPY.yourChoice.ru
                              : UI_COPY.yourChoice.en}
                          </span>
                        </span>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.button>
            );
          })}

          {/* Centered Floating VS Medallion */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: isAnswered ? 0.92 : 1,
              rotate: isAnswered ? 360 : 0,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-300 bg-[#F6F7FB] text-xs font-black tracking-wider text-slate-800 shadow-[0_4px_16px_rgba(15,23,42,0.12)] sm:h-12 sm:w-12 dark:border-white/20 dark:bg-[#08090D] dark:text-slate-100 dark:shadow-[0_0_24px_rgba(0,0,0,0.8)]"
          >
            VS
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Post-answer verdict & vote count */}
      <AnimatePresence>
        {isAnswered && stats && (
          <motion.div
            key="vote-summary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            data-testid="vote-summary"
            className="surface-glass flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-xs sm:text-sm text-slate-700 dark:border-white/12 dark:text-slate-200"
          >
            <span className="font-bold text-slate-900 dark:text-white">
              {formatDualLabel(UI_COPY.verdicts[stats.verdict], topLanguage)}
            </span>
            <span className="tabular-nums text-slate-600 dark:text-slate-300">
              {formatVoteCount(stats.totalVotes)}{' '}
              {formatDualLabel(UI_COPY.votesWord, topLanguage)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

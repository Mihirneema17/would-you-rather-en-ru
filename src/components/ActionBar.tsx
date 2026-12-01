import { ArrowRight, SkipForward } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import { formatVoteCount } from '../lib/percentages';
import type { LanguageCode } from '../types/game';

interface ActionBarProps {
  topLanguage: LanguageCode;
  hasAnsweredCurrent: boolean;
  hasCurrentQuestion: boolean;
  answeredCount: number;
  totalCount: number;
  onSkip: () => void;
  onNext: () => void;
}

export function ActionBar({
  topLanguage,
  hasAnsweredCurrent,
  hasCurrentQuestion,
  answeredCount,
  totalCount,
  onSkip,
  onNext,
}: ActionBarProps) {
  const progressPct =
    totalCount > 0 ? Math.min(100, Math.round((answeredCount / totalCount) * 100)) : 0;

  return (
    <footer className="pb-safe px-safe sticky bottom-0 z-20 border-t border-slate-200/80 bg-[#F6F7FB]/90 pt-3 backdrop-blur-xl transition-colors dark:border-white/6 dark:bg-[#08090D]/90 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex flex-1 items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <motion.div
              className="h-full w-full rounded-full bg-gradient-to-r from-rose-500 to-sky-500 dark:to-sky-400"
              initial={false}
              animate={{ scaleX: progressPct / 100 }}
              style={{ transformOrigin: 'left center' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
            {formatVoteCount(answeredCount)} / {formatVoteCount(totalCount)}
          </span>
        </div>

        {hasCurrentQuestion && (
          <div className="sm:w-72 lg:w-80">
            <AnimatePresence mode="wait" initial={false}>
              {!hasAnsweredCurrent ? (
                <motion.button
                  key="skip-btn"
                  type="button"
                  onClick={onSkip}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-300/80 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:shadow-none dark:hover:bg-white/12"
                >
                  <SkipForward className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  <span>{formatDualLabel(UI_COPY.skip, topLanguage)}</span>
                </motion.button>
              ) : (
                <motion.button
                  key="next-btn"
                  type="button"
                  onClick={onNext}
                  data-testid="next-button"
                  initial={{ opacity: 0, scale: 0.95, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110"
                >
                  <span>{formatDualLabel(UI_COPY.next, topLanguage)}</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </footer>
  );
}

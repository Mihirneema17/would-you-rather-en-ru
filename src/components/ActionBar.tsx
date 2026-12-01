import { ArrowRight, SkipForward } from 'lucide-react';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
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
    <footer className="pb-safe px-safe sticky bottom-0 z-20 border-t border-white/5 bg-[#0B0C10]/90 pt-2.5 backdrop-blur-xl">
      <div className="mx-auto flex max-w-lg flex-col gap-2.5">
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 to-sky-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-[11px] font-semibold tabular-nums text-slate-400">
            {answeredCount} / {totalCount}
          </span>
        </div>

        {hasCurrentQuestion && (
          <div className="flex items-center gap-2.5">
            {!hasAnsweredCurrent ? (
              <button
                type="button"
                onClick={onSkip}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition active:scale-[0.98] hover:bg-white/10"
              >
                <SkipForward className="h-4 w-4 text-slate-400" />
                <span>{formatDualLabel(UI_COPY.skip, topLanguage)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onNext}
                data-testid="next-button"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition active:scale-[0.98] hover:brightness-110"
              >
                <span>{formatDualLabel(UI_COPY.next, topLanguage)}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}

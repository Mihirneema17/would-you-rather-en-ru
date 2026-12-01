import { useState } from 'react';
import { Check, Heart, Share2 } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import { formatVoteCount } from '../lib/percentages';
import type {
  LanguageCode,
  PercentageResult,
  Question,
  VoteChoice,
} from '../types/game';
import { BilingualBlock } from './BilingualBlock';

interface QuestionCardProps {
  question: Question;
  topLanguage: LanguageCode;
  userVote: VoteChoice | null;
  stats: PercentageResult | null;
  isFavorite: boolean;
  onVote: (choice: VoteChoice) => void;
  onToggleFavorite: (questionId: string) => void;
}

interface OptionVisualConfig {
  choice: VoteChoice;
  badgeLabel: string;
  barClass: string;
  selectedBorderClass: string;
  idleHoverClass: string;
  badgeBgClass: string;
}

const OPTION_CONFIGS: OptionVisualConfig[] = [
  {
    choice: 'A',
    badgeLabel: 'A',
    barClass: 'bg-gradient-to-r from-rose-500/35 to-pink-500/20',
    selectedBorderClass:
      'border-rose-400/80 shadow-[0_0_24px_rgba(255,77,109,0.22)]',
    idleHoverClass: 'hover:border-rose-400/45 hover:bg-rose-500/[0.07]',
    badgeBgClass: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
  },
  {
    choice: 'B',
    badgeLabel: 'B',
    barClass: 'bg-gradient-to-r from-sky-500/35 to-indigo-500/20',
    selectedBorderClass:
      'border-sky-400/80 shadow-[0_0_24px_rgba(56,189,248,0.22)]',
    idleHoverClass: 'hover:border-sky-400/45 hover:bg-sky-500/[0.07]',
    badgeBgClass: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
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
}: QuestionCardProps) {
  const [copiedToast, setCopiedToast] = useState(false);
  const category = CATEGORY_MAP[question.category];
  const promptText = question.prompt ?? UI_COPY.defaultPrompt;
  const isAnswered = userVote !== null && stats !== null;

  async function handleShare() {
    const shareText = [
      'Would you rather… / Что ты выберешь?',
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

  return (
    <section
      key={question.id}
      aria-label="Current dilemma"
      className="animate-card-enter mx-auto flex w-full max-w-lg flex-col gap-3.5"
    >
      {/* Category tag + Share / Favorite actions */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${category.accentClass}`}
        >
          <span>{category.emoji}</span>
          <span>{formatDualLabel(category.label, topLanguage)}</span>
        </span>

        <div className="flex items-center gap-1.5">
          {copiedToast && (
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-200">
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
                ? 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition active:scale-90 hover:bg-white/10"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bilingual prompt header */}
      <div className="px-1">
        <BilingualBlock
          text={promptText}
          topLanguage={topLanguage}
          primaryClassName="text-lg font-bold tracking-tight text-slate-50"
          secondaryClassName="text-sm font-medium text-slate-400"
        />
      </div>

      {/* Option A & Option B cards with floating VS badge */}
      <div className="relative flex flex-col gap-3">
        {OPTION_CONFIGS.map((config, idx) => {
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
            <div key={config.choice} className="relative">
              <button
                type="button"
                disabled={isAnswered}
                onClick={() => onVote(config.choice)}
                aria-pressed={isPicked}
                data-testid={`option-${config.choice}`}
                className={`group relative w-full overflow-hidden rounded-2xl border bg-[#141824] p-4 text-left transition duration-200 ${
                  isAnswered
                    ? isPicked
                      ? config.selectedBorderClass
                      : 'border-white/8 opacity-80'
                    : `border-white/12 active:scale-[0.985] ${config.idleHoverClass}`
                }`}
              >
                {/* Animated percentage fill bar */}
                {isAnswered && (
                  <div
                    aria-hidden="true"
                    style={{ width: `${percent}%` }}
                    className={`vote-bar-fill pointer-events-none absolute inset-y-0 left-0 ${config.barClass}`}
                  />
                )}

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${config.badgeBgClass}`}
                    >
                      {config.badgeLabel}
                    </span>

                    <BilingualBlock
                      text={optionText}
                      topLanguage={topLanguage}
                      showLangTags
                      primaryClassName="text-[16px] sm:text-[17px] font-semibold text-slate-50 leading-snug"
                      secondaryClassName="text-[14px] sm:text-[15px] font-normal text-slate-300 leading-snug"
                      className="min-w-0 flex-1"
                    />
                  </div>

                  {isAnswered && (
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        data-testid={`percent-${config.choice}`}
                        className="text-2xl font-extrabold tracking-tight tabular-nums text-white"
                      >
                        {percent}%
                      </span>
                      {isPicked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Check className="h-3 w-3" />
                          <span>
                            {topLanguage === 'ru'
                              ? UI_COPY.yourChoice.ru
                              : UI_COPY.yourChoice.en}
                          </span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>

              {idx === 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 left-1/2 z-20 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-white/15 bg-[#0B0C10] text-[11px] font-extrabold tracking-wider text-slate-300 shadow-lg"
                >
                  VS
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Post-answer verdict & vote count */}
      {isAnswered && stats && (
        <div
          data-testid="vote-summary"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs text-slate-300"
        >
          <span className="font-semibold text-slate-100">
            {formatDualLabel(UI_COPY.verdicts[stats.verdict], topLanguage)}
          </span>
          <span className="tabular-nums text-slate-400">
            {formatVoteCount(stats.totalVotes)}{' '}
            {formatDualLabel(UI_COPY.votesWord, topLanguage)}
          </span>
        </div>
      )}
    </section>
  );
}

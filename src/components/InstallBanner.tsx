import { Smartphone, X } from 'lucide-react';
import { UI_COPY } from '../data/uiCopy';
import type { LanguageCode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';

interface InstallBannerProps {
  visible: boolean;
  topLanguage: LanguageCode;
  onOpenGuide: () => void;
  onDismiss: () => void;
}

export function InstallBanner({
  visible,
  topLanguage,
  onOpenGuide,
  onDismiss,
}: InstallBannerProps) {
  if (!visible) return null;

  return (
    <div className="font-scalable px-safe pt-2.5 lg:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 rounded-2xl border border-sky-300/80 bg-sky-50 px-4 py-2.5 dark:border-sky-400/25 dark:bg-sky-500/10">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Smartphone className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
          <BilingualBlock
            text={UI_COPY.install.bannerText}
            topLanguage={topLanguage}
            primaryClassName="text-xs font-semibold text-sky-950 dark:text-sky-100 leading-tight"
            secondaryClassName="text-[11px] text-sky-700 dark:text-sky-200/75 leading-tight mt-0.5"
            className="min-w-0"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onOpenGuide}
            className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white transition active:scale-95 dark:bg-sky-400 dark:text-slate-950"
          >
            {topLanguage === 'ru'
              ? UI_COPY.install.bannerCta.ru
              : UI_COPY.install.bannerCta.en}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss install banner"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sky-700/80 hover:bg-sky-200/60 dark:text-sky-200/70 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

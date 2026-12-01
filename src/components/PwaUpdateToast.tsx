import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { UI_COPY } from '../data/uiCopy';
import type { LanguageCode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';

interface PwaUpdateToastProps {
  topLanguage: LanguageCode;
}

export function PwaUpdateToast({ topLanguage }: PwaUpdateToastProps) {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className="font-scalable px-safe fixed bottom-24 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur-lg dark:border-emerald-400/35 dark:bg-[#141824]/95">
        <BilingualBlock
          text={UI_COPY.pwaUpdate.message}
          topLanguage={topLanguage}
          primaryClassName="text-xs font-semibold text-slate-900 dark:text-white"
          secondaryClassName="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5"
        />
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void updateServiceWorker(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white dark:bg-emerald-400 dark:text-slate-950"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              {topLanguage === 'ru'
                ? UI_COPY.pwaUpdate.button.ru
                : UI_COPY.pwaUpdate.button.en}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            aria-label="Dismiss update notification"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { Flame, ShieldAlert, X } from 'lucide-react';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import type { LanguageCode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';

interface SpicyGateModalProps {
  open: boolean;
  topLanguage: LanguageCode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SpicyGateModal({
  open,
  topLanguage,
  onConfirm,
  onCancel,
}: SpicyGateModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spicy-gate-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="pb-safe w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#141824] p-5 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
            <Flame className="h-6 w-6" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-slate-400 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div id="spicy-gate-title">
          <BilingualBlock
            text={UI_COPY.spicyModal.title}
            topLanguage={topLanguage}
            primaryClassName="text-lg font-bold text-white"
            secondaryClassName="text-sm font-semibold text-rose-200/80"
          />
        </div>

        <BilingualBlock
          text={UI_COPY.spicyModal.body}
          topLanguage={topLanguage}
          primaryClassName="text-sm text-slate-300 leading-relaxed"
          secondaryClassName="text-xs text-slate-400 leading-relaxed"
          className="mt-3"
        />

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition active:scale-95 hover:bg-white/10"
          >
            {formatDualLabel(UI_COPY.spicyModal.cancel, topLanguage)}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="confirm-spicy-unlock"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition active:scale-95 hover:brightness-110"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>
              {topLanguage === 'ru'
                ? UI_COPY.spicyModal.confirm.ru
                : UI_COPY.spicyModal.confirm.en}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

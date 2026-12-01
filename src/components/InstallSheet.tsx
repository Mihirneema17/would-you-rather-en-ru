import { PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { UI_COPY } from '../data/uiCopy';
import { isIOSSafari } from '../lib/iosInstall';
import type { LanguageCode } from '../types/game';
import { BilingualBlock } from './BilingualBlock';
import { ModalSheet } from './ModalSheet';

interface InstallSheetProps {
  open: boolean;
  topLanguage: LanguageCode;
  onClose: () => void;
}

export function InstallSheet({ open, topLanguage, onClose }: InstallSheetProps) {
  const inSafari = isIOSSafari();
  const steps = [
    { icon: Share, text: UI_COPY.install.step1 },
    { icon: PlusSquare, text: UI_COPY.install.step2 },
    { icon: Smartphone, text: UI_COPY.install.step3 },
  ];

  return (
    <ModalSheet
      open={open}
      labelledBy="ios-install-title"
      onClose={onClose}
      maxWidthClass="max-w-lg"
      panelClassName="border-slate-200 bg-white p-5 sm:p-6 dark:border-white/12 dark:bg-[#141824]"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div id="ios-install-title">
          <BilingualBlock
            text={UI_COPY.install.sheetTitle}
            topLanguage={topLanguage}
            primaryClassName="text-lg font-bold text-slate-900 dark:text-white"
            secondaryClassName="text-sm font-medium text-sky-700 dark:text-sky-300"
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close install instructions"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <BilingualBlock
        text={UI_COPY.install.sheetSubtitle}
        topLanguage={topLanguage}
        primaryClassName="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
        secondaryClassName="text-xs text-slate-500 dark:text-slate-400 leading-relaxed"
      />

      <ol className="mt-4 flex flex-col gap-2.5">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={index}
              className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-white/8 dark:bg-white/[0.03]"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                <Icon className="h-4 w-4" />
              </span>
              <BilingualBlock
                text={step.text}
                topLanguage={topLanguage}
                primaryClassName="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug"
                secondaryClassName="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5"
              />
            </li>
          );
        })}
      </ol>

      {!inSafari && (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-400/25 dark:bg-amber-500/10">
          <BilingualBlock
            text={UI_COPY.install.nonSafariHint}
            topLanguage={topLanguage}
            primaryClassName="text-xs font-medium text-amber-900 dark:text-amber-200"
            secondaryClassName="text-[11px] text-amber-700 dark:text-amber-200/75"
          />
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white transition active:scale-95 hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
      >
        {topLanguage === 'ru'
          ? UI_COPY.install.gotIt.ru
          : UI_COPY.install.gotIt.en}
      </button>
    </ModalSheet>
  );
}

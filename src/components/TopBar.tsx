import { ArrowUpDown, BarChart3, Download } from 'lucide-react';
import { UI_COPY } from '../data/uiCopy';
import type { LanguageCode } from '../types/game';

interface TopBarProps {
  topLanguage: LanguageCode;
  answeredCount: number;
  favoritesCount: number;
  showInstallAction: boolean;
  onToggleTopLanguage: () => void;
  onOpenStats: () => void;
  onOpenInstall: () => void;
}

export function TopBar({
  topLanguage,
  answeredCount,
  favoritesCount,
  showInstallAction,
  onToggleTopLanguage,
  onOpenStats,
  onOpenInstall,
}: TopBarProps) {
  const badgeCount = favoritesCount > 0 ? favoritesCount : answeredCount;

  return (
    <header className="pt-safe px-safe sticky top-0 z-20 border-b border-white/5 bg-[#0B0C10]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-13 max-w-lg items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/icons/favicon.svg"
            alt=""
            className="h-8 w-8 rounded-lg shadow-sm ring-1 ring-white/15"
          />
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-50">
              {UI_COPY.appTitle}
            </h1>
            <p className="text-[11px] leading-none text-slate-400">
              Would You Rather · Выбор
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleTopLanguage}
            aria-label="Swap top language between English and Russian"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition active:scale-95 hover:bg-white/10"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-sky-400" />
            <span>{topLanguage === 'en' ? 'EN ↗ RU' : 'RU ↗ EN'}</span>
          </button>

          {showInstallAction && (
            <button
              type="button"
              onClick={onOpenInstall}
              aria-label="Add to iPhone Home Screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-sky-300 transition active:scale-95 hover:bg-sky-500/25"
            >
              <Download className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Stats, Favorites and Settings"
            className="relative inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-full border border-white/12 bg-white/5 px-2.5 text-slate-200 transition active:scale-95 hover:bg-white/10"
          >
            <BarChart3 className="h-4 w-4 text-rose-400" />
            {badgeCount > 0 && (
              <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-200">
                {badgeCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

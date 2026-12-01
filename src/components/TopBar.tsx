import {
  ArrowLeft,
  ArrowUpDown,
  BarChart3,
  Download,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import type { AppScreen, LanguageCode } from '../types/game';

interface TopBarProps {
  screen: AppScreen;
  topLanguage: LanguageCode;
  soundEnabled: boolean;
  answeredCount: number;
  favoritesCount: number;
  showInstallAction: boolean;
  onGoHome: () => void;
  onToggleTopLanguage: () => void;
  onToggleSound: () => void;
  onOpenStats: () => void;
  onOpenInstall: () => void;
}

export function TopBar({
  screen,
  topLanguage,
  soundEnabled,
  answeredCount,
  favoritesCount,
  showInstallAction,
  onGoHome,
  onToggleTopLanguage,
  onToggleSound,
  onOpenStats,
  onOpenInstall,
}: TopBarProps) {
  const badgeCount = favoritesCount > 0 ? favoritesCount : answeredCount;

  return (
    <header className="pt-safe px-safe sticky top-0 z-20 border-b border-white/6 bg-[#08090D]/80 backdrop-blur-xl lg:px-10">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2">
        {screen === 'play' ? (
          <button
            type="button"
            onClick={onGoHome}
            data-testid="back-home-button"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-100 transition active:scale-95 hover:bg-white/12"
          >
            <ArrowLeft className="h-4 w-4 text-sky-300" />
            <span>
              {formatDualLabel(UI_COPY.home.backToCategories, topLanguage)}
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <img
              src="/icons/favicon.svg"
              alt=""
              className="h-9 w-9 rounded-xl shadow-md ring-1 ring-white/15"
            />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-50">
                {UI_COPY.appTitle}
              </h1>
              <p className="text-[11px] leading-none text-slate-400">
                Would You Rather · Что ты выберешь?
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTopLanguage}
            aria-label="Swap top language between English and Russian"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-semibold text-slate-100 transition active:scale-95 hover:bg-white/12"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-sky-400" />
            <span>{topLanguage === 'en' ? 'EN ↗ RU' : 'RU ↗ EN'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-pressed={soundEnabled}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/6 text-slate-200 transition active:scale-95 hover:bg-white/12"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {showInstallAction && (
            <button
              type="button"
              onClick={onOpenInstall}
              aria-label="Add to Home Screen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-sky-300 transition active:scale-95 hover:bg-sky-500/25"
            >
              <Download className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Stats, Favorites and Settings"
            className="relative inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 text-slate-200 transition active:scale-95 hover:bg-white/12"
          >
            <BarChart3 className="h-4 w-4 text-rose-400" />
            {badgeCount > 0 && (
              <span className="rounded-full bg-white/12 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-100">
                {badgeCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

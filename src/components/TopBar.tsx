import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  BarChart3,
  Download,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import { DEFAULT_FONT_SCALE } from '../lib/storage';
import type { AppScreen, LanguageCode, ThemeMode } from '../types/game';

interface TopBarProps {
  screen: AppScreen;
  topLanguage: LanguageCode;
  theme: ThemeMode;
  fontScale: number;
  canIncreaseFont: boolean;
  canDecreaseFont: boolean;
  soundEnabled: boolean;
  answeredCount: number;
  favoritesCount: number;
  showInstallAction: boolean;
  onGoHome: () => void;
  onToggleTopLanguage: () => void;
  onToggleTheme: () => void;
  onIncreaseFont: () => void;
  onDecreaseFont: () => void;
  onResetFont: () => void;
  onToggleSound: () => void;
  onOpenStats: () => void;
  onOpenInstall: () => void;
}

export function TopBar({
  screen,
  topLanguage,
  theme,
  fontScale,
  canIncreaseFont,
  canDecreaseFont,
  soundEnabled,
  answeredCount,
  favoritesCount,
  showInstallAction,
  onGoHome,
  onToggleTopLanguage,
  onToggleTheme,
  onIncreaseFont,
  onDecreaseFont,
  onResetFont,
  onToggleSound,
  onOpenStats,
  onOpenInstall,
}: TopBarProps) {
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const fontMenuRef = useRef<HTMLDivElement>(null);
  const badgeCount = favoritesCount > 0 ? favoritesCount : answeredCount;
  const fontPct = Math.round(fontScale * 100);
  const isDefaultScale = Math.abs(fontScale - DEFAULT_FONT_SCALE) < 0.001;

  useEffect(() => {
    if (!fontMenuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        fontMenuRef.current &&
        !fontMenuRef.current.contains(event.target as Node)
      ) {
        setFontMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setFontMenuOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [fontMenuOpen]);

  return (
    <header className="pt-safe px-safe sticky top-0 z-30 border-b border-slate-200/80 bg-[#F6F7FB]/85 backdrop-blur-xl transition-colors dark:border-white/6 dark:bg-[#08090D]/80 lg:px-10">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-1.5 sm:gap-2">
        {screen === 'play' ? (
          <button
            type="button"
            onClick={onGoHome}
            data-testid="back-home-button"
            className="inline-flex min-h-9 sm:min-h-10 items-center gap-1.5 sm:gap-2 rounded-full border border-slate-300/80 bg-white/80 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs transition active:scale-95 hover:bg-white dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:shadow-none dark:hover:bg-white/12"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
            <span className="sm:hidden">
              {topLanguage === 'ru'
                ? UI_COPY.home.backToCategories.ru
                : UI_COPY.home.backToCategories.en}
            </span>
            <span className="hidden sm:inline">
              {formatDualLabel(UI_COPY.home.backToCategories, topLanguage)}
            </span>
          </button>
        ) : (
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <img
              src="/icons/favicon.svg"
              alt=""
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-xl shadow-md ring-1 ring-slate-900/10 dark:ring-white/15"
            />
            <div className="min-w-0">
              <h1 className="truncate text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                {UI_COPY.appTitle}
              </h1>
              <p className="hidden truncate text-[11px] leading-none text-slate-500 sm:block dark:text-slate-400">
                Would You Rather · Что ты выберешь?
              </p>
            </div>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTopLanguage}
            aria-label="Swap top language between English and Russian"
            className="inline-flex min-h-9 sm:min-h-10 items-center gap-1 sm:gap-1.5 rounded-full border border-slate-300/80 bg-white/80 px-2 sm:px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs transition active:scale-95 hover:bg-white dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:shadow-none dark:hover:bg-white/12"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span className="sm:hidden">
              {topLanguage === 'en' ? 'EN/RU' : 'RU/EN'}
            </span>
            <span className="hidden sm:inline">
              {topLanguage === 'en' ? 'EN ↗ RU' : 'RU ↗ EN'}
            </span>
          </button>

          {/* Font size quick stepper popover */}
          <div ref={fontMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setFontMenuOpen((prev) => !prev)}
              data-testid="font-size-trigger"
              aria-label="Adjust text size"
              aria-expanded={fontMenuOpen}
              className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border text-xs font-extrabold transition active:scale-95 ${
                fontMenuOpen || !isDefaultScale
                  ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-200'
                  : 'border-slate-300/80 bg-white/80 text-slate-800 shadow-xs hover:bg-white dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:shadow-none dark:hover:bg-white/12'
              }`}
            >
              Aa
            </button>

            {fontMenuOpen && (
              <div
                role="dialog"
                aria-label="Text size controls"
                className="surface-glass absolute right-0 top-11 z-40 w-60 rounded-2xl border border-slate-200 p-3 dark:border-white/14"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {formatDualLabel(UI_COPY.appearance.fontSize, topLanguage)}
                  </span>
                  {!isDefaultScale && (
                    <button
                      type="button"
                      onClick={onResetFont}
                      data-testid="topbar-font-reset"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900/6 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-900/12 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/18"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>
                        {topLanguage === 'ru'
                          ? UI_COPY.appearance.resetFont.ru
                          : UI_COPY.appearance.resetFont.en}
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onDecreaseFont}
                    disabled={!canDecreaseFont}
                    data-testid="topbar-font-decrease"
                    aria-label={UI_COPY.appearance.decreaseFont.en}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 transition active:scale-95 enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:enabled:hover:bg-white/12"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>A</span>
                  </button>

                  <span
                    data-testid="topbar-font-value"
                    className="min-w-12 text-center text-xs font-extrabold tabular-nums text-sky-700 dark:text-sky-300"
                  >
                    {fontPct}%
                  </span>

                  <button
                    type="button"
                    onClick={onIncreaseFont}
                    disabled={!canIncreaseFont}
                    data-testid="topbar-font-increase"
                    aria-label={UI_COPY.appearance.increaseFont.en}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-800 transition active:scale-95 enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:enabled:hover:bg-white/12"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>A</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Light / Dark theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="theme-toggle-button"
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            aria-pressed={theme === 'light'}
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-300/80 bg-white/80 text-slate-800 shadow-xs transition active:scale-95 hover:bg-white dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:shadow-none dark:hover:bg-white/12"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={
              soundEnabled ? 'Mute sound effects' : 'Enable sound effects'
            }
            aria-pressed={soundEnabled}
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-300/80 bg-white/80 text-slate-700 shadow-xs transition active:scale-95 hover:bg-white dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:shadow-none dark:hover:bg-white/12"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400 dark:text-slate-500" />
            )}
          </button>

          {showInstallAction && (
            <button
              type="button"
              onClick={onOpenInstall}
              aria-label="Add to Home Screen"
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-sky-300 bg-sky-100/80 text-sky-700 transition active:scale-95 hover:bg-sky-200/70 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25"
            >
              <Download className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenStats}
            data-testid="open-stats-button"
            aria-label="Stats, Favorites and Settings"
            className="relative inline-flex h-9 sm:h-10 min-w-9 sm:min-w-10 items-center justify-center gap-1 sm:gap-1.5 rounded-full border border-slate-300/80 bg-white/80 px-2.5 sm:px-3 text-slate-800 shadow-xs transition active:scale-95 hover:bg-white dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:shadow-none dark:hover:bg-white/12"
          >
            <BarChart3 className="h-4 w-4 text-rose-500 dark:text-rose-400" />
            {badgeCount > 0 && (
              <span className="rounded-full bg-slate-900/8 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-800 dark:bg-white/12 dark:text-slate-100">
                {badgeCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

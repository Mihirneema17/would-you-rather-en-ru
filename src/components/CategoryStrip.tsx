import { Lock } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { formatDualLabel, UI_COPY } from '../data/uiCopy';
import type { CategoryId, LanguageCode } from '../types/game';

interface CategoryStripProps {
  selectedCategories: CategoryId[];
  spicyUnlocked: boolean;
  topLanguage: LanguageCode;
  onToggleCategory: (id: CategoryId) => void;
  onSelectAll: () => void;
}

export function CategoryStrip({
  selectedCategories,
  spicyUnlocked,
  topLanguage,
  onToggleCategory,
  onSelectAll,
}: CategoryStripProps) {
  const expectedAllCount = spicyUnlocked
    ? CATEGORIES.length
    : CATEGORIES.length - 1;
  const isAllSelected = selectedCategories.length === expectedAllCount;

  return (
    <nav
      aria-label="Question categories"
      className="px-safe border-b border-white/5 bg-[#0B0C10]/70 py-2.5"
    >
      <div className="no-scrollbar mx-auto flex max-w-lg items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={onSelectAll}
          aria-pressed={isAllSelected}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
            isAllSelected
              ? 'border-white/40 bg-white/15 text-white'
              : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <span>🎲</span>
          <span>{formatDualLabel(UI_COPY.allCategories, topLanguage)}</span>
        </button>

        {CATEGORIES.map((category) => {
          const isLockedSpicy = Boolean(category.isAdult && !spicyUnlocked);
          const isSelected =
            !isLockedSpicy && selectedCategories.includes(category.id);

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onToggleCategory(category.id)}
              aria-pressed={isSelected}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                isSelected
                  ? category.pillActiveClass
                  : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
              }`}
            >
              <span>{category.emoji}</span>
              <span>{formatDualLabel(category.label, topLanguage)}</span>
              {isLockedSpicy && (
                <Lock className="h-3 w-3 text-rose-300/80" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

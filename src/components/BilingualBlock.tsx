import { orderPair } from '../data/uiCopy';
import type { BilingualText, LanguageCode } from '../types/game';

interface BilingualBlockProps {
  text: BilingualText;
  topLanguage: LanguageCode;
  showLangTags?: boolean;
  primaryClassName?: string;
  secondaryClassName?: string;
  className?: string;
}

/**
 * Renders English and Russian text simultaneously with configurable top order.
 */
export function BilingualBlock({
  text,
  topLanguage,
  showLangTags = false,
  primaryClassName = 'text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug',
  secondaryClassName = 'text-sm font-normal text-slate-600 dark:text-slate-300 leading-snug',
  className = '',
}: BilingualBlockProps) {
  const { primary, secondary, primaryLang, secondaryLang } = orderPair(
    text,
    topLanguage
  );
  const showSecondary =
    primary.trim().toLowerCase() !== secondary.trim().toLowerCase();

  return (
    <div className={className}>
      <p lang={primaryLang} className={`break-words ${primaryClassName}`}>
        {showLangTags && (
          <span className="mr-1.5 inline-block rounded bg-slate-900/8 px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:bg-white/10 dark:text-slate-200">
            {primaryLang}
          </span>
        )}
        <span>{primary}</span>
      </p>
      {showSecondary && (
        <p lang={secondaryLang} className={`mt-1.5 break-words ${secondaryClassName}`}>
          {showLangTags && (
            <span className="mr-1.5 inline-block rounded bg-slate-900/5 px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/5 dark:text-slate-400">
              {secondaryLang}
            </span>
          )}
          <span>{secondary}</span>
        </p>
      )}
    </div>
  );
}

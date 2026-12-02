import { DEFAULT_PUBLIC_CATEGORIES } from '../data/categories';
import type {
  CategoryId,
  LanguageCode,
  ThemeMode,
  UserState,
  VoteChoice,
} from '../types/game';

export const STORAGE_KEY = 'wyr_en_ru_state_v1';
export const STATE_VERSION = 2;

export const FONT_SCALE_STEPS = [
  0.85, 0.95, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0,
] as const;
export const DEFAULT_FONT_SCALE = 1.0;

const LEGACY_PUBLIC_CATEGORIES: CategoryId[] = [
  'classic',
  'deep',
  'absurd',
  'couples',
];

const VALID_CATEGORIES = new Set<CategoryId>([
  'classic',
  'deep',
  'absurd',
  'couples',
  'humor',
  'food',
  'spicy',
]);

const VALID_QUESTION_ID_RE =
  /^(?:classic|deep|absurd|couples|humor|food|spicy)-(?:\d{2}|wyr-\d{4})$/;

let memoryFallbackState: UserState | null = null;

export function createDefaultState(): UserState {
  return {
    version: STATE_VERSION,
    topLanguage: 'en',
    theme: 'dark',
    fontScale: DEFAULT_FONT_SCALE,
    selectedCategories: [...DEFAULT_PUBLIC_CATEGORIES],
    spicyUnlocked: false,
    soundEnabled: true,
    votes: {},
    favorites: [],
    installBannerDismissedAt: null,
  };
}

function sanitizeLanguage(value: unknown): LanguageCode {
  return value === 'ru' ? 'ru' : 'en';
}

function sanitizeTheme(value: unknown): ThemeMode {
  return value === 'light' ? 'light' : 'dark';
}

export function sanitizeFontScale(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_FONT_SCALE;
  }
  const min = FONT_SCALE_STEPS[0];
  const max = FONT_SCALE_STEPS[FONT_SCALE_STEPS.length - 1];
  const clamped = Math.min(max, Math.max(min, value));
  let nearest: number = DEFAULT_FONT_SCALE;
  let bestDist = Infinity;
  for (const step of FONT_SCALE_STEPS) {
    const dist = Math.abs(clamped - step);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = step;
    }
  }
  return nearest;
}

function sanitizeCategories(
  value: unknown,
  spicyUnlocked: boolean,
  rawVersion: number
): CategoryId[] {
  if (!Array.isArray(value)) {
    return [...DEFAULT_PUBLIC_CATEGORIES];
  }
  const filtered = Array.from(
    new Set(
      value.filter(
        (item): item is CategoryId =>
          typeof item === 'string' &&
          VALID_CATEGORIES.has(item as CategoryId) &&
          (spicyUnlocked || item !== 'spicy')
      )
    )
  );
  if (filtered.length === 0) {
    return [...DEFAULT_PUBLIC_CATEGORIES];
  }

  // Migrate v1 users who kept all legacy public decks enabled by adding humor and food
  if (
    rawVersion < STATE_VERSION &&
    LEGACY_PUBLIC_CATEGORIES.every((cat) => filtered.includes(cat))
  ) {
    for (const added of ['humor', 'food'] as const) {
      if (!filtered.includes(added)) {
        filtered.push(added);
      }
    }
  }

  return filtered;
}

function sanitizeVotes(value: unknown): Record<string, VoteChoice> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const sanitized: Record<string, VoteChoice> = {};
  for (const [key, choice] of Object.entries(value)) {
    if (
      VALID_QUESTION_ID_RE.test(key) &&
      (choice === 'A' || choice === 'B')
    ) {
      sanitized[key] = choice;
    }
  }
  return sanitized;
}

function sanitizeFavorites(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value.filter(
        (item): item is string =>
          typeof item === 'string' && VALID_QUESTION_ID_RE.test(item)
      )
    )
  );
}

export function sanitizeState(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createDefaultState();
  }
  const record = raw as Record<string, unknown>;
  const spicyUnlocked = Boolean(record.spicyUnlocked);
  const rawVersion =
    typeof record.version === 'number' && Number.isFinite(record.version)
      ? record.version
      : 1;

  return {
    version: STATE_VERSION,
    topLanguage: sanitizeLanguage(record.topLanguage),
    theme: sanitizeTheme(record.theme),
    fontScale: sanitizeFontScale(record.fontScale),
    selectedCategories: sanitizeCategories(
      record.selectedCategories,
      spicyUnlocked,
      rawVersion
    ),
    spicyUnlocked,
    soundEnabled:
      typeof record.soundEnabled === 'boolean' ? record.soundEnabled : true,
    votes: sanitizeVotes(record.votes),
    favorites: sanitizeFavorites(record.favorites),
    installBannerDismissedAt:
      typeof record.installBannerDismissedAt === 'number' &&
      Number.isFinite(record.installBannerDismissedAt)
        ? record.installBannerDismissedAt
        : null,
  };
}

export function loadUserState(): UserState {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return memoryFallbackState ?? createDefaultState();
    }
    const parsed = JSON.parse(serialized);
    const clean = sanitizeState(parsed);
    memoryFallbackState = clean;
    return clean;
  } catch {
    return memoryFallbackState ?? createDefaultState();
  }
}

export function saveUserState(state: UserState): void {
  memoryFallbackState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Safari private mode or storage quota exceeded; memory fallback stays active.
  }
}

/**
 * Asks Safari/WebKit to mark storage persistent when running installed.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.persist === 'function'
    ) {
      await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported browsers cleanly.
  }
}

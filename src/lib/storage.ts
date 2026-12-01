import { DEFAULT_PUBLIC_CATEGORIES } from '../data/categories';
import type { CategoryId, LanguageCode, UserState, VoteChoice } from '../types/game';

export const STORAGE_KEY = 'wyr_en_ru_state_v1';
export const STATE_VERSION = 1;

const VALID_CATEGORIES = new Set<CategoryId>([
  'classic',
  'deep',
  'absurd',
  'couples',
  'spicy',
]);

let memoryFallbackState: UserState | null = null;

export function createDefaultState(): UserState {
  return {
    version: STATE_VERSION,
    topLanguage: 'en',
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

function sanitizeCategories(
  value: unknown,
  spicyUnlocked: boolean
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
  return filtered.length > 0 ? filtered : [...DEFAULT_PUBLIC_CATEGORIES];
}

function sanitizeVotes(value: unknown): Record<string, VoteChoice> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const sanitized: Record<string, VoteChoice> = {};
  for (const [key, choice] of Object.entries(value)) {
    if (choice === 'A' || choice === 'B') {
      sanitized[key] = choice;
    }
  }
  return sanitized;
}

function sanitizeFavorites(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(value.filter((item): item is string => typeof item === 'string'))
  );
}

export function sanitizeState(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createDefaultState();
  }
  const record = raw as Record<string, unknown>;
  const spicyUnlocked = Boolean(record.spicyUnlocked);

  return {
    version: STATE_VERSION,
    topLanguage: sanitizeLanguage(record.topLanguage),
    selectedCategories: sanitizeCategories(
      record.selectedCategories,
      spicyUnlocked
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

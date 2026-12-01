import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDefaultState,
  loadUserState,
  sanitizeState,
  saveUserState,
  STORAGE_KEY,
} from '../storage';

describe('storage persistence and sanitization', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('falls back to default state on corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken-json');
    const loaded = loadUserState();
    expect(loaded).toEqual(createDefaultState());
  });

  it('strips spicy from selectedCategories if spicyUnlocked is false', () => {
    const clean = sanitizeState({
      topLanguage: 'ru',
      spicyUnlocked: false,
      selectedCategories: ['spicy'],
      votes: { 'classic-01': 'A', 'classic-02': 'INVALID' },
      favorites: ['classic-01', 123],
    });

    expect(clean.topLanguage).toBe('ru');
    expect(clean.selectedCategories).not.toContain('spicy');
    expect(clean.selectedCategories.length).toBeGreaterThan(0);
    expect(clean.votes).toEqual({ 'classic-01': 'A' });
    expect(clean.favorites).toEqual(['classic-01']);
  });

  it('survives localStorage quota/privacy errors without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const state = createDefaultState();
    expect(() => saveUserState(state)).not.toThrow();
  });
});

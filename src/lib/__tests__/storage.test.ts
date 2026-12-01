import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDefaultState,
  DEFAULT_FONT_SCALE,
  FONT_SCALE_STEPS,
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
    expect(loaded.theme).toBe('dark');
    expect(loaded.fontScale).toBe(DEFAULT_FONT_SCALE);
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

  it('sanitizes theme and clamps/snaps fontScale to valid steps', () => {
    const light = sanitizeState({ theme: 'light', fontScale: 1.18 });
    expect(light.theme).toBe('light');
    expect(light.fontScale).toBe(1.2);

    const tooSmall = sanitizeState({ theme: 'sepia', fontScale: 0.2 });
    expect(tooSmall.theme).toBe('dark');
    expect(tooSmall.fontScale).toBe(FONT_SCALE_STEPS[0]);

    const tooBig = sanitizeState({ fontScale: 3.5 });
    expect(tooBig.fontScale).toBe(2.0);
    expect(tooBig.fontScale).toBe(
      FONT_SCALE_STEPS[FONT_SCALE_STEPS.length - 1]
    );

    const invalidScale = sanitizeState({ fontScale: 'huge' });
    expect(invalidScale.fontScale).toBe(DEFAULT_FONT_SCALE);
  });

  it('survives localStorage quota/privacy errors without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const state = createDefaultState();
    expect(() => saveUserState(state)).not.toThrow();
  });
});

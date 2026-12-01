import { describe, expect, it } from 'vitest';
import {
  isIOSDevice,
  isIOSSafari,
  isStandaloneMode,
  shouldShowInstallBanner,
  type InstallEnvironment,
} from '../iosInstall';

function makeEnv(overrides: Partial<InstallEnvironment> = {}): InstallEnvironment {
  return {
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    platform: 'iPhone',
    maxTouchPoints: 5,
    standalone: false,
    matchesStandaloneMedia: false,
    ...overrides,
  };
}

describe('iOS PWA install detection', () => {
  it('detects iPhone Safari and shows banner when not standalone', () => {
    const env = makeEnv();
    expect(isIOSDevice(env)).toBe(true);
    expect(isIOSSafari(env)).toBe(true);
    expect(isStandaloneMode(env)).toBe(false);
    expect(shouldShowInstallBanner(null, 1000, env)).toBe(true);
  });

  it('hides banner when already launched in iOS standalone mode', () => {
    const env = makeEnv({ standalone: true });
    expect(isStandaloneMode(env)).toBe(true);
    expect(shouldShowInstallBanner(null, 1000, env)).toBe(false);
  });

  it('detects iPadOS desktop-mode user agent via MacIntel + touch points', () => {
    const env = makeEnv({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    });
    expect(isIOSDevice(env)).toBe(true);
  });

  it('distinguishes Chrome on iOS from Safari', () => {
    const env = makeEnv({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1',
    });
    expect(isIOSDevice(env)).toBe(true);
    expect(isIOSSafari(env)).toBe(false);
  });

  it('respects 7-day dismissal cooldown', () => {
    const env = makeEnv();
    const dismissedAt = 1_000_000;
    expect(shouldShowInstallBanner(dismissedAt, dismissedAt + 60_000, env)).toBe(
      false
    );
    expect(
      shouldShowInstallBanner(
        dismissedAt,
        dismissedAt + 8 * 24 * 60 * 60 * 1000,
        env
      )
    ).toBe(true);
  });
});

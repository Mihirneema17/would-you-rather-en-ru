export interface InstallEnvironment {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  standalone?: boolean;
  matchesStandaloneMedia: boolean;
}

const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

function readBrowserEnvironment(): InstallEnvironment {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      userAgent: '',
      platform: '',
      maxTouchPoints: 0,
      standalone: false,
      matchesStandaloneMedia: false,
    };
  }

  const nav = navigator as Navigator & { standalone?: boolean };
  const matchesStandaloneMedia =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(display-mode: standalone)').matches
      : false;

  return {
    userAgent: nav.userAgent ?? '',
    platform: nav.platform ?? '',
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    standalone: nav.standalone,
    matchesStandaloneMedia,
  };
}

export function isIOSDevice(env: InstallEnvironment = readBrowserEnvironment()): boolean {
  const iosRegex = /iPhone|iPad|iPod/i;
  const isIPadOSDesktopMode =
    env.platform === 'MacIntel' && env.maxTouchPoints > 1;
  return iosRegex.test(env.userAgent) || isIPadOSDesktopMode;
}

export function isStandaloneMode(
  env: InstallEnvironment = readBrowserEnvironment()
): boolean {
  return Boolean(env.standalone) || env.matchesStandaloneMedia;
}

export function isIOSSafari(
  env: InstallEnvironment = readBrowserEnvironment()
): boolean {
  if (!isIOSDevice(env)) return false;
  const ua = env.userAgent;
  const isOtherIOSBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  return /Safari/i.test(ua) && !isOtherIOSBrowser;
}

export function shouldShowInstallBanner(
  dismissedAt: number | null,
  now: number = Date.now(),
  env: InstallEnvironment = readBrowserEnvironment()
): boolean {
  if (!isIOSDevice(env) || isStandaloneMode(env)) {
    return false;
  }
  if (dismissedAt === null) {
    return true;
  }
  return now - dismissedAt > DISMISS_COOLDOWN_MS;
}

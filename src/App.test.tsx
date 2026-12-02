import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { CATEGORY_TOTAL_COUNTS } from './data/questions';
import { formatVoteCount } from './lib/percentages';
import { STORAGE_KEY } from './lib/storage';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [false, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: vi.fn(),
  }),
}));

describe('App end-to-end Home -> Category -> Play flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.add('dark');
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.style.setProperty('--font-scale', '1');
  });

  it('shows category Home Screen, plays selected category with percentages, and gates Spicy 18+', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Boots on the Category Home Screen
    expect(screen.getByText('Choose a Category')).toBeInTheDocument();
    expect(screen.getByText('Выберите категорию')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-mix')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-deep')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-humor')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-food')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-spicy')).toBeInTheDocument();
    expect(screen.queryByText('18+ · 18+')).not.toBeInTheDocument();

    // Select Food category -> lazily loads Food pack and opens Play Arena
    await user.click(screen.getByTestId('category-card-food'));
    await waitFor(() => {
      expect(screen.getByTestId('option-A')).toBeInTheDocument();
    });
    expect(screen.getByText(/Food · Еда/i)).toBeInTheDocument();
    await user.click(screen.getByTestId('back-home-button'));
    await waitFor(() => {
      expect(screen.getByTestId('category-card-deep')).toBeInTheDocument();
    });

    // Select Deep category -> lazily loads Deep pack and opens Play Arena
    await user.click(screen.getByTestId('category-card-deep'));

    await waitFor(() => {
      expect(screen.getByTestId('option-A')).toBeInTheDocument();
      expect(screen.getByTestId('option-B')).toBeInTheDocument();
    });
    expect(screen.getByText(/Deep · Глубокое/i)).toBeInTheDocument();
    const enBlocks = container.querySelectorAll('[lang="en"]');
    const ruBlocks = container.querySelectorAll('[lang="ru"]');
    expect(enBlocks.length).toBeGreaterThanOrEqual(3);
    expect(ruBlocks.length).toBeGreaterThanOrEqual(3);
    expect(/[а-яА-ЯёЁ]/.test(ruBlocks[0].textContent ?? '')).toBe(true);

    // Tap Option A -> percentages animate in and sum to 100%
    await user.click(screen.getByTestId('option-A'));
    await waitFor(
      () => {
        const pA = parseInt(
          screen.getByTestId('percent-A').textContent?.replace('%', '') ?? '0',
          10
        );
        const pB = parseInt(
          screen.getByTestId('percent-B').textContent?.replace('%', '') ?? '0',
          10
        );
        expect(pA).toBeGreaterThan(0);
        expect(pA + pB).toBe(100);
      },
      { timeout: 1500 }
    );
    expect(screen.getByTestId('next-button')).toBeInTheDocument();

    // Return to Category Home Screen -> shows 1/5,018 progress on Deep card
    await user.click(screen.getByTestId('back-home-button'));
    await waitFor(() => {
      expect(screen.getByTestId('category-card-deep')).toBeInTheDocument();
    });
    const expectedDeepTotal = formatVoteCount(CATEGORY_TOTAL_COUNTS.deep);
    expect(screen.getByTestId('category-card-deep')).toHaveTextContent(
      `1/${expectedDeepTotal}`
    );

    // Tapping Spicy 18+ while locked opens 18+ confirmation modal
    await user.click(screen.getByTestId('category-card-spicy'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Confirming 18+ unlocks Spicy and launches straight into Spicy Play Arena
    await user.click(screen.getByTestId('confirm-spicy-unlock'));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByTestId('option-A')).toBeInTheDocument();
    });
    expect(screen.getByText(/Spicy 18\+ · Острое 18\+/i)).toBeInTheDocument();
  });

  it('switches between Dark and Light mode and scales font size across TopBar and StatsDrawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Defaults to Dark mode and 100% font scale
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(
      document.documentElement.style.getPropertyValue('--font-scale')
    ).toBe('1');

    // Toggle to Light mode from TopBar
    await user.click(screen.getByTestId('theme-toggle-button'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.theme).toBe('light');

    // Adjust font size via TopBar Aa popover all the way to 200%
    await user.click(screen.getByTestId('font-size-trigger'));
    expect(screen.getByTestId('topbar-font-value')).toHaveTextContent('100%');
    for (let i = 0; i < 10; i++) {
      await user.click(screen.getByTestId('topbar-font-increase'));
    }
    expect(screen.getByTestId('topbar-font-value')).toHaveTextContent('200%');
    expect(screen.getByTestId('topbar-font-increase')).toBeDisabled();
    expect(
      document.documentElement.style.getPropertyValue('--font-scale')
    ).toBe('2');

    // Open StatsDrawer -> synced theme & font scale controls
    await user.click(screen.getByTestId('open-stats-button'));
    expect(screen.getByTestId('drawer-font-value')).toHaveTextContent('200%');
    expect(screen.getByTestId('drawer-font-increase')).toBeDisabled();

    // Step down twice (200% -> 190% -> 180%)
    await user.click(screen.getByTestId('drawer-font-decrease'));
    await user.click(screen.getByTestId('drawer-font-decrease'));
    expect(screen.getByTestId('drawer-font-value')).toHaveTextContent('180%');
    expect(
      document.documentElement.style.getPropertyValue('--font-scale')
    ).toBe('1.8');

    // Reset font scale and restore Dark mode from drawer
    await user.click(screen.getByTestId('drawer-font-reset'));
    expect(screen.getByTestId('drawer-font-value')).toHaveTextContent('100%');

    await user.click(screen.getByTestId('drawer-theme-dark'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    expect(saved.theme).toBe('dark');
    expect(saved.fontScale).toBe(1);
  });
});

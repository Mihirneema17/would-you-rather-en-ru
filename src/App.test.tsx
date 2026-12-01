import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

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
  });

  it('shows category Home Screen, plays selected category with percentages, and gates Spicy 18+', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Boots on the Category Home Screen
    expect(screen.getByText('Choose a Category')).toBeInTheDocument();
    expect(screen.getByText('Выберите категорию')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-mix')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-deep')).toBeInTheDocument();
    expect(screen.getByTestId('category-card-spicy')).toBeInTheDocument();

    // Select Deep category -> opens Deep Play Arena
    await user.click(screen.getByTestId('category-card-deep'));

    await waitFor(() => {
      expect(screen.getByText('Would you rather…')).toBeInTheDocument();
      expect(screen.getByText('Что ты выберешь?')).toBeInTheDocument();
    });
    expect(screen.getByText(/Deep · Глубокое/i)).toBeInTheDocument();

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

    // Return to Category Home Screen -> shows 1/18 progress on Deep card
    await user.click(screen.getByTestId('back-home-button'));
    await waitFor(() => {
      expect(screen.getByTestId('category-card-deep')).toBeInTheDocument();
    });
    expect(screen.getByTestId('category-card-deep')).toHaveTextContent('1/18');

    // Tapping Spicy 18+ while locked opens 18+ confirmation modal
    await user.click(screen.getByTestId('category-card-spicy'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Confirming 18+ unlocks Spicy and launches straight into Spicy Play Arena
    await user.click(screen.getByTestId('confirm-spicy-unlock'));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText(/Spicy 18\+ · Острое 18\+/i)).toBeInTheDocument();
    });
  });
});

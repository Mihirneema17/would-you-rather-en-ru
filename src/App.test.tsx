import { render, screen } from '@testing-library/react';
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

describe('App end-to-end game flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders bilingual options, reveals percentages on answer, and gates Spicy 18+', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Both EN and RU framing prompt visible simultaneously
    expect(screen.getByText('Would you rather…')).toBeInTheDocument();
    expect(screen.getByText('Что ты выберешь?')).toBeInTheDocument();

    // Tap Option A -> percentages appear and sum to 100%
    await user.click(screen.getByTestId('option-A'));
    const pA = parseInt(
      screen.getByTestId('percent-A').textContent?.replace('%', '') ?? '0',
      10
    );
    const pB = parseInt(
      screen.getByTestId('percent-B').textContent?.replace('%', '') ?? '0',
      10
    );
    expect(pA + pB).toBe(100);
    expect(screen.getByTestId('next-button')).toBeInTheDocument();

    // Advance to next question
    await user.click(screen.getByTestId('next-button'));
    expect(screen.queryByTestId('percent-A')).not.toBeInTheDocument();

    // Tapping Spicy 18+ while locked opens 18+ confirmation modal
    await user.click(screen.getByRole('button', { name: /Spicy 18\+/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Confirming 18+ unlocks Spicy
    await user.click(screen.getByTestId('confirm-spicy-unlock'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Spicy 18\+/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});

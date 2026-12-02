import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { formatDualLabel } from '../../data/uiCopy';
import type { Question } from '../../types/game';
import { BilingualBlock } from '../BilingualBlock';
import { QuestionCard } from '../QuestionCard';

const SAMPLE_QUESTION: Question = {
  id: 'test-01',
  category: 'classic',
  optionA: {
    en: 'Travel everywhere for free',
    ru: 'Путешествовать бесплатно куда угодно',
  },
  optionB: {
    en: 'Eat at any restaurant for free',
    ru: 'Есть бесплатно в любом ресторане',
  },
  seedVotesA: 600,
  seedVotesB: 400,
};

describe('QuestionCard', () => {
  it('displays English and Russian simultaneously before voting and hides percentages', async () => {
    const onVote = vi.fn();
    render(
      <QuestionCard
        question={SAMPLE_QUESTION}
        topLanguage="en"
        userVote={null}
        stats={null}
        isFavorite={false}
        onVote={onVote}
        onToggleFavorite={vi.fn()}
      />
    );

    expect(screen.getByText('Travel everywhere for free')).toBeInTheDocument();
    expect(
      screen.getByText('Путешествовать бесплатно куда угодно')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Eat at any restaurant for free')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Есть бесплатно в любом ресторане')
    ).toBeInTheDocument();

    expect(screen.queryByTestId('percent-A')).not.toBeInTheDocument();
    expect(screen.queryByTestId('vote-summary')).not.toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByTestId('option-A'));
    expect(onVote).toHaveBeenCalledWith('A');
  });

  it('displays post-answer percentages summing to 100% and respects Russian top order', async () => {
    render(
      <QuestionCard
        question={SAMPLE_QUESTION}
        topLanguage="ru"
        userVote="A"
        stats={{
          percentA: 60,
          percentB: 40,
          totalVotes: 1001,
          pickedPercent: 60,
          verdict: 'majority',
        }}
        isFavorite
        onVote={vi.fn()}
        onToggleFavorite={vi.fn()}
      />
    );

    await waitFor(
      () => {
        expect(screen.getByTestId('percent-A')).toHaveTextContent('60%');
        expect(screen.getByTestId('percent-B')).toHaveTextContent('40%');
      },
      { timeout: 1500 }
    );
    expect(screen.getByTestId('vote-summary')).toHaveTextContent('1,001');
    expect(screen.getByText('Ваш выбор')).toBeInTheDocument();
  });

  it('deduplicates identical EN and RU strings in formatDualLabel and BilingualBlock', () => {
    expect(formatDualLabel({ en: '18+', ru: '18+' }, 'en')).toBe('18+');
    expect(formatDualLabel({ en: 'Spicy 18+', ru: 'Острое 18+' }, 'ru')).toBe(
      'Острое 18+ · Spicy 18+'
    );

    render(<BilingualBlock text={{ en: '18+', ru: '18+' }} topLanguage="en" />);
    expect(screen.getAllByText('18+')).toHaveLength(1);
  });
});

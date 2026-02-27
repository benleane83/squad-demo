import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Release } from '@metacritic-tracker/shared';
import ReleaseCard from '../components/ReleaseCard';

function renderCard(overrides: Partial<Release> = {}) {
  const release: Release = {
    id: 1,
    title: 'Test Game Title',
    category: 'game',
    score: 85,
    releaseDate: '2024-06-21',
    metacriticUrl: 'https://metacritic.com/test',
    thumbnailUrl: null,
    summary: 'A test summary.',
    genres: ['Action', 'RPG'],
    platforms: ['PC'],
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    ...overrides,
  };

  return render(
    <MemoryRouter>
      <ReleaseCard release={release} />
    </MemoryRouter>,
  );
}

describe('ReleaseCard', () => {
  it('renders the title', () => {
    renderCard();
    expect(screen.getByText('Test Game Title')).toBeInTheDocument();
  });

  it('renders score badge', () => {
    renderCard({ score: 92 });
    expect(screen.getByText('92')).toBeInTheDocument();
  });

  it('renders category icon for game', () => {
    renderCard({ category: 'game' });
    expect(screen.getAllByText(/🎮/).length).toBeGreaterThanOrEqual(1);
  });

  it('renders category icon for movie', () => {
    renderCard({ category: 'movie' });
    expect(screen.getAllByText(/🎬/).length).toBeGreaterThanOrEqual(1);
  });

  it('renders category icon for tv', () => {
    renderCard({ category: 'tv' });
    expect(screen.getAllByText(/📺/).length).toBeGreaterThanOrEqual(1);
  });

  it('renders category icon for music', () => {
    renderCard({ category: 'music' });
    expect(screen.getAllByText(/🎵/).length).toBeGreaterThanOrEqual(1);
  });

  it('applies green class for high scores', () => {
    renderCard({ score: 85 });
    const badge = screen.getByText('85');
    expect(badge.className).toContain('bg-green-600');
  });

  it('applies yellow class for medium scores', () => {
    renderCard({ score: 60 });
    const badge = screen.getByText('60');
    expect(badge.className).toContain('bg-yellow-500');
  });

  it('applies red class for low scores', () => {
    renderCard({ score: 30 });
    const badge = screen.getByText('30');
    expect(badge.className).toContain('bg-red-600');
  });

  it('renders dash for null score', () => {
    renderCard({ score: null });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('renders genres', () => {
    renderCard({ genres: ['Action', 'RPG'] });
    expect(screen.getByText('Action')).toBeInTheDocument();
    expect(screen.getByText('RPG')).toBeInTheDocument();
  });
});

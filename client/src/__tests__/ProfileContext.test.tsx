import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { ProfileProvider, ProfileContext } from '../context/ProfileContext';
import { useContext } from 'react';

const STORAGE_KEY = 'metacritic-tracker-profile';

function TestConsumer() {
  const ctx = useContext(ProfileContext);
  if (!ctx) return <div>no context</div>;
  return (
    <div>
      <span data-testid="minScore">{ctx.profile.minScore}</span>
      <span data-testid="services">{ctx.profile.streamingServices.join(',')}</span>
      <button data-testid="updateScore" onClick={() => ctx.updateMinScore(90)}>
        Update Score
      </button>
      <button data-testid="updateServices" onClick={() => ctx.updateStreamingServices(['Netflix', 'Hulu'])}>
        Update Services
      </button>
      <button data-testid="updateGenres" onClick={() => ctx.updateGenrePreferences('game', ['RPG', 'Action'])}>
        Update Genres
      </button>
    </div>
  );
}

describe('ProfileContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loads default profile when localStorage is empty', () => {
    render(
      <ProfileProvider>
        <TestConsumer />
      </ProfileProvider>,
    );
    expect(screen.getByTestId('minScore').textContent).toBe('70');
    expect(screen.getByTestId('services').textContent).toBe('');
  });

  it('loads profile from localStorage', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ streamingServices: ['Netflix'], minScore: 80, genrePreferences: { game: [], movie: [], tv: [], music: [] } }),
    );
    render(
      <ProfileProvider>
        <TestConsumer />
      </ProfileProvider>,
    );
    expect(screen.getByTestId('minScore').textContent).toBe('80');
    expect(screen.getByTestId('services').textContent).toBe('Netflix');
  });

  it('persists updates to localStorage', async () => {
    render(
      <ProfileProvider>
        <TestConsumer />
      </ProfileProvider>,
    );

    await act(async () => {
      screen.getByTestId('updateScore').click();
    });

    expect(screen.getByTestId('minScore').textContent).toBe('90');
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored.minScore).toBe(90);
  });

  it('updates streaming services', async () => {
    render(
      <ProfileProvider>
        <TestConsumer />
      </ProfileProvider>,
    );

    await act(async () => {
      screen.getByTestId('updateServices').click();
    });

    expect(screen.getByTestId('services').textContent).toBe('Netflix,Hulu');
  });
});

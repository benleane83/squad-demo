import { useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useReactions } from '../hooks/useReactions';
import type { Category } from '@metacritic-tracker/shared';

const STREAMING_SERVICES = [
  'Netflix', 'Hulu', 'Disney+', 'HBO Max', 'Amazon Prime',
  'Apple TV+', 'Paramount+', 'Peacock', 'Crunchyroll',
  'Spotify', 'YouTube Music', 'Apple Music',
];

const GENRE_OPTIONS: Record<Category, { label: string; genres: string[] }> = {
  game: {
    label: 'Games',
    genres: ['Action', 'Adventure', 'RPG', 'Strategy', 'Puzzle', 'Sports', 'Simulation', 'Horror', 'Platformer', 'Racing'],
  },
  movie: {
    label: 'Movies',
    genres: ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Thriller', 'Animation', 'Documentary', 'Romance', 'Fantasy'],
  },
  tv: {
    label: 'TV',
    genres: ['Drama', 'Comedy', 'Sci-Fi', 'Crime', 'Documentary', 'Animation', 'Horror', 'Reality', 'Thriller', 'Fantasy'],
  },
  music: {
    label: 'Music',
    genres: ['Rock', 'Pop', 'Hip-Hop', 'R&B', 'Electronic', 'Country', 'Jazz', 'Classical', 'Alternative', 'Indie'],
  },
};

function CheckboxGroup({
  options,
  selected,
  onChange,
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (val: string) => {
    onChange(
      selected.includes(val) ? selected.filter(s => s !== val) : [...selected, val],
    );
  };
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {options.map(opt => (
        <label key={opt} className="flex cursor-pointer items-center gap-2 rounded bg-gray-800 px-3 py-2 text-sm hover:bg-gray-700">
          <input
            type="checkbox"
            checked={selected.includes(opt)}
            onChange={() => toggle(opt)}
            className="accent-indigo-500"
          />
          {opt}
        </label>
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const { profile, updateStreamingServices, updateGenrePreferences, updateMinScore } = useProfile();
  const { getReactionCounts } = useReactions();
  const counts = getReactionCounts();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggleExpand = (key: string) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profile &amp; Preferences</h1>

      {/* Streaming Services */}
      <section className="rounded-lg border border-gray-800 bg-gray-950 p-5">
        <h2 className="mb-3 text-lg font-semibold">Streaming Services</h2>
        <CheckboxGroup
          options={STREAMING_SERVICES}
          selected={profile.streamingServices}
          onChange={updateStreamingServices}
        />
      </section>

      {/* Genre Preferences */}
      <section className="rounded-lg border border-gray-800 bg-gray-950 p-5">
        <h2 className="mb-3 text-lg font-semibold">Genre Preferences</h2>
        <div className="space-y-3">
          {(Object.entries(GENRE_OPTIONS) as [Category, typeof GENRE_OPTIONS[Category]][]).map(
            ([cat, { label, genres }]) => (
              <div key={cat} className="rounded border border-gray-800 bg-gray-900">
                <button
                  className="flex w-full items-center justify-between px-4 py-3 text-left font-medium hover:bg-gray-800"
                  onClick={() => toggleExpand(cat)}
                >
                  <span>{label}</span>
                  <span className="text-gray-500 text-sm">
                    {profile.genrePreferences[cat].length} selected
                    {' · '}
                    {expanded[cat] ? '▲' : '▼'}
                  </span>
                </button>
                {expanded[cat] && (
                  <div className="px-4 pb-4">
                    <CheckboxGroup
                      options={genres}
                      selected={profile.genrePreferences[cat]}
                      onChange={next => updateGenrePreferences(cat, next)}
                    />
                  </div>
                )}
              </div>
            ),
          )}
        </div>
      </section>

      {/* Minimum Score */}
      <section className="rounded-lg border border-gray-800 bg-gray-950 p-5">
        <h2 className="mb-3 text-lg font-semibold">Minimum Score Threshold</h2>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={0}
            max={100}
            value={profile.minScore}
            onChange={e => updateMinScore(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
          <span className="min-w-[3ch] text-center text-xl font-bold text-indigo-400">
            {profile.minScore}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Only show releases scoring {profile.minScore} or above.
        </p>
      </section>

      {/* Reaction Summary */}
      <section className="rounded-lg border border-gray-800 bg-gray-950 p-5">
        <h2 className="mb-3 text-lg font-semibold">Reaction Summary</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="rounded bg-gray-800 p-4">
            <p className="text-2xl font-bold text-green-400">{counts.interested}</p>
            <p className="text-sm text-gray-400">Interested</p>
          </div>
          <div className="rounded bg-gray-800 p-4">
            <p className="text-2xl font-bold text-blue-400">{counts.watched}</p>
            <p className="text-sm text-gray-400">Watched</p>
          </div>
          <div className="rounded bg-gray-800 p-4">
            <p className="text-2xl font-bold text-red-400">{counts.not_interested}</p>
            <p className="text-sm text-gray-400">Not Interested</p>
          </div>
        </div>
      </section>
    </div>
  );
}

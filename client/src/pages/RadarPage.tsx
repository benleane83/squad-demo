import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { Release, Category } from '@metacritic-tracker/shared';
import { fetchRadarReleases } from '../api/releases';
import { useProfile } from '../hooks/useProfile';
import { markRadarViewed } from '../hooks/useRadarBadge';
import ReleaseCard from '../components/ReleaseCard';

const categoryConfig: { key: Category; label: string; icon: string }[] = [
  { key: 'game', label: 'Games', icon: '🎮' },
  { key: 'movie', label: 'Movies', icon: '🎬' },
  { key: 'tv', label: 'TV', icon: '📺' },
  { key: 'music', label: 'Music', icon: '🎵' },
];

export default function RadarPage() {
  const { profile } = useProfile();
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);
  const [localMinScore, setLocalMinScore] = useState(profile.minScore);

  // Mark as viewed on mount
  useEffect(() => {
    markRadarViewed();
  }, []);

  const fetchData = useCallback(
    (minScore: number) => {
      setLoading(true);
      const allGenres = Object.values(profile.genrePreferences).flat();
      fetchRadarReleases({
        genres: allGenres.length ? allGenres.join(',') : undefined,
        minScore,
        days: 7,
      })
        .then(({ releases }) => setReleases(releases))
        .catch(() => setReleases([]))
        .finally(() => setLoading(false));
    },
    [profile.genrePreferences],
  );

  // Initial fetch and refetch when profile genres change
  useEffect(() => {
    fetchData(localMinScore);
  }, [fetchData]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced fetch when slider changes
  useEffect(() => {
    const timer = setTimeout(() => fetchData(localMinScore), 300);
    return () => clearTimeout(timer);
  }, [localMinScore, fetchData]);

  const grouped = categoryConfig
    .map(c => ({ ...c, items: releases.filter(r => r.category === c.key) }))
    .filter(c => c.items.length > 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">🎯 Release Radar</h1>
        <p className="mt-1 text-gray-400">New releases this week matching your preferences</p>
      </div>

      {/* Score threshold control */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4 rounded-lg bg-gray-800 p-4">
        <span className="text-sm text-gray-300">
          Showing releases with score ≥ <span className="font-semibold text-indigo-400">{localMinScore}</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={localMinScore}
          onChange={e => setLocalMinScore(Number(e.target.value))}
          className="h-2 w-full max-w-xs cursor-pointer appearance-none rounded-full bg-gray-600 accent-indigo-500"
        />
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-lg bg-gray-800" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && releases.length === 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-10 text-center">
          <p className="text-lg text-gray-400">
            No new releases matching your preferences this week. Try adjusting your genre preferences
            or lowering your score threshold.
          </p>
          <Link
            to="/profile"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
          >
            Edit Preferences
          </Link>
        </div>
      )}

      {/* Grouped results */}
      {!loading &&
        grouped.map(section => (
          <section key={section.key}>
            <h2 className="mb-3 text-xl font-semibold text-gray-100">
              {section.icon} {section.label}
              <span className="ml-2 text-sm font-normal text-gray-500">({section.items.length})</span>
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-700">
              {section.items.map(release => (
                <div key={release.id} className="w-64 flex-shrink-0">
                  <ReleaseCard release={release} />
                </div>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Release } from '@metacritic-tracker/shared';
import { fetchReleases } from '../api/releases';
import { useReactions } from '../hooks/useReactions';
import { useRadarBadge } from '../hooks/useRadarBadge';
import ReleaseCard from '../components/ReleaseCard';

export default function DashboardPage() {
  const { reactions, getReactionCounts } = useReactions();
  const { count: radarCount } = useRadarBadge();
  const counts = getReactionCounts();

  const [allReleases, setAllReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReleases({ limit: 100 })
      .then(({ releases }) => setAllReleases(releases))
      .catch(() => setAllReleases([]))
      .finally(() => setLoading(false));
  }, []);

  // Build watched/interested lists from reactions + fetched releases
  const watchedEntries = Object.entries(reactions)
    .filter(([, r]) => r.status === 'watched')
    .sort((a, b) => new Date(b[1].updatedAt).getTime() - new Date(a[1].updatedAt).getTime())
    .slice(0, 5);

  const interestedEntries = Object.entries(reactions)
    .filter(([, r]) => r.status === 'interested')
    .sort((a, b) => new Date(b[1].updatedAt).getTime() - new Date(a[1].updatedAt).getTime())
    .slice(0, 10);

  const releaseMap = new Map(allReleases.map(r => [r.id, r]));

  const watchedReleases = watchedEntries
    .map(([id]) => releaseMap.get(Number(id)))
    .filter((r): r is Release => !!r);

  const interestedReleases = interestedEntries
    .map(([id]) => releaseMap.get(Number(id)))
    .filter((r): r is Release => !!r);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">📊 Dashboard</h1>
        <p className="mt-1 text-gray-400">Your personalized overview</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Radar card */}
        <Link
          to="/radar"
          className="group rounded-lg border border-gray-700 bg-gray-800 p-6 transition-colors hover:border-indigo-500/50 hover:bg-gray-800/80"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎯</span>
            <div>
              <h2 className="text-lg font-semibold text-gray-100">Release Radar</h2>
              <p className="text-sm text-gray-400">
                <span className="text-2xl font-bold text-indigo-400">{radarCount}</span>{' '}
                new release{radarCount !== 1 ? 's' : ''} this week
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-indigo-400 group-hover:underline">View all →</p>
        </Link>

        {/* Reactions card */}
        <div className="rounded-lg border border-gray-700 bg-gray-800 p-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📝</span>
            <h2 className="text-lg font-semibold text-gray-100">My Reactions</h2>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-gray-300">
              <span>👀 Interested</span>
              <span className="font-semibold text-yellow-400">{counts.interested}</span>
            </div>
            <div className="flex items-center justify-between text-gray-300">
              <span>✅ Watched</span>
              <span className="font-semibold text-green-400">{counts.watched}</span>
            </div>
            <div className="flex items-center justify-between text-gray-300">
              <span>🚫 Not Interested</span>
              <span className="font-semibold text-red-400">{counts.not_interested}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recently Watched */}
      <section>
        <h2 className="mb-3 text-xl font-semibold text-gray-100">✅ Recently Watched</h2>
        {loading ? (
          <div className="flex gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-52 w-64 flex-shrink-0 animate-pulse rounded-lg bg-gray-800" />
            ))}
          </div>
        ) : watchedReleases.length === 0 ? (
          <p className="text-sm text-gray-500">No watched releases yet. Browse and mark releases as watched!</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {watchedReleases.map(r => (
              <div key={r.id} className="w-64 flex-shrink-0">
                <ReleaseCard release={r} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interested */}
      <section>
        <h2 className="mb-3 text-xl font-semibold text-gray-100">👀 Interested</h2>
        {loading ? (
          <div className="flex gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-52 w-64 flex-shrink-0 animate-pulse rounded-lg bg-gray-800" />
            ))}
          </div>
        ) : interestedReleases.length === 0 ? (
          <p className="text-sm text-gray-500">
            No interested releases yet.{' '}
            <Link to="/browse" className="text-indigo-400 hover:underline">Browse releases</Link> to find something!
          </p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {interestedReleases.map(r => (
              <div key={r.id} className="w-64 flex-shrink-0">
                <ReleaseCard release={r} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Release } from '@metacritic-tracker/shared';
import { fetchRelease } from '../api/releases';
import ReactionButtons from '../components/ReactionButtons';

const categoryIcons: Record<string, string> = {
  game: '🎮',
  movie: '🎬',
  tv: '📺',
  music: '🎵',
};

function scoreBadgeClass(score: number | null): string {
  if (score === null) return 'bg-gray-600 text-gray-300';
  if (score >= 75) return 'bg-green-600 text-white';
  if (score >= 50) return 'bg-yellow-500 text-gray-900';
  return 'bg-red-600 text-white';
}

export default function ReleasePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [release, setRelease] = useState<Release | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchRelease(Number(id))
      .then(setRelease)
      .catch(() => setError('Release not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-32 rounded bg-gray-700" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="aspect-video w-full lg:w-1/2 rounded-lg bg-gray-700" />
          <div className="flex-1 space-y-4">
            <div className="h-8 w-3/4 rounded bg-gray-700" />
            <div className="h-6 w-24 rounded bg-gray-700" />
            <div className="h-4 w-1/2 rounded bg-gray-700" />
            <div className="h-20 w-full rounded bg-gray-700" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !release) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-4xl mb-4">😕</p>
        <p className="text-lg font-medium text-gray-300">{error || 'Release not found'}</p>
        <button
          onClick={() => navigate('/browse')}
          className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Back to Browse
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/browse')}
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
      >
        ← Back to Browse
      </button>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Thumbnail */}
        <div className="w-full lg:w-1/2">
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-gray-800 shadow-lg">
            {release.thumbnailUrl ? (
              <img
                src={release.thumbnailUrl}
                alt={release.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-6xl text-gray-500">
                {categoryIcons[release.category] ?? '🎬'}
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 space-y-4">
          {/* Title + badges */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-100">{release.title}</h1>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-gray-700 px-3 py-1 text-sm font-medium text-gray-300">
                {categoryIcons[release.category]} {release.category ? release.category.charAt(0).toUpperCase() + release.category.slice(1) : 'Unknown'}
              </span>
              <span className={`inline-flex items-center rounded-full px-4 py-1 text-lg font-bold ${scoreBadgeClass(release.score)}`}>
                {release.score !== null ? release.score : '—'}
              </span>
            </div>
          </div>

          {/* Date */}
          <p className="text-sm text-gray-400">
            Released: {new Date(release.releaseDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          {/* Genres */}
          {release.genres.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Genres</p>
              <div className="flex flex-wrap gap-2">
                {release.genres.map(g => (
                  <span key={g} className="rounded-full bg-gray-700 px-3 py-1 text-xs text-gray-300">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Platforms */}
          {release.platforms.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Platforms</p>
              <div className="flex flex-wrap gap-2">
                {release.platforms.map(p => (
                  <span key={p} className="rounded-full bg-gray-700 px-3 py-1 text-xs text-gray-300">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          {release.summary && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Summary</p>
              <p className="text-sm text-gray-300 leading-relaxed">{release.summary}</p>
            </div>
          )}

          {/* Reactions */}
          <div className="pt-2">
            <p className="text-xs font-medium text-gray-500 mb-2">Your Reaction</p>
            <ReactionButtons releaseId={release.id} />
          </div>

          {/* Metacritic link */}
          {release.metacriticUrl && (
            <a
              href={release.metacriticUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              View on Metacritic ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

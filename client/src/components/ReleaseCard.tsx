import { useNavigate } from 'react-router-dom';
import type { Release } from '@metacritic-tracker/shared';
import ReactionButtons from './ReactionButtons';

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

export default function ReleaseCard({ release }: { release: Release }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/release/${release.id}`)}
      className="group cursor-pointer rounded-lg bg-gray-800 shadow-lg overflow-hidden transition-all duration-200 hover:scale-[1.02] hover:shadow-xl"
    >
      {/* Thumbnail */}
      <div className="aspect-video w-full bg-gray-700 overflow-hidden">
        {release.thumbnailUrl ? (
          <img
            src={release.thumbnailUrl}
            alt={release.title}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl text-gray-500">
            {categoryIcons[release.category] ?? '🎬'}
          </div>
        )}
      </div>

      <div className="p-4 space-y-2">
        {/* Badges row */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-300">
            {categoryIcons[release.category]} {release.category.charAt(0).toUpperCase() + release.category.slice(1)}
          </span>
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ${scoreBadgeClass(release.score)}`}>
            {release.score !== null ? release.score : '—'}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-100 line-clamp-2 leading-snug">
          {release.title}
        </h3>

        {/* Date */}
        <p className="text-xs text-gray-400">
          {new Date(release.releaseDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
        </p>

        {/* Genres */}
        {release.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {release.genres.slice(0, 3).map(g => (
              <span key={g} className="rounded bg-gray-700/60 px-1.5 py-0.5 text-[11px] text-gray-400">
                {g}
              </span>
            ))}
          </div>
        )}

        {/* Reactions */}
        <div className="pt-1">
          <ReactionButtons releaseId={release.id} compact />
        </div>
      </div>
    </div>
  );
}

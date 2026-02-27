import type { ReactionStatus } from '@metacritic-tracker/shared';
import { useReactions } from '../hooks/useReactions';

interface ReactionButtonsProps {
  releaseId: number;
  compact?: boolean;
}

const reactions: { status: ReactionStatus & string; emoji: string; label: string; active: string; hover: string }[] = [
  { status: 'interested', emoji: '👀', label: 'Interested', active: 'bg-blue-600 text-white', hover: 'hover:bg-blue-600/20' },
  { status: 'watched', emoji: '✅', label: 'Watched', active: 'bg-green-600 text-white', hover: 'hover:bg-green-600/20' },
  { status: 'not_interested', emoji: '🚫', label: 'Not Interested', active: 'bg-red-600 text-white', hover: 'hover:bg-red-600/20' },
];

export default function ReactionButtons({ releaseId, compact = false }: ReactionButtonsProps) {
  const { getReaction, setReaction } = useReactions();
  const current = getReaction(releaseId);

  const handleClick = (status: ReactionStatus & string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setReaction(releaseId, current?.status === status ? null : status);
  };

  return (
    <div className={`flex ${compact ? 'gap-1' : 'gap-2'}`}>
      {reactions.map(r => {
        const isActive = current?.status === r.status;
        return (
          <button
            key={r.status}
            onClick={(e) => handleClick(r.status, e)}
            title={r.label}
            className={`
              ${compact ? 'px-2 py-1 text-sm' : 'px-3 py-1.5 text-base'}
              rounded-md transition-all duration-150 font-medium
              ${isActive ? r.active : `bg-gray-700/50 text-gray-400 ${r.hover}`}
            `}
          >
            {r.emoji}{!compact && <span className="ml-1">{r.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

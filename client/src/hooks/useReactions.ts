import { useState, useCallback } from 'react';
import type { ReactionStatus } from '@metacritic-tracker/shared';

const STORAGE_KEY = 'metacritic-tracker-reactions';

interface ReactionEntry {
  status: 'interested' | 'watched' | 'not_interested';
  updatedAt: string;
}

type Reactions = Record<number, ReactionEntry>;

function loadReactions(): Reactions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Reactions;
  } catch { /* ignore corrupt data */ }
  return {};
}

function persist(reactions: Reactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reactions));
}

export function useReactions() {
  const [reactions, setReactions] = useState<Reactions>(loadReactions);

  const setReaction = useCallback((id: number, status: ReactionStatus) => {
    setReactions(prev => {
      const next = { ...prev };
      if (!status) {
        delete next[id];
      } else {
        next[id] = { status, updatedAt: new Date().toISOString() };
      }
      persist(next);
      return next;
    });
  }, []);

  const getReaction = useCallback(
    (id: number): ReactionEntry | undefined => reactions[id],
    [reactions],
  );

  const clearReaction = useCallback((id: number) => {
    setReactions(prev => {
      const next = { ...prev };
      delete next[id];
      persist(next);
      return next;
    });
  }, []);

  const getReactionCounts = useCallback(() => {
    const counts = { interested: 0, watched: 0, not_interested: 0 };
    for (const entry of Object.values(reactions)) {
      counts[entry.status]++;
    }
    return counts;
  }, [reactions]);

  return { reactions, setReaction, getReaction, getReactionCounts, clearReaction };
}
